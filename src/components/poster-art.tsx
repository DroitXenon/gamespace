import type { Game } from "@/games/types";

/** The dark grey every poster and banner shares; the icons bring the colour. */
const posterGrey = "bg-linear-to-tr from-poster to-poster-light";

/** The card itself, kept apart from what is on it so it can fly to the next page; see `flight.ts`. */
export function PosterCard({ className = "rounded-2xl" }: { className?: string }) {
  return (
    <span data-hero-box aria-hidden className={`absolute inset-0 ${posterGrey} ${className}`} />
  );
}

/** A poster's icon. Each one fills the same square frame, so the same `icon` classes make them match. */
export function PosterArt({ game: { Art }, icon }: { game: Pick<Game, "Art">; icon: string }) {
  return (
    <Art
      data-hero-art=""
      className={`absolute overflow-visible drop-shadow-[0.2rem_0.3rem_0_rgb(0_0_0/0.28)] ${icon}`}
    />
  );
}
