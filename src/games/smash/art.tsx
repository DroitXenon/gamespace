/** Four pieces that meet at jagged cracks, each pushed away from the middle. */
const PIECES = [
  {
    id: "top",
    clip: "6,-4 0,-24 12,-38 6,-75 75,-75 75,-6 36,2 26,-12",
    move: "translate(9 -8) rotate(5)",
  },
  {
    id: "right",
    clip: "6,-4 26,-12 36,2 75,-6 75,75 24,75 6,32 14,18",
    move: "translate(5 4) rotate(2)",
  },
  {
    id: "bottom",
    clip: "6,-4 14,18 6,32 24,75 -75,75 -75,22 -28,0 -16,6",
    move: "translate(-1 4) rotate(-1)",
  },
  {
    id: "left",
    clip: "6,-4 -16,6 -28,0 -75,22 -75,-75 6,-75 12,-38 0,-24",
    move: "translate(-3 -2)",
  },
];

/** Angle and half-width of each beam of light, in degrees. */
const BEAMS = [
  [12, 5],
  [48, 7],
  [82, 4],
  [118, 7],
  [152, 5],
  [186, 8],
  [222, 5],
  [262, 7],
  [300, 5],
  [336, 8],
];

const SHARDS = [
  { d: "M0-7 5 3-4 5z", x: 234, y: 38, turn: 20, fill: "#4f8ff2" },
  { d: "M0-5 4 4-5 2z", x: 252, y: 22, turn: 70, fill: "#f2c94f" },
  { d: "M0-6 6 2-3 6z", x: 238, y: 116, turn: 140, fill: "#6a3fc4" },
  { d: "M0-4 4 3-4 3z", x: 222, y: 84, turn: 200, fill: "#fff4e4" },
  { d: "M0-6 5 4-5 4z", x: 388, y: 22, turn: 40, fill: "#6a3fc4" },
  { d: "M0-4 4 3-4 2z", x: 372, y: 12, turn: 110, fill: "#fff4e4" },
  { d: "M0-7 5 4-5 3z", x: 389, y: 134, turn: 170, fill: "#c8327a" },
  { d: "M0-5 4 3-4 4z", x: 270, y: 144, turn: 260, fill: "#f2c94f" },
];

function beam([angle, half]: number[]) {
  const length = 150;
  const point = (degrees: number) => {
    const radians = (degrees * Math.PI) / 180;
    // Rounded so that the server and the browser write the same digits.
    return `${(Math.cos(radians) * length).toFixed(1)} ${(Math.sin(radians) * length).toFixed(1)}`;
  };
  return `M0 0L${point(angle - half)}L${point(angle + half)}z`;
}

/** A Smash Ball at the moment it breaks open. */
export function SmashArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id="smash-sky" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ee5a3a" />
          <stop offset="1" stopColor="#f7b267" />
        </linearGradient>
        <linearGradient id="smash-ball" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f8ff2" />
          <stop offset=".5" stopColor="#6a3fc4" />
          <stop offset="1" stopColor="#c8327a" />
        </linearGradient>
        <radialGradient id="smash-light" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="145">
          <stop offset=".3" stopColor="#fff4e4" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff4e4" stopOpacity="0" />
        </radialGradient>
        <clipPath id="smash-round">
          <circle r="50" />
        </clipPath>
        {PIECES.map(({ id, clip }) => (
          <clipPath key={id} id={`smash-${id}`}>
            <polygon points={clip} />
          </clipPath>
        ))}
      </defs>
      <rect width="400" height="300" fill="url(#smash-sky)" />
      <g transform="translate(316 80)">
        <path d={BEAMS.map(beam).join("")} fill="url(#smash-light)" />
        <circle r="68" fill="#ffd98a" opacity=".45" />
        <circle r="53" fill="#ffe45c" />
        {PIECES.map(({ id, move }) => (
          <g key={id} transform={move}>
            <g clipPath={`url(#smash-${id})`}>
              <circle r="55" fill="#f2c94f" />
              <g clipPath="url(#smash-round)">
                <circle r="50" fill="url(#smash-ball)" />
                <path d="M-22-50h13V50h-13zM-50 10H50v13H-50z" fill="#fff4e4" />
              </g>
            </g>
          </g>
        ))}
      </g>
      {SHARDS.map(({ d, x, y, turn, fill }) => (
        <path
          key={x}
          d={d}
          fill={fill}
          transform={`translate(${x} ${y}) rotate(${turn}) scale(1.5)`}
        />
      ))}
    </svg>
  );
}
