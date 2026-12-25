import type { Metadata } from "next";
import { CharacterList } from "@/games/clocktower/character-list";
import { CHARACTERS } from "@/games/clocktower/characters";
import { SubPage } from "@/games/clocktower/sub-page";
import { t } from "@/games/clocktower/t";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: t("All characters") };

export default async function CharactersPage() {
  await requireGame("clocktower");
  return (
    <SubPage title={t("All characters")}>
      <CharacterList characters={[...CHARACTERS.values()]} bySet />
    </SubPage>
  );
}
