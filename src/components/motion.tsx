"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useFormStatus } from "react-dom";
import { chooseHero, clearFlight, inFlight, land } from "./flight";
import { currentTrip, endTrip, HoldUntilFull, startTrip, type Way } from "./progress";

/**
 * How the site moves. One rule: swiping back must never replay an entrance, because the phone has
 * already shown the page and it would blink. So anything that starts hidden waits for a tapped
 * link (`data-arrive`), `useChanged`, `useNews`, `Late` or a tap. The CSS is in `globals.css`.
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

/** Clears the bar once the work is done, whichever page it led to, or none. */
function useTripEnd(pending: boolean) {
  useEffect(() => {
    if (!pending) return;
    const mine = currentTrip();
    return () => endTrip(mine);
  }, [pending]);
}

function Arrival() {
  useTripEnd(useLinkStatus().pending);
  return null;
}

/**
 * For anything but a link that ends on another page, such as a form whose server action redirects.
 * Call what it returns as the work starts, so the pages change the way they do for a link. If the
 * work fails and the page stays, the bar just fades.
 */
export function useTrip(pending: boolean) {
  useTripEnd(pending);
  return useCallback((way: Way) => {
    returning = false;
    clearFlight();
    startTrip(way);
  }, []);
}

/** A form with nothing to fill in, whose action always leads to another page. */
export function TripForm(props: {
  action: () => Promise<void>;
  way: Way;
  children: React.ReactNode;
}) {
  return (
    <form action={props.action}>
      <TripFields way={props.way}>{props.children}</TripFields>
    </form>
  );
}

function TripFields({ way, children }: { way: Way; children: React.ReactNode }) {
  const start = useTrip(useFormStatus().pending);
  return (
    <div
      className="contents"
      onClick={(event) => {
        if ((event.target as Element).closest("button")) start(way);
      }}
    >
      {children}
    </div>
  );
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
        startTrip(back ? "back" : "forward");
      }}
      {...rest}
    >
      {children}
      <Arrival />
    </Link>
  );
}

/** Whether the page is already up, so that whatever appears now is news. */
const Settled = createContext<() => boolean>(() => false);

/** Put round something that moves in as a whole, so that each `Late` inside does not move as well. */
export function Together({ children }: { children: React.ReactNode }) {
  const up = useRef(false);
  useEffect(() => {
    up.current = true;
  }, []);
  const isUp = useCallback(() => up.current, []);
  return <Settled value={isUp}>{children}</Settled>;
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
    if (arrived) window.scrollTo(0, arrived === "back" && returning ? (places.get(here) ?? 0) : 0);
    if (arrived) land(arrived === "back");
  }, [arrived, here]);
  return (
    <Tag data-page data-arrive={arrived && carried ? "carried" : arrived} {...rest}>
      <Together>{children}</Together>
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

/** Something that comes and goes, or joins a list. It moves in unless it was there from the start. */
export function Late({
  as: Tag = "div",
  how = "rise",
  className = "",
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "li" | "span" | "p";
  how?: "rise" | "pop" | "stroke";
}) {
  const isUp = use(Settled);
  const [late] = useState(isUp);
  return <Tag className={`${className} ${late ? how : ""}`} {...rest} />;
}

const MOVES = {
  rise: { opacity: [0, 1], transform: ["translateY(10px)", "none"] },
  pop: { transform: ["scale(0.8)", "scale(1.08)", "none"] },
};

/** The parts laid out one below another, looking through wrappers that have no box of their own. */
const partsOf = (box: Element): HTMLElement[] =>
  [...box.children].flatMap((part) => {
    if (!(part instanceof HTMLElement)) return [];
    const { display, position } = getComputedStyle(part);
    if (display === "contents") return partsOf(part);
    // Whatever sticks to an edge, or lies on top, does not move with its neighbours.
    return ["sticky", "fixed"].includes(position) || display === "none" ? [] : [part];
  });

const GLIDE_MS = 450;

/**
 * When something on a page comes, goes or changes height, everything below it glides to its new
 * place instead of jumping. Returns a ref for any element that sits directly in the page.
 *
 * It sets `translate` frame by frame: with `animate()`, Safari's engine now and then showed a
 * finished glide at its starting place again for one frame.
 */
export function useGlide<T extends HTMLElement>() {
  const element = useRef<T>(null);
  useEffect(() => {
    const page = element.current?.parentElement;
    if (!page) return;
    const glides = new Map<HTMLElement, { from: number; since: number; at: number }>();
    let frame = 0;
    const place = (part: HTMLElement, y: number) => {
      part.style.translate = y === 0 ? "" : `0 ${y.toFixed(2)}px`;
    };
    const step = (now: number) => {
      for (const [part, glide] of glides) {
        const left = 1 - Math.min(Math.max(now - glide.since, 0) / GLIDE_MS, 1);
        glide.at = glide.from * left ** 3;
        place(part, glide.at);
        if (left === 0) glides.delete(part);
      }
      frame = glides.size > 0 ? requestAnimationFrame(step) : 0;
    };
    // Counted from the page's own top, which `offsetTop` does only while the page is animating in.
    const topOf = (part: HTMLElement) =>
      part.offsetTop - (part.offsetParent === page ? 0 : page.offsetTop);
    const measure = () => new Map(partsOf(page).map((part) => [part, topOf(part)]));
    let tops = measure();
    let width = window.innerWidth;
    // A `Fold` carries what is below it along as it opens, so there is nothing to glide.
    let folding = 0;
    const isFold = (event: Event) => (event.target as Element).matches("[data-fold]");
    const foldStarts = (event: Event) => {
      if (isFold(event)) folding++;
    };
    const foldEnds = (event: Event) => {
      if (!isFold(event)) return;
      folding = Math.max(folding - 1, 0);
      tops = measure();
    };
    page.addEventListener("transitionrun", foldStarts);
    page.addEventListener("transitionend", foldEnds);
    page.addEventListener("transitioncancel", foldEnds);
    // Runs before the change is painted, so the jump is never seen.
    const watch = new MutationObserver(() => {
      const before = tops;
      const turned = width !== window.innerWidth;
      tops = measure();
      width = window.innerWidth;
      if (turned || folding > 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
      for (const [part, top] of tops) {
        const by = (before.get(part) ?? top) - top;
        if (by === 0) continue;
        // A second change halfway carries on from where things are.
        const from = by + (glides.get(part)?.at ?? 0);
        glides.set(part, { from, since: performance.now(), at: from });
        place(part, from);
      }
      if (glides.size > 0 && frame === 0) frame = requestAnimationFrame(step);
    });
    watch.observe(page, { childList: true, subtree: true, characterData: true });
    return () => {
      watch.disconnect();
      page.removeEventListener("transitionrun", foldStarts);
      page.removeEventListener("transitionend", foldEnds);
      page.removeEventListener("transitioncancel", foldEnds);
      cancelAnimationFrame(frame);
      for (const part of glides.keys()) place(part, 0);
    };
  }, []);
  return element;
}

/** Moves an element that stays in place each time `news` changes, but not when first shown. */
export function useNews<T extends Element>(news: unknown, how: keyof typeof MOVES = "rise") {
  const element = useRef<T>(null);
  const last = useRef(news);
  useLayoutEffect(() => {
    if (last.current === news) return;
    last.current = news;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.current?.animate(MOVES[how], {
      duration: 320,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "backwards",
    });
  }, [news, how]);
  return element;
}
