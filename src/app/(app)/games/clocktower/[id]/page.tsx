import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNotebook } from "@/games/clocktower/data";
import { NotebookView } from "@/games/clocktower/notebook-view";
import { SubPage } from "@/games/clocktower/sub-page";
import { scriptName } from "@/games/clocktower/t";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "Blood on the Clocktower 笔记" };

export default async function NotebookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireGame("clocktower");
  const notebook = await getNotebook((await params).id);
  if (!notebook) notFound();
  const title = scriptName(notebook.title);
  return (
    <SubPage title={title}>
      <NotebookView
        key={notebook.id}
        id={notebook.id}
        title={title}
        initial={notebook.book}
        rev={notebook.rev}
      />
    </SubPage>
  );
}
