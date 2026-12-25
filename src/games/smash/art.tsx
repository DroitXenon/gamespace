/** A fighter launched off a floating stage. */
export function SmashArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMaxYMin slice"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id="smash-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f26d4f" />
          <stop offset="1" stopColor="#f7b267" />
        </linearGradient>
        <linearGradient id="smash-trail" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe3a8" stopOpacity="0" />
          <stop offset="1" stopColor="#fff3d6" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#smash-sky)" />
      <path d="M0 210q70-34 140-12t130-14 130 4v112H0z" fill="#f9c784" opacity=".55" />
      <g transform="translate(118 -4) scale(.7)">
        <path
          d="M196 139C232 128 292 100 330 40l26 22C318 116 262 146 199 147z"
          fill="url(#smash-trail)"
        />
        <path
          d="m350 6 9 23 23-9-9 23 23 9-23 9 9 23-23-9-9 23-9-23-23 9 9-23-23-9 23-9-9-23 23 9z"
          fill="#fff3d6"
        />
        <circle cx="350" cy="52" r="19" fill="#4f8ff2" />
        <path d="M350 33a19 19 0 0 1 0 38 26 26 0 0 0 0-38z" fill="#2c5fc0" />
        <path d="M118 158h206l-24 26-34 8-20 26-30-12-34 10-24-32-26-6z" fill="#7a2b2f" />
        <path d="M118 158h206l-9 10H128z" fill="#2b1023" />
        <path d="M266 192l34-8 24-26h-22l-26 24-30 36z" fill="#561c28" />
        <circle cx="184" cy="134" r="22" fill="#2b1023" />
        <path d="M184 112a22 22 0 0 0-21 29 26 26 0 0 1 33-25 22 22 0 0 0-12-4z" fill="#6b2a45" />
        <circle cx="208" cy="138" r="9" fill="#2b1023" />
        <rect x="164" y="151" width="15" height="8" rx="4" fill="#2b1023" />
        <rect x="189" y="151" width="15" height="8" rx="4" fill="#2b1023" />
      </g>
    </svg>
  );
}
