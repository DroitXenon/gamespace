"use client";

import { use, useState } from "react";
import { clearFlight, inFlight, liftOff, setFlightLayer } from "./flight";

/*
 * The bar under the header. Tapping a link starts it, the next page loads while the old one stays
 * up, and the pages only change once the bar is full.
 */

/** Long enough to see the bar move, short enough not to feel like waiting. */
const SHORTEST = 350;
const FILL = 150;
/** Pictures get this long before the page opens without them. */
const PICTURES = 2000;

/** "in" and "out" are logging in and out: the pages rise and fade instead of sliding sideways. */
export type Way = "forward" | "back" | "in" | "out";

type Trip = {
  way: Way;
  started: number;
  before: Set<Element>;
  ready?: Promise<void>;
};

let trip: Trip | undefined;
let bar: HTMLElement | null = null;
let leaving: (Animation | undefined)[] = [];

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const preloads = () => [
  ...document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="image"]'),
];

/** Moves the bar on from wherever it is, or from `from`. */
function draw(to: number, ms: number, from?: number) {
  if (!bar) return;
  const start = from === undefined ? getComputedStyle(bar).transform : `scaleX(${from})`;
  bar.getAnimations().forEach((animation) => animation.cancel());
  bar.animate(
    { transform: [start, `scaleX(${to})`] },
    { duration: ms, easing: "cubic-bezier(0.1, 0.7, 0.2, 1)", fill: "forwards" },
  );
}

const stay = () => leaving.splice(0).forEach((animation) => animation?.cancel());

export function startTrip(way: Way) {
  stay();
  trip = {
    way,
    started: performance.now(),
    before: new Set(preloads()),
  };
  if (!bar) return;
  // Login pages have no header; the bar then sits at the top of the screen.
  const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
  bar.style.top = `max(${Math.max(header, 0)}px, env(safe-area-inset-top))`;
  bar.style.transition = "none";
  bar.style.opacity = "1";
  draw(0.9, 2500, 0);
}

export const currentTrip = () => trip;

/** Given a trip, does nothing if another has started since. */
export function endTrip(only = trip) {
  if (only !== trip) return;
  trip = undefined;
  // Only matters if the old page is staying after all.
  stay();
  clearFlight(false);
  if (!bar) return;
  bar.style.transition = "opacity 200ms";
  bar.style.opacity = "0";
}

/** Waits for the new page's main pictures, which it asks the browser to preload. */
function pictures(before: Set<Element>) {
  return Promise.all(
    preloads()
      .filter((link) => !before.has(link))
      .map(
        (link) =>
          new Promise<unknown>((resolve) => {
            const picture = new Image();
            picture.onload = picture.onerror = resolve;
            picture.sizes = link.imageSizes;
            picture.srcset = link.imageSrcset;
            if (link.href) picture.src = link.href;
          }),
      ),
  );
}

/** The old page dims and starts to move. It never goes black, as the next one takes over from there. */
function leave({ way }: Trip) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const timing = { duration: FILL, easing: "ease-in", fill: "forwards" } as const;
  const page = document.querySelector("[data-page]");
  if (way === "in" || way === "out") {
    liftOff(true);
    leaving = [
      page?.animate({ opacity: 0, transform: `translateY(${way === "in" ? -12 : 12}px)` }, timing),
      document.querySelector(".site-header")?.animate({ opacity: 0 }, timing),
    ];
    return;
  }
  liftOff();
  // A picture on its way holds the eye, so the page around it only fades.
  const shift = inFlight() ? 0 : way === "back" ? 12 : -12;
  leaving = [page?.animate({ opacity: 0.25, transform: `translateX(${shift}px)` }, timing)];
}

async function fill(mine: Trip) {
  const { started, before } = mine;
  await wait(started + SHORTEST - performance.now());
  // By now every picture has been asked for, so none is missed.
  await Promise.race([pictures(before), wait(PICTURES)]);
  // Someone who tapped another link is watching that one's bar now.
  if (mine === trip) {
    draw(1, FILL);
    leave(mine);
  }
  await wait(FILL);
}

/** Put last in a page: holds it back, with the old page still showing, until the bar is full. */
export function HoldUntilFull() {
  const [ready] = useState(() => trip && (trip.ready ??= fill(trip)));
  if (ready) use(ready);
  return null;
}

export function ProgressBar() {
  return (
    <>
      <div aria-hidden className="flight-layer" ref={setFlightLayer} />
      <div
        aria-hidden
        className="progress-bar"
        ref={(element) => {
          bar = element;
        }}
      />
    </>
  );
}
