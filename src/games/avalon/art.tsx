const SEATS = [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
  // Rounded so the server and browser print identical markup.
  const at = (r: number) => ({
    x: Math.round(270 + r * Math.cos(angle)),
    y: Math.round(120 + r * Math.sin(angle)),
  });
  return { ...at(108), token: at(66), traitor: i === 2 };
});

/** The round table from above. One of the seven is not loyal. */
export function AvalonArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id="avalon-floor" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f8ff2" />
          <stop offset="1" stopColor="#9fd0ff" />
        </linearGradient>
        <linearGradient id="avalon-table" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#24409a" />
          <stop offset="1" stopColor="#0b1440" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#avalon-floor)" />
      <g transform="translate(124 8) scale(.68)">
        <ellipse cx="282" cy="136" rx="92" ry="90" fill="#0b1440" opacity=".25" />
        {SEATS.map((seat) => (
          <g key={`${seat.x}-${seat.y}`}>
            <circle cx={seat.x + 4} cy={seat.y + 6} r="17" fill="#0b1440" opacity=".25" />
            <circle cx={seat.x} cy={seat.y} r="17" fill={seat.traitor ? "#e5484d" : "#f4f7ff"} />
          </g>
        ))}
        <circle cx="270" cy="120" r="88" fill="url(#avalon-table)" />
        <circle
          cx="270"
          cy="120"
          r="80"
          fill="none"
          stroke="#9fd0ff"
          strokeWidth="2"
          opacity=".6"
        />
        {SEATS.map((seat) => (
          <circle
            key={`${seat.x}-${seat.y}`}
            cx={seat.token.x}
            cy={seat.token.y}
            r="7"
            fill="#f2c94f"
          />
        ))}
        <path d="M270 66l9 16v56h-18V82z" fill="#f4f7ff" />
        <path d="M270 66l9 16v56h-9z" fill="#b9c8ea" />
        <rect x="246" y="138" width="48" height="8" rx="4" fill="#f2c94f" />
        <rect x="265" y="146" width="10" height="20" fill="#c79a2b" />
        <circle cx="270" cy="170" r="7" fill="#f2c94f" />
      </g>
    </svg>
  );
}
