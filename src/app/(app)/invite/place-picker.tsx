"use client";

import { useState } from "react";
import { Choice, Dropdown } from "@/components/dropdown";
import { Field } from "@/components/form";
import { Late, useNews } from "@/components/motion";
import type { Place } from "@/lib/nights";

const same = (a: Place, b: Place) => a.place === b.place && a.address === b.address;

/** Choose a saved place, or type another. A new night starts at the first saved one. */
export function PlacePicker({ saved, current }: { saved: Place[]; current?: Place }) {
  // Which saved place, or -1 for one that is typed in.
  const [chosen, setChosen] = useState(() =>
    current ? saved.findIndex((place) => same(place, current)) : saved.length > 0 ? 0 : -1,
  );
  const place = saved.at(chosen < 0 ? saved.length : chosen);
  const address = useNews<HTMLParagraphElement>(chosen);
  return (
    <div className="flex flex-col gap-5">
      {saved.length > 0 && (
        <div>
          <div className="relative grid">
            <Dropdown
              label="Place"
              value={place?.place ?? "Somewhere else"}
              columns="grid-cols-1"
              closeOnChoose
            >
              {saved.map(({ place: name, address }, i) => (
                <Choice key={name} chosen={i === chosen} onChoose={() => setChosen(i)}>
                  <span className="min-w-0 py-1.5">
                    <span className="block">{name}</span>
                    <span className="block text-sm font-normal text-muted">{address}</span>
                  </span>
                </Choice>
              ))}
              <Choice chosen={chosen < 0} onChoose={() => setChosen(-1)}>
                Somewhere else
              </Choice>
            </Dropdown>
          </div>
          {place && <p ref={address} className="mt-1.5 text-sm text-muted">{place.address}</p>}
        </div>
      )}
      {place ? (
        <>
          <input type="hidden" name="place" value={place.place} />
          <input type="hidden" name="address" value={place.address ?? ""} />
        </>
      ) : (
        <Late className="flex flex-col gap-5">
          <Field
            name="place"
            label="Nickname"
            autoComplete="off"
            maxLength={80}
            defaultValue={current?.place}
            hint="What you all call it, like Justin's place."
          />
          <Field
            name="address"
            label="Address (optional)"
            required={false}
            autoComplete="off"
            maxLength={200}
            defaultValue={current?.address ?? ""}
            hint="For Maps and calendars."
          />
        </Late>
      )}
    </div>
  );
}
