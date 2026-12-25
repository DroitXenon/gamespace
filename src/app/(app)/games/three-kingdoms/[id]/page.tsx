import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Room } from "@/games/three-kingdoms/room";
import { canOpenGames } from "@/games/three-kingdoms/settings";
import { getSnapshot } from "@/games/three-kingdoms/store";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "三国杀" };

// Not requireGame(): a table that is already playing may finish after the game is closed.
export default async function KingdomsRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const snapshot = await getSnapshot(id, member);
  if (!snapshot) notFound();
  // Only a game's own host can open its rematch.
  const canOpen = snapshot.view.host === member.id && (await canOpenGames());
  return <Room key={id} id={id} initial={snapshot} canOpen={canOpen} />;
}
