import type { ComponentType } from "react";
import type { Member } from "@/lib/auth";

export type Game = {
  /** Used in the URL: /games/<slug> */
  slug: string;
  name: string;
  summary: string;
  /** Poster background; must contrast with the dark `on-art` text colour. */
  color: string;
  /** The colour the poster fades to, towards the top right. */
  shade: string;
  /** Decorative icon that fills a 100x100 viewBox, with no background or shadow of its own. */
  Art: ComponentType<{ className?: string }>;
  /** Official 16:9 cover for the game's own page, replacing `Art` there. It must already show the game's name. */
  cover?: string;
  Home: ComponentType<{ member: Member }>;
};
