import type { Metadata } from "next";
import { AchievementsPage } from "@/games/avalon/achievements-page";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Avalon 成就" };

export default async function AvalonAchievementsPage() {
  return <AchievementsPage member={await requireMember()} />;
}
