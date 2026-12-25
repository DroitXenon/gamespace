import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Room } from "@/games/avalon/room";
import { canOpenGames } from "@/games/avalon/settings";
import { getSnapshot } from "@/games/avalon/store";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Avalon" };

// Not requireGame(): a table that is already playing may finish after Avalon is closed.
export default async function AvalonRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const snapshot = await getSnapshot(id, member);
  if (!snapshot) notFound();
  // Only a game's own host can open its rematch.
  const canOpen = snapshot.view.host === member.id && (await canOpenGames());
  return <Room key={id} id={id} initial={snapshot} canOpen={canOpen} />;
}
