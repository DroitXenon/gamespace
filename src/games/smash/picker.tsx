"use client";

import { useState, useTransition } from "react";
import { savePicks } from "./actions";
import { Face } from "./face";
import { FighterSearch } from "./fighter-search";
import { MAX_SECONDARIES, type Picks } from "./input";
import { searchFighters } from "./roster";
import { fighterName, useSmashText } from "./t";

type Slot = "main" | "secondaries";

export function Picker({ initial }: { initial: Picks | null }) {
  const t = useSmashText();
  const [slot, setSlot] = useState<Slot>("main");
  const [main, setMain] = useState(initial?.main ?? null);
  const [secondaries, setSecondaries] = useState(initial?.secondaries ?? []);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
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

  const names = t.list(secondaries.map((id) => fighterName(t, id)));
  return (
    <>
      <div className="gutter sticky top-0 z-10 flex flex-col gap-3 bg-ground py-3">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-surface p-1">
          {(["main", "secondaries"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={slot === option}
              onClick={() => setSlot(option)}
              className="min-h-11 rounded-full font-semibold aria-pressed:bg-ink aria-pressed:text-ground"
            >
              {option === "main"
                ? t("Main")
                : t("Secondaries {n}/{max}", { n: secondaries.length, max: MAX_SECONDARIES })}
            </button>
          ))}
        </div>
        <FighterSearch value={query} onChange={setQuery} />
      </div>

      <ul className="gutter grid flex-1 content-start grid-cols-3 gap-x-3 gap-y-5 pt-1 pb-6 sm:grid-cols-5 lg:grid-cols-7">
        {found.map(({ id }) => {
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
                  className={
                    isMain ? "ring-4 ring-smash" : isSecondary ? "ring-4 ring-secondary" : ""
                  }
                />
                <span className="mt-2 block text-sm leading-tight font-medium">
                  {fighterName(t, id)}
                </span>
                {isMain && <span className="text-sm font-bold text-smash">{t("Main")}</span>}
                {isSecondary && (
                  <span className="text-sm font-bold text-secondary">{t("Secondary")}</span>
                )}
              </button>
            </li>
          );
        })}
        {found.length === 0 && (
          <li className="col-span-full py-4 text-muted">{t("No fighter matches that.")}</li>
        )}
      </ul>

      <div className="gutter sticky bottom-0 flex items-center gap-4 border-t border-surface bg-ground pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{main ? fighterName(t, main) : t("No main yet")}</p>
          <p role="alert" className="text-sm text-danger empty:hidden">
            {error}
          </p>
          {!error && names && <p className="truncate text-sm text-muted">{names}</p>}
        </div>
        <button
          type="button"
          disabled={!main || saving}
          onClick={() =>
            startSaving(async () => {
              const result = await savePicks({ main, secondaries });
              if (result?.error) setError(result.error);
            })
          }
          className="h-13 rounded-full bg-ink px-7 text-lg font-bold text-ground disabled:opacity-50"
        >
          {saving ? t("Saving...") : t("Save")}
        </button>
      </div>
    </>
  );
}
