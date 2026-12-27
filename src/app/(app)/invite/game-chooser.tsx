"use client";

import { useState } from "react";
import { Late } from "@/components/motion";
import { posterGrey } from "@/components/poster-art";
import { orderBadge } from "./order-badge";

export type GameChoice = { slug: string; tile: React.ReactNode };

/** Tap the games in the order they will be played. The form sends them as `game`, in that order. */
export function GameChooser({ games, playing }: { games: GameChoice[]; playing: string[] }) {
  const [chosen, setChosen] = useState(playing);
  return (
    <div role="group" aria-label="Games" className="flex flex-col gap-1.5">
      <p aria-hidden className="font-medium">
        Games (optional)
      </p>
      <p className="mb-1.5 text-sm text-muted">Tap them in the order you&apos;ll play.</p>
      {chosen.map((slug) => (
        <input key={slug} type="hidden" name="game" value={slug} />
      ))}
      <div className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-3">
        {games.map(({ slug, tile }) => {
          const order = chosen.indexOf(slug) + 1;
          return (
            <button
              key={slug}
              type="button"
              aria-pressed={order > 0}
              onClick={() =>
                setChosen(order ? chosen.filter((other) => other !== slug) : [...chosen, slug])
              }
              className={`relative min-w-0 rounded-xl ring-inset ${posterGrey} aria-pressed:ring-2 aria-pressed:ring-smash`}
            >
              {tile}
              {order > 0 && (
                <Late as="span" how="pop" className={orderBadge}>
                  {order}
                </Late>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
