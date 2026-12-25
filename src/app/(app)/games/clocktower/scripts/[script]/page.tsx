import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BASE_SCRIPTS } from "@/games/clocktower/characters";
import { SubPage } from "@/games/clocktower/sub-page";
import { t } from "@/games/clocktower/t";
import { baseScript } from "@/games/clocktower/script";
import { ScriptTabs } from "@/games/clocktower/script-tabs";
import { requireGame } from "@/lib/auth";

type Props = { params: Promise<{ script: string }> };

const find = async (params: Props["params"]) => {
  const { script } = await params;
  return BASE_SCRIPTS.find(({ id }) => id === script);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const script = await find(params);
  return { title: script && t(script.name) };
}

export default async function ScriptPage({ params }: Props) {
  await requireGame("clocktower");
  const script = await find(params);
  if (!script) notFound();
  return (
    <SubPage title={t(script.name)}>
      <ScriptTabs script={baseScript(script.id)} />
    </SubPage>
  );
}
