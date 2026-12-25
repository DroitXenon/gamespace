import type { Metadata } from "next";
import { RulesPage } from "@/games/avalon/rules-page";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "zh" ? "阿瓦隆规则" : "Avalon rules" };
}

export default async function AvalonRulesPage() {
  await requireMember();
  return <RulesPage />;
}
