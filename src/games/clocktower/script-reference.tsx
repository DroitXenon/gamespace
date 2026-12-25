"use client";

import { isEvil, TEAMS, wikiUrl, type Character } from "./characters";
import { jinxesFor } from "./jinxes";
import { charactersOf, nightOrder, type NightStep, type Script } from "./script";
import { characterName, nameOfId, t } from "./t";

const teamColour = (character?: Character) =>
  !character || !["townsfolk", "outsider", "minion", "demon"].includes(character.team)
    ? "text-ink"
    : isEvil(character.team)
      ? "text-ct-evil"
      : "text-ct-good";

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

/** `suspects` maps a character id to the players marked as possibly being it. */
export function ScriptReference({
  script,
  suspects = {},
}: {
  script: Script;
  suspects?: Record<string, string[]>;
}) {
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
      {TEAMS.map(({ id: team, label }) => {
        const members = characters.filter((c) => c.team === team);
        if (members.length === 0) return null;
        return (
          <section key={team}>
            <h2 className={`text-2xl font-bold ${teamColour(members[0])}`}>{t(label)}</h2>
            <ul className="mt-2 flex flex-col">
              {members.map((character) => (
                <li key={character.id} className="border-t border-line/40 py-2">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="min-w-0 text-lg font-bold break-words">
                      {characterName(character)}
                    </h3>
                    {!character.homebrew && (
                      <a
                        href={wikiUrl(t(character.name))}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("{name} on the wiki", { name: characterName(character) })}
                        className="flex min-h-11 shrink-0 items-center pl-3 text-muted underline underline-offset-4"
                      >
                        {t("Wiki")}
                      </a>
                    )}
                  </div>
                  <p className="break-words">
                    {character.summary
                      ? character.homebrew
                        ? character.summary
                        : t(character.summary)
                      : t("No summary here yet. See the wiki or your script.")}
                    {character.setup && (
                      <span className="font-semibold">
                        {t(" Setup: {setup}.", { setup: t(character.setup) })}
                      </span>
                    )}
                  </p>
                  {suspects[character.id] && (
                    <p className="mt-1 text-sm break-words text-clocktower">
                      {t("Your notes: {names}", { names: t.list(suspects[character.id]) })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
