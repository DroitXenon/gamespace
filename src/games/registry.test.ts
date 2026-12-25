import { expect, it } from "vitest";
import { findGame, games } from "./registry";
import { upcoming } from "./upcoming";

it("has unique, URL-safe slugs", () => {
  const slugs = [...games, ...upcoming].map((game) => game.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9-]+$/));
});

it("finds games by slug", () => {
  expect(findGame("smash")?.name).toBe("Smash Ultimate");
  expect(findGame("chess")).toBeUndefined();
});

it("keeps Smash first, for its full-width poster", () => {
  expect(games[0].slug).toBe("smash");
});

it("has no page for games that are not built yet", () => {
  upcoming.forEach(({ slug }) => expect(findGame(slug)).toBeUndefined());
});
