import { Page } from "@/components/motion";
import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { getPlayers } from "@/games/smash/data";
import { Picker } from "@/games/smash/picker";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "Pick your main" };

export default async function PickPage() {
  const member = await requireGame("smash");
  const me = (await getPlayers()).find((player) => player.id === member.id);
  return (
    <Page className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      {/* A solid strip, because the search box stays right below it. */}
      <div className="gutter sticky top-(--header) z-10 flex h-14 bg-ground pt-2">
        <BackLink href="/games/smash" />
      </div>
      <h1 className="gutter display mt-3 pb-1 text-3xl">Pick your main</h1>
      <Picker initial={me?.picks ?? null} />
    </Page>
  );
}
