import { playable } from "@/games/playable";
import type { Game } from "@/games/types";

/** A game's drawing over its name. Whatever it sits in gives the background. */
export function GameTile({ game: { Art, name } }: { game: Pick<Game, "Art" | "name"> }) {
  return (
    <span className="flex h-full flex-col items-center gap-2 overflow-hidden rounded-xl px-2 pt-4 pb-3 text-center">
      <Art
        aria-hidden
        className="size-16 shrink-0 overflow-visible drop-shadow-[0.15rem_0.2rem_0_rgb(0_0_0/0.28)]"
      />
      <span className="my-auto text-sm leading-tight font-bold text-balance">{name}</span>
    </span>
  );
}

/** Drawn on the server, so the form does not load every game in the browser. */
export const gameChoices = () =>
  playable.map((game) => ({ slug: game.slug, tile: <GameTile game={game} /> }));
