const BODY =
  "M-44-36C-20-42 20-42 44-36 66-34 76-14 78 10 80 38 74 60 62 60 50 60 46 44 35 34 20 28-20 28-35 34-46 44-50 60-62 60-74 60-80 38-78 10-76-14-66-34-44-36z";

/** A GameCube controller, the classic way to play. */
export function SmashArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <defs>
        <linearGradient id="smash-pad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8463e6" />
          <stop offset="1" stopColor="#4b2f9e" />
        </linearGradient>
      </defs>

      <g transform="translate(50 50) rotate(-8) scale(.65)">
        <path d="M0-36C0-60 16-70 14-170" fill="none" stroke="#8b8b97" strokeWidth="5" />
        <rect x="-62" y="-45" width="36" height="20" rx="9" fill="#f2c94f" />
        <rect x="26" y="-45" width="36" height="20" rx="9" fill="#f2c94f" />
        <path d={BODY} fill="url(#smash-pad)" />
        {/* Control stick and directional pad. */}
        <circle cx="-47" cy="-6" r="19" fill="#1b0d36" />
        <g className="art-stick">
          <circle cx="-47" cy="-6" r="13" fill="#fff4e4" />
          <circle cx="-47" cy="-6" r="7.5" fill="#d9cfe8" />
        </g>
        <path d="M-25 4h7v6h6v7h-6v6h-7v-6h-6v-7h6z" fill="#fff4e4" />
        <circle cy="-8" r="4" fill="#fff4e4" />
        {/* C-stick, then the A, B, X and Y buttons. */}
        <circle cx="21" cy="13" r="12" fill="#1b0d36" />
        <circle cx="21" cy="13" r="8" fill="#f2c94f" className="art-stick art-stick-small" />
        <circle
          cx="48"
          cy="-8"
          r="11"
          fill="#3fbf7f"
          className="art-press"
          style={{ animationDelay: "900ms" }}
        />
        <circle
          cx="31"
          cy="-6"
          r="5"
          fill="#e4404f"
          className="art-press"
          style={{ animationDelay: "1150ms" }}
        />
        <g className="art-press" style={{ animationDelay: "1400ms" }}>
          <rect
            x="62"
            y="-17"
            width="8"
            height="18"
            rx="4"
            transform="rotate(-10 66 -8)"
            fill="#fff4e4"
          />
        </g>
        <g className="art-press" style={{ animationDelay: "1600ms" }}>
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
      </g>
    </svg>
  );
}
