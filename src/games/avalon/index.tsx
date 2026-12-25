import type { Game } from "../types";
import { AvalonArt } from "./art";
import { AvalonHome } from "./home";

export const avalon: Game = {
  slug: "avalon",
  name: "Avalon",
  summary: "Deals roles and runs votes on your phones",
  color: "#9fd0ff",
  Art: AvalonArt,
  Home: AvalonHome,
};
