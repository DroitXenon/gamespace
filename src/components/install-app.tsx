"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { deviceOf, stepsFor, type Device } from "@/lib/install-steps";

/** Chrome's own install question, which it hands over once and only some browsers have. */
type InstallEvent = Event & { prompt: () => Promise<unknown> };

let offer: InstallEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    offer = event as InstallEvent;
    tell();
  });
  window.addEventListener("appinstalled", () => {
    offer = null;
    installed = true;
    tell();
  });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

type Way = "ask" | "none" | Exclude<Device, "computer">;

function wayToInstall(): Way {
  const opened =
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true);
  if (installed || opened) return "none";
  if (offer) return "ask";
  const device = deviceOf(navigator.userAgent, navigator.maxTouchPoints);
  return device === "computer" ? "none" : device;
}

/** In the root layout, because the browser may make its offer on the login page. */
export const InstallWatch = () => null;

/** Adds the site to the home screen, or shows how. Gone once it is open as an app. */
export function InstallApp() {
  const way = useSyncExternalStore(subscribe, wayToInstall, () => "none" as const);
  const [open, setOpen] = useState(false);
  const steps = useRef<HTMLOListElement>(null);

  // The row is the last on the page, so its steps would open out of sight.
  useEffect(() => {
    if (!open) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    steps.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "end" });
  }, [open]);

  if (way === "none") return null;

  function onTap() {
    if (way !== "ask") return setOpen(!open);
    const asked = offer;
    offer = null; // It can be used only once; the browser sends another if it is turned down.
    void asked?.prompt().catch(() => {});
    tell();
  }

  return (
    <div className="mt-3 rounded-2xl bg-surface">
      <button
        type="button"
        aria-expanded={way === "ask" ? undefined : open}
        onClick={onTap}
        className="flex w-full items-center gap-3 rounded-2xl p-3.5 text-left"
      >
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-on-art"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6 fill-none stroke-current"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="6" y="2.5" width="12" height="19" rx="3" />
            <path d="M12 8v6M9 11h6" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block text-lg font-bold">Add to Home Screen</span>
          <span className="block text-muted">Open Gamespace like an app</span>
        </span>
      </button>
      {open && way !== "ask" && (
        <ol ref={steps} className="rise scroll-mb-6 space-y-3 px-3.5 pt-1 pb-4">
          {stepsFor(way, navigator.userAgent).map((step, index) => (
            <li key={step} className="flex gap-3">
              <span
                aria-hidden
                className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-sm font-bold"
              >
                {index + 1}
              </span>
              <span className="pt-0.5 leading-snug">{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
