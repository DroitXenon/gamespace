import type { Metadata } from "next";
import { EXAMPLE_ID, exampleNotebook } from "@/games/clocktower/example";
import { NotebookView } from "@/games/clocktower/notebook-view";
import { SubPage } from "@/games/clocktower/sub-page";
import { t } from "@/games/clocktower/t";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: t("Example notebook") };

export default async function ExamplePage() {
  await requireGame("clocktower");
  const title = t("Example notebook");
  return (
    <SubPage title={title}>
      <NotebookView id={EXAMPLE_ID} title={title} initial={exampleNotebook()} rev="" />
    </SubPage>
  );
}
