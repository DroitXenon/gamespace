import type { Metadata } from "next";
import { AchievementsPage } from "@/games/three-kingdoms/achievements-page";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "三国杀 成就" };

export default async function KingdomsAchievementsPage() {
  return <AchievementsPage member={await requireGame("three-kingdoms")} />;
}
