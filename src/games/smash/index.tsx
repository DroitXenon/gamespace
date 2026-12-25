import type { Game } from "../types";
import { SmashArt } from "./art";
import { SmashHome } from "./home";
import { coverUrl } from "./portraits";

export const smash: Game = {
  slug: "smash",
  name: "Smash Ultimate",
  summary: "Mains, frame data and tutorials",
  Art: SmashArt,
  cover: coverUrl,
  Home: SmashHome,
};
