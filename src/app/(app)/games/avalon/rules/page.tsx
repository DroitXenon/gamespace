import type { Metadata } from "next";
import { RulesPage } from "@/games/avalon/rules-page";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Avalon 规则" };

export default async function AvalonRulesPage() {
  await requireMember();
  return <RulesPage />;
}
