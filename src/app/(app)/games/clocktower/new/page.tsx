import type { Metadata } from "next";
import { NewForm } from "@/games/clocktower/new-form";
import { SubPage } from "@/games/clocktower/parts";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "New notebook" };

export default async function NewNotebookPage() {
  const member = await requireMember();
  return (
    <SubPage title="New notebook">
      <NewForm myName={member.displayName} />
    </SubPage>
  );
}
