import type { Game } from "./types";

type ArtProps = React.SVGProps<SVGSVGElement>;

const BANNERS = [
  { x: 262, y: 34, color: "#4574e6" },
  { x: 310, y: 14, color: "#d63c4a" },
  { x: 358, y: 34, color: "#f2c94f" },
];

/** The banners of the three kingdoms: Wei, Shu and Wu. */
function KingdomsArt(props: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <g transform="translate(50 50) scale(.7) translate(-310 -72)">
        {BANNERS.map(({ x, y, color }) => (
          <g key={x} className="art-sway" style={{ transformOrigin: `${x}px ${y}px` }}>
            <rect x={x - 2} y={y - 6} width="4" height="108" rx="2" fill="#c79a2b" />
            <rect x={x - 21} y={y} width="42" height="5" rx="2.5" fill="#c79a2b" />
            <path d={`M${x - 18} ${y + 5}h36v78l-18-14-18 14z`} fill={color} />
            <circle cx={x} cy={y + 34} r="9" fill="#fff4e4" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Shown on the main page, but not playable yet. Once built, a game moves to `registry.ts`. */
export const upcoming: Pick<Game, "slug" | "name" | "Art">[] = [
  { slug: "three-kingdoms", name: "War of the Three Kingdoms", Art: KingdomsArt },
];
