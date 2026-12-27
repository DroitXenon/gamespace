"use client";

import { useState } from "react";
import { useChanged } from "@/components/motion";
import {
  failsNeeded,
  MAX_REJECTIONS,
  ROLES,
  teamSizes,
  type Move,
  type Player,
  type Proposal,
  type QuestResult,
  type Role,
} from "./engine";
import { t } from "./t";
import type { View } from "./view";

export type PhaseProps = {
  view: View;
  pending: boolean;
  send: (move: Move) => void;
  /** Whoever has been tapped at the table. */
  picked: string[];
};

export const buttonClass =
  "min-h-14 w-full rounded-full bg-ink px-6 text-lg font-bold text-ground disabled:opacity-50";
export const quietButtonClass =
  "min-h-11 rounded-full border border-line px-4 font-semibold active:bg-surface disabled:opacity-50";

/** A row or tile that can be picked. */
export const choiceClass = (picked: boolean) =>
  `flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left text-lg font-semibold ${
    picked ? "border-avalon bg-avalon text-on-art" : "border-line active:bg-surface"
  }`;

/** Lists are set with hairlines rather than boxes. */
export const rowsClass = "divide-y divide-white/10 border-y border-white/10";
export const panelClass = "rounded-2xl border border-white/10 bg-surface/60 p-4";
export const headingClass = "text-xl font-bold";

/** "No. 3 Anna". The number is the seat, counted from 1. */
export function nameOf(players: Player[], id: string) {
  const seat = players.findIndex((p) => p.id === id);
  return seat < 0 ? t("Someone") : t("No. {n} {name}", { n: seat + 1, name: players[seat].name });
}

export const names = (view: View, ids: string[]) =>
  t.list(ids.map((id) => (id === view.me.id ? t("you") : nameOf(view.players, id))));

/** "Merlin, Percival, Loyal servant ×2" */
export const roleList = (roles: Role[]) =>
  t.list(
    [...new Set(roles)].map((role) => {
      const times = roles.filter((other) => other === role).length;
      return t(ROLES[role].name) + (times > 1 ? ` ×${times}` : "");
    }),
  );

/** What this member can do now. It stays in reach at the bottom of the screen. */
export const Action = ({ children }: { children: React.ReactNode }) => (
  <div className="sticky bottom-0 z-10 -mb-2 flex flex-col gap-3 bg-ground pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
    {children}
  </div>
);

/** Lands with a thump when its quest is decided, not when an old result is shown again. */
function Stone(props: { settled: boolean; className: string; children: React.ReactNode }) {
  const landed = useChanged(props.settled);
  return (
    <span
      className={`relative grid size-10 place-items-center rounded-full border-2 text-lg font-bold transition-colors duration-300 ${
        landed ? "stamp" : ""
      } ${props.className}`}
    >
      {props.children}
    </span>
  );
}

const failsText = (view: View, { fails, team }: QuestResult) =>
  t(
    fails === 0
      ? "No Fail cards from {names}."
      : fails === 1
        ? "1 Fail card from {names}."
        : "{n} Fail cards from {names}.",
    { n: fails, names: names(view, team) },
  );

/** Players as the numbers they have at the table; white is you, as it is there. */
function Numbers({ view, ids }: { view: View; ids: string[] }) {
  if (ids.length === 0) return <span className="text-muted">{t("nobody")}</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {view.players.map(
        ({ id }, i) =>
          ids.includes(id) && (
            <li
              key={id}
              className={`grid size-7 place-items-center rounded-full text-sm font-bold tabular-nums ${
                id === view.me.id ? "bg-ink text-ground" : "bg-line text-ink"
              }`}
            >
              <span aria-hidden>{i + 1}</span>
              <span className="sr-only">{names(view, [id])}</span>
            </li>
          ),
      )}
    </ul>
  );
}

/** Who led, who was picked, and how everyone voted. */
function Ballot({ view, proposal }: { view: View; proposal: Proposal }) {
  const { leader, team, approvals } = proposal;
  const against = view.players.map((p) => p.id).filter((id) => !approvals.includes(id));
  const rows: [string, string[]][] = [
    [t("Leader"), [leader]],
    [t("Team"), team],
    [t("Agreed"), approvals],
    [t("Disagreed"), against],
  ];
  return (
    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-2">
      {rows.map(([label, ids]) => (
        <div key={label} className="contents">
          <dt className="leading-7 text-muted">
            {label}
            {t(": ")}
          </dt>
          <dd className="min-w-0 leading-7">
            <Numbers view={view} ids={ids} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function QuestDetail({ view, quest }: { view: View; quest: number }) {
  const count = view.players.length;
  const result = view.quests[quest];
  const sent = view.proposals.find((p) => p.quest === quest && p.approved);
  return (
    <div role="region" aria-live="polite" className={`${panelClass} rise mt-2 break-words`}>
      <p
        className={`font-bold ${result ? (result.success ? "text-quest-won" : "text-quest-lost") : ""}`}
      >
        {result
          ? t(result.success ? "Quest {n} succeeded" : "Quest {n} failed", { n: quest + 1 })
          : t("Quest {n}", { n: quest + 1 })}
      </p>
      {result ? (
        <p>{t("Fail cards: {n}", { n: result.fails })}</p>
      ) : (
        <p>
          {t("{size} players go on this quest.", { size: teamSizes(count)[quest] })}
          {failsNeeded(count, quest) === 2
            ? t("It takes two Fails to sink it.")
            : t("One Fail is enough to sink it.")}
        </p>
      )}
      {sent && <Ballot view={view} proposal={sent} />}
    </div>
  );
}

/** The five quests: how many go, and a tick or a cross once decided. Tap one for its details. */
export function QuestTrack({ view }: { view: View }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = view.players.length;
  const now = view.quests.length;
  return (
    <section aria-label={t("Quests")}>
      <ol className="relative grid grid-cols-5 before:absolute before:inset-x-[10%] before:top-1/2 before:h-px before:bg-white/25">
        {teamSizes(count).map((size, i) => {
          const result = view.quests[i];
          const current = i === now && ["team", "vote", "quest"].includes(view.phase);
          const colour = result
            ? result.success
              ? "border-quest-won bg-quest-won text-on-art"
              : "border-quest-lost bg-quest-lost text-on-art"
            : current
              ? "border-ink bg-ground"
              : "border-white/25 bg-ground text-muted";
          return (
            <li key={i} aria-current={current ? "step" : undefined}>
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                className="relative grid min-h-12 w-full place-items-center"
              >
                <span className="sr-only">{t("Quest {n}", { n: i + 1 })}: </span>
                <span
                  className={`rounded-full ${open === i ? "outline-2 outline-offset-2 outline-ink" : ""}`}
                >
                  <Stone
                    settled={result !== undefined}
                    className={`${colour} ${current && open !== i ? "beacon" : ""}`}
                  >
                    {result ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          aria-hidden
                          className="size-5 fill-none stroke-current"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path
                            d={result.success ? "M5 13l4.5 4.5L19 7" : "M6 6l12 12M18 6L6 18"}
                          />
                        </svg>
                        <span className="sr-only">
                          {result.success ? t("Success") : t("Failed")}
                        </span>
                      </>
                    ) : (
                      size
                    )}
                  </Stone>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {/* The details take the place of this line, so the table moves as little as possible. */}
      {open !== null ? (
        <QuestDetail key={open} view={view} quest={open} />
      ) : (
        <p className="mt-2 text-center text-sm text-muted">
          {t("Rejected teams in a row: {n} of {max}.", { n: view.rejections, max: MAX_REJECTIONS })}
          {now === 3 && failsNeeded(count, 3) === 2 && t(" Quest 4 needs two Fails to fail.")}
        </p>
      )}
    </section>
  );
}

/** The seats show who voted which way. */
function LastVote({ view }: { view: View }) {
  const last = view.proposals.at(-1);
  if (!last || last.approved) return null;
  return (
    <p className="font-semibold break-words">
      {t("{leader} proposed {team}: {result}", {
        leader: names(view, [last.leader]),
        team: names(view, last.team),
        result: t("rejected"),
      })}
    </p>
  );
}

function LastQuest({ view }: { view: View }) {
  const last = view.quests.at(-1);
  // Once the next team has been voted on, that vote is the news instead.
  if (!last || view.proposals.at(-1)?.quest !== view.quests.length - 1) return null;
  return (
    <div className={`border-l-4 pl-4 ${last.success ? "border-quest-won" : "border-quest-lost"}`}>
      <h2 className={`display text-2xl ${last.success ? "text-quest-won" : "text-quest-lost"}`}>
        {t(last.success ? "Quest {n} succeeded" : "Quest {n} failed", { n: view.quests.length })}
      </h2>
      <p className="mt-1.5">{failsText(view, last)}</p>
    </div>
  );
}

export function LatestNews({ view }: { view: View }) {
  return (
    <>
      <LastQuest view={view} />
      <LastVote view={view} />
    </>
  );
}

export function History({ view }: { view: View }) {
  if (view.proposals.length === 0) return null;
  return (
    <details className="border-y border-white/10">
      <summary className="min-h-14 cursor-pointer content-center font-bold">
        {t("Every vote so far")}
      </summary>
      <ol className="flex flex-col gap-4 pb-4">
        {view.proposals.map((p, i) => (
          <li key={i} className="break-words">
            <p className="font-semibold">
              {t("Quest {n}", { n: p.quest + 1 })}
              {t(", ")}
              {p.approved ? t("approved") : t("rejected")}
            </p>
            <Ballot view={view} proposal={p} />
          </li>
        ))}
      </ol>
    </details>
  );
}
