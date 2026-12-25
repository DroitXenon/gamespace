const HOURS = Array.from({ length: 12 }, (_, i) => i * 30);

/** A clock tower at midnight, beside the moon. */
export function ClocktowerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <defs>
        <linearGradient id="clocktower-stone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a83a5c" />
          <stop offset="1" stopColor="#6e1f3b" />
        </linearGradient>
      </defs>
      <g transform="scale(.95) translate(-278 -2)">
        <circle cx="298" cy="30" r="19" fill="#ffd9c7" />
        <path d="M350 2l31 34h-62z" fill="#d8344a" />
        <rect x="324" y="35" width="52" height="68" fill="url(#clocktower-stone)" />
        <rect x="318" y="33" width="64" height="7" rx="2" fill="#8c2946" />
        <rect x="318" y="100" width="64" height="7" rx="2" fill="#8c2946" />
        <g transform="translate(350 69)">
          <circle r="23" fill="#f2c94f" />
          <circle r="19" fill="#fff4e4" />
          {HOURS.map((angle) => (
            <rect
              key={angle}
              x="-.75"
              y="-17"
              width="1.5"
              height="4"
              fill="#1d0817"
              transform={`rotate(${angle})`}
            />
          ))}
          <g stroke="#1d0817" strokeWidth="3" strokeLinecap="round">
            <path d="M0 0l-5-9" />
            <path d="M0 0v-13" className="art-turn" />
          </g>
          <circle r="2.5" fill="#d8344a" />
        </g>
      </g>
    </svg>
  );
}
