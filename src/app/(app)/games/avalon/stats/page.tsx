import type { Metadata } from "next";
import { StatsPage } from "@/games/avalon/stats-page";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "我的阿瓦隆战绩" };

export default async function AvalonStatsPage() {
  return <StatsPage member={await requireMember()} />;
}
