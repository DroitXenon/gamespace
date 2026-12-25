import type { Metadata } from "next";
import { RuleList } from "@/games/clocktower/rule-list";
import { SubPage } from "@/games/clocktower/sub-page";
import { t } from "@/games/clocktower/t";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: t("Quick rules") };

export default async function RulesPage() {
  await requireGame("clocktower");
  return (
    <SubPage title={t("Quick rules")}>
      <RuleList />
    </SubPage>
  );
}
