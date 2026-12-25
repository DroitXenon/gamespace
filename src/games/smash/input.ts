import { findFighter } from "./roster";

export const MAX_SECONDARIES = 4;

export type Picks = { main: string; secondaries: string[] };

/** Input comes from the browser, so nothing about its shape is trusted. */
export function parsePicks(input: unknown): Picks | null {
  if (typeof input !== "object" || input === null) return null;
  const { main, secondaries } = input as Record<string, unknown>;
  if (typeof main !== "string" || !findFighter(main)) return null;
  if (!Array.isArray(secondaries) || secondaries.length > MAX_SECONDARIES) return null;
  if (!secondaries.every((id) => typeof id === "string" && findFighter(id))) return null;
  if (new Set([main, ...secondaries]).size !== secondaries.length + 1) return null;
  return { main, secondaries };
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

function parseLink(value: string) {
  const url = URL.parse(value);
  const ok = url && url.protocol === "https:" && !url.username && url.href.length <= 500;
  return ok ? url.href : null;
}
const BAD_LINK = "Paste a full link that starts with https://";

export function parseGuide(form: FormData) {
  const title = text(form, "title");
  if (!title || title.length > 80) return { error: "Enter a title of 1 to 80 characters." };
  const url = parseLink(text(form, "url"));
  return url ? { row: { title, url } } : { error: BAD_LINK };
}

export function parseCombo(form: FormData) {
  const inputs = text(form, "inputs");
  const percent = text(form, "percent");
  const note = text(form, "note");
  const link = text(form, "url");
  if (!inputs || inputs.length > 120) return { error: "Enter the moves, up to 120 characters." };
  if (percent.length > 20) return { error: "Keep the percent to 20 characters, like 0-30%." };
  if (note.length > 200) return { error: "Keep the note to 200 characters." };
  const url = link ? parseLink(link) : null;
  if (link && !url) return { error: BAD_LINK };
  return { row: { inputs, percent: percent || null, note: note || null, url } };
}

export function parseMatchup(fighter: string, opponent: unknown, score: unknown) {
  if (!findFighter(fighter) || typeof opponent !== "string" || !findFighter(opponent)) return null;
  if (fighter === opponent) return null;
  if (score !== null && ![-2, -1, 0, 1, 2].includes(score as number)) return null;
  return { opponent, score: score as number | null };
}
