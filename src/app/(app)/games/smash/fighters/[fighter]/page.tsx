import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FighterPage } from "@/games/smash/fighter-page";
import { findFighter } from "@/games/smash/roster";
import { requireGame } from "@/lib/auth";

type Props = { params: Promise<{ fighter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findFighter((await params).fighter)?.name };
}

export default async function Page({ params }: Props) {
  const member = await requireGame("smash");
  const fighter = findFighter((await params).fighter);
  if (!fighter) notFound();
  return <FighterPage fighter={fighter} member={member} />;
}
