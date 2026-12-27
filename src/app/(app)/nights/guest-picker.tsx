"use client";

import { useState } from "react";
import { Avatar } from "@/components/avatar";
import type { Person } from "@/lib/nights";

/** Tick who is invited. Checkboxes, so the form sends them as `guest`. */
export function GuestPicker({ people, invited }: { people: Person[]; invited: string[] }) {
  const [chosen, setChosen] = useState(() =>
    people.map(({ id }) => id).filter((id) => invited.includes(id)),
  );
  const everyone = chosen.length === people.length;
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Who&apos;s invited</legend>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p aria-hidden className="font-medium">
          Who&apos;s invited <span className="text-muted">{chosen.length}</span>
        </p>
        <button
          type="button"
          onClick={() => setChosen(everyone ? [] : people.map(({ id }) => id))}
          className="min-h-11 rounded-full px-2 font-semibold underline underline-offset-4"
        >
          {everyone ? "Clear" : "Choose everyone"}
        </button>
      </div>
      <p className="mb-3 text-sm text-muted">Only they will see this game night.</p>
      <div className="grid grid-cols-2 gap-2">
        {people.map(({ id, name, avatarUrl }) => (
          <label
            key={id}
            className="relative flex min-h-14 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-transparent bg-surface px-2.5 py-1.5 transition-colors has-checked:border-secondary has-checked:bg-secondary/15 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="checkbox"
              name="guest"
              value={id}
              checked={chosen.includes(id)}
              onChange={(event) =>
                setChosen(
                  event.target.checked ? [...chosen, id] : chosen.filter((other) => other !== id),
                )
              }
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <Avatar name={name} url={avatarUrl} className="size-8 text-sm" />
            <span className="line-clamp-2 min-w-0 flex-1 leading-tight font-semibold break-words">
              {name}
            </span>
            <svg
              aria-hidden
              viewBox="0 0 14 12"
              className="absolute top-2 right-2 w-3 scale-0 fill-none stroke-secondary opacity-0 transition duration-200 peer-checked:scale-100 peer-checked:opacity-100"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M1.5 6.5l3.5 3.5 7.5-8.5" />
            </svg>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
