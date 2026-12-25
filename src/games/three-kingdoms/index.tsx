import type { Game } from "../types";
import { KingdomsAdmin } from "./admin";
import { KingdomsArt } from "./art";
import { KingdomsHome } from "./home";

export const kingdoms: Game = {
  slug: "three-kingdoms",
  name: "War of the Three Kingdoms",
  summary: "Hero skills and distances for your table",
  Art: KingdomsArt,
  Home: KingdomsHome,
  Admin: KingdomsAdmin,
};
