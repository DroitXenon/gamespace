import { avalon } from "./avalon";
import { smash } from "./smash";
import type { Game } from "./types";

/** To add a game: create src/games/<slug>/ and list it here. */
export const games: Game[] = [smash, avalon];

export const findGame = (slug: string) => games.find((game) => game.slug === slug);
