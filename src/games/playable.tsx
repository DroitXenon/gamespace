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
        <rect x="23" y="21" width="54" height="58" rx="2" fill="#120d20" />
        <rect x="28" y="27" width="44" height="46" rx="3" fill="#30294f" />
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

/** A party popper going off. */
function PartyArt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <path d="M27 31L69 73 12 96a6 6 0 01-8-8z" fill="#f2c94f" />
      <ellipse cx="48" cy="52" rx="29.5" ry="10" transform="rotate(45 48 52)" fill="#d8344a" />
      <path
        d="M53 47c3-14 17-9 21-24"
        fill="none"
        stroke="#fff4e4"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="49" cy="14" r="7" fill="#4aa8ff" />
      <circle cx="87" cy="50" r="7" fill="#3fcf83" />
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
