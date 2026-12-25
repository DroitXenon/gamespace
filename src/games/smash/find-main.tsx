"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { savePicks } from "./actions";
import { Face } from "./face";
// Types and names only: the facts themselves arrive as props, not in the browser bundle.
import type { Style, Suggestion } from "./suggestions";
import { fighterName, useSmashText } from "./t";

const SHOWN = 3;

export function FindMain({ all, styles }: { all: Suggestion[]; styles: readonly Style[] }) {
  const t = useSmashText();
  // Kept from the first render, so a refresh doesn't reshuffle the cards under someone's thumb.
  const [order] = useState(all);
  const [style, setStyle] = useState<Style | null>(null);
  const [start, setStart] = useState(0);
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
      <h2 className="text-2xl font-bold">{t("Find your main")}</h2>
      <p className="mt-1 text-muted">
        {t("Three to try. Narrow it down by how you like to play.")}
      </p>
      <div role="group" aria-label={t("Playstyle")} className="mt-4 flex flex-wrap gap-2">
        {styles.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={style === option}
            onClick={() => {
              setStyle(style === option ? null : option);
              setStart(0);
            }}
            className="min-h-11 rounded-full bg-surface px-4 font-semibold aria-pressed:bg-ink aria-pressed:text-ground"
          >
            {t(option)}
          </button>
        ))}
      </div>
      <ul aria-live="polite" className="mt-4 border-t border-rule">
        {shown.map(({ id, intro, tier }) => (
          <li key={id} className="border-b border-rule py-4">
            <Link
              href={`/games/smash/fighters/${id}`}
              prefetch={false}
              className="grid grid-cols-[6rem_minmax(0,1fr)] items-start gap-x-4 sm:grid-cols-[8rem_minmax(0,1fr)]"
            >
              <Face id={id} />
              <span>
                <span className="block text-xl leading-tight font-bold text-smash">
                  {fighterName(t, id)}
                </span>
                <span className="block text-sm text-muted">{t("{tier} tier", { tier })}</span>
                <span className="mt-1 block leading-snug">{intro[t.lang]}</span>
              </span>
            </Link>
            <button
              type="button"
              disabled={saving}
              aria-label={t("Make {name} my main", { name: fighterName(t, id) })}
              onClick={() => choose(id)}
              className="mt-3 min-h-11 w-full rounded-full border border-line px-5 font-semibold disabled:opacity-60 sm:ml-36 sm:w-auto"
            >
              {saving && choice === id ? t("Saving...") : t("Make this my main")}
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
          onClick={() => setStart((start + SHOWN) % matching.length)}
          className="min-h-14 rounded-full bg-surface px-6 text-lg font-bold"
        >
          {t("Show me three more")}
        </button>
        <Link
          href="/games/smash/pick"
          className="flex min-h-14 items-center justify-center rounded-full bg-ink px-6 text-lg font-bold text-ground"
        >
          {t("Pick your main")}
        </Link>
      </div>
    </section>
  );
}
