"use client";

import { useEffect, useRef, useState } from "react";
import { findEmoji, QUICK_EMOJI } from "@/lib/reactions";
import { CLOSE, SPRING, still } from "./pop";

const SMALL = { opacity: 0, transform: "scale(0.5)" };
const FULL = { opacity: 1, transform: "none" };

/** Opens a bar of emoji, like reactions in Messages. `onChoose` also gets where the tapped one was. */
export function ReactButton(props: {
  mine: string | null;
  onChoose: (emoji: string, from: DOMRect) => void;
}) {
  const { mine, onChoose } = props;
  // What the bar offers. Set as it opens, so nothing in it moves while it closes.
  const [options, setOptions] = useState<typeof QUICK_EMOJI>();
  const [leaving, setLeaving] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const shown = options !== undefined && !leaving;

  function open() {
    // One from the keyboard joins the bar, so it can be tapped again to remove it.
    const other = mine && !QUICK_EMOJI.some(({ emoji }) => emoji === mine);
    setOptions(other ? [{ emoji: mine, name: "Your reaction" }, ...QUICK_EMOJI] : QUICK_EMOJI);
  }

  async function close() {
    if (!bar.current || leaving) return;
    if (bar.current.contains(document.activeElement))
      opener.current?.focus({ preventScroll: true });
    setLeaving(true);
    if (!still()) await bar.current.animate([FULL, SMALL], CLOSE).finished.catch(() => {});
    setOptions(undefined);
    setLeaving(false);
  }

  function choose(emoji: string, tapped: Element) {
    onChoose(emoji, tapped.getBoundingClientRect());
    void close();
  }

  // Only ever opened by a tap, so this never replays when swiping back.
  useEffect(() => {
    if (!options || !bar.current || still()) return;
    bar.current.animate([SMALL, FULL], SPRING);
    [...bar.current.children].forEach((child, i) =>
      child.animate([{ opacity: 0, transform: "translateY(60%) scale(0.2)" }, FULL], {
        ...SPRING,
        delay: 40 + i * 30,
        fill: "backwards",
      }),
    );
  }, [options]);

  useEffect(() => {
    if (!options) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") void close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div className="relative">
      {shown && <div aria-hidden onClick={close} className="fixed inset-0 z-4" />}
      <button
        ref={opener}
        type="button"
        aria-expanded={shown}
        onClick={() => (options ? close() : open())}
        className="flex min-h-11 items-center gap-2 rounded-full border border-line px-3.5 text-sm font-semibold"
      >
        {mine ? (
          <span data-my-emoji="" className="text-xl leading-none">
            {mine}
          </span>
        ) : (
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5 fill-none stroke-secondary"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.5 10.5a9 9 0 11-7-7M8.5 14.5s1.25 2 3.5 2 3.5-2 3.5-2M9 9.5v.01M15 9.5v.01M19 2v6M16 5h6" />
          </svg>
        )}
        {mine ? "Your reaction" : "React"}
      </button>
      {options && (
        <div
          ref={bar}
          role="group"
          aria-label="Choose an emoji"
          style={{ gridTemplateColumns: `repeat(${options.length + 1}, minmax(0, 1fr))` }}
          className="absolute bottom-[calc(100%+0.5rem)] left-0 z-5 grid w-full max-w-88 origin-bottom-left rounded-full border border-line bg-surface p-1 shadow-[0_1rem_2.5rem_rgb(0_0_0/0.6)]"
        >
          {options.map(({ emoji, name }) => (
            <button
              key={emoji}
              type="button"
              aria-label={name}
              aria-pressed={emoji === mine}
              onClick={(event) => choose(emoji, event.currentTarget)}
              className="flex h-11 items-center justify-center rounded-full text-2xl leading-none aria-pressed:bg-secondary/30"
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
              if (emoji && emoji !== mine) choose(emoji, event.target);
            }}
            className="h-11 w-full min-w-0 rounded-full bg-rule text-center text-xl placeholder:text-ink"
          />
        </div>
      )}
    </div>
  );
}
