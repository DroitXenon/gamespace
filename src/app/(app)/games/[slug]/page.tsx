import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameView } from "@/components/game-view";
import { findGame } from "@/games/registry";
import { requireMember } from "@/lib/auth";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = findGame((await params).slug);
  return { title: game?.chineseName ?? game?.name };
}

export default async function GamePage({ params }: Props) {
  const member = await requireMember();
  const game = findGame((await params).slug);
  if (!game) notFound();
  return <GameView game={game} member={member} />;
}
