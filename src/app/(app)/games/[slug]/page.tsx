import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameView } from "@/components/game-view";
import { findGame } from "@/games/registry";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = findGame((await params).slug);
  const chinese = (await getLang()) === "zh" && game?.chineseName;
  return { title: chinese || game?.name };
}

export default async function GamePage({ params }: Props) {
  const member = await requireMember();
  const game = findGame((await params).slug);
  if (!game) notFound();
  return <GameView game={game} member={member} />;
}
