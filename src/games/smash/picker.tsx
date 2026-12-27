"use client";

import { useState, useTransition } from "react";
import { Late, useNews, useTrip } from "@/components/motion";
import { Face } from "./face";
import { FighterSearch } from "./fighter-search";
import { MAX_SECONDARIES, type Picks } from "./input";
import { findFighter, searchFighters } from "./roster";

type Slot = "main" | "secondaries";

/** Goes to another page once saved, so it only comes back with a problem. */
export type SavePicks = (picks: unknown) => Promise<{ error?: string } | null>;

export function Picker({ initial, save }: { initial: Picks | null; save: SavePicks }) {
  const [slot, setSlot] = useState<Slot>("main");
  const [main, setMain] = useState(initial?.main ?? null);
  const [secondaries, setSecondaries] = useState(initial?.secondaries ?? []);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const startTrip = useTrip(saving);
  const chosen = useNews<HTMLParagraphElement>(main);
  const found = searchFighters(query);
  const full = secondaries.length >= MAX_SECONDARIES;

  function choose(id: string) {
    setError(null);
    if (slot === "main") {
      setMain(id);
      setSecondaries(secondaries.filter((other) => other !== id));
    } else if (secondaries.includes(id)) {
      setSecondaries(secondaries.filter((other) => other !== id));
    } else {
      setSecondaries([...secondaries, id]);
    }
  }

  const names = secondaries.map((id) => findFighter(id)?.name).join(", ");
  return (
    <>
      <div className="gutter sticky top-[calc(var(--header)+3.75rem)] z-10 flex flex-col gap-3 bg-ground py-3">
        <div className="relative grid grid-cols-2 rounded-full bg-surface p-1">
          <span
            aria-hidden
            className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-ink transition-transform duration-300 ease-(--ease-out) ${slot === "main" ? "" : "translate-x-full"}`}
          />
          {(["main", "secondaries"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={slot === option}
              onClick={() => setSlot(option)}
              className="relative min-h-11 rounded-full font-semibold aria-pressed:text-ground"
            >
              {option === "main" ? "Main" : `Secondaries ${secondaries.length}/${MAX_SECONDARIES}`}
            </button>
          ))}
        </div>
        <FighterSearch value={query} onChange={setQuery} />
      </div>

      <ul className="gutter grid flex-1 content-start grid-cols-3 gap-x-3 gap-y-5 pt-1 pb-6 sm:grid-cols-5 lg:grid-cols-7">
        {found.map(({ id, name }) => {
          const isMain = main === id;
          const isSecondary = secondaries.includes(id);
          const selected = slot === "main" ? isMain : isSecondary;
          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={selected}
                disabled={slot === "secondaries" && (isMain || (full && !isSecondary))}
                onClick={() => choose(id)}
                className="block w-full text-left disabled:opacity-60"
              >
                <Face
                  id={id}
                  className={`transition-shadow ${isMain ? "ring-4 ring-smash" : isSecondary ? "ring-4 ring-secondary" : ""}`}
                />
                <span className="mt-2 block text-sm leading-tight font-medium">{name}</span>
                {isMain && (
                  <Late as="span" className="block text-sm font-bold text-smash">
                    Main
                  </Late>
                )}
                {isSecondary && (
                  <Late as="span" className="block text-sm font-bold text-secondary">
                    Secondary
                  </Late>
                )}
              </button>
            </li>
          );
        })}
        {found.length === 0 && (
          <li className="col-span-full py-4 text-muted">No fighter matches that.</li>
        )}
      </ul>

      <div className="gutter sticky bottom-0 flex items-center gap-4 border-t border-surface bg-ground pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="min-w-0 flex-1">
          <p ref={chosen} className="truncate font-bold">
            {main ? findFighter(main)?.name : "No main yet"}
          </p>
          <p role="alert" className="text-sm text-danger empty:hidden">
            {error}
          </p>
          {!error && names && <p className="truncate text-sm text-muted">{names}</p>}
        </div>
        <button
          type="button"
          disabled={!main || saving}
          onClick={() => {
            startTrip("back");
            startSaving(async () => {
              const result = await save({ main, secondaries });
              if (result?.error) setError(result.error);
            });
          }}
          className="h-13 rounded-full bg-ink px-7 text-lg font-bold text-ground disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </>
  );
}
