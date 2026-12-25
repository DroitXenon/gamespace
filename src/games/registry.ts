import { avalon } from "./avalon";
import { clocktower } from "./clocktower";
import { holdem } from "./holdem";
import { smash } from "./smash";
import type { Game } from "./types";

/** To add a game: create src/games/<slug>/ and list it here. */
export const games: Game[] = [smash, avalon, clocktower, holdem];

export const findGame = (slug: string) => games.find((game) => game.slug === slug);
