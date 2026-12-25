import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Room } from "@/games/avalon/room";
import { getSnapshot } from "@/games/avalon/store";
import { canOpenGames, requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Avalon" };

export default async function AvalonRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const snapshot = await getSnapshot(id, member);
  if (!snapshot) notFound();
  return <Room key={id} id={id} initial={snapshot} canOpen={await canOpenGames()} />;
}
