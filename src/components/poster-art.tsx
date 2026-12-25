import { Morph } from "@/components/motion";
import type { Game } from "@/games/types";

/** The dark grey every poster and banner shares; the icons bring the colour. */
export const posterGrey = "bg-linear-to-tr from-poster to-poster-light";

/** A poster's icon. Each one fills the same square frame, so the same `icon` classes make them match. */
export function PosterArt({
  game: { slug, Art },
  icon,
}: {
  game: Pick<Game, "slug" | "Art">;
  icon: string;
}) {
  return (
    <Morph name={`art-${slug}`} shape="morph-art">
      <Art
        className={`absolute overflow-visible drop-shadow-[0.2rem_0.3rem_0_rgb(0_0_0/0.28)] ${icon}`}
      />
    </Morph>
  );
}
