import { expect, it } from "vitest";
import { createGame, type Outcome, type Role } from "./engine";
import { statsFor, winRate, type FinishedGame } from "./stats";

const game = (id: string, role: Role | null, winner: Outcome["winner"]): FinishedGame => ({
  id,
  playedAt: "2026-12-25T20:00:00Z",
  state: {
    ...createGame([{ id: "me", name: "Me" }]),
    phase: "done",
    roles: (role ? { me: role } : {}) as Record<string, Role>,
    outcome: { winner, reason: winner ? "quests" : "ended" },
  },
});

it("counts wins by side and by role", () => {
  const stats = statsFor("me", [
    game("1", "merlin", "good"),
    game("2", "merlin", "evil"),
    game("3", "assassin", "evil"),
    game("4", "servant", "evil"),
  ]);
  expect(stats.total).toEqual({ played: 4, won: 2 });
  expect(stats.good).toEqual({ played: 3, won: 1 });
  expect(stats.evil).toEqual({ played: 1, won: 1 });
  expect(stats.roles.merlin).toEqual({ played: 2, won: 1 });
  expect(stats.roles.oberon).toEqual({ played: 0, won: 0 });
  expect(stats.games.map((g) => g.won)).toEqual([true, false, true, false]);
});

it("lists games ended early without counting them", () => {
  const stats = statsFor("me", [game("1", "minion", null)]);
  expect(stats.games).toHaveLength(1);
  expect(stats.games[0].won).toBeNull();
  expect(stats.total.played).toBe(0);
});

it("leaves out closed lobbies and other people's games", () => {
  expect(statsFor("me", [game("1", null, null)]).games).toEqual([]);
  expect(statsFor("you", [game("1", "merlin", "good")]).games).toEqual([]);
});

it("has no win rate before the first game", () => {
  expect(winRate({ played: 0, won: 0 })).toBeNull();
  expect(winRate({ played: 3, won: 2 })).toBe("67%");
});
