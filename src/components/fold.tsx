"use client";

import { useId, useState } from "react";

/**
 * A titled box that opens and closes smoothly. It opens by itself unless `open` and `onToggle` are
 * given. `data-fold` tells `useGlide` that whatever is below is already moving along with it.
 */
export function Fold(props: {
  title: React.ReactNode;
  /** A few words at the right of the title. */
  aside?: React.ReactNode;
  open?: boolean;
  onToggle?: () => void;
  startsOpen?: boolean;
  children: React.ReactNode;
}) {
  const { title, aside, onToggle, startsOpen = false, children } = props;
  const [own, setOwn] = useState(startsOpen);
  const open = props.open ?? own;
  const id = useId();
  return (
    <section className="rounded-2xl border border-white/10 bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle ?? (() => setOwn(!own))}
        className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-lg font-bold"
      >
        <span className="min-w-0 flex-1">{title}</span>
        {aside !== undefined && (
          <span className="shrink-0 text-base font-normal text-muted tabular-nums">{aside}</span>
        )}
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className={`size-5 shrink-0 fill-none stroke-muted transition-transform duration-350 ease-(--ease-out) ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9.5l6 6 6-6" />
        </svg>
      </button>
      <div
        id={id}
        data-fold
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-350 ease-(--ease-out) ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className={`min-h-0 overflow-hidden transition-opacity duration-250 ${open ? "" : "opacity-0"}`}
        >
          <div className="px-4 pt-1 pb-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
