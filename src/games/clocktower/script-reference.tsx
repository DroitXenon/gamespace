"use client";

import { teamColour } from "./character-list";
import { jinxesFor } from "./jinxes";
import { charactersOf, nightOrder, type NightStep, type Script } from "./script";
import { characterName, nameOfId, t } from "./t";

function NightList({ title, steps }: { title: string; steps: NightStep[] }) {
  return (
    <details className="rounded-2xl bg-surface px-4">
      <summary className="min-h-14 cursor-pointer content-center text-lg font-bold">
        {title}
      </summary>
      <ol className="flex list-decimal flex-col gap-2 pb-4 pl-7">
        {steps.map(({ id, label, character }) => (
          <li key={id} className={`font-semibold ${teamColour(character)}`}>
            {character ? characterName(character) : t(label)}
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Night order and jinxes. */
export function ScriptReference({ script }: { script: Script }) {
  const characters = charactersOf(script);
  const { first, other, unplaced } = nightOrder(script);
  const jinxes = jinxesFor(characters.map((c) => c.id));
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">{t("Night order")}</h2>
        <NightList title={t("First night")} steps={first} />
        <NightList title={t("Other nights")} steps={other} />
        {unplaced.length > 0 && (
          <p className="text-sm text-muted">
            {t("Not in these lists, so check the script or wiki: {names}.", {
              names: t.list(unplaced.map((c) => characterName(c))),
            })}
          </p>
        )}
        <p className="text-sm text-muted">
          {t(
            "A guide only: official updates can move characters. Evil learns its team and bluffs only with 7 or more players.",
          )}
        </p>
      </section>
      {jinxes.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold">{t("Jinxes")}</h2>
          <ul className="mt-2 flex flex-col">
            {jinxes.map(({ a, b, text }) => (
              <li key={`${a} ${b}`} className="border-t border-line/40 py-2">
                <h3 className="font-bold">
                  {t("{a} and {b}", { a: nameOfId(script, a), b: nameOfId(script, b) })}
                </h3>
                <p>{t(text)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
