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
export type Script = {
  name: string;
  characters: (string | Character)[];
  /** Set only when the script's file says when its own characters wake. */
  night?: Night;
};
/** Ids in waking order; `unplaced` holds characters whose place is not known. */
export type Night = { first: string[]; other: string[]; unplaced: string[] };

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
  const team = value === "traveler" ? "traveller" : value === "loric" ? "fabled" : value;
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const idOf = (entry: string | Character) => (typeof entry === "string" ? entry : entry.id);

function cleanNight(value: unknown, onScript: Set<string>): Night | undefined {
  if (!isRecord(value)) return undefined;
  const ids = (list: unknown) =>
    Array.isArray(list)
      ? [...new Set(list)].filter(
          (id): id is string => onScript.has(id) || id === MINION_INFO || id === DEMON_INFO,
        )
      : [];
  return { first: ids(value.first), other: ids(value.other), unplaced: ids(value.unplaced) };
}

/** Returns null when nothing usable is left. */
export function cleanScript(name: unknown, characters: unknown, night?: unknown): Script | null {
  if (!Array.isArray(characters) || characters.length > MAX_SCRIPT_CHARACTERS) return null;
  const byId = new Map<string, string | Character>();
  for (const entry of characters) {
    const character = cleanCharacter(entry);
    if (character) byId.set(typeof character === "string" ? character : character.id, character);
  }
  if (byId.size === 0) return null;
  const order = cleanNight(night, new Set(byId.keys()));
  return {
    name: clip(name, MAX_SCRIPT_NAME).trim() || "Custom script",
    characters: [...byId.values()],
    ...(order && { night: order }),
  };
}

const STEP_IDS: Record<string, string> = { minioninfo: MINION_INFO, demoninfo: DEMON_INFO };

/**
 * Reads the script's own waking order. A file either lists it in `_meta`, or
 * numbers its characters. Numbers mean nothing alone, because tools count
 * differently, so a homemade character goes just after the published one with
 * the closest lower number. Without one to compare with, it stays unplaced.
 */
function readNight(json: unknown[], meta: unknown, script: Script): Night | undefined {
  const own = script.characters.flatMap((c) => (typeof c === "string" ? [] : c.id));
  const onScript = script.characters.map(idOf);
  if (isRecord(meta) && Array.isArray(meta.firstNight) && Array.isArray(meta.otherNight) && meta.firstNight.length + meta.otherNight.length > 0) {
    const listed = (list: unknown[]) =>
      list.flatMap((raw) => {
        if (typeof raw !== "string") return [];
        const id = toId(raw);
        return STEP_IDS[id] ?? (onScript.includes(raw) ? raw : onScript.includes(id) ? id : []);
      });
    return { first: listed(meta.firstNight), other: listed(meta.otherNight), unplaced: [] };
  }
  if (own.length === 0) return undefined;

  const entries = new Map<string, Record<string, unknown>>();
  for (const entry of json) {
    if (!isRecord(entry) || typeof entry.id !== "string") continue;
    const id = clip(entry.id, 60).trim();
    entries.set(own.includes(id) ? id : toId(id), entry);
  }
  const unplaced = new Set<string>();
  const place = (standard: string[], key: "firstNight" | "otherNight") => {
    const numberOf = (id: string) => {
      const raw = entries.get(id)?.[key];
      const value = typeof raw === "string" && raw.trim() ? Number(raw) : raw;
      return typeof value === "number" && Number.isFinite(value) ? value : null;
    };
    const anchors = standard.flatMap((id) => {
      const at = onScript.includes(id) ? numberOf(id) : null;
      return at ? [{ id, at }] : [];
    });
    const order = standard.filter((id) => id.startsWith("*") || onScript.includes(id));
    const waking = own
      .map((id) => ({ id, at: numberOf(id) }))
      .filter(({ id, at }) => {
        if (at === null || (at > 0 && anchors.length === 0)) unplaced.add(id);
        return at !== null && at > 0 && anchors.length > 0;
      })
      // Last first, so that characters sharing an anchor end up in order.
      .sort((a, b) => b.at! - a.at!);
    for (const { id, at } of waking) {
      const before = anchors.filter((anchor) => anchor.at <= at!);
      const anchor = before.reduce<{ id: string; at: number } | null>(
        (best, next) => (best && best.at > next.at ? best : next),
        null,
      );
      order.splice(anchor ? order.indexOf(anchor.id) + 1 : 0, 0, id);
    }
    return order;
  };
  const first = place(FIRST_NIGHT, "firstNight");
  const other = place(OTHER_NIGHTS, "otherNight");
  return { first, other, unplaced: [...unplaced] };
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
  if (!script) return { error: { text: "No characters were found in that script." } };
  return { script: cleanScript(script.name, script.characters, readNight(json, meta, script))! };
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
  const { night } = script;
  return {
    first: steps(night?.first ?? FIRST_NIGHT),
    other: steps(night?.other ?? OTHER_NIGHTS),
    unplaced: characters.filter((c) => (night ? night.unplaced.includes(c.id) : c.homebrew)),
  };
}
