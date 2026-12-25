import { useLang } from "@/components/language";
import { translator, type Lang } from "@/lib/i18n";
import { zh } from "./zh";

/** For server code, with `await getLang()`. */
export const avalonText = (lang: Lang) => translator(lang, zh);
/** For client components. */
export const useAvalonText = () => avalonText(useLang());
