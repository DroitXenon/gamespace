import type { Game } from "../types";
import { SmashArt } from "./art";

function SmashHome() {
  return <p className="max-w-prose text-lg text-muted">Mains, frame data and tutorials are being built next.</p>;
}

export const smash: Game = {
  slug: "smash",
  name: "Smash Ultimate",
  summary: "Mains, frame data and tutorials",
  color: "#f7b267",
  Art: SmashArt,
  Home: SmashHome,
};
