import type { Metadata } from "next";
import { StatsPage } from "@/games/three-kingdoms/stats-page";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "三国杀 战绩" };

export default async function KingdomsStatsPage() {
  return <StatsPage member={await requireGame("three-kingdoms")} />;
}
