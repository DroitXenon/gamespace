import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNotebook } from "@/games/clocktower/data";
import { NotebookView } from "@/games/clocktower/notebook-view";
import { SubPage, Unofficial } from "@/games/clocktower/sub-page";
import { scriptName } from "@/games/clocktower/t";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "血染钟楼笔记" };

export default async function NotebookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireMember();
  const notebook = await getNotebook((await params).id);
  if (!notebook) notFound();
  return (
    <SubPage title={scriptName(notebook.title)}>
      <NotebookView key={notebook.id} id={notebook.id} initial={notebook.book} rev={notebook.rev} />
      <Unofficial />
    </SubPage>
  );
}
