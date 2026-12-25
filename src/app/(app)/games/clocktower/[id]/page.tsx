import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNotebook } from "@/games/clocktower/data";
import { NotebookView } from "@/games/clocktower/notebook-view";
import { SubPage, Unofficial } from "@/games/clocktower/sub-page";
import { clocktowerText, scriptName } from "@/games/clocktower/t";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "zh" ? "血染钟楼笔记" : "Clocktower notebook" };
}

export default async function NotebookPage({ params }: { params: Promise<{ id: string }> }) {
  await requireMember();
  const notebook = await getNotebook((await params).id);
  if (!notebook) notFound();
  return (
    <SubPage title={scriptName(clocktowerText(await getLang()), notebook.title)}>
      <NotebookView key={notebook.id} id={notebook.id} initial={notebook.book} rev={notebook.rev} />
      <Unofficial />
    </SubPage>
  );
}
