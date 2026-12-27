import { games } from "./registry";
import type { Game } from "./types";

type Playable = Pick<Game, "slug" | "name" | "Art">;

/** A handheld console with a controller on each side. */
function SwitchArt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <g transform="rotate(-8 50 50)">
        <path d="M24 21v58H16A15 15 0 011 64V36a15 15 0 0115-15z" fill="#4aa8ff" />
        <path d="M76 21h8a15 15 0 0115 15v28a15 15 0 01-15 15h-8z" fill="#f0525f" />
        <rect x="23" y="21" width="54" height="58" rx="2" fill="#fff4e4" />
        <rect x="28" y="27" width="44" height="46" rx="3" fill="#2b2250" />
        <circle cx="12.5" cy="38" r="6.5" fill="#1b1430" />
        <circle cx="87.5" cy="60" r="6.5" fill="#1b1430" />
        <g fill="#fff4e4">
          <circle cx="12.5" cy="38" r="2.5" />
          <circle cx="87.5" cy="60" r="2.5" />
          <circle cx="12.5" cy="54" r="2.6" />
          <circle cx="12.5" cy="66" r="2.6" />
          <circle cx="6.5" cy="60" r="2.6" />
          <circle cx="18.5" cy="60" r="2.6" />
          <circle cx="87.5" cy="32" r="2.6" />
          <circle cx="87.5" cy="44" r="2.6" />
          <circle cx="81.5" cy="38" r="2.6" />
          <circle cx="93.5" cy="38" r="2.6" />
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
function PartyArt(props: React.SVGProps<SVGSVGElement>) {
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
  { slug: "party-games", name: "Party Games", Art: PartyArt },
];

export const findPlayable = (slug: string) => playable.find((game) => game.slug === slug);
