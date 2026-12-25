import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FighterPage } from "@/games/smash/fighter-page";
import { findFighter } from "@/games/smash/roster";
import { fighterName, smashText } from "@/games/smash/t";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

type Props = { params: Promise<{ fighter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const fighter = findFighter((await params).fighter);
  return { title: fighter && fighterName(smashText(await getLang()), fighter.id) };
}

export default async function Page({ params }: Props) {
  const member = await requireMember();
  const fighter = findFighter((await params).fighter);
  if (!fighter) notFound();
  return <FighterPage fighter={fighter} member={member} />;
}
