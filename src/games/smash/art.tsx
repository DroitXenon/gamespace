/** Tapered streaks of light: angle and distance from the middle. */
const TRAILS = [
  { turn: 0, size: 1, fill: "#fff3d6" },
  { turn: 180, size: 1, fill: "#fff3d6" },
  { turn: 62, size: 1.13, fill: "#ffd166" },
  { turn: 242, size: 1.13, fill: "#ffd166" },
];

/** A Smash Ball: a glowing glass orb with light sweeping around it. */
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
        <radialGradient id="smash-orb" cx=".34" cy=".28" r=".85">
          <stop offset="0" stopColor="#7fe3f5" />
          <stop offset=".32" stopColor="#3f7df0" />
          <stop offset=".62" stopColor="#6b35c9" />
          <stop offset="1" stopColor="#e0318c" />
        </radialGradient>
        <radialGradient id="smash-glow">
          <stop offset=".5" stopColor="#fff3d6" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
        </radialGradient>
        <clipPath id="smash-round">
          <circle r="52" />
        </clipPath>
      </defs>
      <rect width="400" height="300" fill="url(#smash-sky)" />
      <g transform="translate(314 80)">
        <circle r="98" fill="url(#smash-glow)" />
        {TRAILS.map(({ turn, size, fill }) => (
          <path
            key={turn}
            d="M-62 24A66.5 66.5 0 0 1 24-62 74 74 0 0 0-62 24z"
            fill={fill}
            transform={`rotate(${turn}) scale(${size})`}
          />
        ))}
        <g clipPath="url(#smash-round)">
          <circle r="52" fill="url(#smash-orb)" />
          {/* Light caught on the far edge of the glass. */}
          <path d="M50 12A51 51 0 0 1 4 51 58 58 0 0 0 50 12z" fill="#ffc46b" />
          {/* The cross bends with the ball's surface. */}
          <path d="M-13-54Q-33 0-13 54L1 54Q-15 0 1-54z" fill="#fff" />
          <path d="M-54 8Q0 27 54 8L54 20Q0 43-54 20z" fill="#fff" />
          <path d="M-43-14A45 45 0 0 1-24-38Q-27-24-43-14z" fill="#fff" opacity=".85" />
          <ellipse
            cx="17"
            cy="-37"
            rx="8"
            ry="4"
            transform="rotate(24 17 -37)"
            fill="#fff"
            opacity=".8"
          />
        </g>
      </g>
    </svg>
  );
}
