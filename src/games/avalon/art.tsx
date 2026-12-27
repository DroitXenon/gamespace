/** The round table from above, with a sword on it. */
export function AvalonArt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden {...props}>
      <defs>
        <linearGradient id="avalon-table" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3d63d6" />
          <stop offset="1" stopColor="#1c2f86" />
        </linearGradient>
      </defs>
      <g transform="translate(50 50) scale(.52) translate(-270 -120)">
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
        {/* The sword goes round the table once. */}
        <g className="art-turn origin-[270px_120px]">
          <path d="M270 66l9 16v56h-18V82z" fill="#f4f7ff" />
          <path d="M270 66l9 16v56h-9z" fill="#b9c8ea" />
          <rect x="246" y="138" width="48" height="8" rx="4" fill="#f2c94f" />
          <rect x="265" y="146" width="10" height="20" fill="#c79a2b" />
          <circle cx="270" cy="170" r="7" fill="#f2c94f" />
        </g>
      </g>
    </svg>
  );
}
