/** Code keeps English text as the key; each Chinese game's `zh.ts` holds what is shown. */
export type Dictionary = Record<string, string>;
export type Values = Record<string, string | number>;
/** Text that is translated later, where it is shown. */
export type Message = { text: string; values?: Values };

/** Games whose pages are in Chinese. Everything else is in English. */
export const CHINESE_GAMES = ["avalon", "clocktower", "three-kingdoms"];

/** Puts values into text with `{name}` marks. */
export const fill = (text: string, values: Values = {}) =>
  text.replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole));

const day = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeZone: "Europe/London" });

export function translator(chinese: Dictionary) {
  const translate = (text: string, values?: Values) =>
    fill(Object.hasOwn(chinese, text) ? chinese[text] : text, values);
  return Object.assign(translate, {
    list: (items: string[]) => items.join("、"),
    date: (iso: string) => day.format(new Date(iso)),
  });
}
