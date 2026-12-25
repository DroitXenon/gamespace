import type { Metadata } from "next";
import { StatsPage } from "@/games/avalon/stats-page";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "zh" ? "我的阿瓦隆战绩" : "My Avalon stats" };
}

export default async function AvalonStatsPage() {
  return <StatsPage member={await requireMember()} />;
}
