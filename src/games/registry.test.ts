import { expect, it } from "vitest";
import { findGame, games } from "./registry";

it("has unique, URL-safe slugs", () => {
  const slugs = games.map((game) => game.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9-]+$/));
});

it("finds games by slug", () => {
  expect(findGame("smash")?.name).toBe("Smash Ultimate");
  expect(findGame("chess")).toBeUndefined();
});
