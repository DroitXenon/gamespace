import { translator } from "@/lib/i18n";
import { BASE_SCRIPTS, type Character } from "./characters";
import { zh } from "./zh";

/** Turns this game's English text into the Chinese that is shown. */
export const t = translator(zh);

/** Names written by a script's author are shown as they are. */
export const characterName = ({ name, homebrew }: Character) => (homebrew ? name : t(name));

/** Translates the published scripts only; a name someone typed stays as it is. */
export const scriptName = (name: string) =>
  name === "Custom script" || BASE_SCRIPTS.some((script) => script.name === name) ? t(name) : name;
