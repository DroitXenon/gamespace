import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BASE_SCRIPTS } from "@/games/clocktower/characters";
import { SubPage, Unofficial } from "@/games/clocktower/sub-page";
import { clocktowerText } from "@/games/clocktower/t";
import { baseScript } from "@/games/clocktower/script";
import { ScriptReference } from "@/games/clocktower/script-reference";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

type Props = { params: Promise<{ script: string }> };

const find = async (params: Props["params"]) => {
  const { script } = await params;
  return BASE_SCRIPTS.find(({ id }) => id === script);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const script = await find(params);
  return { title: script && clocktowerText(await getLang())(script.name) };
}

export default async function ScriptPage({ params }: Props) {
  await requireMember();
  const script = await find(params);
  if (!script) notFound();
  return (
    <SubPage title={clocktowerText(await getLang())(script.name)}>
      <ScriptReference script={baseScript(script.id)} />
      <Unofficial />
    </SubPage>
  );
}
