import type { Game } from "../types";
import { SmashArt } from "./art";
import { SmashHome } from "./home";

export const smash: Game = {
  slug: "smash",
  name: "Smash Ultimate",
  summary: "Mains, frame data and tutorials",
  color: "#f7b267",
  Art: SmashArt,
  Home: SmashHome,
};
