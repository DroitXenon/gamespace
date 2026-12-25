"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useState, ViewTransition } from "react";
import { createPortal } from "react-dom";

/**
 * How the site moves. One rule: swiping back must never replay an entrance, because the phone has
 * already shown the page and it would blink. React skips page transitions then, and anything else
 * that starts hidden waits for `data-arrive`, `useChanged` or a tap. The CSS is in `globals.css`.
 */
let cameByLink = false;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    cameByLink = false;
  });
}
const readCameByLink = () => cameByLink;

const depth = (path: string) => path.split(/[?#]/)[0].split("/").filter(Boolean).length;

/** A thin bar along the top while the next page loads. */
function Loading() {
  const { pending } = useLinkStatus();
  return pending && createPortal(<span aria-hidden className="loading-bar" />, document.body);
}

/** A link inside the site. Going deeper slides one way and coming back slides the other. */
export function NavLink({
  href,
  children,
  ...rest
}: React.ComponentProps<typeof Link> & { href: string }) {
  const back = depth(href) < depth(usePathname());
  return (
    <Link
      href={href}
      transitionTypes={[back ? "nav-back" : "nav-forward"]}
      onNavigate={() => {
        cameByLink = true;
      }}
      {...rest}
    >
      {children}
      <Loading />
    </Link>
  );
}

let arrivals = 0;

const slide = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" };

/** Slides whatever a page shows. It belongs in the page, not a layout, which stays put. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  // Safari won't fade a page out under the name it just came in with, and leaves it solid on top of
  // the next one. So a page takes a new name as soon as it has arrived.
  const [name, setName] = useState<string>();
  return (
    <ViewTransition
      name={name}
      onEnter={() => setName(`page-${++arrivals}`)}
      enter={slide}
      exit={slide}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

/** Every page's `<main>`. */
export function Page(props: React.ComponentProps<"main">) {
  const [arrived] = useState(readCameByLink);
  return (
    <PageTransition>
      <main data-arrive={arrived ? "" : undefined} {...props} />
    </PageTransition>
  );
}

/** Something on two pages that turns into itself. A name may appear only once on each page. */
export function Morph({
  name,
  shape = "morph",
  children,
}: {
  name: string;
  /** `morph` crops to a rounded box, `morph-face` keeps the top; `morph-art` moves a drawing as it is. */
  shape?: "morph" | "morph-face" | "morph-art";
  children: React.ReactNode;
}) {
  return (
    <ViewTransition name={name} share={shape} default="none">
      {children}
    </ViewTransition>
  );
}

/** Whether a value has changed since this was first shown, so only news animates. */
export function useChanged(value: unknown) {
  const [first] = useState(value);
  return value !== first;
}
