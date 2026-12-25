import type { Metadata } from "next";
import { StatsPage } from "@/games/avalon/stats-page";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "My Avalon stats" };

export default async function AvalonStatsPage() {
  return <StatsPage member={await requireMember()} />;
}
