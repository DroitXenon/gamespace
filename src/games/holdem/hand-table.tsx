"use client";

import { useRef, useState } from "react";
import { useNews, useRemembered } from "@/components/motion";
import { DealtCards } from "./dealt-cards";
import { HANDS } from "./hands";

/** Tap a hand in the list and it is dealt above, where it stays in sight. */
export function HandTable() {
  const [picked, setPicked] = useRemembered("holdem-hand", 0);
  const [deals, setDeals] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const hand = HANDS[picked];
  const words = useNews<HTMLDivElement>(picked);

  function deal(index: number) {
    setPicked(index);
    setDeals(deals + 1);
    // On a very short screen the stage does not stick, so bring it back.
    const top = stage.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollBy(0, top - 64);
  }

  return (
    <div className="max-w-2xl">
      {/* Below the "All games" button (z-10), which rests on the stage's first line.
          The grey is `posterGrey` as it is along the banner's bottom edge, so the two join without a seam. */}
      <div
        ref={stage}
        className="z-5 -mx-4 -mt-6 rounded-b-[1.75rem] bg-linear-to-r from-poster to-[color-mix(in_srgb,var(--color-poster),var(--color-poster-light))] px-4 pt-3 pb-4 text-center sm:mx-0 sm:mt-0 sm:rounded-t-[1.75rem] [@media(min-height:500px)]:sticky [@media(min-height:500px)]:top-(--header)"
      >
        <p className="leading-11 font-semibold tabular-nums">
          {picked + 1} of {HANDS.length}
        </p>
        <DealtCards key={deals} cards={hand.cards} dealt={deals > 0} />
        <div ref={words} aria-live="polite">
          <h2 className="display text-[clamp(1.5rem,7.6vw,2.75rem)]">{hand.name}</h2>
          <p className="mx-auto mt-1.5 min-h-12 max-w-80 sm:max-w-none">{hand.about}</p>
        </div>
      </div>
      <h3 className="mt-5 text-2xl font-bold">Hands</h3>
      <p className="mt-1 text-muted">
        Strongest first. Make your best five from your two cards and the five on the table.
      </p>
      <ol className="-mx-3.5 mt-3">
        {HANDS.map(({ id, name }, i) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={i === picked}
              onClick={() => deal(i)}
              className="group flex min-h-13 w-full items-center gap-4 rounded-2xl px-3.5 text-left text-lg font-semibold active:bg-surface aria-pressed:bg-ink aria-pressed:text-on-art"
            >
              <span className="flex-1">{name}</span>
              <span aria-hidden className="h-2 w-[30%] rounded-full bg-[#8888]">
                <span
                  className="bar block h-full rounded-full bg-[#f2c94f] group-aria-pressed:bg-on-art"
                  style={{ width: `${(HANDS.length - i) * 10}%` }}
                />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
