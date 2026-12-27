import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin-page";
import { findPlayable } from "@/games/playable";
import { requireAdmin } from "@/lib/auth";
import { inviteMessage } from "@/lib/night-invite";
import { listNights } from "@/lib/night-store";
import { whenOf } from "@/lib/nights";
import { ShareInvite } from "./share-invite";

export const metadata: Metadata = { title: "Share game night" };

export default async function ShareNightPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const night = (await listNights(true)).find((one) => one.id === id);
  if (!night) notFound();
  const { time } = whenOf(night, new Date());
  const games = night.games.flatMap((slug) => findPlayable(slug)?.name ?? []);
  return (
    <AdminPage title="Share" back="/nights">
      <ShareInvite
        poster={`/nights/${night.id}/poster`}
        message={inviteMessage(night, time, games)}
      />
    </AdminPage>
  );
}
