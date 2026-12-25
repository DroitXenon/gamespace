import type { Game } from "./types";

type ArtProps = { className?: string };

const BANNERS = [
  { x: 262, y: 34, color: "#4574e6" },
  { x: 310, y: 14, color: "#d63c4a" },
  { x: 358, y: 34, color: "#f2c94f" },
];

/** The banners of the three kingdoms: Wei, Shu and Wu. */
function KingdomsArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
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

/** Pocket aces and a stack of chips. */
function HoldemArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <g transform="translate(50 50) scale(.68) translate(-311 -90)">
        <g transform="rotate(-12 290 80)">
          <rect x="256" y="30" width="66" height="94" rx="9" fill="#fff" />
          <path
            d="M289 52c9 13 22 18 22 30 0 11-14 14-19 5 0 6 2 10 5 13h-16c3-3 5-7 5-13-5 9-19 6-19-5 0-12 13-17 22-30Z"
            fill="#1b1430"
          />
        </g>
        <g transform="rotate(10 345 82)">
          <rect
            x="314"
            y="34"
            width="66"
            height="94"
            rx="9"
            fill="#fff"
            stroke="#1b1430"
            strokeOpacity=".2"
          />
          <path
            d="M347 106c-9-13-23-20-23-33 0-14 18-16 23-4 5-12 23-10 23 4 0 13-14 20-23 33Z"
            fill="#d8344a"
          />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(262 ${146 - i * 10})`}>
            <g className="art-hop" style={{ animationDelay: `${700 + i * 90}ms` }}>
              <ellipse rx="25" ry="9" cy="5" fill="#1b1430" />
              <ellipse rx="25" ry="9" fill={i === 1 ? "#fff4e4" : "#f2c94f"} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Shown on the main page, but not playable yet. Once built, a game moves to `registry.ts`. */
export const upcoming: Pick<Game, "slug" | "name" | "Art">[] = [
  { slug: "three-kingdoms", name: "War of the Three Kingdoms", Art: KingdomsArt },
  { slug: "holdem", name: "Texas Hold'em", Art: HoldemArt },
];
