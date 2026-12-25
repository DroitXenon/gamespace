import { HEROES, type Hero } from "./heroes";

/**
 * The state of one game at the table. Pure: no database and no clock. The cards are real, so
 * nothing is dealt here: people enter the hero they drew, and identities only once it is over.
 */
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;

export const IDENTITIES = ["主公", "忠臣", "反贼", "内奸"] as const;
export type Identity = (typeof IDENTITIES)[number];
/** 忠臣 win and lose with their 主公. */
export const WINNERS = ["主公", "反贼", "内奸"] as const;
export type Winner = (typeof WINNERS)[number];

export type Player = { id: string; name: string };
export type Phase = "lobby" | "heroes" | "table" | "done";
export type Gear = {
  /** The weapon's reach; 1 without one. */
  range: number;
  /** +1马: others are one further away from this player. */
  plus: boolean;
  /** -1马: this player is one closer to the others. */
  minus: boolean;
  /** 邓艾's 田. */
  fields: number;
};
export type Outcome = {
  /** Null when the host ended the game without a result. */
  winner: Winner | null;
  identities: Record<string, Identity>;
};

/** Holds picks nobody else may see yet. Send players `viewFor(...)`, never this. */
export type State = {
  phase: Phase;
  /** Goes up at every phase change, so a late tap cannot land in the next one. */
  turn: number;
  host: string;
  /** In seating order, which is what distances are counted along. */
  players: Player[];
  lord: string | null;
  heroes: Record<string, string>;
  gear: Record<string, Gear>;
  dead: string[];
  outcome: Outcome | null;
  /** The rematch, once the host has opened it. */
  next: string | null;
};

export type Move =
  | { type: "join" | "leave" | "start" | "end" }
  | { type: "remove"; player: string }
  | { type: "seats"; order: string[] }
  /** Without `player`, these are about whoever sent them. Only the admin may name someone else. */
  | { type: "lord"; player?: string }
  | { type: "hero"; hero: string; player?: string }
  | { type: "gear"; player: string; gear: Gear }
  | { type: "dead"; player: string; dead: boolean }
  | { type: "finish"; winner: Winner; identities: Record<string, Identity> };

/** A move that is not allowed. The message is safe to show to the player. */
export class MoveError extends Error {}

function check(ok: unknown, text: string): asserts ok {
  if (!ok) throw new MoveError(text);
}

const NO_GEAR: Gear = { range: 1, plus: false, minus: false, fields: 0 };
export const MAX_RANGE = 5;
export const MAX_FIELDS = 30;

const byId = new Map(HEROES.map((hero) => [hero.id, hero]));
export const findHero = (id: string | undefined): Hero | undefined => byId.get(id ?? "");

export const createGame = (players: Player[], host = players[0].id): State => ({
  phase: "lobby",
  turn: 0,
  host,
  players,
  lord: null,
  heroes: {},
  gear: {},
  dead: [],
  outcome: null,
  next: null,
});

export const gearOf = ({ gear }: Pick<State, "gear">, id: string) => gear[id] ?? NO_GEAR;

const enter = (state: State, phase: Phase): State => ({ ...state, phase, turn: state.turn + 1 });

/** The heroes are shown to everyone once the last one, and the 主公, are in. */
const settle = (state: State) =>
  state.phase === "heroes" && state.lord && state.players.every(({ id }) => state.heroes[id]) ? enter(state, "table") : state;

/** `admin` is the site's admin, who may change anything about anyone, seated or not. */
export function applyMove(state: State, actor: Player, move: Move, admin = false): State {
  const { phase, players } = state;
  const seated = (id: string) => players.some((p) => p.id === id);
  const manages = admin || state.host === actor.id;
  const inPhase = (...wanted: Phase[]) => check(wanted.includes(phase), "游戏已经进入下一步。");
  const hostOnly = () => check(manages, "只有房主可以这样做。");

  if (move.type === "join") {
    if (seated(actor.id)) return state;
    check(phase === "lobby", "这局已经开始了。");
    check(players.length < MAX_PLAYERS, "人数已满。");
    return { ...state, players: [...players, { id: actor.id, name: actor.name }] };
  }
  check(admin || seated(actor.id), "你不在这局游戏里。");
  /** Who a pick is about. */
  const about = (player = actor.id) => {
    check(admin || player === actor.id, "只能修改自己的状态。");
    check(seated(player), "这名玩家不在这局游戏里。");
    return player;
  };

  switch (move.type) {
    case "leave":
    case "remove": {
      inPhase("lobby");
      const id = move.type === "remove" ? move.player : actor.id;
      if (id !== actor.id) hostOnly();
      check(id !== state.host, "房主不能离开。");
      return { ...state, players: players.filter((p) => p.id !== id) };
    }
    case "seats": {
      inPhase("lobby");
      hostOnly();
      // Anyone who joined while the host was dragging keeps a seat at the end.
      const listed = [...new Set(move.order)].flatMap((id) => players.filter((p) => p.id === id));
      return { ...state, players: [...listed, ...players.filter((p) => !listed.includes(p))] };
    }
    case "start":
      inPhase("lobby");
      hostOnly();
      check(players.length >= MIN_PLAYERS, `至少需要${MIN_PLAYERS}名玩家。`);
      return enter(state, "heroes");
    case "lord":
      inPhase("heroes", ...(admin ? (["table"] as const) : []));
      return settle({ ...state, lord: about(move.player) });
    case "hero": {
      // Still allowed at the table, to put a wrong tap right.
      inPhase("heroes", "table");
      const player = about(move.player);
      check(findHero(move.hero), "没有这名武将。");
      const taken = players.some((p) => p.id !== player && state.heroes[p.id] === move.hero);
      check(!taken, "已经有人选了这名武将。");
      return settle({ ...state, heroes: { ...state.heroes, [player]: move.hero } });
    }
    case "gear":
    case "dead": {
      inPhase("table");
      const { player } = move;
      check(seated(player), "这名玩家不在这局游戏里。");
      check(player === actor.id || manages, "只能修改自己的状态。");
      if (move.type === "gear") return { ...state, gear: { ...state.gear, [player]: move.gear } };
      const dead = state.dead.filter((id) => id !== player);
      return { ...state, dead: move.dead ? [...dead, player] : dead };
    }
    case "end":
      hostOnly();
      check(phase !== "done", "这局已经结束了。");
      return { ...enter(state, "done"), outcome: { winner: null, identities: {} } };
    case "finish": {
      inPhase("table");
      hostOnly();
      const { winner } = move;
      check(
        players.every(({ id }) => Object.hasOwn(move.identities, id)),
        "请先填好每个人的身份。",
      );
      const identities = Object.fromEntries(players.map(({ id }) => [id, move.identities[id]]));
      const holding = (identity: Identity) => players.filter(({ id }) => identities[id] === identity);
      check(holding("主公").length === 1, "主公必须正好一名。");
      check(holding(winner).length > 0, `这局没有${winner}。`);
      const done = {
        ...enter(state, "done"),
        lord: holding("主公")[0].id,
        outcome: { winner, identities },
      };
      check(
        players.some(({ id }) => didWin(done, id)),
        "内奸获胜时，至少要有一名内奸存活。",
      );
      return done;
    }
  }
}

/** Whether this player won, or null without a result. A 内奸 wins only by outliving everyone. */
export function didWin({ outcome, dead }: State, id: string): boolean | null {
  const identity = outcome?.identities[id];
  if (!outcome?.winner || !identity) return null;
  if (outcome.winner === "内奸") return identity === "内奸" && !dead.includes(id);
  return identity === outcome.winner || (identity === "忠臣" && outcome.winner === "主公");
}

/** Reads a move sent by a browser, or null if it is not one. */
export function parseMove(input: unknown): Move | null {
  if (typeof input !== "object" || input === null) return null;
  const move = input as Record<string, unknown>;
  const { type, player } = move;
  const whole = (value: unknown, min: number, max: number): value is number =>
    Number.isInteger(value) && Number(value) >= min && Number(value) <= max;
  switch (type) {
    case "join":
    case "leave":
    case "start":
    case "end":
      return { type };
    case "lord":
      return typeof player === "string" ? { type, player } : { type };
    case "remove":
      return typeof player === "string" ? { type, player } : null;
    case "seats": {
      const { order } = move;
      return Array.isArray(order) && order.length <= 20 && order.every((v) => typeof v === "string")
        ? { type, order }
        : null;
    }
    case "hero":
      if (typeof move.hero !== "string") return null;
      return { type, hero: move.hero, ...(typeof player === "string" && { player }) };
    case "gear": {
      if (typeof player !== "string" || typeof move.gear !== "object" || !move.gear) return null;
      const { range, plus, minus, fields } = move.gear as Record<string, unknown>;
      if (!whole(range, 1, MAX_RANGE) || !whole(fields, 0, MAX_FIELDS)) return null;
      return { type, player, gear: { range, plus: plus === true, minus: minus === true, fields } };
    }
    case "dead":
      return typeof player === "string" && typeof move.dead === "boolean"
        ? { type, player, dead: move.dead }
        : null;
    case "finish": {
      const winner = WINNERS.find((w) => w === move.winner);
      if (!winner || typeof move.identities !== "object" || !move.identities) return null;
      const entries = Object.entries(move.identities);
      const known = entries.every(([, v]) => IDENTITIES.some((identity) => identity === v));
      return known && entries.length <= 20
        ? { type, winner, identities: Object.fromEntries(entries) }
        : null;
    }
    default:
      return null;
  }
}
