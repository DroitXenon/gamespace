import type { Metadata } from "next";
import { NewForm } from "@/games/clocktower/new-form";
import { SubPage } from "@/games/clocktower/sub-page";
import { t } from "@/games/clocktower/t";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: t("New notebook") };

export default async function NewNotebookPage() {
  const member = await requireMember();
  return (
    <SubPage title={t("New notebook")}>
      <NewForm myName={member.displayName} />
    </SubPage>
  );
}
