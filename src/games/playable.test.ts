import { expect, it } from "vitest";
import { findPlayable, playable } from "./playable";
import { findGame } from "./registry";

it("offers Switch and board games for a night, without giving them a page", () => {
  for (const [slug, name] of [
    ["switch-games", "Switch Games"],
    ["board-game", "Board Game"],
  ]) {
    expect(findPlayable(slug)?.name).toBe(name);
    expect(findGame(slug)).toBeUndefined();
  }
  expect(new Set(playable.map(({ slug }) => slug)).size).toBe(playable.length);
});
