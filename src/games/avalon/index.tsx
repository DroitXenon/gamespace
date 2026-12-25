import type { Game } from "../types";
import { AvalonAdmin } from "./admin";
import { AvalonArt } from "./art";
import { AvalonHome } from "./home";

export const avalon: Game = {
  slug: "avalon",
  name: "Avalon",
  summary: "Deals roles and runs votes on your phones",
  Art: AvalonArt,
  Home: AvalonHome,
  Admin: AvalonAdmin,
};
