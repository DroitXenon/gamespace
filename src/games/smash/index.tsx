import type { Game } from "../types";
import { SmashArt } from "./art";
import { SmashHome } from "./home";
import { SmashPoster } from "./poster";

export const smash: Game = {
  slug: "smash",
  name: "Smash Ultimate",
  summary: "Mains, frame data and tutorials",
  color: "#f7b267",
  Art: SmashArt,
  Poster: SmashPoster,
  cover:
    "https://assets.nintendo.com/image/upload/c_fill,w_1600/q_auto/f_jpg/store/software/switch/70010000012332/ac4d1fc9824876ce756406f0525d50c57ded4b2a666f6dfe40a6ac5c3563fad9",
  Home: SmashHome,
};
