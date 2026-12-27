import { games } from "./registry";
import type { Game } from "./types";

type Playable = Pick<Game, "slug" | "name" | "Art">;

/** A handheld console with a controller on each side. */
function SwitchArt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <g transform="rotate(-8 50 50)">
        <path d="M24 24v52H15A13 13 0 012 63V37a13 13 0 0113-13z" fill="#4aa8ff" />
        <path d="M76 24h9a13 13 0 0113 13v26a13 13 0 01-13 13h-9z" fill="#f0525f" />
        <rect x="24" y="24" width="52" height="52" fill="#1b1430" />
        <rect x="28" y="30" width="44" height="40" rx="2" fill="#fff4e4" />
        <path d="M28 58l12-11 10 8 9-13 13 14v12a2 2 0 01-2 2H30a2 2 0 01-2-2z" fill="#3fae6a" />
        <circle cx="38" cy="39" r="4.5" fill="#f2c94f" />
        <circle cx="13" cy="39" r="6" fill="#1b1430" />
        <circle cx="87" cy="59" r="6" fill="#1b1430" />
        <g fill="#fff4e4">
          <circle cx="13" cy="54" r="2.2" />
          <circle cx="13" cy="64" r="2.2" />
          <circle cx="8" cy="59" r="2.2" />
          <circle cx="18" cy="59" r="2.2" />
          <circle cx="87" cy="33" r="2.2" />
          <circle cx="87" cy="43" r="2.2" />
          <circle cx="82" cy="38" r="2.2" />
          <circle cx="92" cy="38" r="2.2" />
        </g>
      </g>
    </svg>
  );
}

const SQUARES = ["#d8344a", "#f2c94f", "#3fae6a", "#4aa8ff"];
/** The squares around the edge of a board of 5 by 5, clockwise. */
const PATH = Array.from({ length: 16 }, (_, i) => {
  const along = i % 4;
  return [
    [along, 0],
    [4, along],
    [4 - along, 4],
    [0, 4 - along],
  ][Math.floor(i / 4)];
});

/** A board with a path around it, a playing piece and a die. */
function BoardArt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <g transform="rotate(-8 50 50)">
        <rect x="9" y="13" width="80" height="80" rx="7" fill="#fff4e4" />
        {PATH.map(([x, y], i) => (
          <rect
            key={i}
            x={13.5 + x * 14.4}
            y={17.5 + y * 14.4}
            width="13.4"
            height="13.4"
            rx="2"
            fill={SQUARES[i % 4]}
          />
        ))}
      </g>
      <path
        d="M40 78c0-6 7-8 8-22h-4a2.5 2.5 0 010-5h3a12 12 0 1114 0h3a2.5 2.5 0 010 5h-4c1 14 8 16 8 22a3 3 0 01-3 3H43a3 3 0 01-3-3z"
        fill="#7b4fe0"
        stroke="#1b1430"
        strokeWidth="2.5"
      />
      <g transform="translate(83 78) rotate(12)">
        <rect
          x="-14"
          y="-14"
          width="28"
          height="28"
          rx="6"
          fill="#fff"
          stroke="#1b1430"
          strokeWidth="2.5"
        />
        <g fill="#1b1430">
          <circle cx="-6" cy="-6" r="2.7" />
          <circle r="2.7" />
          <circle cx="6" cy="6" r="2.7" />
        </g>
      </g>
    </svg>
  );
}

/**
 * What a game night can offer: the site's games, and two kinds of game that have no page here.
 * Game nights save the slugs, so never rename one.
 */
export const playable: Playable[] = [
  ...games,
  { slug: "switch-games", name: "Switch Games", Art: SwitchArt },
  { slug: "board-game", name: "Board Game", Art: BoardArt },
];

export const findPlayable = (slug: string) => playable.find((game) => game.slug === slug);
