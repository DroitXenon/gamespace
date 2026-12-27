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
      <defs>
        <clipPath id="party-cone">
          <path d="M28 35L65 72 11 95a5 5 0 01-6-6z" />
        </clipPath>
      </defs>
      <g clipPath="url(#party-cone)">
        <rect width="100" height="100" fill="#f2c94f" />
        <g stroke="#d8344a" strokeWidth="8">
          <path d="M14 48l38 38" />
          <path d="M4 64l32 32" />
        </g>
      </g>
      <ellipse cx="46.5" cy="53.5" rx="26" ry="9" transform="rotate(45 46.5 53.5)" fill="#8c2946" />
      <g fill="none" strokeWidth="5.5" strokeLinecap="round">
        <path d="M43 45c-6-10 6-14 1-24-2-5-6-7-9-8" stroke="#4aa8ff" />
        <path d="M50 50c4-14 14-8 18-20 2-7 0-12-2-16" stroke="#f0525f" />
        <path d="M56 57c10 6 14-6 24-1 5 2 7 6 8 9" stroke="#3fcf83" />
      </g>
      <g>
        <circle cx="52" cy="10" r="4.5" fill="#f2c94f" />
        <circle cx="91" cy="45" r="4.5" fill="#4aa8ff" />
        <circle cx="74" cy="78" r="4" fill="#f0525f" />
        <circle cx="19" cy="22" r="4" fill="#3fcf83" />
        <rect
          x="78"
          y="27"
          width="9"
          height="9"
          rx="1.5"
          transform="rotate(20 82 31)"
          fill="#fff4e4"
        />
        <rect
          x="82"
          y="8"
          width="9"
          height="9"
          rx="1.5"
          transform="rotate(40 86 12)"
          fill="#a77bff"
        />
        <rect
          x="88"
          y="80"
          width="8"
          height="8"
          rx="1.5"
          transform="rotate(25 92 84)"
          fill="#f2c94f"
        />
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
