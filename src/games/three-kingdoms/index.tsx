import type { Game } from "../types";
import { KingdomsArt } from "./art";
import { KingdomsHome } from "./home";

export const kingdoms: Game = {
  slug: "three-kingdoms",
  name: "War of the Three Kingdoms",
  summary: "Look up any hero's skills",
  Art: KingdomsArt,
  Home: KingdomsHome,
};
