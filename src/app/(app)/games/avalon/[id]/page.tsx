import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Room } from "@/games/avalon/room";
import { getSnapshot } from "@/games/avalon/store";
import { canOpenGames, requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "zh" ? "阿瓦隆" : "Avalon" };
}

export default async function AvalonRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const snapshot = await getSnapshot(id, member);
  if (!snapshot) notFound();
  return <Room key={id} id={id} initial={snapshot} canOpen={await canOpenGames()} />;
}
