import type { Metadata } from "next";
import { AchievementsPage } from "@/games/avalon/achievements-page";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "zh" ? "阿瓦隆成就" : "Avalon achievements" };
}

export default async function AvalonAchievementsPage() {
  return <AchievementsPage member={await requireMember()} />;
}
