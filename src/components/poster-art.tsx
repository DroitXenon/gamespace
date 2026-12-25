import type { Game } from "@/games/types";

/**
 * A poster's colour fade and its icon. Every icon fills the same square frame, so passing the
 * same `icon` classes (position and size) makes them match.
 */
export function PosterArt({
  game: { color, shade, Art },
  icon,
}: {
  game: Pick<Game, "color" | "shade" | "Art">;
  icon: string;
}) {
  return (
    <div
      aria-hidden
      className="absolute inset-0"
      style={{ backgroundImage: `linear-gradient(to top right, ${color}, ${shade})` }}
    >
      <Art
        className={`absolute overflow-visible drop-shadow-[0.2rem_0.3rem_0_rgb(11_11_18/0.22)] ${icon}`}
      />
    </div>
  );
}
