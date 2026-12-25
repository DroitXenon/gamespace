import type { Metadata } from "next";
import { StatsPage } from "@/games/avalon/stats-page";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "Avalon 战绩" };

export default async function AvalonStatsPage() {
  return <StatsPage member={await requireGame("avalon")} />;
}
