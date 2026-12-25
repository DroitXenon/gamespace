const BODY =
  "M-44-36C-20-42 20-42 44-36 66-34 76-14 78 10 80 38 74 60 62 60 50 60 46 44 35 34 20 28-20 28-35 34-46 44-50 60-62 60-74 60-80 38-78 10-76-14-66-34-44-36z";

/** A GameCube controller, the classic way to play. */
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
        <linearGradient id="smash-pad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a2a8c" />
          <stop offset="1" stopColor="#23114d" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#smash-sky)" />
      <g transform="translate(302 78) rotate(-8)">
        <path d="M0-36C0-56 16-60 14-96" fill="none" stroke="#1b0d36" strokeWidth="5" />
        <path d={BODY} transform="translate(8 9)" fill="#1b0d36" opacity=".25" />
        <rect x="-62" y="-45" width="36" height="20" rx="9" fill="#f2c94f" />
        <rect x="26" y="-45" width="36" height="20" rx="9" fill="#f2c94f" />
        <path d={BODY} fill="url(#smash-pad)" />
        {/* Control stick and directional pad. */}
        <circle cx="-47" cy="-6" r="19" fill="#1b0d36" />
        <circle cx="-47" cy="-6" r="13" fill="#fff4e4" />
        <circle cx="-47" cy="-6" r="7.5" fill="#d9cfe8" />
        <path d="M-25 4h7v6h6v7h-6v6h-7v-6h-6v-7h6z" fill="#fff4e4" />
        <circle cy="-8" r="4" fill="#fff4e4" />
        {/* C-stick, then the A, B, X and Y buttons. */}
        <circle cx="21" cy="13" r="12" fill="#1b0d36" />
        <circle cx="21" cy="13" r="8" fill="#f2c94f" />
        <circle cx="48" cy="-8" r="11" fill="#3fbf7f" />
        <circle cx="31" cy="-6" r="5" fill="#e4404f" />
        <rect
          x="62"
          y="-17"
          width="8"
          height="18"
          rx="4"
          transform="rotate(-10 66 -8)"
          fill="#fff4e4"
        />
        <rect
          x="35"
          y="-29"
          width="18"
          height="8"
          rx="4"
          transform="rotate(-8 44 -25)"
          fill="#fff4e4"
        />
      </g>
    </svg>
  );
}
