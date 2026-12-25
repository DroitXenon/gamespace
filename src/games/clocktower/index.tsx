import type { Game } from "../types";
import { ClocktowerAdmin } from "./admin";
import { ClocktowerArt } from "./art";
import { ClocktowerHome } from "./home";

export const clocktower: Game = {
  slug: "clocktower",
  name: "Blood on the Clocktower",
  summary: "Your private notebook, scripts and night order",
  Art: ClocktowerArt,
  Home: ClocktowerHome,
  Admin: ClocktowerAdmin,
};
