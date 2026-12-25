import type { Game } from "../types";

function SmashHome() {
  return <p className="max-w-prose text-muted">Mains, frame data and tutorials are being built next.</p>;
}

export const smash: Game = {
  slug: "smash",
  name: "Smash Ultimate",
  summary: "Mains, frame data and tutorials",
  color: "#ff7a59",
  Home: SmashHome,
};
