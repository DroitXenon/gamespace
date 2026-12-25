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

export function parseGuide(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  if (!title || title.length > 80) return { error: "Enter a title of 1 to 80 characters." };
  const url = URL.parse(String(form.get("url") ?? "").trim());
  if (!url || url.protocol !== "https:" || url.username || url.href.length > 500) {
    return { error: "Paste a full link that starts with https://" };
  }
  return { guide: { title, url: url.href } };
}
