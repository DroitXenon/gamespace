import type { ComponentType } from "react";
import type { Member } from "@/lib/auth";

export type Game = {
  /** Used in the URL: /games/<slug> */
  slug: string;
  name: string;
  summary: string;
  /** Tile background; must contrast with the dark `ground` text colour. */
  color: string;
  Home: ComponentType<{ member: Member }>;
};
