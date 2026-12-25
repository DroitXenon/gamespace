import type { Game } from "@/games/types";

/** The dark grey every poster and banner shares; the icons bring the colour. */
export const posterGrey = "bg-linear-to-tr from-poster to-poster-light";

/** A poster's icon. Each one fills the same square frame, so the same `icon` classes make them match. */
export function PosterArt({ game: { Art }, icon }: { game: Pick<Game, "Art">; icon: string }) {
  return (
    <Art
      data-hero-art=""
      className={`absolute overflow-visible drop-shadow-[0.2rem_0.3rem_0_rgb(0_0_0/0.28)] ${icon}`}
    />
  );
}
