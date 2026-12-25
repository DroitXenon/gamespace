import { expect, it } from "vitest";
import { HANDS, type Card } from "./hands";

const ORDER = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

/** Names a hand from its cards alone, to check the examples. */
function classify(cards: Card[]) {
  const ranks = cards.map((card) => ORDER.indexOf(card.rank)).sort((a, b) => a - b);
  const counts = [...new Set(ranks)]
    .map((rank) => ranks.filter((other) => other === rank).length)
    .sort((a, b) => b - a)
    .join("");
  const flush = new Set(cards.map((card) => card.suit)).size === 1;
  const straight = counts === "11111" && ranks[4] - ranks[0] === 4;
  if (straight && flush) return ranks[4] === 12 ? "royal-flush" : "straight-flush";
  if (counts === "41") return "four-of-a-kind";
  if (counts === "32") return "full-house";
  if (flush) return "flush";
  if (straight) return "straight";
  if (counts === "311") return "three-of-a-kind";
  if (counts === "221") return "two-pair";
  return counts === "2111" ? "pair" : "high-card";
}

it("lists all ten hands, strongest first", () => {
  expect(HANDS.map((hand) => hand.id)).toEqual([
    "royal-flush",
    "straight-flush",
    "four-of-a-kind",
    "full-house",
    "flush",
    "straight",
    "three-of-a-kind",
    "two-pair",
    "pair",
    "high-card",
  ]);
});

it.each(HANDS)("shows a real $id", ({ id, cards }) => {
  expect(cards).toHaveLength(5);
  expect(new Set(cards.map((card) => card.rank + card.suit)).size).toBe(5);
  cards.forEach((card) => {
    expect(ORDER).toContain(card.rank);
    expect(card.suit).toBeDefined();
  });
  expect(classify(cards)).toBe(id);
});

it.each(HANDS)("moves only the cards that make a $id", ({ id, cards }) => {
  const still = cards.filter((card) => card.beat === null).map((card) => card.rank);
  const moving = cards.filter((card) => card.beat !== null).map((card) => card.rank);
  const size: Record<string, number> = {
    "four-of-a-kind": 4,
    "three-of-a-kind": 3,
    "two-pair": 4,
    pair: 2,
    "high-card": 1,
  };
  expect(moving).toHaveLength(size[id] ?? 5);
  still.forEach((rank) => expect(moving).not.toContain(rank));
});
