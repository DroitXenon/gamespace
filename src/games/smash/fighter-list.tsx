"use client";

import { NavLink, useRemembered } from "@/components/motion";
import { Face } from "./face";
import { FighterSearch } from "./fighter-search";
import { searchFighters } from "./roster";
import { isStat, sortFighters, SORTS, type Details, type Sort } from "./sort";
// Types only: the styles themselves arrive as props, not in the browser bundle.
import type { Style } from "./styles";

const box =
  "h-12 rounded-full border border-line bg-surface font-semibold aria-expanded:border-ink";

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 8"
      aria-hidden
      className={`w-3 shrink-0 fill-none stroke-current ${className}`}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 1.5l5 5 5-5" />
    </svg>
  );
}

export function FighterList({
  styles,
  details,
}: {
  styles: readonly Style[];
  details: Record<string, Details>;
}) {
  const [query, setQuery] = useRemembered("fighter-search", "");
  const [chosen, setChosen] = useRemembered<Style[]>("fighter-styles", []);
  const [sort, setSort] = useRemembered<Sort>("fighter-sort", "order");
  const [open, setOpen] = useRemembered("fighter-filter-open", false);
  // Each extra style narrows the list: Fast and Sword shows fighters who are both.
  const found = searchFighters(query).filter(({ id }) =>
    chosen.every((style) => details[id].styles.includes(style)),
  );
  const toggle = (style: Style) =>
    setChosen(chosen.includes(style) ? chosen.filter((other) => other !== style) : [...chosen, style]);
  return (
    <>
      <FighterSearch value={query} onChange={setQuery} />
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="fighter-filters"
          onClick={() => setOpen(!open)}
          className={`${box} flex items-center gap-2 px-5`}
        >
          Filter
          {chosen.length > 0 ? (
            <span className="min-w-6 rounded-full bg-ink px-1.5 text-center text-sm leading-6 text-ground">
              {chosen.length}
            </span>
          ) : (
            <Chevron className={open ? "rotate-180" : ""} />
          )}
        </button>
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select
            aria-label="Sort fighters"
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className={`${box} w-full appearance-none truncate pr-9 pl-5 text-base`}
          >
            {SORTS.map(({ key, label }) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <Chevron className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2" />
        </div>
      </div>
      <div
        id="fighter-filters"
        role="group"
        aria-label="Playstyle"
        hidden={!open}
        className="mt-3 flex-wrap gap-2 rounded-2xl border border-rule p-3 not-[[hidden]]:flex"
      >
        {styles.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={chosen.includes(option)}
            onClick={() => toggle(option)}
            className="min-h-11 rounded-full bg-surface px-4 font-semibold aria-pressed:bg-ink aria-pressed:text-ground"
          >
            {option}
          </button>
        ))}
        {chosen.length > 0 && (
          <button
            type="button"
            onClick={() => setChosen([])}
            className="min-h-11 px-3 font-semibold underline underline-offset-4"
          >
            Clear
          </button>
        )}
      </div>

      {sortFighters(found, sort, details).map(({ tier, entries }) => (
        <div key={tier ?? "all"} className={tier ? "mt-8" : "mt-5"}>
          {tier && (
            <h3 className="mb-4 flex items-center gap-3">
              <span className="display min-w-16 rounded-lg bg-smash px-3 py-2 text-center text-2xl text-on-art">
                {tier}
              </span>{" "}
              <span className="font-semibold text-muted">tier</span>
              <span aria-hidden className="h-px flex-1 bg-rule" />
            </h3>
          )}
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-5 lg:grid-cols-7">
            {entries.map(({ id, name, value }) => (
              <li key={id}>
                <NavLink
                  data-hero={`fighter-${id}`}
                  href={`/games/smash/fighters/${id}`}
                  prefetch={false}
                  className="block active:text-smash"
                >
                  <Face id={id} />
                  <span className="mt-1.5 block text-sm leading-tight font-medium">{name}</span>
                  {value && (
                    <span className="block text-sm font-bold text-smash tabular-nums">{value}</span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {found.length === 0 && <p className="mt-5 py-4 text-muted">No fighter matches that.</p>}
      {/* The stats' licence asks for this credit wherever they are shown. */}
      {isStat(sort) && found.length > 0 && (
        <p className="mt-5 text-sm text-muted">
          Stats from{" "}
          <a
            href="https://www.ssbwiki.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4"
          >
            SmashWiki
          </a>
          , CC BY-SA 4.0.
        </p>
      )}
    </>
  );
}
