import type { Game } from "../types";
import { ClocktowerArt } from "./art";
import { ClocktowerHome } from "./home";

export const clocktower: Game = {
  slug: "clocktower",
  name: "Blood on the Clocktower",
  summary: "Your private notebook, scripts and night order",
  color: "#ff8577",
  shade: "#d8344a",
  Art: ClocktowerArt,
  Home: ClocktowerHome,
};
