import type { Card, Hand, Suit } from "./hands";

/** Each fits a 20x20 box around 0,0. */
const SUIT_PATHS: Record<Suit, string> = {
  heart: "M0 9C-4 4-9 1-9-4c0-5 7-6 9-1 2-5 9-4 9 1 0 5-5 8-9 13Z",
  diamond: "M0-10 7.5 0 0 10-7.5 0Z",
  spade: "M0-10c4 5 9 7 9 12 0 5-6 6-8 2 0 3 1 4 2 5h-6c1-1 2-2 2-5-2 4-8 3-8-2 0-5 5-7 9-12Z",
  club: "M-1.2 3.4A4.6 4.6 0 1 1-4.4-2.8 4.6 4.6 0 1 1 4.4-2.8 4.6 4.6 0 1 1 1.2 3.4C1.2 6 2 8 3 9h-6c1-1 1.8-3 1.8-5.6Z",
};
const isRed = (suit: Suit) => suit === "heart" || suit === "diamond";

const WIDTH = 34;
const STEP = 37;

function CardFace({ card, motion }: { card: Card; motion: Hand["motion"] }) {
  const { rank, suit, beat } = card;
  const counts = beat !== null;
  const timing = { "--beat": beat ?? 0 } as React.CSSProperties;
  const lifts = counts && motion !== "pulse";
  const pulses = counts && motion !== "lift";
  return (
    <g className={lifts ? "hand-lift" : undefined} style={timing}>
      <rect width={WIDTH} height="50" rx="5" fill={counts ? "#fff" : "#4a4a53"} />
      <g fill={!counts ? "#b0b0ba" : isRed(suit) ? "#d8344a" : "#1b1430"}>
        <text
          x={WIDTH / 2}
          y="21"
          textAnchor="middle"
          fontSize="19"
          fontWeight="800"
          letterSpacing={rank === "10" ? -1.5 : 0}
        >
          {rank}
        </text>
        <g transform={`translate(${WIDTH / 2} 36)`}>
          <path d={SUIT_PATHS[suit]} className={pulses ? "hand-pulse" : undefined} style={timing} />
        </g>
      </g>
    </g>
  );
}

const SPARKLES = [
  { x: 6, y: 3, beat: 5 },
  { x: 96, y: 0, beat: 7 },
  { x: 178, y: 4, beat: 6 },
];

/** Five cards showing one hand. The cards that make it are white and move; the rest are grey. */
export function HandIcon({ hand, className }: { hand: Hand; className?: string }) {
  return (
    <svg viewBox="0 0 182 62" aria-hidden className={`overflow-visible ${className ?? ""}`}>
      {hand.cards.map((card, i) => (
        <g key={card.rank + card.suit} transform={`translate(${i * STEP} 10)`}>
          <CardFace card={card} motion={hand.motion} />
        </g>
      ))}
      {hand.id === "royal-flush" &&
        SPARKLES.map(({ x, y, beat }) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path
              d="M0-6 1.6-1.6 6 0 1.6 1.6 0 6-1.6 1.6-6 0-1.6-1.6Z"
              fill="#f2c94f"
              className="hand-twinkle"
              style={{ "--beat": beat } as React.CSSProperties}
            />
          </g>
        ))}
    </svg>
  );
}
