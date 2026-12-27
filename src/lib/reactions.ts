/** The six an iPhone offers on a message: heart, thumbs up, thumbs down, laughing, !! and ?. */
export const QUICK_EMOJI = [
  { emoji: "\u2764\uFE0F", name: "Heart" },
  { emoji: "\u{1F44D}", name: "Thumbs up" },
  { emoji: "\u{1F44E}", name: "Thumbs down" },
  { emoji: "\u{1F602}", name: "Laughing" },
  { emoji: "\u203C\uFE0F", name: "Exclamation marks" },
  { emoji: "\u2753", name: "Question mark" },
];

/** The first whole emoji in the text, skin tones and flags included, or null. */
export function findEmoji(text: string): string | null {
  for (const { segment } of new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text)) {
    const emoji = /^(\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|[\d#*]\uFE0F?\u20E3)/u;
    if (segment.length <= 40 && emoji.test(segment)) return segment;
  }
  return null;
}
