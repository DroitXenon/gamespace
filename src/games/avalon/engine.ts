import { fill, type Message, type Values } from "@/lib/i18n";

/** The rules of Avalon. Pure: no database, and the time and randomness are passed in. */

export const ROLES = {
  merlin: { name: "Merlin", evil: false },
  percival: { name: "Percival", evil: false },
  servant: { name: "Loyal servant", evil: false },
  assassin: { name: "Assassin", evil: true },
  morgana: { name: "Morgana", evil: true },
  mordred: { name: "Mordred", evil: true },
  oberon: { name: "Oberon", evil: true },
  minion: { name: "Minion", evil: true },
} as const;
export type Role = keyof typeof ROLES;

/** Merlin, Percival, the Assassin and Morgana are always dealt; these are up to the host. */
export const OPTIONAL_ROLES = ["mordred", "oberon"] as const;
export type OptionalRole = (typeof OPTIONAL_ROLES)[number];
/** Games saved before Percival and Morgana were always in may still list them as options. */
export const optionalOnly = (roles: readonly string[]): OptionalRole[] =>
  OPTIONAL_ROLES.filter((role) => roles.includes(role));

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 10;
export const MAX_REJECTIONS = 5;

const EVIL_COUNT: Record<number, number> = { 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 4 };
/** The usual extra roles for each table size, for the rules page. */
const USUAL_EXTRAS: Record<number, OptionalRole[]> = {
  7: ["oberon"],
  9: ["mordred"],
  10: ["mordred", "oberon"],
};
const TEAM_SIZES: Record<number, number[]> = {
  5: [2, 3, 2, 3, 3],
  6: [2, 3, 4, 3, 4],
  7: [2, 3, 3, 4, 4],
  8: [3, 4, 4, 5, 5],
  9: [3, 4, 4, 5, 5],
  10: [3, 4, 4, 5, 5],
};

export type Player = { id: string; name: string };
/** In "report" everyone reads how the last quest went, until all have confirmed. */
export type Phase = "lobby" | "reveal" | "team" | "vote" | "quest" | "report" | "assassin" | "done";
export type Proposal = {
  quest: number;
  leader: string;
  team: string[];
  approvals: string[];
  approved: boolean;
};
export type QuestResult = { team: string[]; fails: number; success: boolean };
export type Outcome = {
  winner: "good" | "evil" | null;
  reason: "quests" | "rejections" | "merlin-found" | "merlin-missed" | "ended";
  /** Who the Assassin named, if it came to that. */
  target?: string;
};

export type Talk = { speaker: string; since: number };

/** Holds every secret in the game. Send players `viewFor(...)`, never this. */
export type State = {
  phase: Phase;
  /** Goes up at every phase change, so a late tap cannot count towards the next vote. */
  turn: number;
  /** Whoever opened the game. Never changes. */
  host: string;
  /** In seating order; the leader passes along this list. */
  players: Player[];
  options: OptionalRole[];
  roles: Record<string, Role>;
  ready: string[];
  leader: number;
  rejections: number;
  team: string[];
  votes: Record<string, boolean>;
  cards: Record<string, boolean>;
  proposals: Proposal[];
  quests: QuestResult[];
  outcome: Outcome | null;
  /** Whose turn it is to talk while a team is chosen, and since when. Games saved earlier lack it. */
  talk?: Talk | null;
  /** The rematch, once someone has opened it. */
  next: string | null;
};

export type Move =
  | { type: "join" }
  | { type: "leave" }
  | { type: "start" }
  | { type: "ready" }
  | { type: "end" }
  | { type: "remove"; player: string }
  | { type: "seats"; order: string[] }
  | { type: "assassinate"; player: string }
  | { type: "options"; options: OptionalRole[] }
  /** Shows the leader's choice to the table; an empty one takes it back. */
  | { type: "team"; team: string[] }
  /** The leader opens the vote on the team shown. */
  | { type: "call" }
  /** This player has finished talking. Naming them stops a second tap from skipping the next one. */
  | { type: "spoke"; player: string }
  | { type: "vote"; approve: boolean }
  | { type: "card"; success: boolean };

/** A move the rules do not allow. The message is safe to show, translated, to the player. */
export class MoveError extends Error {
  constructor(
    readonly text: string,
    readonly values?: Values,
  ) {
    super(fill(text, values));
  }
}

function check(ok: unknown, text: string, values?: Values): asserts ok {
  if (!ok) throw new MoveError(text, values);
}

/** A whole number from 0 up to, not including, max. */
export type Random = (max: number) => number;

export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createGame(
  players: Player[],
  options: OptionalRole[] = [],
  host = players[0].id,
): State {
  return {
    phase: "lobby",
    turn: 0,
    host,
    players,
    options: optionalOnly(options),
    roles: {},
    ready: [],
    leader: 0,
    rejections: 0,
    team: [],
    votes: {},
    cards: {},
    proposals: [],
    quests: [],
    outcome: null,
    next: null,
  };
}

const isEvil = (role: Role) => ROLES[role].evil;

export const evilCount = (players: number) => EVIL_COUNT[players] ?? 0;
export const teamSizes = (players: number) => TEAM_SIZES[players] ?? [];

/** The fourth quest needs two fails once there are seven players. */
export const failsNeeded = (players: number, quest: number) =>
  players >= 7 && quest === 3 ? 2 : 1;

/** Why the game cannot start yet, or null if it can. */
export function startProblem(players: number, options: OptionalRole[]): Message | null {
  if (players < MIN_PLAYERS) {
    const missing = MIN_PLAYERS - players;
    return {
      text: missing === 1 ? "Needs 1 more player." : "Needs {missing} more players.",
      values: { missing },
    };
  }
  // The Assassin and Morgana take the first two evil seats.
  const spare = evilCount(players) - 2;
  if (optionalOnly(options).length > spare) {
    return spare === 0
      ? { text: "With {players} players, leave out Mordred and Oberon.", values: { players } }
      : {
          text: "With {players} players, pick only one of Mordred and Oberon.",
          values: { players },
        };
  }
  return null;
}

/** Every role a table of this size plays with. */
export function dealtRoles(players: number, options: OptionalRole[]): Role[] {
  const evil: Role[] = ["assassin", "morgana", ...optionalOnly(options)];
  const good: Role[] = ["merlin", "percival"];
  while (evil.length < evilCount(players)) evil.push("minion");
  while (good.length < players - evil.length) good.push("servant");
  return [...good, ...evil];
}

/** The roles usually played at a table of this size. */
export const usualRoles = (players: number) => dealtRoles(players, USUAL_EXTRAS[players] ?? []);

/** The players this one recognises, and what they learn about them. */
export function knowledge(state: State, id: string): { players: string[]; as: string } | null {
  const role = state.roles[id];
  const find = (match: (other: Role) => boolean) =>
    state.players.map((p) => p.id).filter((other) => other !== id && match(state.roles[other]));
  switch (role) {
    case "merlin":
      return { players: find((r) => isEvil(r) && r !== "mordred"), as: "Evil" };
    case "percival":
      return {
        players: find((r) => r === "merlin" || r === "morgana"),
        as: Object.values(state.roles).includes("morgana") ? "Merlin or Morgana" : "Merlin",
      };
    case "assassin":
    case "morgana":
    case "mordred":
    case "minion":
      return { players: find((r) => isEvil(r) && r !== "oberon"), as: "Evil, like you" };
    default:
      return null;
  }
}

const enter = (state: State, phase: Phase, over: Partial<State> = {}): State => ({
  ...state,
  ...over,
  phase,
  turn: state.turn + 1,
});

const finish = (state: State, outcome: Outcome, over: Partial<State> = {}) =>
  enter(state, "done", { ...over, outcome });

const nextLeader = (state: State) => (state.leader + 1) % state.players.length;

function resolveVote(state: State): State {
  const approvals = state.players.map((p) => p.id).filter((id) => state.votes[id]);
  const approved = approvals.length * 2 > state.players.length;
  const proposal: Proposal = {
    quest: state.quests.length,
    leader: state.players[state.leader].id,
    team: state.team,
    approvals,
    approved,
  };
  const proposals = [...state.proposals, proposal];
  if (approved) return enter(state, "quest", { proposals, votes: {}, cards: {}, rejections: 0 });
  const rejections = state.rejections + 1;
  const over = { proposals, votes: {}, team: [], rejections };
  if (rejections === MAX_REJECTIONS) {
    return finish(state, { winner: "evil", reason: "rejections" }, over);
  }
  return enter(state, "team", { ...over, leader: nextLeader(state) });
}

function resolveQuest(state: State): State {
  const fails = Object.values(state.cards).filter((success) => !success).length;
  const success = fails < failsNeeded(state.players.length, state.quests.length);
  const quests = [...state.quests, { team: state.team, fails, success }];
  // The cards are dropped here: nobody may ever learn who played which.
  return enter(state, "report", { quests, cards: {}, team: [], ready: [] });
}

function afterReport(state: State): State {
  const { quests } = state;
  if (quests.filter((q) => !q.success).length === 3) {
    return finish(state, { winner: "evil", reason: "quests" });
  }
  if (quests.filter((q) => q.success).length === 3) return enter(state, "assassin");
  return enter(state, "team", { leader: nextLeader(state) });
}

/** `now` is in milliseconds. The leader talks first in every new round. */
export function applyMove(
  state: State,
  actor: Player,
  move: Move,
  random: Random,
  now: number,
): State {
  if (move.type === "spoke") {
    const { players, talk } = state;
    check(state.phase === "team" && talk?.speaker === move.player, "The game has moved on.");
    check(
      players.some((p) => p.id === actor.id) &&
        (actor.id === talk.speaker || actor.id === state.host),
      "It is not your turn to talk.",
    );
    const seat = players.findIndex((p) => p.id === talk.speaker);
    const speaker = players[(seat + 1) % players.length].id;
    return { ...state, talk: { speaker, since: now } };
  }
  const next = play(state, actor, move, random);
  if (next.turn === state.turn) return next;
  const talk = next.phase === "team" ? { speaker: next.players[next.leader].id, since: now } : null;
  return { ...next, talk };
}

type OtherMove = Exclude<Move, { type: "spoke" }>;

function play(state: State, actor: Player, move: OtherMove, random: Random): State {
  const { phase, players } = state;
  const seated = players.some((p) => p.id === actor.id);
  const isHost = state.host === actor.id;
  const inPhase = (wanted: Phase) => check(phase === wanted, "The game has moved on.");

  if (move.type === "join") {
    if (seated) return state;
    check(phase === "lobby", "This game has already started.");
    check(players.length < MAX_PLAYERS, "This game is full.");
    return { ...state, players: [...players, { id: actor.id, name: actor.name }] };
  }
  check(seated, "You are not in this game.");

  switch (move.type) {
    case "leave":
    case "remove": {
      inPhase("lobby");
      const id = move.type === "remove" ? move.player : actor.id;
      check(id === actor.id || isHost, "Only the host can do that.");
      check(id !== state.host, "The host can't leave the game.");
      return { ...state, players: players.filter((p) => p.id !== id) };
    }
    case "seats": {
      inPhase("lobby");
      check(isHost, "Only the host can do that.");
      // Anyone who joined while the host was dragging keeps a seat at the end.
      const listed = [...new Set(move.order)].flatMap((id) => players.filter((p) => p.id === id));
      return { ...state, players: [...listed, ...players.filter((p) => !listed.includes(p))] };
    }
    case "options":
      inPhase("lobby");
      check(isHost, "Only the host can do that.");
      return { ...state, options: optionalOnly(move.options) };
    case "start": {
      inPhase("lobby");
      check(isHost, "Only the host can do that.");
      const problem = startProblem(players.length, state.options);
      if (problem) throw new MoveError(problem.text, problem.values);
      const deck = shuffle(dealtRoles(players.length, state.options), random);
      return enter(state, "reveal", {
        roles: Object.fromEntries(players.map((p, i) => [p.id, deck[i]])),
        leader: random(players.length),
      });
    }
    case "end":
      check(isHost, "Only the host can do that.");
      check(phase !== "done", "This game is already over.");
      return finish(state, { winner: null, reason: "ended" });
    case "ready": {
      check(phase === "reveal" || phase === "report", "The game has moved on.");
      if (state.ready.includes(actor.id)) return state;
      const next = { ...state, ready: [...state.ready, actor.id] };
      if (next.ready.length < players.length) return next;
      return phase === "reveal" ? enter(next, "team") : afterReport(next);
    }
    case "team": {
      inPhase("team");
      check(players[state.leader].id === actor.id, "Only the leader picks the team.");
      const team = players.map((p) => p.id).filter((id) => move.team.includes(id));
      const size = teamSizes(players.length)[state.quests.length];
      check(team.length === size || team.length === 0, "Pick {size} players.", { size });
      return { ...state, team };
    }
    case "call": {
      inPhase("team");
      check(players[state.leader].id === actor.id, "Only the leader opens the vote.");
      const size = teamSizes(players.length)[state.quests.length];
      check(state.team.length === size, "Pick {size} players.", { size });
      return enter(state, "vote", { votes: {} });
    }
    case "vote": {
      inPhase("vote");
      const voted = { ...state, votes: { ...state.votes, [actor.id]: move.approve } };
      return Object.keys(voted.votes).length === players.length ? resolveVote(voted) : voted;
    }
    case "card": {
      inPhase("quest");
      check(state.team.includes(actor.id), "You are not on this quest.");
      check(!(actor.id in state.cards), "You have already played a card.");
      check(
        move.success || isEvil(state.roles[actor.id]),
        "You are loyal to Arthur, so you can only play Success.",
      );
      const played = { ...state, cards: { ...state.cards, [actor.id]: move.success } };
      return Object.keys(played.cards).length === state.team.length ? resolveQuest(played) : played;
    }
    case "assassinate": {
      inPhase("assassin");
      check(state.roles[actor.id] === "assassin", "Only the Assassin can do that.");
      const target = move.player;
      check(
        players.some((p) => p.id === target) &&
          target !== actor.id &&
          !knowledge(state, actor.id)?.players.includes(target),
        "Pick someone who could be Merlin.",
      );
      return finish(
        state,
        state.roles[target] === "merlin"
          ? { winner: "evil", reason: "merlin-found", target }
          : { winner: "good", reason: "merlin-missed", target },
      );
    }
  }
}

/** Reads a move sent by a browser, or null if it is not one. */
export function parseMove(input: unknown): Move | null {
  if (typeof input !== "object" || input === null) return null;
  const move = input as Record<string, unknown>;
  const strings = (value: unknown): value is string[] =>
    Array.isArray(value) && value.length <= 20 && value.every((v) => typeof v === "string");
  switch (move.type) {
    case "join":
    case "leave":
    case "start":
    case "ready":
    case "call":
    case "end":
      return { type: move.type };
    case "remove":
    case "spoke":
    case "assassinate":
      return typeof move.player === "string" ? { type: move.type, player: move.player } : null;
    case "options":
      return strings(move.options)
        ? { type: "options", options: optionalOnly(move.options) }
        : null;
    case "seats":
      return strings(move.order) ? { type: "seats", order: move.order } : null;
    case "team":
      return strings(move.team) ? { type: "team", team: move.team } : null;
    case "vote":
      return typeof move.approve === "boolean" ? { type: "vote", approve: move.approve } : null;
    case "card":
      return typeof move.success === "boolean" ? { type: "card", success: move.success } : null;
    default:
      return null;
  }
}
