import type { Game } from "../types";
import { SmashArt } from "./art";
import { SmashHome } from "./home";
import { coverUrl } from "./portraits";

export const smash: Game = {
  slug: "smash",
  name: "Smash Ultimate",
  chineseName: "任天堂明星大乱斗 特别版",
  summary: "Mains, frame data and tutorials",
  Art: SmashArt,
  cover: coverUrl,
  Home: SmashHome,
};
