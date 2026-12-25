import type { ComponentType, ReactNode } from "react";
import type { Member } from "@/lib/auth";

export type Game = {
  /** Used in the URL: /games/<slug> */
  slug: string;
  name: string;
  summary: string;
  /** Decorative icon that fills a 100x100 viewBox, for a dark grey background. No shadow of its own. */
  Art: ComponentType<React.SVGProps<SVGSVGElement> & { "data-hero-art"?: string }>;
  /** Official logo for the game's own banner, replacing `Art` and the title there. Black on clear; shown in white. */
  logo?: string;
  /** Async, and awaited by the page, so the progress bar waits for its data. */
  Home: (props: { member: Member }) => Promise<ReactNode>;
  /** The game's own part of its admin page. Only shown to the admin; its actions must check that too. */
  Admin: () => Promise<ReactNode>;
};
