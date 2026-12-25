"use client";

import Link from "next/link";
import { useState } from "react";
import { FighterSearch } from "./fighter-search";
import { searchFighters } from "./roster";

export function FighterList() {
  const [query, setQuery] = useState("");
  const found = searchFighters(query);
  return (
    <>
      <FighterSearch value={query} onChange={setQuery} />
      <ul className="mt-3 grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-4">
        {found.map((fighter) => (
          <li key={fighter.id} className="border-b border-rule">
            <Link
              href={`/games/smash/fighters/${fighter.id}`}
              prefetch={false}
              className="flex h-full min-h-13 items-center py-2 leading-tight font-medium active:text-smash"
            >
              {fighter.name}
            </Link>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="py-4 text-muted">No fighter matches that.</p>}
    </>
  );
}
