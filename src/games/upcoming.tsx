import type { Game } from "./types";

type ArtProps = { className?: string };

const BANNERS = [
  { x: 262, y: 34, color: "#2f5fd0" },
  { x: 310, y: 14, color: "#c8323f" },
  { x: 358, y: 34, color: "#f2c94f" },
];

/** The banners of the three kingdoms: Wei, Shu and Wu. */
function KingdomsArt({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden
      className={className}
    >
      <path d="M150 300c40-70 80-100 130-112s90-30 120-60v172z" fill="#57b389" />
      {BANNERS.map(({ x, y, color }) => (
        <g key={x}>
          <rect x={x - 2} y={y - 6} width="4" height="108" rx="2" fill="#12231c" />
          <rect x={x - 21} y={y} width="42" height="5" rx="2.5" fill="#12231c" />
          <path d={`M${x - 18} ${y + 5}h36v78l-18-14-18 14z`} fill={color} />
          <circle cx={x} cy={y + 34} r="9" fill="#fff4e4" />
        </g>
      ))}
    </svg>
  );
}

/** Pocket aces and a stack of chips. */
function HoldemArt({ className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden
      className={className}
    >
      <circle cx="350" cy="60" r="150" fill="#a98bf0" />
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
          <ellipse rx="25" ry="9" cy="5" fill="#1b1430" />
          <ellipse rx="25" ry="9" fill={i === 1 ? "#fff4e4" : "#f2c94f"} />
        </g>
      ))}
    </svg>
  );
}

/** Shown on the main page, but not playable yet. Once built, a game moves to `registry.ts`. */
export const upcoming: Pick<Game, "slug" | "name" | "color" | "Art">[] = [
  { slug: "three-kingdoms", name: "War of the Three Kingdoms", color: "#7fd1a5", Art: KingdomsArt },
  { slug: "holdem", name: "Texas Hold'em", color: "#c3adff", Art: HoldemArt },
];
