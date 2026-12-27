import { ROLES, type Role } from "./engine";

/** What a member wrote down about one player. It stays on their phone: the server never sees it. */
export type Note = { lean: "good" | "evil" | null; roles: Role[]; text: string };
/** By player id. */
export type Notes = Record<string, Note>;

export const MAX_NOTE = 1000;
export const EMPTY_NOTE: Note = { lean: null, roles: [], text: "" };
export const isEmpty = ({ lean, roles, text }: Note) =>
  lean === null && roles.length === 0 && text.trim() === "";

/** Reads saved notes. Anything unknown is dropped, and so are the notes of another game. */
export function parseNotes(saved: string | null, game: string): Notes {
  let data: unknown;
  try {
    data = JSON.parse(saved ?? "null");
  } catch {
    return {};
  }
  if (typeof data !== "object" || data === null) return {};
  const { game: of, notes } = data as Record<string, unknown>;
  if (of !== game || typeof notes !== "object" || notes === null) return {};
  return Object.fromEntries(
    Object.entries(notes as Record<string, Partial<Note> | null>).map(([id, note]) => [
      id,
      {
        lean: note?.lean === "good" || note?.lean === "evil" ? note.lean : null,
        roles: Array.isArray(note?.roles) ? note.roles.filter((r) => Object.hasOwn(ROLES, r)) : [],
        text: typeof note?.text === "string" ? note.text.slice(0, MAX_NOTE) : "",
      },
    ]),
  );
}

export const writeNotes = (game: string, notes: Notes) => JSON.stringify({ game, notes });
