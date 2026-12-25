import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNotebook } from "@/games/clocktower/data";
import { NotebookView } from "@/games/clocktower/notebook-view";
import { SubPage, Unofficial } from "@/games/clocktower/parts";
import { requireMember } from "@/lib/auth";

export const metadata: Metadata = { title: "Clocktower notebook" };

export default async function NotebookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireMember();
  const notebook = await getNotebook((await params).id);
  if (!notebook) notFound();
  return (
    <SubPage title={notebook.title}>
      <NotebookView key={notebook.id} id={notebook.id} initial={notebook.book} rev={notebook.rev} />
      <Unofficial />
    </SubPage>
  );
}
