import type { Translate } from "@/lib/i18n";
import type { Team } from "./characters";
import { cleanScript, clip, type Script } from "./script";

export type Lean = "good" | "evil" | null;
export type Seat = {
  id: string;
  name: string;
  /** Characters this player might be; for your own seat, the one you are. */
  characters: string[];
  lean: Lean;
  dead: boolean;
  ghostVoteUsed: boolean;
  traveller: boolean;
  note: string;
};
export type Notebook = {
  script: Script;
  /** Clockwise order. */
  seats: Seat[];
  /** Your own seat. */
  me: string | null;
  notes: string;
  /** Night 1, Day 1, Night 2, Day 2 and so on. */
  log: string[];
};

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 15;
export const MAX_TRAVELLERS = 5;
export const MAX_SEATS = MAX_PLAYERS + MAX_TRAVELLERS;
export const MAX_LOG = 40;
export const LIMITS = { title: 60, name: 30, seatNote: 1000, log: 2000, notes: 4000 };

/** Travellers are extra: they never count towards these numbers. */
export function teamCounts(
  players: number,
): Record<"townsfolk" | "outsider" | "minion" | "demon", number> | null {
  if (!Number.isInteger(players) || players < MIN_PLAYERS || players > MAX_PLAYERS) return null;
  const outsider = players < 7 ? players - 5 : (players - 7) % 3;
  const minion = players < 7 ? 1 : Math.floor((players - 7) / 3) + 1;
  return { townsfolk: players - outsider - minion - 1, outsider, minion, demon: 1 };
}

export const phaseLabel = (t: Translate, index: number) =>
  t(index % 2 === 0 ? "Night {n}" : "Day {n}", { n: Math.floor(index / 2) + 1 });

export const seatName = (t: Translate, book: Pick<Notebook, "seats">, seat: Seat) =>
  seat.name.trim() || t("Seat {n}", { n: book.seats.indexOf(seat) + 1 });

export function newSeat(id: string, name = "", traveller = false): Seat {
  return {
    id,
    name,
    characters: [],
    lean: null,
    dead: false,
    ghostVoteUsed: false,
    traveller,
    note: "",
  };
}

/** The lowest unused seat id. */
export function nextSeatId(seats: Seat[]) {
  let n = 1;
  while (seats.some((seat) => seat.id === `s${n}`)) n++;
  return `s${n}`;
}

export function moveSeat(seats: Seat[], id: string, by: 1 | -1) {
  const from = seats.findIndex((seat) => seat.id === id);
  if (from < 0) return seats;
  const to = (from + by + seats.length) % seats.length;
  const next = seats.filter((seat) => seat.id !== id);
  next.splice(to, 0, seats[from]);
  return next;
}

/** Exile votes and other special cases are left to the Storyteller. */
export function tally(seats: Seat[]) {
  const alive = seats.filter((seat) => !seat.dead).length;
  return {
    alive,
    votesNeeded: Math.ceil(alive / 2),
    ghostVotes: seats.filter((seat) => seat.dead && !seat.ghostVoteUsed).length,
  };
}

export const leanOf = (team: Team): Lean =>
  team === "minion" || team === "demon"
    ? "evil"
    : team === "townsfolk" || team === "outsider"
      ? "good"
      : null;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Rebuilds a notebook from untrusted input, or returns null if its shape is wrong. */
export function parseNotebook(input: unknown): Notebook | null {
  if (!isRecord(input) || !isRecord(input.script)) return null;
  const script = cleanScript(input.script.name, input.script.characters);
  if (!script || !Array.isArray(input.seats) || !Array.isArray(input.log)) return null;
  if (input.seats.length < 1 || input.seats.length > MAX_SEATS || input.log.length > MAX_LOG)
    return null;

  const seats: Seat[] = [];
  for (const raw of input.seats) {
    if (!isRecord(raw) || typeof raw.id !== "string" || !/^s\d{1,3}$/.test(raw.id)) return null;
    if (seats.some((seat) => seat.id === raw.id) || !Array.isArray(raw.characters)) return null;
    const characters = raw.characters
      .filter((id): id is string => typeof id === "string" && id.length <= 60)
      .slice(0, 30);
    seats.push({
      id: raw.id,
      name: clip(raw.name, LIMITS.name),
      characters: [...new Set(characters)],
      lean: raw.lean === "good" || raw.lean === "evil" ? raw.lean : null,
      dead: raw.dead === true,
      ghostVoteUsed: raw.ghostVoteUsed === true,
      traveller: raw.traveller === true,
      note: clip(raw.note, LIMITS.seatNote),
    });
  }
  return {
    script,
    seats,
    me: seats.find((seat) => seat.id === input.me)?.id ?? null,
    notes: clip(input.notes, LIMITS.notes),
    log: input.log.map((entry) => clip(entry, LIMITS.log)),
  };
}
