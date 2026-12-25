import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { savePicksAsAdmin } from "@/games/smash/admin-actions";
import { getPlayers } from "@/games/smash/data";
import { PickPage } from "@/games/smash/pick-page";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin" };

type Props = { params: Promise<{ member: string }> };

export default async function AdminPickPage({ params }: Props) {
  await requireAdmin();
  const { member } = await params;
  const player = (await getPlayers()).find(({ id }) => id === member);
  if (!player) notFound();
  return (
    <PickPage
      title={`${player.name}'s main`}
      back="/admin/games/smash"
      initial={player.picks}
      save={savePicksAsAdmin.bind(null, player.id)}
    />
  );
}
