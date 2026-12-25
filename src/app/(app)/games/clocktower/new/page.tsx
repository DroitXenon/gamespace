import type { Metadata } from "next";
import { NewForm } from "@/games/clocktower/new-form";
import { SubPage } from "@/games/clocktower/sub-page";
import { clocktowerText } from "@/games/clocktower/t";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: clocktowerText(await getLang())("New notebook") };
}

export default async function NewNotebookPage() {
  const member = await requireMember();
  return (
    <SubPage title={clocktowerText(await getLang())("New notebook")}>
      <NewForm myName={member.displayName} />
    </SubPage>
  );
}
