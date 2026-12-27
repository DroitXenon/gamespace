"use client";

import { useChanged } from "@/components/motion";
import { failsNeeded, MAX_REJECTIONS, ROLES, teamSizes, type Move, type Player, type Role } from "./engine";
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

/** The five quests: how many go, and a tick or a cross once decided. */
export function QuestTrack({ view }: { view: View }) {
  const count = view.players.length;
  const now = view.quests.length;
  return (
    <section aria-label={t("Quests")}>
      <ol className="relative grid grid-cols-5 before:absolute before:inset-x-[10%] before:top-5 before:h-px before:bg-white/25">
        {teamSizes(count).map((size, i) => {
          const result = view.quests[i];
          const current = i === now && ["team", "vote", "quest"].includes(view.phase);
          const colour = result
            ? result.success
              ? "border-avalon bg-avalon text-on-art"
              : "border-evil bg-evil text-on-art"
            : current
              ? "border-ink bg-ground"
              : "border-white/25 bg-ground text-muted";
          return (
            <li key={i} aria-current={current ? "step" : undefined} className="grid place-items-center">
              <span className="sr-only">{t("Quest {n}", { n: i + 1 })}: </span>
              <Stone
                settled={result !== undefined}
                className={`${colour} ${current ? "beacon" : ""}`}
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
                      <path d={result.success ? "M5 13l4.5 4.5L19 7" : "M6 6l12 12M18 6L6 18"} />
                    </svg>
                    <span className="sr-only">{result.success ? t("Success") : t("Failed")}</span>
                  </>
                ) : (
                  size
                )}
              </Stone>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-sm text-muted">
        {t("Rejected teams in a row: {n} of {max}.", { n: view.rejections, max: MAX_REJECTIONS })}
        {now === 3 && failsNeeded(count, 3) === 2 && t(" Quest 4 needs two Fails to fail.")}
      </p>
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
    <div className={`border-l-4 pl-4 ${last.success ? "border-avalon" : "border-evil"}`}>
      <h2 className={`display text-2xl ${last.success ? "text-avalon" : "text-evil"}`}>
        {t(last.success ? "Quest {n} succeeded" : "Quest {n} failed", { n: view.quests.length })}
      </h2>
      <p className="mt-1.5">
        {t(
          last.fails === 0
            ? "No Fail cards from {names}."
            : last.fails === 1
              ? "1 Fail card from {names}."
              : "{n} Fail cards from {names}.",
          { n: last.fails, names: names(view, last.team) },
        )}
      </p>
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
            <p>{t("Leader: {names}", { names: names(view, [p.leader]) })}</p>
            <p>{t("Team: {names}", { names: names(view, p.team) })}</p>
            <p className="text-muted">
              {t("For: {names}", { names: names(view, p.approvals) || t("nobody") })}
            </p>
            <p className="text-muted">
              {t("Against: {names}", {
                names:
                  names(
                    view,
                    view.players.map((one) => one.id).filter((id) => !p.approvals.includes(id)),
                  ) || t("nobody"),
              })}
            </p>
          </li>
        ))}
      </ol>
    </details>
  );
}
