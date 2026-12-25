export type Suit = "spade" | "heart" | "diamond" | "club";
export type Card = {
  rank: string;
  suit: Suit;
  /** When this card moves, counted in short beats. Null for a card that is not part of the hand. */
  beat: number | null;
};
export type Hand = {
  id: string;
  name: string;
  about: string;
  cards: Card[];
  /** Whole cards lift, or only their suits pulse, or both. */
  motion: "lift" | "pulse" | "both";
};

const SUITS: Record<string, Suit> = { s: "spade", h: "heart", d: "diamond", c: "club" };

/** Reads "As Kd" and gives each card its beat. */
const deal = (cards: string, beats: (number | null)[]): Card[] =>
  cards.split(" ").map((card, i) => ({
    rank: card.slice(0, -1),
    suit: SUITS[card.slice(-1)],
    beat: beats[i],
  }));

const TOGETHER = [0, 0, 0, 0, 0];
const IN_TURN = [0, 1, 2, 3, 4];

/** Strongest first. */
export const HANDS: Hand[] = [
  {
    id: "royal-flush",
    name: "Royal flush",
    about: "10 to ace, all one suit. Nothing beats it.",
    cards: deal("10h Jh Qh Kh Ah", IN_TURN),
    motion: "both",
  },
  {
    id: "straight-flush",
    name: "Straight flush",
    about: "Five in a row, all one suit.",
    cards: deal("5s 6s 7s 8s 9s", IN_TURN),
    motion: "both",
  },
  {
    id: "four-of-a-kind",
    name: "Four of a kind",
    about: "All four cards of one rank.",
    cards: deal("9s 9h 9c 9d Ks", [0, 0, 0, 0, null]),
    motion: "lift",
  },
  {
    id: "full-house",
    name: "Full house",
    about: "Three of one rank and two of another.",
    cards: deal("Qs Qh Qc 7d 7s", [0, 0, 0, 5, 5]),
    motion: "lift",
  },
  {
    id: "flush",
    name: "Flush",
    about: "Any five cards of one suit.",
    cards: deal("2d 6d 9d Jd Kd", TOGETHER),
    motion: "pulse",
  },
  {
    id: "straight",
    name: "Straight",
    about: "Five in a row, in mixed suits. An ace can be high or low.",
    cards: deal("6c 7h 8s 9d 10c", IN_TURN),
    motion: "lift",
  },
  {
    id: "three-of-a-kind",
    name: "Three of a kind",
    about: "Three cards of one rank.",
    cards: deal("8s 8h 8d Kc 4s", [0, 0, 0, null, null]),
    motion: "lift",
  },
  {
    id: "two-pair",
    name: "Two pair",
    about: "Two of one rank and two of another.",
    cards: deal("Js Jh 5c 5d As", [0, 0, 5, 5, null]),
    motion: "lift",
  },
  {
    id: "pair",
    name: "Pair",
    about: "Two cards of one rank.",
    cards: deal("10s 10h Kd 7c 3s", [0, 0, null, null, null]),
    motion: "lift",
  },
  {
    id: "high-card",
    name: "High card",
    about: "None of the above, so your highest card counts.",
    cards: deal("Ah Js 8c 6d 2s", [0, null, null, null, null]),
    motion: "lift",
  },
];
