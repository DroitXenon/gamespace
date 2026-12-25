import type { Metadata } from "next";
import { AchievementsPage } from "@/games/avalon/achievements-page";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Avalon achievements" };

export default async function AvalonAchievementsPage() {
  return <AchievementsPage member={await requireMember()} />;
}
