import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, achievementsFor } from "./achievements";
import { distance, maxHp, reaches } from "./distance";
import { applyMove, createGame, didWin, parseMove, type Gear, type Identity, type Move, type State } from "./engine";
import { playedBy, statsFor } from "./stats";
import { viewFor } from "./view";

const p = (id: string) => ({ id, name: id.toUpperCase() });
const play = (state: State, ...moves: [string, Move][]) =>
  moves.reduce((now, [who, move]) => applyMove(now, p(who), move), state);
const gear = (over: Partial<Gear>): Gear => ({ range: 1, plus: false, minus: false, fields: 0, ...over });

const HANDS = { a: "cao_cao", b: "ma_chao", c: "shen_cao_cao", d: "deng_ai", e: "liu_bei", f: "lv_bu" };
const ids = Object.keys(HANDS) as (keyof typeof HANDS)[];
const picking = () => applyMove(createGame(ids.map(p)), p("a"), { type: "start" });
const table = () =>
  play(picking(), ["a", { type: "lord" }], ...ids.map((id): [string, Move] => [id, { type: "hero", hero: HANDS[id] }]));
const identities: Record<string, Identity> = { a: "主公", b: "忠臣", c: "内奸", d: "反贼", e: "反贼", f: "反贼" };

describe("before the table", () => {
  it("seats people, then only the host starts", () => {
    const lobby = play(createGame([p("a")]), ["b", { type: "join" }], ["c", { type: "join" }]);
    expect(lobby.players.map(({ id }) => id)).toEqual(["a", "b", "c"]);
    expect(() => play(lobby, ["b", { type: "start" }])).toThrow("房主");
    expect(() => play(createGame([p("a")]), ["a", { type: "start" }])).toThrow("至少");
    const moved = play(lobby, ["a", { type: "seats", order: ["c", "a"] }]);
    expect(moved.players.map(({ id }) => id)).toEqual(["c", "a", "b"]);
    expect(() => play(picking(), ["z", { type: "join" }])).toThrow("已经开始");
  });
  it("keeps picks secret until the last one and the 主公 are in", () => {
    const some = play(picking(), ["b", { type: "hero", hero: "ma_chao" }]);
    expect(viewFor(some, "b").heroes).toEqual({ b: "ma_chao" });
    expect(viewFor(some, "a").heroes).toEqual({});
    expect(viewFor(some, "a").picked).toEqual(["b"]);
    expect(JSON.stringify(viewFor(some, "a"))).not.toContain("ma_chao");
    const ended = play(some, ["a", { type: "end" }]);
    expect(JSON.stringify(viewFor(ended, "a"))).not.toContain("ma_chao");
    const all = play(picking(), ...ids.map((id): [string, Move] => [id, { type: "hero", hero: HANDS[id] }]));
    expect(all.phase).toBe("heroes");
    expect(play(all, ["a", { type: "lord" }]).phase).toBe("table");
    expect(viewFor(table(), "a").heroes).toEqual(HANDS);
  });
  it("allows each hero once, and a correction at the table", () => {
    const some = play(picking(), ["b", { type: "hero", hero: "ma_chao" }]);
    expect(() => play(some, ["a", { type: "hero", hero: "ma_chao" }])).toThrow("已经有人");
    expect(() => play(some, ["a", { type: "hero", hero: "nobody" }])).toThrow("没有这名");
    expect(play(table(), ["a", { type: "hero", hero: "guan_yu" }]).heroes.a).toBe("guan_yu");
  });
});

describe("distance", () => {
  // Round the table: a 曹操, b 马超 (马术), c 神曹操 (飞影), d 邓艾 (屯田), e 刘备, f 吕布.
  it("takes the shorter way round", () => {
    const now = table();
    expect(["b", "d", "e", "f"].map((to) => distance(now, "a", to))).toEqual([1, 3, 2, 1]);
    expect(distance(now, "a", "a")).toBe(0);
  });
  it("counts the skills that change it, one way only", () => {
    const now = table();
    expect(distance(now, "b", "e")).toBe(2);
    expect(distance(now, "e", "b")).toBe(3);
    expect(distance(now, "a", "c")).toBe(3);
    expect(distance(now, "c", "a")).toBe(2);
  });
  it("counts horses and 田, and never drops below 1", () => {
    const now = play(
      table(),
      ["a", { type: "gear", player: "a", gear: gear({ minus: true, plus: true, range: 2 }) }],
      ["d", { type: "gear", player: "d", gear: gear({ fields: 3 }) }],
      ["e", { type: "gear", player: "e", gear: gear({ fields: 3 }) }],
    );
    expect(distance(now, "a", "d")).toBe(2);
    expect(distance(now, "a", "b")).toBe(1);
    expect(distance(now, "f", "a")).toBe(2);
    expect(distance(now, "d", "a")).toBe(1);
    // Only 邓艾's 田 count.
    expect(distance(now, "e", "a")).toBe(3);
    expect(reaches(now, "a", "d")).toBe(true);
    expect(reaches(now, "f", "a")).toBe(false);
    expect(reaches(now, "a", "a")).toBe(false);
  });
  it("closes the gap when someone dies", () => {
    const now = play(table(), ["a", { type: "dead", player: "b", dead: true }]);
    expect(distance(now, "a", "c")).toBe(2);
    expect(distance(now, "a", "b")).toBeNull();
    expect(reaches(now, "b", "a")).toBe(false);
    expect(distance(play(now, ["b", { type: "dead", player: "b", dead: false }]), "a", "b")).toBe(1);
  });
  it("gives the 主公 a point more from five players", () => {
    expect(maxHp(table(), "a")).toBe(5);
    expect(maxHp(table(), "b")).toBe(4);
    expect(maxHp({ ...table(), players: ids.slice(0, 4).map(p) }, "a")).toBe(4);
  });
  it("lets only the host change someone else", () => {
    expect(() => play(table(), ["b", { type: "gear", player: "a", gear: gear({}) }])).toThrow("自己");
    expect(() => play(table(), ["b", { type: "dead", player: "a", dead: true }])).toThrow("自己");
  });
});

describe("the admin", () => {
  const admin = (state: State, move: Move, who = "z") => applyMove(state, p(who), move, true);
  it("changes anything about anyone, without a seat or being host", () => {
    let now = admin(table(), { type: "hero", player: "b", hero: "guan_yu" });
    now = admin(now, { type: "gear", player: "b", gear: gear({ range: 4 }) });
    now = admin(now, { type: "dead", player: "c", dead: true });
    now = admin(now, { type: "lord", player: "b" });
    expect(now).toMatchObject({ phase: "table", lord: "b", dead: ["c"], heroes: { b: "guan_yu" }, gear: { b: { range: 4 } } });
    expect(admin(now, { type: "end" }).phase).toBe("done");
  });
  it("can pick for others, without seeing their picks early", () => {
    const some = admin(picking(), { type: "hero", player: "b", hero: "ma_chao" });
    expect(some.heroes).toEqual({ b: "ma_chao" });
    expect(viewFor(some, "a", true).heroes).toEqual({});
    expect(() => admin(some, { type: "hero", hero: "guan_yu" })).toThrow("不在");
  });
  it("is the only one who can, not even the host", () => {
    for (const move of [{ type: "hero", player: "b", hero: "guan_yu" }, { type: "lord", player: "b" }] as Move[]) {
      expect(() => play(table(), ["a", move])).toThrow();
      expect(() => play(picking(), ["a", move])).toThrow("自己");
    }
  });
});

describe("the end", () => {
  const winners = (state: State) => ids.filter((id) => didWin(state, id)).join("");
  const finish = (winner: "主公" | "反贼" | "内奸", from = table(), who = identities) =>
    play(from, ["a", { type: "finish", winner, identities: who }]);
  it("knows who won", () => {
    expect(winners(finish("主公"))).toBe("ab");
    expect(winners(finish("反贼"))).toBe("def");
    expect(winners(finish("内奸"))).toBe("c");
  });
  it("gives a 内奸 win only to one still alive", () => {
    const gone = play(table(), ["a", { type: "dead", player: "c", dead: true }]);
    expect(() => finish("内奸", gone)).toThrow("存活");
    expect(winners(finish("内奸", gone, { ...identities, d: "内奸" }))).toBe("d");
  });
  it("refuses results that cannot be", () => {
    expect(() => finish("主公", table(), { a: "主公" })).toThrow("每个人");
    expect(() => finish("主公", table(), { ...identities, b: "主公" })).toThrow("正好一名");
    expect(() => finish("内奸", table(), { ...identities, c: "反贼" })).toThrow("没有内奸");
    expect(() => play(table(), ["b", { type: "finish", winner: "主公", identities }])).toThrow("房主");
  });
  it("counts towards stats and achievements, unless it was ended early", () => {
    const at = (state: State, id: string) => ({ id, playedAt: "2026-12-25T20:00:00Z", state });
    const games = playedBy("a", [at(finish("主公"), "1"), at(finish("反贼"), "2"), at(play(table(), ["a", { type: "end" }]), "3")]);
    const stats = statsFor(games);
    expect(stats.total).toEqual({ played: 2, won: 1 });
    expect(stats.identities[0]).toEqual({ identity: "主公", tally: { played: 2, won: 1 } });
    expect(stats.heroes.map(({ hero }) => hero.name)).toEqual(["曹操"]);
    const earned = achievementsFor(games).filter((a) => a.earned).map((a) => a.id);
    expect(earned).toEqual(["first-game", "first-win"]);
    expect(new Set(ACHIEVEMENTS.map(({ id }) => id)).size).toBe(ACHIEVEMENTS.length);
  });
});

describe("reading moves", () => {
  it("accepts real ones only", () => {
    expect(parseMove({ type: "join", extra: 1 })).toEqual({ type: "join" });
    expect(parseMove({ type: "gear", player: "a", gear: gear({ range: 3 }) })).toEqual({
      type: "gear", player: "a", gear: gear({ range: 3 }),
    });
    expect(parseMove({ type: "finish", winner: "主公", identities })).toMatchObject({ winner: "主公" });
    for (const bad of [
      null, "join", { type: "win" }, { type: "hero" }, { type: "remove" },
      { type: "gear", player: "a", gear: gear({ range: 9 }) },
      { type: "gear", player: "a", gear: gear({ fields: -1 }) },
      { type: "finish", winner: "忠臣", identities },
      { type: "finish", winner: "主公", identities: { a: "king" } },
    ])
      expect(parseMove(bad)).toBeNull();
  });
});
