import type { Message } from "@/lib/i18n";
import {
  BASE_SCRIPTS,
  CHARACTERS,
  DEMON_INFO,
  FIRST_NIGHT,
  MINION_INFO,
  OTHER_NIGHTS,
  SCRIPT_CHARACTERS,
  TEAMS,
  toId,
  type BaseScript,
  type Character,
  type Team,
} from "./characters";

/** Published characters are kept as ids; anything else carries its own details. */
export type Script = { name: string; characters: (string | Character)[] };

export const MAX_SCRIPT_CHARACTERS = 120;
export const MAX_SCRIPT_NAME = 60;

/** Cuts by code point and drops the characters Postgres refuses to store. */
export const clip = (value: unknown, max: number) =>
  typeof value === "string"
    ? Array.from(value.replace(/\0|\p{Surrogate}/gu, ""))
        .slice(0, max)
        .join("")
    : "";

function cleanTeam(value: unknown): Team {
  const team = value === "traveler" ? "traveller" : value;
  return TEAMS.find(({ id }) => id === team)?.id ?? "other";
}

function cleanCharacter(entry: unknown): string | Character | null {
  const raw = typeof entry === "string" ? { id: entry } : entry;
  if (!raw || typeof raw !== "object") return null;
  const fields = raw as Record<string, unknown>;
  const id = clip(fields.id, 60).trim();
  if (!id || id === "_meta") return null;
  if (CHARACTERS.has(toId(id))) return toId(id);
  const summary = clip(fields.summary ?? fields.ability, 400).trim();
  return {
    id,
    name: clip(fields.name, 40).trim() || clip(id.replace(/[_-]+/g, " "), 40),
    team: cleanTeam(fields.team),
    ...(summary && { summary }),
    homebrew: true,
  };
}

/** Returns null when nothing usable is left. */
export function cleanScript(name: unknown, characters: unknown): Script | null {
  if (!Array.isArray(characters) || characters.length > MAX_SCRIPT_CHARACTERS) return null;
  const byId = new Map<string, string | Character>();
  for (const entry of characters) {
    const character = cleanCharacter(entry);
    if (character) byId.set(typeof character === "string" ? character : character.id, character);
  }
  if (byId.size === 0) return null;
  return {
    name: clip(name, MAX_SCRIPT_NAME).trim() || "Custom script",
    characters: [...byId.values()],
  };
}

/** Reads the JSON file that the official script tool exports. */
export function parseScriptFile(text: string): { script?: Script; error?: Message } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { error: { text: "That isn't valid JSON. Paste the whole script file." } };
  }
  if (!Array.isArray(json))
    return { error: { text: "A script file should be a list of characters." } };
  if (json.length > MAX_SCRIPT_CHARACTERS) {
    return {
      error: {
        text: "A script can have at most {max} characters.",
        values: { max: MAX_SCRIPT_CHARACTERS },
      },
    };
  }
  const meta = json.find((entry) => entry && typeof entry === "object" && entry.id === "_meta");
  const script = cleanScript(meta?.name, json);
  return script ? { script } : { error: { text: "No characters were found in that script." } };
}

export function baseScript(id: BaseScript): Script {
  return {
    name: BASE_SCRIPTS.find((script) => script.id === id)!.name,
    characters: [...SCRIPT_CHARACTERS[id]],
  };
}

export const charactersOf = (script: Script): Character[] =>
  script.characters.flatMap((entry) =>
    typeof entry === "string" ? (CHARACTERS.get(entry) ?? []) : entry,
  );

export type NightStep = { id: string; label: string; character?: Character };

/** Characters we have no night order for are listed separately, never silently dropped. */
export function nightOrder(script: Script) {
  const characters = charactersOf(script);
  const steps = (order: string[]): NightStep[] =>
    order.flatMap((id) => {
      if (id === MINION_INFO) return { id, label: "Minions learn each other and the Demon" };
      if (id === DEMON_INFO) return { id, label: "Demon learns the Minions and three bluffs" };
      const character = characters.find((c) => c.id === id);
      return character ? { id, label: character.name, character } : [];
    });
  const inBase = new Set<string>(Object.values(SCRIPT_CHARACTERS).flat());
  return {
    first: steps(FIRST_NIGHT),
    other: steps(OTHER_NIGHTS),
    unplaced: characters.filter((c) => !inBase.has(c.id)),
  };
}
