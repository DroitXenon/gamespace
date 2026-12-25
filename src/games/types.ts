import type { ComponentType } from "react";
import type { Member } from "@/lib/auth";

export type Game = {
  /** Used in the URL: /games/<slug> */
  slug: string;
  name: string;
  summary: string;
  /** Poster background; must contrast with the dark `on-art` text colour. */
  color: string;
  /** Decorative SVG that fills its box. Keep the bottom-left calm: the title sits there. */
  Art: ComponentType<{ className?: string }>;
  /** Fills the full-width poster on the main page, replacing `Art` there. */
  Poster?: ComponentType;
  /** Official 16:9 cover for the game's own page, replacing `Art` there. It must already show the game's name. */
  cover?: string;
  Home: ComponentType<{ member: Member }>;
};
