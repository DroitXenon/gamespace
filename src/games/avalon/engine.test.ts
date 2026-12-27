import { describe, expect, it } from "vitest";
import {
  applyMove,
  createGame,
  knowledge,
  optionalOnly,
  parseMove,
  ROLES,
  startProblem,
  teamSizes,
  usualRoles,
  type Move,
  type OptionalRole,
  type Role,
  type State,
} from "./engine";
import { viewFor } from "./view";

const zero = () => 0;
const person = (id: string) => ({ id, name: id.toUpperCase() });
const act = (state: State, id: string, move: Move) => applyMove(state, person(id), move, zero, 5000);
const ids = (state: State) => state.players.map((p) => p.id);
const all = (state: State, move: Move) => ids(state).reduce((s, id) => act(s, id, move), state);

function lobby(count: number, options: OptionalRole[] = []) {
  let state = createGame([person("a")], options);
  for (const id of "bcdefghijk".slice(0, count - 1)) state = act(state, id, { type: "join" });
  return state;
}

/** A started game with known roles, waiting for player a to pick a team. */
function started(roles: Role[], options: OptionalRole[] = []): State {
  const state = act(lobby(roles.length, options), "a", { type: "start" });
  const dealt = { ...state, leader: 0, roles: Object.fromEntries(ids(state).map((id, i) => [id, roles[i]])) };
  return all(dealt, { type: "ready" });
}
const five: Role[] = ["merlin", "servant", "servant", "assassin", "minion"];

function propose(state: State, team?: string[]) {
  const size = teamSizes(state.players.length)[state.quests.length];
  const leader = state.players[state.leader].id;
  const shown = act(state, leader, { type: "team", team: team ?? ids(state).slice(0, size) });
  return act(shown, leader, { type: "call" });
}

/** Sends an approved team and has the first `fails` evil members play Fail. Ends on the report. */
function report(state: State, team: string[], fails = 0) {
  let left = fails;
  return team.reduce((s, id) => {
    const fail = left > 0 && ROLES[s.roles[id]].evil;
    if (fail) left--;
    return act(s, id, { type: "card", success: !fail });
  }, all(propose(state, team), { type: "vote", approve: true }));
}
/** The same, once everyone has read the report. */
const quest = (state: State, team: string[], fails = 0) =>
  all(report(state, team, fails), { type: "ready" });

describe("lobby", () => {
  it("needs 5 to 10 players", () => {
    expect(() => act(lobby(4), "a", { type: "start" })).toThrow(/1 more player/);
    expect(() => lobby(11)).toThrow(/full/);
  });
  it("limits special evil roles to the evil seats", () => {
    expect(startProblem(5, [])).toBeNull();
    expect(startProblem(6, ["mordred"])?.text).toMatch(/leave out/);
    expect(startProblem(7, ["mordred"])).toBeNull();
    expect(startProblem(9, ["mordred", "oberon"])?.text).toMatch(/only one/);
    expect(startProblem(10, ["mordred", "oberon"])).toBeNull();
  });
  it("is run by the host, who never changes", () => {
    expect(() => act(lobby(5), "b", { type: "start" })).toThrow(/host/);
    expect(() => act(lobby(5), "b", { type: "remove", player: "c" })).toThrow(/host/);
    expect(() => act(lobby(5), "a", { type: "leave" })).toThrow(/can't leave/);
    expect(() => act(lobby(5), "a", { type: "remove", player: "a" })).toThrow(/can't leave/);
    expect(ids(act(lobby(3), "b", { type: "leave" }))).toEqual(["a", "c"]);
  });
  it("can be closed by the host only", () => {
    expect(() => act(lobby(2), "b", { type: "end" })).toThrow(/host/);
    expect(act(lobby(2), "a", { type: "end" })).toMatchObject({ phase: "done", roles: {} });
  });
  it("lets only the host set the seating order", () => {
    const seats = (order: string[]): Move => ({ type: "seats", order });
    expect(ids(act(lobby(3), "a", seats(["c", "a", "b"])))).toEqual(["c", "a", "b"]);
    expect(() => act(lobby(3), "b", seats(["b", "a", "c"]))).toThrow(/host/);
  });
  it("never loses, repeats or invents players when reordering", () => {
    const order = ["c", "stranger", "c", "a"];
    expect(ids(act(lobby(4), "a", { type: "seats", order }))).toEqual(["c", "a", "b", "d"]);
  });
  it.each([[5, 2], [6, 2], [7, 3], [8, 3], [9, 3], [10, 4]])("deals %i players %i evil", (n, evil) => {
    const { roles } = act(lobby(n), "a", { type: "start" });
    const dealt = Object.values(roles);
    expect(dealt).toHaveLength(n);
    expect(dealt.filter((r) => ROLES[r].evil)).toHaveLength(evil);
    for (const role of ["merlin", "assassin", "percival", "morgana"]) {
      expect(dealt.filter((r) => r === role)).toHaveLength(1);
    }
  });
});

it("deals Percival and Morgana once in a lobby saved when they were optional", () => {
  const old = { ...lobby(5), options: ["percival", "morgana"] as unknown as OptionalRole[] };
  expect(viewFor(old, "a").options).toEqual([]);
  expect(Object.values(act(old, "a", { type: "start" }).roles).sort()).toEqual(
    ["assassin", "merlin", "morgana", "percival", "servant"],
  );
});

it("lists the usual roles for every table size, and each could be dealt", () => {
  for (let n = 5; n <= 10; n++) {
    const roles = usualRoles(n);
    expect(roles).toHaveLength(n);
    expect(startProblem(n, optionalOnly(roles))).toBeNull();
  }
  expect(usualRoles(7)).toEqual(
    ["merlin", "percival", "servant", "servant", "assassin", "morgana", "oberon"],
  );
  expect(usualRoles(8).filter((role) => role === "minion")).toHaveLength(1);
});

describe("what each role knows", () => {
  const roles: Role[] = ["merlin", "percival", "servant", "assassin", "morgana", "mordred", "oberon", "servant", "servant", "servant"];
  const state = started(roles, ["mordred", "oberon"]);
  it.each([
    ["merlin", "a", ["d", "e", "g"]],
    ["percival", "b", ["a", "e"]],
    ["servant", "c", undefined],
    ["assassin", "d", ["e", "f"]],
    ["mordred", "f", ["d", "e"]],
    ["oberon", "g", undefined],
  ])("%s", (_, id, seen) => {
    expect(knowledge(state, id)?.players).toEqual(seen);
  });
});

describe("voting", () => {
  it("only lets the leader pick, and only the right number", () => {
    expect(() => act(started(five), "b", { type: "team", team: ["a", "b"] })).toThrow(/leader/);
    expect(() => propose(started(five), ["a"])).toThrow(/Pick 2/);
    expect(() => propose(started(five), ["a", "a"])).toThrow(/Pick 2/);
  });
  it("shows the team first, and opens the vote only when the leader says so", () => {
    const shown = act(started(five), "a", { type: "team", team: ["a", "b"] });
    expect(viewFor(shown, "c")).toMatchObject({ phase: "team", team: ["a", "b"] });
    expect(() => act(shown, "c", { type: "vote", approve: true })).toThrow(/moved on/);
    expect(() => act(shown, "b", { type: "call" })).toThrow(/leader/);
    const taken = act(shown, "a", { type: "team", team: [] });
    expect(() => act(taken, "a", { type: "call" })).toThrow(/Pick 2/);
    expect(act(shown, "a", { type: "call" })).toMatchObject({ phase: "vote", team: ["a", "b"] });
  });
  it("passes the talk round the table from the leader, each with a fresh clock", () => {
    const state = started(five);
    expect(viewFor(state, "b").talk).toEqual({ speaker: "a", since: 5000 });
    const spoke = (s: State, by: string, player: string, at: number) =>
      applyMove(s, person(by), { type: "spoke", player }, zero, at);
    const next = spoke(state, "a", "a", 9000);
    expect(next).toMatchObject({ turn: state.turn, talk: { speaker: "b", since: 9000 } });
    expect(() => spoke(next, "a", "a", 9001)).toThrow(/moved on/);
    expect(() => spoke(next, "c", "b", 9001)).toThrow(/not your turn/);
    // The host may move things along, and after the last seat comes the first.
    const round = ["b", "c", "d", "e"].reduce((s, id) => spoke(s, "a", id, 1), next);
    expect(round.talk?.speaker).toBe("a");
    expect(viewFor(propose(state), "a").talk).toBeNull();
  });
  it("starts the talk again with the next leader", () => {
    const state = all(propose(started(five)), { type: "vote", approve: false });
    expect(state.talk?.speaker).toBe("b");
  });
  it("treats a tie as a rejection and passes the lead on", () => {
    const six = started([...five, "servant"]);
    const state = ids(six).reduce((s, id, i) => act(s, id, { type: "vote", approve: i < 3 }), propose(six));
    expect(state).toMatchObject({ phase: "team", rejections: 1, leader: 1 });
  });
  it("gives evil the game after five rejections in a row", () => {
    let state = started(five);
    for (let i = 0; i < 5; i++) state = all(propose(state), { type: "vote", approve: false });
    expect(state.outcome).toEqual({ winner: "evil", reason: "rejections" });
  });
  it("clears the rejections once a team is approved", () => {
    const state = all(propose(started(five)), { type: "vote", approve: false });
    expect(all(propose(state), { type: "vote", approve: true }).rejections).toBe(0);
  });
});

describe("quests", () => {
  it("stops loyal players failing, outsiders playing, and second cards", () => {
    const state = all(propose(started(five), ["a", "d"]), { type: "vote", approve: true });
    expect(() => act(state, "a", { type: "card", success: false })).toThrow(/loyal/);
    expect(() => act(state, "b", { type: "card", success: true })).toThrow(/not on this quest/);
    const played = act(state, "d", { type: "card", success: false });
    expect(() => act(played, "d", { type: "card", success: true })).toThrow(/already/);
  });
  it("shows how a quest went until everyone has confirmed", () => {
    const shown = report(started(five), ["a", "d"], 1);
    expect(shown).toMatchObject({ phase: "report", ready: [], leader: 0, cards: {} });
    const four = ["a", "b", "c", "d"].reduce((s, id) => act(s, id, { type: "ready" }), shown);
    expect(act(four, "a", { type: "ready" })).toBe(four);
    expect(viewFor(four, "e")).toMatchObject({ phase: "report", acted: ["a", "b", "c", "d"] });
    expect(act(four, "e", { type: "ready" })).toMatchObject({ phase: "team", leader: 1 });
  });
  it("shows the deciding quest before the game goes on", () => {
    let state = quest(quest(started(five), ["a", "b"]), ["a", "b", "c"]);
    state = report(state, ["a", "b"]);
    expect(state.phase).toBe("report");
    expect(all(state, { type: "ready" }).phase).toBe("assassin");
  });
  it("needs two fails on the fourth quest with seven players", () => {
    const base = started(["merlin", "servant", "servant", "servant", "assassin", "minion", "minion"]);
    let state = quest(base, ["a", "e"], 1);
    state = quest(state, ["a", "b", "c"]);
    state = quest(state, ["a", "b", "c"]);
    expect(quest(state, ["a", "b", "e", "f"], 1).quests[3]).toMatchObject({ fails: 1, success: true });
    expect(quest(state, ["a", "b", "e", "f"], 2).quests[3]).toMatchObject({ fails: 2, success: false });
  });
  it("gives evil the game after three failed quests", () => {
    let state = quest(started(five), ["a", "d"], 1);
    state = quest(state, ["a", "b", "d"], 1);
    state = quest(state, ["a", "d"], 1);
    expect(state.outcome).toEqual({ winner: "evil", reason: "quests" });
  });
});

describe("the Assassin", () => {
  let state = quest(started(five), ["a", "b"]);
  state = quest(state, ["a", "b", "c"]);
  state = quest(state, ["a", "b"]);
  it("gets one guess at Merlin after three successes", () => {
    expect(state.phase).toBe("assassin");
    expect(act(state, "d", { type: "assassinate", player: "a" }).outcome?.winner).toBe("evil");
    expect(act(state, "d", { type: "assassinate", player: "b" }).outcome?.winner).toBe("good");
  });
  it("is the only one who may guess, and not at known evil", () => {
    expect(() => act(state, "e", { type: "assassinate", player: "a" })).toThrow(/Only the Assassin/);
    expect(() => act(state, "d", { type: "assassinate", player: "e" })).toThrow(/could be Merlin/);
    expect(() => act(state, "d", { type: "assassinate", player: "toString" })).toThrow();
  });
});

describe("viewFor", () => {
  it("does not depend on secrets the viewer may not know", () => {
    // Swapping Merlin and a servant must change nothing on the other servant's phone.
    const one = started(["merlin", "servant", "servant", "assassin", "minion"]);
    const two = started(["servant", "servant", "merlin", "minion", "assassin"]);
    expect(viewFor(one, "b")).toEqual(viewFor(two, "b"));
    expect(viewFor(one, "stranger")).toEqual(viewFor(two, "stranger"));
  });
  it("shows who voted or played, but not what", () => {
    const voting = propose(started(five), ["a", "d"]);
    const yes = viewFor(act(voting, "b", { type: "vote", approve: true }), "a");
    expect(yes).toEqual(viewFor(act(voting, "b", { type: "vote", approve: false }), "a"));
    expect(yes.acted).toEqual(["b"]);

    const questing = all(voting, { type: "vote", approve: true });
    const good = viewFor(act(questing, "d", { type: "card", success: true }), "a");
    expect(good).toEqual(viewFor(act(questing, "d", { type: "card", success: false }), "a"));
  });
  it("lists the roles in play, but not in an order that says who has them", () => {
    const one = started(["merlin", "servant", "percival", "assassin", "morgana"]);
    const two = started(["merlin", "percival", "servant", "morgana", "assassin"]);
    expect(viewFor(one, "a").inPlay).toEqual(viewFor(two, "a").inPlay);
    expect(viewFor(one, "a").inPlay).toHaveLength(5);
    expect(viewFor(lobby(5), "a").inPlay).toEqual([]);
  });
  it("reveals the roles when the game ends", () => {
    const state = started(five);
    expect(viewFor(state, "a").roles).toBeNull();
    expect(viewFor(act(state, "a", { type: "end" }), "b").roles).toEqual(state.roles);
  });
});

describe("parseMove", () => {
  it("rejects malformed input", () => {
    for (const bad of [null, "start", {}, { type: "cheat" }, { type: "vote", approve: "yes" }, { type: "team", team: [1] }, { type: "remove" }]) {
      expect(parseMove(bad)).toBeNull();
    }
  });
  it("keeps only known fields", () => {
    expect(parseMove({ type: "options", options: ["mordred", "merlin"], x: 1 })).toEqual({ type: "options", options: ["mordred"] });
  });
});
