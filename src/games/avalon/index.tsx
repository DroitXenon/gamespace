import type { Game } from "../types";

function AvalonHome() {
  return <p className="max-w-prose text-muted">The phone host for in-person games comes after Smash.</p>;
}

export const avalon: Game = {
  slug: "avalon",
  name: "Avalon",
  summary: "Deals roles and runs votes on your phones",
  color: "#8fb8ff",
  Home: AvalonHome,
};
