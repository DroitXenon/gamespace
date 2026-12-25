import type { Metadata } from "next";
import { savePicks } from "@/games/smash/actions";
import { getPlayers } from "@/games/smash/data";
import { PickPage } from "@/games/smash/pick-page";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "Pick your main" };

export default async function MyPickPage() {
  const member = await requireGame("smash");
  const me = (await getPlayers()).find((player) => player.id === member.id);
  return (
    <PickPage
      title="Pick your main"
      back="/games/smash"
      initial={me?.picks ?? null}
      save={savePicks}
    />
  );
}
