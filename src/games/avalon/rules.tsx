"use client";

import { createContext, use } from "react";
import { Fold } from "@/components/fold";
import {
  evilCount,
  MAX_PLAYERS,
  MAX_REJECTIONS,
  MIN_PLAYERS,
  ROLES,
  teamSizes,
  usualRoles,
  type Role,
} from "./engine";
import { headingClass, roleList, rowsClass } from "./parts";
import { t } from "./t";
import { ROLE_RULES } from "./text";

const COUNTS = Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => MIN_PLAYERS + i);

const Folded = createContext(false);

function Section(props: { title: string; startsOpen?: boolean; children: React.ReactNode }) {
  const { title, startsOpen, children } = props;
  if (use(Folded)) {
    return (
      <Fold title={title} startsOpen={startsOpen}>
        <div className="flex flex-col gap-4">{children}</div>
      </Fold>
    );
  }
  return (
    <section className="flex flex-col gap-4">
      <h2 className={headingClass}>{title}</h2>
      {children}
    </section>
  );
}

function Roles({ evil }: { evil: boolean }) {
  return (
    <dl className={rowsClass}>
      {(Object.keys(ROLES) as Role[])
        .filter((role) => ROLES[role].evil === evil)
        .map((role) => (
          <div key={role} className="py-3">
            <dt className={`text-lg font-semibold ${evil ? "text-evil" : "text-good"}`}>
              {t(ROLES[role].name)}
            </dt>
            <dd>{t(ROLE_RULES[role])}</dd>
          </div>
        ))}
    </dl>
  );
}

const rolesOf = (count: number, evil: boolean) =>
  roleList(usualRoles(count).filter((role) => ROLES[role].evil === evil));

/** The rules: written out on their own page, folded up in the panel during a game. */
export function Rules({ folded = false }: { folded?: boolean }) {
  return (
    <Folded value={folded}>
      <p className="text-lg">
        {t(
          "Everyone is secretly good or evil. Good tries to complete three of five quests. Evil hides among them and tries to make three fail. Lying is allowed.",
        )}
      </p>

      <Section title={t("Each round")} startsOpen>
        <ol className="flex list-decimal flex-col gap-4 pl-7 marker:font-bold marker:text-avalon">
          <li>
            <strong>{t("Pick a team.")}</strong>
            {t(" The leader chooses who goes on the quest. Talk it over out loud first.")}
          </li>
          <li>
            <strong>{t("Vote.")}</strong>
            {t(
              " Everyone approves or rejects the team, and all votes are then shown. It needs more than half to approve, so a tie is a rejection.",
            )}
          </li>
          <li>
            <strong>{t("If it's rejected,")}</strong>
            {t(
              " the next player leads and picks a new team. {max} rejections in a row and evil wins the game.",
              { max: MAX_REJECTIONS },
            )}
          </li>
          <li>
            <strong>{t("If it's approved,")}</strong>
            {t(
              " each person on the team secretly plays Success or Fail. Good players can only play Success. Evil players may play either.",
            )}
          </li>
          <li>
            <strong>{t("See the result.")}</strong>
            {t(
              " One Fail sinks the quest. You see how many Fails there were, never who played them. Then the next player leads.",
            )}
          </li>
        </ol>
      </Section>

      <Section title={t("Who wins")}>
        <p>
          <strong>{t("Evil wins")}</strong>
          {t(" if three quests fail, or if {max} teams in a row are rejected.", {
            max: MAX_REJECTIONS,
          })}
        </p>
        <p>
          <strong>{t("If three quests succeed,")}</strong>
          {t(
            " the Assassin names who they think is Merlin. If they are right, evil wins after all. If not, good wins.",
          )}
        </p>
      </Section>

      <Section title={t("Roles")}>
        <p>
          {t(
            "Merlin, Percival, the Assassin and Morgana are in every game. The host can add Mordred and Oberon. Everyone else is a Loyal servant or a Minion. Evil players know each other, apart from Oberon.",
          )}
        </p>
        <h3 className="mt-2 text-muted">{t("Good")}</h3>
        <Roles evil={false} />
        <h3 className="mt-2 text-muted">{t("Evil")}</h3>
        <Roles evil />
      </Section>

      <Section title={t("Roles for each number of players")}>
        <dl className={rowsClass}>
          {COUNTS.map((count) => (
            <div key={count} className="py-3">
              <dt className="text-lg font-semibold">{t("{n} players", { n: count })}</dt>
              <dd className="text-good">{rolesOf(count, false)}</dd>
              <dd className="text-evil">{rolesOf(count, true)}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title={t("Team sizes")}>
        <table className="w-full text-center tabular-nums">
          <caption className="pb-3 text-left text-muted">
            {t("How many are evil, and how many go on each quest.")}
          </caption>
          <thead>
            <tr className="text-sm">
              <th scope="col" className="py-2 text-left">
                {t("Players")}
              </th>
              <th scope="col">{t("Evil")}</th>
              {[1, 2, 3, 4, 5].map((quest) => (
                <th key={quest} scope="col">
                  <span aria-hidden>Q{quest}</span>
                  <span className="sr-only">{t("Quest {n}", { n: quest })}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COUNTS.map((count) => (
              <tr key={count} className="border-t border-white/10">
                <th scope="row" className="py-2.5 text-left">
                  {count}
                </th>
                <td className="font-bold text-evil">{evilCount(count)}</td>
                {teamSizes(count).map((size, quest) => (
                  <td key={quest}>{size}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>{t("With 7 or more players, quest 4 only fails if there are two Fails.")}</p>
      </Section>

      <Section title={t("On your phones")}>
        <p>
          {t(
            "Your phone deals your role, collects votes and cards, and counts them. Talking, bluffing and accusing happen around the table. Keep your role to yourself until the game is over.",
          )}
        </p>
      </Section>
    </Folded>
  );
}
