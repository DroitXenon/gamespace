import Link from "next/link";
import { failsNeeded, MAX_REJECTIONS, teamSizes, type Move, type Player } from "./engine";
import type { View } from "./view";

export type PhaseProps = { view: View; pending: boolean; send: (move: Move) => void };

export const buttonClass =
  "min-h-14 w-full rounded-full bg-ink px-6 text-lg font-bold text-ground transition-transform active:scale-[0.98] disabled:opacity-50 motion-reduce:transform-none";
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

export const nameOf = (players: Player[], id: string) =>
  players.find((p) => p.id === id)?.name ?? "Someone";

export const names = (view: View, ids: string[]) =>
  ids.map((id) => (id === view.me.id ? "you" : nameOf(view.players, id))).join(", ");

export function BackToAvalon() {
  return (
    <Link
      href="/games/avalon"
      className="flex min-h-11 items-center gap-2 self-start pr-4 font-semibold text-muted"
    >
      <svg viewBox="0 0 20 20" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4l-6 6 6 6" />
      </svg>
      Back to Avalon
    </Link>
  );
}

export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-10 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-5">
        <BackToAvalon />
        <h1 className="display text-[clamp(1.75rem,8.5vw,2.75rem)] text-avalon">{title}</h1>
      </div>
      {children}
    </main>
  );
}

export function Waiting({ view, on }: { view: View; on: string[] }) {
  const left = on.filter((id) => !view.acted.includes(id));
  return left.length > 0 && <p className="text-muted break-words">Waiting for {names(view, left)}.</p>;
}

/** The five quests: how many go, and how each one went. */
export function QuestTrack({ view }: { view: View }) {
  const count = view.players.length;
  return (
    <section aria-label="Quests">
      <ol className="relative grid grid-cols-5 before:absolute before:inset-x-[10%] before:top-6 before:h-px before:bg-white/25">
        {teamSizes(count).map((size, i) => {
          const result = view.quests[i];
          const current = i === view.quests.length && ["team", "vote", "quest"].includes(view.phase);
          const colour = result
            ? result.success
              ? "border-avalon bg-avalon text-on-art"
              : "border-evil bg-evil text-on-art"
            : current
              ? "border-ink bg-ground"
              : "border-white/25 bg-ground text-muted";
          return (
            <li
              key={i}
              aria-current={current ? "step" : undefined}
              className="relative flex flex-col items-center gap-1.5"
            >
              <span className="sr-only">Quest {i + 1}: </span>
              <span className={`grid size-12 place-items-center rounded-full border-2 text-xl font-bold ${colour}`}>
                {size}
              </span>
              <span className={`text-xs ${result || current ? "font-semibold" : "text-muted"}`}>
                {result ? (result.success ? "Success" : "Failed") : "players"}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-sm text-muted">
        Rejected teams in a row: {view.rejections} of {MAX_REJECTIONS}.
        {failsNeeded(count, 3) === 2 && view.quests.length <= 3 && " Quest 4 needs two Fails to fail."}
      </p>
    </section>
  );
}

function LastVote({ view }: { view: View }) {
  const last = view.proposals.at(-1);
  if (!last) return null;
  const against = view.players.map((p) => p.id).filter((id) => !last.approvals.includes(id));
  return (
    <div className={panelClass}>
      <h2 className="font-bold">
        {names(view, [last.leader]).replace(/^you$/, "You")} proposed {names(view, last.team)}:{" "}
        {last.approved ? "approved" : "rejected"}
      </h2>
      <p className="mt-1 break-words">For: {names(view, last.approvals) || "nobody"}</p>
      <p className="break-words">Against: {names(view, against) || "nobody"}</p>
    </div>
  );
}

function LastQuest({ view }: { view: View }) {
  const last = view.quests.at(-1);
  // Once the next team has been voted on, that vote is the news instead.
  if (!last || view.proposals.at(-1)?.quest !== view.quests.length - 1) return null;
  return (
    <div className={`border-l-4 pl-4 ${last.success ? "border-avalon" : "border-evil"}`}>
      <h2 className={`display text-2xl ${last.success ? "text-avalon" : "text-evil"}`}>
        Quest {view.quests.length} {last.success ? "succeeded" : "failed"}
      </h2>
      <p className="mt-1.5">
        {last.fails === 0 ? "No Fail cards" : last.fails === 1 ? "1 Fail card" : `${last.fails} Fail cards`}{" "}
        from {names(view, last.team)}.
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
      <summary className="min-h-14 cursor-pointer content-center font-bold">Every vote so far</summary>
      <ol className="flex flex-col gap-4 pb-4">
        {view.proposals.map((p, i) => (
          <li key={i} className="break-words">
            <p className="font-semibold">
              Quest {p.quest + 1}, {p.approved ? "approved" : "rejected"}
            </p>
            <p>Leader: {names(view, [p.leader])}</p>
            <p>Team: {names(view, p.team)}</p>
            <p className="text-muted">For: {names(view, p.approvals) || "nobody"}</p>
          </li>
        ))}
      </ol>
    </details>
  );
}
