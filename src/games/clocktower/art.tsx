const HOURS = Array.from({ length: 12 }, (_, i) => i * 30);

/** A clock tower at midnight, under a red moon. */
export function ClocktowerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMaxYMin slice" aria-hidden className={className}>
      <defs>
        <linearGradient id="clocktower-sky" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8344a" />
          <stop offset="1" stopColor="#ff8577" />
        </linearGradient>
        <linearGradient id="clocktower-stone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a1430" />
          <stop offset="1" stopColor="#1d0817" />
        </linearGradient>
        <linearGradient id="clocktower-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".68" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="clocktower-mist" maskUnits="userSpaceOnUse" x="300" y="0" width="100" height="128">
          <rect x="300" width="100" height="128" fill="url(#clocktower-fade)" />
        </mask>
      </defs>
      <rect width="400" height="300" fill="url(#clocktower-sky)" />
      <circle cx="298" cy="30" r="19" fill="#ffd9c7" />
      {/* The tower fades into mist, because the title can run the full width below it. */}
      <g mask="url(#clocktower-mist)">
        <path d="M350 2l31 34h-62z" fill="#1d0817" />
        <rect x="324" y="35" width="52" height="100" fill="url(#clocktower-stone)" />
        <rect x="318" y="33" width="64" height="7" rx="2" fill="#1d0817" />
      </g>
      <g transform="translate(350 66)">
        <circle r="23" fill="#f2c94f" />
        <circle r="19" fill="#fff4e4" />
        {HOURS.map((angle) => (
          <rect key={angle} x="-.75" y="-17" width="1.5" height="4" fill="#1d0817" transform={`rotate(${angle})`} />
        ))}
        <path d="M0 0v-13M0 0l-5-9" stroke="#1d0817" strokeWidth="3" strokeLinecap="round" />
        <circle r="2.5" fill="#d8344a" />
      </g>
    </svg>
  );
}
