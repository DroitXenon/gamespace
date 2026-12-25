import type { Game } from "../types";
import { HoldemArt } from "./art";
import { HoldemHome } from "./home";

export const holdem: Game = {
  slug: "holdem",
  name: "Texas Hold'em",
  summary: "Every hand, from best to worst",
  Art: HoldemArt,
  Home: HoldemHome,
  // Nothing to set beyond opening and closing the game, which every admin page has.
  Admin: async () => null,
};
