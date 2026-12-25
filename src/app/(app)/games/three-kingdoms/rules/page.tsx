import type { Metadata } from "next";
import { RulesPage } from "@/games/three-kingdoms/rules-page";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "三国杀 规则" };

export default async function KingdomsRulesPage() {
  await requireGame("three-kingdoms");
  return <RulesPage />;
}
