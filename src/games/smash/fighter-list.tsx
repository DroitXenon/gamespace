"use client";

import { NavLink, useRemembered } from "@/components/motion";
import { Face } from "./face";
import { FighterSearch } from "./fighter-search";
import { searchFighters } from "./roster";
// Types only: the filters themselves arrive as props, not in the browser bundle.
import type { Filter } from "./styles";

export function FighterList({
  filters,
  filtersById,
}: {
  filters: readonly Filter[];
  filtersById: Record<string, Filter[]>;
}) {
  const [query, setQuery] = useRemembered("fighter-search", "");
  const [chosen, setChosen] = useRemembered<Filter[]>("fighter-filters", []);
  // Each extra filter narrows the list: Fast and Sword shows fighters who are both.
  const found = searchFighters(query).filter(({ id }) =>
    chosen.every((filter) => filtersById[id].includes(filter)),
  );
  const toggle = (filter: Filter) =>
    setChosen(chosen.includes(filter) ? chosen.filter((other) => other !== filter) : [...chosen, filter]);
  return (
    <>
      <FighterSearch value={query} onChange={setQuery} />
      <div role="group" aria-label="Filters" className="mt-3 flex flex-wrap gap-2">
        {filters.map((option) => (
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
      </div>
      <ul className="mt-5 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-5 lg:grid-cols-7">
        {found.map(({ id, name }) => (
          <li key={id}>
            <NavLink
              data-hero={`fighter-${id}`}
              href={`/games/smash/fighters/${id}`}
              prefetch={false}
              className="block active:text-smash"
            >
              <Face id={id} />
              <span className="mt-1.5 block text-sm leading-tight font-medium">{name}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="py-4 text-muted">No fighter matches that.</p>}
    </>
  );
}
