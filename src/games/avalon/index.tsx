import type { Game } from "../types";
import { AvalonArt } from "./art";
import { AvalonHome } from "./home";

export const avalon: Game = {
  slug: "avalon",
  name: "Avalon",
  chineseName: "阿瓦隆",
  summary: "Deals roles and runs votes on your phones",
  Art: AvalonArt,
  Home: AvalonHome,
};
