import type { Card, Suit } from "./hands";

/** Each fills a 20x20 box around 0,0. */
const SUIT_PATHS: Record<Suit, string> = {
  heart: "M0 9C-4 4-9 1-9-4c0-5 7-6 9-1 2-5 9-4 9 1 0 5-5 8-9 13Z",
  diamond: "M0-10 7.5 0 0 10-7.5 0Z",
  spade: "M0-10c4 5 9 7 9 12 0 5-6 6-8 2 0 3 1 4 2 5h-6c1-1 2-2 2-5-2 4-8 3-8-2 0-5 5-7 9-12Z",
  club: "M-1.2 3.4A4.6 4.6 0 1 1-4.4-2.8 4.6 4.6 0 1 1 4.4-2.8 4.6 4.6 0 1 1 1.2 3.4C1.2 6 2 8 3 9h-6c1-1 1.8-3 1.8-5.6Z",
};

const inkOf = ({ suit, beat }: Card) => {
  if (beat === null) return "text-[#26262c]";
  return suit === "heart" || suit === "diamond" ? "text-[#d8344a]" : "text-[#1b1430]";
};

/** A fan of five cards; the motion is in `globals.css`. The cards that make the hand are white and raised. */
export function DealtCards({ cards, dealt }: { cards: Card[]; dealt: boolean }) {
  return (
    <div className="deal" aria-hidden data-dealt={dealt || undefined}>
      {cards.map((card, i) => (
        <div
          key={card.rank + card.suit}
          className="deal-card"
          data-counts={card.beat === null ? undefined : ""}
          style={{ "--i": i, "--a": Math.abs(i - 2), "--beat": card.beat ?? 0 } as React.CSSProperties}
        >
          <div className="deal-turn">
            <div className={`deal-front ${inkOf(card)}`}>
              <span className="absolute top-[4%] left-[7%] text-[calc(var(--w)*0.34)] leading-none font-extrabold tracking-[-0.06em]">
                {card.rank}
              </span>
              <svg
                viewBox="-10 -11 20 22"
                className="absolute right-[10%] bottom-[8%] w-[58%]"
                fill="currentColor"
              >
                <path d={SUIT_PATHS[card.suit]} />
              </svg>
            </div>
            <div className="deal-back" />
          </div>
        </div>
      ))}
    </div>
  );
}
