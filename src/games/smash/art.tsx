const SPARKS = [
  { x: 236, y: 40, size: 7 },
  { x: 384, y: 24, size: 6 },
  { x: 246, y: 128, size: 5 },
  { x: 388, y: 134, size: 7 },
];

/** A Smash Ball, glowing and ready to break. */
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
        <clipPath id="smash-round">
          <circle r="50" />
        </clipPath>
      </defs>
      <rect width="400" height="300" fill="url(#smash-sky)" />
      <g transform="translate(316 80)">
        <circle r="76" fill="#ffd98a" opacity=".3" />
        <circle r="64" fill="#fff3d6" opacity=".45" />
        <circle cx="7" cy="8" r="55" fill="#2b1023" opacity=".25" />
        <circle r="55" fill="#f2c94f" />
        <g clipPath="url(#smash-round)">
          <circle r="50" fill="url(#smash-ball)" />
          <path d="M-22-50h13V50h-13zM-50 10H50v13H-50z" fill="#fff4e4" />
          <path d="M-50-50H50V50A72 72 0 0 0-50-50z" fill="#fff" opacity=".12" />
        </g>
      </g>
      {SPARKS.map(({ x, y, size }) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${size})`}
          d="M0-1 .3-.3 1 0 .3.3 0 1-.3.3-1 0-.3-.3z"
          fill="#fff4e4"
        />
      ))}
    </svg>
  );
}
