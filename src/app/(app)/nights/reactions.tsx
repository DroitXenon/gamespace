"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import type { Reaction } from "@/lib/nights";
import { findEmoji, QUICK_EMOJI } from "@/lib/reactions";
import { react } from "./actions";

const SPRING = { duration: 320, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Everyone's emoji, counted, and a bar to choose your own, like reactions in Messages. */
export function Reactions(props: { nightId: string; memberId: string; reactions: Reaction[] }) {
  const { nightId, memberId, reactions } = props;
  const [mine, show] = useOptimistic(
    reactions.find(({ person }) => person.id === memberId)?.emoji ?? null,
  );
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [, start] = useTransition();
  const bar = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const own = useRef<HTMLButtonElement>(null);
  const before = useRef(mine);

  // Your own always counts last, so nothing changes place once it is saved.
  const counted = new Map<string, string[]>();
  for (const { person, emoji } of reactions)
    if (emoji && person.id !== memberId)
      counted.set(emoji, [...(counted.get(emoji) ?? []), person.name]);
  if (mine) counted.set(mine, [...(counted.get(mine) ?? []), "you"]);

  function choose(emoji: string) {
    const next = mine === emoji ? null : emoji;
    setOpen(false);
    start(async () => {
      show(next);
      setError((await react(nightId, next))?.error);
    });
  }

  useEffect(() => {
    if (!open) return;
    if (!still())
      bar.current?.animate([{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1 }], SPRING);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Only after a tap: swiping back to the page must not replay it.
  useEffect(() => {
    if (mine && mine !== before.current && !still())
      own.current?.animate([{ transform: "scale(0.5)" }, { transform: "none" }], SPRING);
    before.current = mine;
  }, [mine]);

  return (
    <div>
      <div className="relative flex flex-wrap items-center gap-2">
        {open && <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-4" />}
        {[...counted].map(([emoji, names]) => (
          <button
            key={emoji}
            ref={emoji === mine ? own : undefined}
            type="button"
            aria-pressed={emoji === mine}
            aria-label={`${emoji} from ${names.join(", ")}`}
            onClick={() => choose(emoji)}
            className="flex min-h-11 items-center gap-1.5 rounded-full border border-transparent bg-rule px-3.5 aria-pressed:border-smash aria-pressed:bg-smash/20"
          >
            <span className="text-xl leading-none">{emoji}</span>
            <span className="text-sm font-semibold">{names.length}</span>
          </button>
        ))}
        <button
          ref={opener}
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-11 items-center gap-2 rounded-full border border-line px-3.5 text-sm font-semibold"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-smash"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.5 10.5a9 9 0 11-7-7M8.5 14.5s1.25 2 3.5 2 3.5-2 3.5-2M9 9.5v.01M15 9.5v.01M19 2v6M16 5h6" />
          </svg>
          React
        </button>
        {open && (
          <div
            ref={bar}
            role="group"
            aria-label="Choose an emoji"
            className="absolute bottom-[calc(100%+0.5rem)] left-0 z-5 grid w-full max-w-88 origin-bottom-left grid-cols-7 rounded-full border border-line bg-surface p-1 shadow-[0_1rem_2.5rem_rgb(0_0_0/0.6)]"
          >
            {QUICK_EMOJI.map(({ emoji, name }) => (
              <button
                key={emoji}
                type="button"
                aria-label={name}
                aria-pressed={emoji === mine}
                onClick={() => choose(emoji)}
                className="flex h-11 items-center justify-center rounded-full text-2xl leading-none aria-pressed:bg-smash/30"
              >
                {emoji}
              </button>
            ))}
            {/* Takes whatever the phone's emoji keyboard sends. */}
            <input
              aria-label="Another emoji, from your keyboard"
              placeholder="+"
              autoComplete="off"
              value=""
              onChange={(event) => {
                const emoji = findEmoji(event.target.value);
                if (emoji && emoji !== mine) choose(emoji);
              }}
              className="h-11 w-full min-w-0 rounded-full bg-rule text-center text-xl placeholder:text-ink"
            />
          </div>
        )}
      </div>
      <p role="alert" className="mt-2 text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
