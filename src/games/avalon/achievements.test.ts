import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, achievementsFor } from "./achievements";
import { createGame, type Outcome, type QuestResult, type Role, type State } from "./engine";
import type { FinishedGame } from "./stats";

const players = ["me", "b", "c", "d", "e"].map((id) => ({ id, name: id }));
const quest = (success: boolean, team = ["b", "c"]): QuestResult => ({ team, success, fails: success ? 0 : 1 });

function game(role: Role, outcome: Outcome, over: Partial<State> = {}): FinishedGame {
  const state: State = { ...createGame(players), phase: "done", roles: { me: role }, outcome, ...over };
  return { id: "x", playedAt: "2026-12-25T20:00:00Z", state };
}
const good: Outcome = { winner: "good", reason: "merlin-missed", target: "b" };
const evil: Outcome = { winner: "evil", reason: "quests" };

const earned = (...games: FinishedGame[]) =>
  achievementsFor("me", games).filter((a) => a.earned).map((a) => a.id);
const done = (id: string, ...games: FinishedGame[]) =>
  achievementsFor("me", games).find((a) => a.id === id)?.done;

describe("achievementsFor", () => {
  it("has unique ids and starts with nothing earned", () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    expect(earned()).toEqual([]);
  });
  it("ignores games ended early", () => {
    expect(earned(game("merlin", { winner: null, reason: "ended" }))).toEqual([]);
  });
  it("counts towards a goal and stops there", () => {
    const wins = Array.from({ length: 12 }, () => game("servant", good));
    expect(done("good-wins", ...wins.slice(0, 4))).toBe(4);
    expect(done("good-wins", ...wins)).toBe(10);
  });
  it("needs three wins in a row for the streak", () => {
    const [win, loss] = [game("servant", good), game("servant", evil)];
    expect(earned(win, win, loss, win)).not.toContain("streak");
    expect(earned(loss, win, win, win)).toContain("streak");
  });
  it("tells sides and roles apart", () => {
    expect(done("both-sides", game("servant", good), game("merlin", good))).toBe(1);
    expect(earned(game("servant", good), game("minion", evil))).toContain("both-sides");
    expect(earned(game("merlin", good))).toContain("merlin");
    expect(earned(game("merlin", evil))).not.toContain("merlin");
  });
  it("rewards the Assassin's guess, right or wrong", () => {
    const found: Outcome = { winner: "evil", reason: "merlin-found", target: "b" };
    expect(earned(game("assassin", found))).toContain("assassin");
    expect(earned(game("minion", found))).not.toContain("assassin");
    expect(earned(game("servant", { ...good, target: "me" }))).toContain("decoy");
    expect(earned(game("servant", good))).not.toContain("decoy");
  });
  it("spots clean sweeps", () => {
    const wins = [quest(true), quest(true), quest(true)];
    const fails = [quest(false), quest(false), quest(false)];
    expect(earned(game("servant", good, { quests: wins }))).toContain("good-sweep");
    expect(earned(game("servant", good, { quests: [quest(false), ...wins] }))).not.toContain("good-sweep");
    expect(earned(game("minion", evil, { quests: fails }))).toContain("evil-sweep");
    expect(earned(game("minion", evil, { quests: [quest(true), ...fails] }))).not.toContain("evil-sweep");
  });
  it("needs a place on every quest", () => {
    const mine = quest(true, ["me", "b"]);
    expect(earned(game("servant", good, { quests: [mine, mine, mine] }))).toContain("every-quest");
    expect(earned(game("servant", good, { quests: [mine, mine, quest(true)] }))).not.toContain("every-quest");
  });
  it("rewards only a lone, correct doubter", () => {
    const vote = (approvals: string[]) => [{ quest: 0, leader: "b", team: ["b", "c"], approvals, approved: true }];
    const others = ["b", "c", "d", "e"];
    const run = (approvals: string[], success: boolean) =>
      earned(game("servant", evil, { proposals: vote(approvals), quests: [quest(success)] }));
    expect(run(others, false)).toContain("lone-doubter");
    expect(run(others, true)).not.toContain("lone-doubter");
    expect(run(others.slice(1), false)).not.toContain("lone-doubter");
    expect(run(["me", ...others.slice(1)], false)).not.toContain("lone-doubter");
  });
});
