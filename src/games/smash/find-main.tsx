"use client";

import { NavLink, useRemembered } from "@/components/motion";
import { useState, useTransition } from "react";
import { savePicks } from "./actions";
import { Face } from "./face";
// Types and names only: the facts themselves arrive as props, not in the browser bundle.
import type { Style, Suggestion } from "./suggestions";

const SHOWN = 3;

export function FindMain({ all, styles }: { all: Suggestion[]; styles: readonly Style[] }) {
  // Kept from the first render, so a refresh doesn't reshuffle the cards under someone's thumb.
  const [order] = useRemembered("find-main-order", all);
  const [style, setStyle] = useRemembered<Style | null>("find-main-style", null);
  const [start, setStart] = useRemembered("find-main-start", 0);
  const [moved, setMoved] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  const matching = style ? order.filter((fighter) => fighter.styles.includes(style)) : order;
  const shown = Array.from(
    { length: Math.min(SHOWN, matching.length) },
    (_, i) => matching[(start + i) % matching.length],
  );

  function choose(id: string) {
    setChoice(id);
    setError(null);
    startSaving(async () => {
      const result = await savePicks({ main: id, secondaries: [] });
      if (result?.error) setError(result.error);
    });
  }

  return (
    <section>
      <h2 className="text-2xl font-bold">Find your main</h2>
      <p className="mt-1 text-muted">Three to try. Narrow it down by how you like to play.</p>
      <div role="group" aria-label="Playstyle" className="mt-4 flex flex-wrap gap-2">
        {styles.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={style === option}
            onClick={() => {
              setStyle(style === option ? null : option);
              setStart(0);
              setMoved(true);
            }}
            className="min-h-11 rounded-full bg-surface px-4 font-semibold aria-pressed:bg-ink aria-pressed:text-ground"
          >
            {option}
          </button>
        ))}
      </div>
      <ul aria-live="polite" className="mt-4 border-t border-rule">
        {shown.map(({ id, name, intro, tier }, i) => (
          <li
            key={`${style}-${start}-${id}`}
            style={{ animationDelay: `${i * 60}ms` }}
            className={`border-b border-rule py-4 ${moved ? "rise" : ""}`}
          >
            <NavLink
              href={`/games/smash/fighters/${id}`}
              prefetch={false}
              className="grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-4 sm:grid-cols-[8rem_minmax(0,1fr)]"
            >
              <Face id={id} />
              <span>
                <span className="block text-xl leading-tight font-bold text-smash">{name}</span>
                <span className="block text-sm text-muted">{tier} tier</span>
                <span className="mt-1 block leading-snug">{intro}</span>
              </span>
            </NavLink>
            <button
              type="button"
              disabled={saving}
              aria-label={`Make ${name} my main`}
              onClick={() => choose(id)}
              className="mt-3 min-h-11 w-full rounded-full border border-line px-5 font-semibold disabled:opacity-60 sm:ml-36 sm:w-auto"
            >
              {saving && choice === id ? "Saving..." : "Make this my main"}
            </button>
          </li>
        ))}
      </ul>
      <p role="alert" className="mt-3 text-danger empty:hidden">
        {error}
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            setStart((start + SHOWN) % matching.length);
            setMoved(true);
          }}
          className="min-h-14 rounded-full bg-surface px-6 text-lg font-bold"
        >
          Show me three more
        </button>
        <NavLink
          href="/games/smash/pick"
          className="flex min-h-14 items-center justify-center rounded-full bg-ink px-6 text-lg font-bold text-ground"
        >
          Pick your main
        </NavLink>
      </div>
    </section>
  );
}
