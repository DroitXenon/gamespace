import { Page } from "@/components/motion";
import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { getPlayers } from "@/games/smash/data";
import { Picker } from "@/games/smash/picker";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Pick your main" };

export default async function PickPage() {
  const member = await requireMember();
  const me = (await getPlayers()).find((player) => player.id === member.id);
  return (
    <Page className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      <div className="gutter pt-2 pb-1">
        <BackLink href="/games/smash">Smash Ultimate</BackLink>
        <h1 className="display mt-4 text-3xl">Pick your main</h1>
      </div>
      <Picker initial={me?.picks ?? null} />
    </Page>
  );
}
