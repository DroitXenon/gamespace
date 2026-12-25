"use client";

import Link from "next/link";
import { useState } from "react";
import { Face } from "./face";
import { FighterSearch } from "./fighter-search";
import { searchFighters } from "./roster";

export function FighterList() {
  const [query, setQuery] = useState("");
  const found = searchFighters(query);
  return (
    <>
      <FighterSearch value={query} onChange={setQuery} />
      <ul className="mt-5 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-5 lg:grid-cols-7">
        {found.map(({ id, name }) => (
          <li key={id}>
            <Link
              href={`/games/smash/fighters/${id}`}
              prefetch={false}
              className="block active:text-smash"
            >
              <Face id={id} early />
              <span className="mt-1.5 block text-sm leading-tight font-medium">{name}</span>
            </Link>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="py-4 text-muted">No fighter matches that.</p>}
    </>
  );
}
