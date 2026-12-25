import type { Game } from "../types";
import { AvalonArt } from "./art";

function AvalonHome() {
  return <p className="max-w-prose text-lg text-muted">The phone host for in-person games comes after Smash.</p>;
}

export const avalon: Game = {
  slug: "avalon",
  name: "Avalon",
  summary: "Deals roles and runs votes on your phones",
  color: "#9fd0ff",
  Art: AvalonArt,
  Home: AvalonHome,
};
