import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { getPlayers } from "@/games/smash/data";
import { Picker } from "@/games/smash/picker";
import { smashText } from "@/games/smash/t";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: smashText(await getLang())("Pick your main") };
}

export default async function PickPage() {
  const member = await requireMember();
  const t = smashText(await getLang());
  const me = (await getPlayers()).find((player) => player.id === member.id);
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      <div className="gutter pt-2 pb-1">
        <BackLink href="/games/smash">{t("Back to Smash Ultimate")}</BackLink>
        <h1 className="display mt-4 text-3xl">{t("Pick your main")}</h1>
      </div>
      <Picker initial={me?.picks ?? null} />
    </main>
  );
}
