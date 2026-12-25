import { avalon } from "./avalon";
import { clocktower } from "./clocktower";
import { holdem } from "./holdem";
import { smash } from "./smash";
import { kingdoms } from "./three-kingdoms";
import type { Game } from "./types";

/** To add a game: create src/games/<slug>/ and list it here. */
export const games: Game[] = [smash, avalon, clocktower, kingdoms, holdem];

export const findGame = (slug: string) => games.find((game) => game.slug === slug);
