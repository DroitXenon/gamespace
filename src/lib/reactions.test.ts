import { expect, it } from "vitest";
import { findEmoji, QUICK_EMOJI } from "./reactions";

const WAVE = "\u{1F44B}\u{1F3FD}"; // With a skin tone.
const FAMILY = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}";
const FLAG = "\u{1F1EC}\u{1F1E7}";

it("knows whole emoji", () => {
  for (const emoji of [...QUICK_EMOJI.map((one) => one.emoji), WAVE, FAMILY, FLAG, "1\uFE0F\u20E3"])
    expect(findEmoji(emoji)).toBe(emoji);
});

it("takes the first emoji out of other text, and nothing from plain text", () => {
  expect(findEmoji(`ok ${WAVE}${FLAG}`)).toBe(WAVE);
  for (const text of ["", "a", "1", "#", "<b>", "\u5c0f\u660e"]) expect(findEmoji(text)).toBeNull();
});
