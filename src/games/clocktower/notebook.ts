import type { Team } from "./characters";
import { cleanScript, clip, type Script } from "./script";
import { t } from "./t";

export type Lean = "good" | "evil" | null;
/** Things you think are true of a player tonight or today. */
export const MARKS = [
  { id: "drunk", label: "Is drunk", badge: "Drunk (badge)" },
  { id: "poisoned", label: "Is poisoned", badge: "Poisoned (badge)" },
  { id: "protected", label: "Is protected", badge: "Protected (badge)" },
  { id: "mad", label: "Is mad", badge: "Mad (badge)" },
] as const;
export type Mark = (typeof MARKS)[number]["id"];
/** `phase` is an index into the notebook's log: 0 is Night 1, 1 is Day 1. */
export type Claim = { phase: number; character: string };
export type Vote = {
  id: string;
  phase: number;
  by: string | null;
  on: string | null;
  voters: string[];
  executed: boolean;
};
export type Seat = {
  id: string;
  name: string;
  /** Characters this player might be; for your own seat, the one you are. */
  characters: string[];
  lean: Lean;
  dead: boolean;
  /** When they died, if that was written down. */
  diedAt: number | null;
  ghostVoteUsed: boolean;
  traveller: boolean;
  marks: Mark[];
  /** What they said they are, oldest first; at most one for each night or day. */
  claims: Claim[];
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
  /** Nominations, and calls for exile, in the order they were added. */
  votes: Vote[];
  /** The three characters the Demon was told are not in play. */
  bluffs: string[];
};

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 15;
export const MAX_TRAVELLERS = 5;
export const MAX_SEATS = MAX_PLAYERS + MAX_TRAVELLERS;
export const MAX_LOG = 40;
export const MAX_VOTES = 200;
export const MAX_BLUFFS = 3;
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

export const phaseLabel = (index: number) =>
  t(index % 2 === 0 ? "Night {n}" : "Day {n}", { n: Math.floor(index / 2) + 1 });

export const seatName = (book: Pick<Notebook, "seats">, seat: Seat) =>
  seat.name.trim() || t("Seat {n}", { n: book.seats.indexOf(seat) + 1 });

export function newSeat(id: string, name = "", traveller = false): Seat {
  return {
    id,
    name,
    characters: [],
    lean: null,
    dead: false,
    diedAt: null,
    ghostVoteUsed: false,
    traveller,
    marks: [],
    claims: [],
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

/** The night or day being played: the last one in the log. */
export const phaseNow = (book: Pick<Notebook, "log">) => Math.max(book.log.length - 1, 0);

/** The day a new nomination belongs to; at night, the day that follows. */
export const dayNow = (book: Pick<Notebook, "log">) => {
  const now = phaseNow(book);
  return Math.min(now % 2 === 1 ? now : now + 1, MAX_LOG - 1);
};

export const claimOf = (seat: Seat) => seat.claims.at(-1)?.character ?? null;

/** Records today's claim, replacing an earlier one from the same night or day. */
export function withClaim(seat: Seat, phase: number, character: string | null): Claim[] {
  const earlier = seat.claims.filter((claim) => claim.phase < phase);
  if (!character) return earlier;
  return earlier.at(-1)?.character === character ? earlier : [...earlier, { phase, character }];
}

export const isExile = (book: Pick<Notebook, "seats">, vote: Vote) =>
  book.seats.find((seat) => seat.id === vote.on)?.traveller ?? false;

/** Someone who died that same day may have voted while still alive, so that is not counted. */
const costsGhostVote = (book: Pick<Notebook, "seats">, seat: Seat, vote: Vote) =>
  seat.dead &&
  vote.voters.includes(seat.id) &&
  (seat.diedAt === null || vote.phase > seat.diedAt) &&
  !isExile(book, vote);

/**
 * Changes the votes and keeps ghost votes in step. Only seats whose answer
 * changes are touched, so a ghost vote marked by hand stays as it is.
 */
export function withVotes(book: Notebook, votes: Vote[]): Notebook {
  const spent = (seat: Seat, list: Vote[]) => list.some((vote) => costsGhostVote(book, seat, vote));
  const last = Math.max(...votes.map((vote) => vote.phase), 0);
  return {
    ...book,
    votes,
    // A vote on a day not written up yet opens that day in the notes.
    log: [...book.log, ...Array<string>(Math.max(last + 1 - book.log.length, 0)).fill("")],
    seats: book.seats.map((seat) => {
      const [before, after] = [spent(seat, book.votes), spent(seat, votes)];
      return before === after ? seat : { ...seat, ghostVoteUsed: after };
    }),
  };
}

export function nextVoteId(votes: Vote[]) {
  let n = 1;
  while (votes.some((vote) => vote.id === `v${n}`)) n++;
  return `v${n}`;
}

/** Seat ids are reused, so a removed player must leave the votes too. */
export function removeSeat(book: Notebook, id: string): Notebook {
  const keep = (seat: string | null) => (seat === id ? null : seat);
  return {
    ...book,
    me: keep(book.me),
    seats: book.seats.filter((seat) => seat.id !== id),
    votes: book.votes.map((vote) => ({
      ...vote,
      by: keep(vote.by),
      on: keep(vote.on),
      voters: vote.voters.filter((voter) => voter !== id),
    })),
  };
}

export type Moment = { phase: number } & (
  | { kind: "claim"; character: string }
  | { kind: "nominated"; vote: Vote }
  | { kind: "nominee"; vote: Vote }
  | { kind: "voted"; vote: Vote }
  | { kind: "died" }
);

/** Everything written down about one player, in order. */
export function timeline(book: Notebook, seat: Seat): Moment[] {
  const moments: Moment[] = [
    ...seat.claims.map((claim) => ({ kind: "claim" as const, ...claim })),
    ...book.votes.flatMap((vote): Moment[] => [
      ...(vote.by === seat.id ? [{ kind: "nominated" as const, phase: vote.phase, vote }] : []),
      ...(vote.on === seat.id ? [{ kind: "nominee" as const, phase: vote.phase, vote }] : []),
      ...(vote.voters.includes(seat.id)
        ? [{ kind: "voted" as const, phase: vote.phase, vote }]
        : []),
    ]),
    ...(seat.dead && seat.diedAt !== null ? [{ kind: "died" as const, phase: seat.diedAt }] : []),
  ];
  return moments.sort((a, b) => a.phase - b.phase);
}

/** `exileNeeded` counts everyone, because the dead may support an exile too. */
export function tally(seats: Seat[]) {
  const alive = seats.filter((seat) => !seat.dead).length;
  return {
    alive,
    votesNeeded: Math.ceil(alive / 2),
    exileNeeded: Math.ceil(seats.length / 2),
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

const asPhase = (value: unknown) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < MAX_LOG
    ? (value as number)
    : null;

const asId = (value: unknown) => {
  const id = clip(value, 60);
  return id || null;
};

function parseClaims(input: unknown): Claim[] {
  const byPhase = new Map<number, Claim>();
  for (const raw of Array.isArray(input) ? input.slice(0, MAX_LOG) : []) {
    const [phase, character] = isRecord(raw) ? [asPhase(raw.phase), asId(raw.character)] : [];
    if (typeof phase === "number" && character) byPhase.set(phase, { phase, character });
  }
  return [...byPhase.values()].sort((a, b) => a.phase - b.phase);
}

function parseVotes(input: unknown, seats: Seat[]): Vote[] {
  const seatId = (value: unknown) => seats.find((seat) => seat.id === value)?.id ?? null;
  const votes: Vote[] = [];
  for (const raw of Array.isArray(input) ? input.slice(0, MAX_VOTES) : []) {
    const phase = isRecord(raw) ? asPhase(raw.phase) : null;
    if (!isRecord(raw) || phase === null || phase % 2 === 0) continue;
    const id = typeof raw.id === "string" && /^v\d{1,4}$/.test(raw.id) ? raw.id : "";
    const voters = Array.isArray(raw.voters) ? raw.voters.flatMap((v) => seatId(v) ?? []) : [];
    votes.push({
      id: id && !votes.some((vote) => vote.id === id) ? id : nextVoteId(votes),
      phase,
      by: seatId(raw.by),
      on: seatId(raw.on),
      voters: [...new Set(voters)],
      executed: raw.executed === true,
    });
  }
  return votes;
}

/**
 * Rebuilds a notebook from untrusted input, or returns null if its shape is wrong.
 * Older notebooks lack the newer fields, so those start out empty.
 */
export function parseNotebook(input: unknown): Notebook | null {
  if (!isRecord(input) || !isRecord(input.script)) return null;
  const script = cleanScript(input.script.name, input.script.characters, input.script.night);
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
      diedAt: raw.dead === true ? asPhase(raw.diedAt) : null,
      ghostVoteUsed: raw.ghostVoteUsed === true,
      traveller: raw.traveller === true,
      marks: MARKS.flatMap(({ id }) =>
        Array.isArray(raw.marks) && raw.marks.includes(id) ? id : [],
      ),
      claims: parseClaims(raw.claims),
      note: clip(raw.note, LIMITS.seatNote),
    });
  }
  return {
    script,
    seats,
    me: seats.find((seat) => seat.id === input.me)?.id ?? null,
    notes: clip(input.notes, LIMITS.notes),
    log: input.log.map((entry) => clip(entry, LIMITS.log)),
    votes: parseVotes(input.votes, seats),
    bluffs: [
      ...new Set(Array.isArray(input.bluffs) ? input.bluffs.flatMap((id) => asId(id) ?? []) : []),
    ].slice(0, MAX_BLUFFS),
  };
}
