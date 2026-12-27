"use client";

import { useNews } from "@/components/motion";
import { useState } from "react";
import { CHARACTER_SETS, isEvil, TEAMS, wikiUrl, type Character, type Team } from "./characters";
import { CharacterIcon } from "./icon";
import { choiceClass, inputClass } from "./parts";
import { characterName, t } from "./t";

export const teamColour = (character?: Character) =>
  !character || !["townsfolk", "outsider", "minion", "demon"].includes(character.team)
    ? "text-ink"
    : isEvil(character.team)
      ? "text-ct-evil"
      : "text-ct-good";

const summaryOf = (character: Character) =>
  character.summary && (character.homebrew ? character.summary : t(character.summary));

function Row({ character, suspects }: { character: Character; suspects?: string[] }) {
  return (
    <li className="flex gap-3 rounded-2xl bg-surface p-3">
      <CharacterIcon character={character} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className={`min-w-0 text-lg font-bold break-words ${teamColour(character)}`}>
            {characterName(character)}
          </h3>
          {!character.homebrew && (
            <a
              href={wikiUrl(t(character.name))}
              target="_blank"
              rel="noreferrer"
              aria-label={t("{name} on the wiki", { name: characterName(character) })}
              className="-my-2 flex min-h-11 shrink-0 items-center pl-3 text-sm text-muted underline underline-offset-4"
            >
              {t("Wiki")}
            </a>
          )}
        </div>
        <p className="break-words">
          {summaryOf(character) ?? t("No summary here yet. See the wiki or your script.")}
          {character.setup && (
            <span className="font-semibold">
              {t(" Setup: {setup}.", { setup: t(character.setup) })}
            </span>
          )}
        </p>
        {suspects && (
          <p className="mt-1 text-sm break-words text-clocktower">
            {t("Your notes: {names}", { names: t.list(suspects) })}
          </p>
        )}
      </div>
    </li>
  );
}

function Filter<Id extends string>(props: {
  label: string;
  options: readonly { id: Id; label: string }[];
  value: Id | null;
  onChange: (id: Id | null) => void;
}) {
  const { label, options, value, onChange } = props;
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5">
      <p className="text-sm text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {[{ id: null, label: "All" }, ...options].map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={choiceClass(value === option.id)}
          >
            {t(option.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** `suspects` maps a character id to the players marked as possibly being it. */
export function CharacterList(props: {
  characters: Character[];
  suspects?: Record<string, string[]>;
  /** Also offers the script or collection each character comes from. */
  bySet?: boolean;
}) {
  const { characters, suspects = {}, bySet } = props;
  const [search, setSearch] = useState("");
  const [team, setTeam] = useState<Team | null>(null);
  const [set, setSet] = useState<string | null>(null);

  const results = useNews<HTMLDivElement>(`${team} ${set}`);
  const word = search.trim().toLowerCase();
  const shown = characters.filter(
    (c) =>
      (!team || c.team === team) &&
      (!set || CHARACTER_SETS.find(({ id }) => id === set)?.characters.has(c.id)) &&
      [characterName(c), c.name, summaryOf(c)].some((text) => text?.toLowerCase().includes(word)),
  );
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <input
          type="search"
          aria-label={t("Search characters")}
          placeholder={t("Search names and abilities")}
          value={search}
          autoComplete="off"
          onChange={(event) => setSearch(event.target.value)}
          className={inputClass}
        />
        {bySet && (
          <Filter label={t("From")} options={CHARACTER_SETS} value={set} onChange={setSet} />
        )}
        <Filter
          label={t("Type")}
          options={TEAMS.filter(({ id }) => characters.some((c) => c.team === id))}
          value={team}
          onChange={setTeam}
        />
      </div>
      <div ref={results} className="flex flex-col gap-6">
        {shown.length === 0 && <p className="text-muted">{t("No characters match.")}</p>}
        {TEAMS.map(({ id, label }) => {
          const members = shown.filter((c) => c.team === id);
          return (
            members.length > 0 && (
              <section key={id} className="flex flex-col gap-3">
                <h2 className={`text-2xl font-bold ${teamColour(members[0])}`}>
                  {t(label)}{" "}
                  <span className="text-base font-normal text-muted">{members.length}</span>
                </h2>
                <ul className="flex flex-col gap-2">
                  {members.map((c) => (
                    <Row key={c.id} character={c} suspects={suspects[c.id]} />
                  ))}
                </ul>
              </section>
            )
          );
        })}
      </div>
    </div>
  );
}
