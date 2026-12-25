"use client";

import { useEffect, useId, useRef, useState } from "react";

const OPEN = { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const CLOSE = { duration: 130, easing: "ease-in", fill: "forwards" } as const;
const AWAY = { opacity: 0, transform: "translateY(-8px) scale(0.96)" };
const HERE = { opacity: 1, transform: "none" };

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The site's own menu, in place of the phone's picker: a button showing what is chosen, and a panel
 * of `Choice`s that opens below it. The panel fills the nearest `relative` parent, so buttons that
 * share a parent open their panels in the same place.
 */
export function Dropdown(props: {
  label: string;
  value: React.ReactNode;
  children: React.ReactNode;
  /** For menus where one tap is the whole choice. */
  closeOnChoose?: boolean;
  /** Which corner the panel grows from. */
  from?: "left" | "right";
  /** Classes for the panel's grid. */
  columns?: string;
}) {
  const { label, value, children, closeOnChoose, from = "left", columns = "grid-cols-2" } = props;
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const shown = open && !leaving;

  async function close() {
    if (!panel.current || leaving) return;
    if (panel.current.contains(document.activeElement)) button.current?.focus();
    setLeaving(true);
    if (!still()) await panel.current.animate([HERE, AWAY], CLOSE).finished.catch(() => {});
    setOpen(false);
    setLeaving(false);
  }

  // Only ever opened by a tap, so this never replays when swiping back.
  useEffect(() => {
    if (open && !still()) panel.current?.animate([AWAY, HERE], OPEN);
  }, [open]);

  // On the whole page, because Safari does not focus a button that is tapped.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") return void close();
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!step || !panel.current) return;
      event.preventDefault();
      const choices = [...panel.current.querySelectorAll<HTMLElement>("button:not(:disabled)")];
      const now = choices.indexOf(document.activeElement as HTMLElement);
      const next = now < 0 && step < 0 ? -1 : now + step;
      choices.at(next % choices.length)?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  return (
    <>
      {/* A tap beside the panel closes it, and does nothing else. */}
      {shown && <div aria-hidden onClick={close} className="fixed inset-0 z-4" />}
      <button
        ref={button}
        type="button"
        aria-expanded={shown}
        aria-controls={id}
        onClick={() => (open ? close() : setOpen(true))}
        className={`relative flex min-h-14 min-w-0 items-center gap-2 rounded-2xl border bg-surface px-3.5 py-2 text-left transition-colors ${shown ? "z-5 border-ink" : "border-line"}`}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-tight text-muted">{label}</span>
          <span className="block truncate leading-snug font-semibold">{value}</span>
        </span>
        <svg
          viewBox="0 0 12 8"
          aria-hidden
          className={`w-3 shrink-0 fill-none stroke-current transition-transform duration-200 ${shown ? "rotate-180" : ""}`}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          role="group"
          aria-label={label}
          onClick={(event) => {
            if (closeOnChoose && (event.target as Element).closest("[aria-pressed]")) close();
          }}
          className={`absolute inset-x-0 top-[calc(100%+0.5rem)] z-5 grid max-h-80 gap-1 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-2 shadow-[0_1rem_2.5rem_rgb(0_0_0/0.6)] ${from === "left" ? "origin-top-left" : "origin-top-right"} ${columns}`}
        >
          {children}
        </div>
      )}
    </>
  );
}

/** One line in a `Dropdown`. The tick pops in when it is chosen. */
export function Choice(props: {
  chosen: boolean;
  onChoose: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={props.chosen}
      onClick={props.onChoose}
      className="group flex min-h-12 min-w-0 items-center gap-2 rounded-xl px-3 text-left leading-tight font-semibold transition-colors active:bg-ink/10 aria-pressed:bg-ink/10"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">{props.children}</span>
      <svg
        viewBox="0 0 14 12"
        aria-hidden
        className="w-3.5 shrink-0 scale-0 fill-none stroke-smash opacity-0 transition duration-200 group-aria-pressed:scale-100 group-aria-pressed:opacity-100"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1.5 6.5l3.5 3.5 7.5-8.5" />
      </svg>
    </button>
  );
}
