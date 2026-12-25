import { useLang } from "@/components/language";
import { translator, type Lang, type Translate } from "@/lib/i18n";
import { chineseNames } from "./chinese-names";
import { findFighter } from "./roster";
import { zh } from "./zh";

/** For server code, with `await getLang()`. */
export const smashText = (lang: Lang) => translator(lang, zh);
/** For client components. */
export const useSmashText = () => smashText(useLang());

export const fighterName = (t: Translate, id: string) =>
  (t.lang === "zh" ? chineseNames[id] : undefined) ?? findFighter(id)?.name ?? id;
