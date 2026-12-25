import { useLang } from "@/components/language";
import { translator, type Lang, type Translate } from "@/lib/i18n";
import { BASE_SCRIPTS, type Character } from "./characters";
import { zh } from "./zh";

/** For server code, with `await getLang()`. */
export const clocktowerText = (lang: Lang) => translator(lang, zh);
/** For client components. */
export const useClocktowerText = () => clocktowerText(useLang());

/** Names written by a script's author are shown as they are. */
export const characterName = (t: Translate, { name, homebrew }: Character) =>
  homebrew ? name : t(name);

/** Translates the published scripts only; a name someone typed stays as it is. */
export const scriptName = (t: Translate, name: string) =>
  name === "Custom script" || BASE_SCRIPTS.some((script) => script.name === name) ? t(name) : name;
