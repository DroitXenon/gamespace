"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chooseHero, clearFlight, inFlight, land } from "./flight";
import { currentTrip, endTrip, HoldUntilFull, startTrip } from "./progress";

/**
 * How the site moves. One rule: swiping back must never replay an entrance, because the phone has
 * already shown the page and it would blink. So anything that starts hidden waits for a tapped
 * link (`data-arrive`), `useChanged` or a tap. The CSS is in `globals.css`.
 *
 * Pages move with plain CSS. The browser's view transitions photograph the whole page and stop the
 * screen while its pictures load, which lags on phones.
 */

/** Where each page was scrolled to, and what was typed or picked there. */
const places = new Map<string, number>();
const remembered = new Map<string, unknown>();
let returning = false;

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    returning = true;
    clearFlight();
    endTrip();
  });
}

/** The profile opens from the name in the header, so on any page: "Back" there returns to that page. */
const PROFILE = "/me";
let beforeProfile = "/";
export const useBeforeProfile = () => useState(() => beforeProfile)[0];

const isBack = (here: string, href: string) =>
  href !== PROFILE && (here === PROFILE || depth(href) < depth(here));

const depth = (path: string) => path.split(/[?#]/)[0].split("/").filter(Boolean).length;

/** Clears the bar once the link has done its work, whichever page it led to. */
function Arrival() {
  const { pending } = useLinkStatus();
  useEffect(() => {
    if (!pending) return;
    const mine = currentTrip();
    return () => endTrip(mine);
  }, [pending]);
  return null;
}

/** A link inside the site. Going back returns to where that page was scrolled to. */
export function NavLink({
  href,
  children,
  ...rest
}: React.ComponentProps<typeof Link> & { href: string }) {
  const here = usePathname();
  const link = useRef<HTMLAnchorElement>(null);
  const back = isBack(here, href);
  return (
    <Link
      ref={link}
      href={href}
      scroll={!back}
      onNavigate={() => {
        if (href === here) return;
        places.set(here, window.scrollY);
        if (href === PROFILE) beforeProfile = here;
        returning = back;
        if (link.current) chooseHero(link.current, back);
        startTrip(back);
      }}
      {...rest}
    >
      {children}
      <Arrival />
    </Link>
  );
}

/** Every page's outer element: a `<main>`, unless its layout already has one. */
export function Page({
  as: Tag = "main",
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement> & { as?: "main" | "div" }) {
  const here = usePathname();
  const [arrived] = useState(() => currentTrip()?.way);
  const [carried] = useState(inFlight);
  // Before the page is first drawn, so it never shows its top on the way.
  useLayoutEffect(() => {
    if (arrived) window.scrollTo(0, arrived === "back" ? (places.get(here) ?? 0) : 0);
    if (arrived) land(arrived === "back");
  }, [arrived, here]);
  return (
    <Tag data-page data-arrive={arrived && carried ? "carried" : arrived} {...rest}>
      {children}
      <HoldUntilFull />
    </Tag>
  );
}

const recall = <T,>(key: string, initial: T) =>
  returning && remembered.has(key) ? (remembered.get(key) as T) : initial;

/** State that is still there after going back to the page, but starts fresh otherwise. */
export function useRemembered<T>(key: string, initial: T) {
  const [value, setValue] = useState(() => recall(key, initial));
  useEffect(() => {
    remembered.set(key, value);
  }, [key, value]);
  return [value, setValue] as const;
}

/** Whether a value has changed since this was first shown, so only news animates. */
export function useChanged(value: unknown) {
  const [first] = useState(value);
  return value !== first;
}
