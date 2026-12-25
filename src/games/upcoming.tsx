import type { Game } from "./types";

/** Shown on the main page, but not playable yet. Once built, a game moves to `registry.ts`. */
export const upcoming: Pick<Game, "slug" | "name" | "Art">[] = [];
