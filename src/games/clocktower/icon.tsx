import Image from "next/image";
import type { Character } from "./characters";
import { ICONS } from "./icons";
import { characterName } from "./t";

/** Decorative: always shown next to the character's name. Homemade characters get a letter. */
export function CharacterIcon({ character }: { character: Character }) {
  const url = character.homebrew ? undefined : ICONS.get(character.id);
  return url ? (
    <Image decoding="sync" src={url} alt="" width={64} height={64} className="size-14 shrink-0" />
  ) : (
    <span
      aria-hidden
      className="grid size-14 shrink-0 place-items-center rounded-full border border-line text-xl font-bold text-muted"
    >
      {Array.from(characterName(character))[0]}
    </span>
  );
}
