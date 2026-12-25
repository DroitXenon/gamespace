import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findGame } from "@/games/registry";
import { requireMember } from "@/lib/auth";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findGame((await params).slug)?.name };
}

export default async function GamePage({ params }: Props) {
  const member = await requireMember();
  const game = findGame((await params).slug);
  if (!game) notFound();
  return (
    <>
      <h1 className="mb-6 text-4xl font-bold sm:text-5xl" style={{ color: game.color }}>
        {game.name}
      </h1>
      <game.Home member={member} />
    </>
  );
}
