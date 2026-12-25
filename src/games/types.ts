import type { ComponentType, ReactNode } from "react";
import type { Member } from "@/lib/auth";

export type Game = {
  /** Used in the URL: /games/<slug> */
  slug: string;
  name: string;
  /** For a game whose pages are in Chinese: its name there. The main page uses `name`. */
  chineseName?: string;
  summary: string;
  /** Decorative icon that fills a 100x100 viewBox, for a dark grey background. No shadow of its own. */
  Art: ComponentType<{ className?: string }>;
  /** Official 16:9 cover for the game's own page, replacing `Art` there. It must already show the game's name. */
  cover?: string;
  /** Async, and awaited by the page, so the progress bar waits for its data. */
  Home: (props: { member: Member }) => Promise<ReactNode>;
};
