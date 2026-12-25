/** English text is the key. Chinese lives in one dictionary per game; `{name}` marks a value to fill in. */
export type Lang = "en" | "zh";
export type Dictionary = Record<string, string>;
export type Values = Record<string, string | number>;
/** Text that is translated later, where the reader's language is known. */
export type Message = { text: string; values?: Values };

export const fill = (text: string, values: Values = {}) =>
  text.replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole));

export function translator(lang: Lang, chinese: Dictionary) {
  const translate = (text: string, values?: Values) =>
    fill(lang === "zh" ? (Object.hasOwn(chinese, text) ? chinese[text] : text) : text, values);
  return Object.assign(translate, {
    lang,
    list: (items: string[]) => items.join(lang === "zh" ? "、" : ", "),
    date: (iso: string) =>
      new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-GB", {
        dateStyle: "medium",
        timeZone: "Europe/London",
      }).format(new Date(iso)),
  });
}
export type Translate = ReturnType<typeof translator>;

export const LANG_COOKIE = "lang";
/** Games with a Chinese version. Every other page is English only. */
export const CHINESE_GAMES = ["smash", "avalon", "clocktower"];
