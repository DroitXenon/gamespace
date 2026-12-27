"use client";

import { Choice, Dropdown } from "@/components/dropdown";
import { Late, NavLink, useRemembered } from "@/components/motion";
import { Face } from "./face";
import { FighterSearch } from "./fighter-search";
import { searchFighters } from "./roster";
import { isStat, sortFighters, SORTS, type Details, type Sort } from "./sort";
// Types only: the styles themselves arrive as props, not in the browser bundle.
import type { Style } from "./styles";
import { useGlide } from "./use-glide";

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
  // Each extra style narrows the list: Fast and Sword shows fighters who are both.
  const found = searchFighters(query).filter(({ id }) =>
    chosen.every((style) => details[id].styles.includes(style)),
  );
  const list = useGlide(`${sort} ${chosen}`);
  const toggle = (style: Style) =>
    setChosen(
      chosen.includes(style) ? chosen.filter((other) => other !== style) : [...chosen, style],
    );
  return (
    <>
      <FighterSearch value={query} onChange={setQuery} />
      <div className="relative mt-3 grid grid-cols-2 gap-2 sm:max-w-md">
        <Dropdown label="Filter" value={chosen.join(", ") || "All fighters"}>
          {styles.map((style) => (
            <Choice key={style} chosen={chosen.includes(style)} onChoose={() => toggle(style)}>
              {style}
            </Choice>
          ))}
          <button
            type="button"
            disabled={chosen.length === 0}
            onClick={() => setChosen([])}
            className="min-h-12 px-3 text-left font-semibold underline underline-offset-4 transition-opacity disabled:opacity-40"
          >
            Clear
          </button>
        </Dropdown>
        <Dropdown
          label="Sort by"
          value={SORTS.find(({ key }) => key === sort)?.label}
          from="right"
          closeOnChoose
        >
          {SORTS.map(({ key, label }) => (
            <Choice key={key} chosen={key === sort} onChoose={() => setSort(key)}>
              {label}
            </Choice>
          ))}
        </Dropdown>
      </div>

      <div ref={list}>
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
                <li key={id} data-fighter={id}>
                  <NavLink
                    data-hero={`fighter-${id}`}
                    href={`/games/smash/fighters/${id}`}
                    prefetch={false}
                    className="block active:text-smash"
                  >
                    <Face id={id} />
                    <span className="mt-1.5 block text-sm leading-tight font-medium">{name}</span>
                    {value && (
                      <span className="block text-sm font-bold text-smash tabular-nums">
                        {value}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {found.length === 0 && (
        <Late as="p" className="mt-5 py-4 text-muted">
          No fighter matches that.
        </Late>
      )}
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
