"use client";

import { AskFirst } from "@/components/ask-first";
import { NavLink, Page, Together, useChanged, useTrip } from "@/components/motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { play, rematch } from "./actions";
import type { Move } from "./engine";
import { buttonClass, History, QuestTrack, quietButtonClass } from "./parts";
import { Assassin, Guide, Lobby, PickTeam, Quest, Result, Vote } from "./phases";
import { GameButtons } from "./role-panel";
import { BackToAvalon } from "./sub-page";
import { t } from "./t";
import { Table } from "./table";
import type { Snapshot, View } from "./view";

const POLL_MS = 2000;

/** Keeps this phone in step with the table by asking the server every two seconds. */
function useSnapshot(id: string, initial: Snapshot) {
  const [snapshot, setSnapshot] = useState(initial);
  const [offline, setOffline] = useState(false);
  const version = useRef(initial.version);
  const router = useRouter();

  // Replies can arrive out of order; never go back to an older one.
  const accept = useCallback((next: Snapshot) => {
    if (next.version < version.current) return;
    version.current = next.version;
    setSnapshot(next);
  }, []);

  useEffect(() => {
    let busy = false;
    const poll = async () => {
      if (busy || document.hidden) return;
      busy = true;
      try {
        const response = await fetch(`/games/avalon/${id}/state?version=${version.current}`, {
          signal: AbortSignal.timeout(10_000),
        });
        if (response.status === 401) return router.replace("/login");
        if (response.status === 200) accept(await response.json());
        setOffline(!response.ok);
      } catch {
        setOffline(true);
      } finally {
        busy = false;
      }
    };
    const timer = setInterval(poll, POLL_MS);
    // Catch up at once when the phone is unlocked.
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [id, accept, router]);

  return { snapshot, accept, offline };
}

function title(view: View) {
  switch (view.phase) {
    case "lobby":
      return t("Gather the table");
    case "reveal":
      return t("Your role");
    case "team":
      return t("Quest {n}: the team", { n: view.quests.length + 1 });
    case "vote":
      return t("Vote on the team");
    case "quest":
      return t("Quest {n}", { n: view.quests.length + 1 });
    case "assassin":
      return t("Find Merlin");
    case "done":
      if (!view.outcome?.winner) return t("Game over");
      return view.outcome.winner === "good" ? t("Good wins") : t("Evil wins");
  }
}

const PHASES = {
  lobby: Lobby,
  reveal: () => null,
  team: PickTeam,
  vote: Vote,
  quest: Quest,
  assassin: Assassin,
  done: Result,
};

export function Room({
  id,
  initial,
  canOpen,
}: {
  id: string;
  initial: Snapshot;
  canOpen: boolean;
}) {
  const { snapshot, accept, offline } = useSnapshot(id, initial);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const startTrip = useTrip(pending);
  const { view, faces } = snapshot;
  const { phase, turn, me } = view;
  const Phase = PHASES[phase];
  const step = `${phase}-${turn}`;
  const moved = useChanged(step);
  // Half-made choices are forgotten whenever the game moves on.
  const [choice, setChoice] = useState<{ step: string; ids: string[] }>({ step, ids: [] });
  const picked = choice.step === step ? choice.ids : [];
  const [seen, setSeen] = useState(false);
  const underway = phase !== "lobby" && phase !== "done";

  function run<T extends object>(
    task: () => Promise<T | { error: string }>,
    done: (reply: T) => void,
  ) {
    startTransition(async () => {
      setError(null);
      try {
        const reply = await task();
        if ("error" in reply) setError(String(reply.error));
        else done(reply);
      } catch {
        setError(t("Could not reach the server. Try again."));
      }
    });
  }
  const send = (move: Move) =>
    run<{ snapshot: Snapshot }>(
      () => play(id, turn, move),
      (reply) => accept(reply.snapshot),
    );
  const playAgain = () => {
    startTrip("forward");
    run<{ next: string }>(
      () => rematch(id),
      (reply) => router.push(`/games/avalon/${reply.next}`),
    );
  };

  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackToAvalon />
      <h1
        aria-live="polite"
        className={`display text-[clamp(1.6rem,7.5vw,2.5rem)] ${view.outcome?.winner === "evil" ? "text-evil" : "text-avalon"}`}
      >
        <span key={title(view)} className={`block ${moved ? "rise" : ""}`}>
          {title(view)}
        </span>
      </h1>
      <p className="-mt-3 text-lg empty:hidden">
        <Guide view={view} />
      </p>
      {offline && (
        <p role="status" className="font-semibold text-evil">
          {t("Connection lost. Trying again.")}
        </p>
      )}
      {phase !== "lobby" && phase !== "reveal" && view.leader && <QuestTrack view={view} />}
      {underway && !me.seated && <p className="text-muted">{t("You are watching this game.")}</p>}

      {!(phase === "done" && !view.roles?.[view.host]) && (
        <Table
          view={view}
          faces={faces}
          picked={picked}
          onPick={(ids) => setChoice({ step, ids })}
        />
      )}

      {phase === "reveal" && (
        <div className="flex flex-col gap-3">
          <GameButtons view={view} onSeen={() => setSeen(true)} />
          {me.seated && !view.acted.includes(me.id) && (
            <button
              disabled={pending || !seen}
              onClick={() => send({ type: "ready" })}
              className={buttonClass}
            >
              {t("I know my role")}
            </button>
          )}
        </div>
      )}

      {/* The key clears half-made choices whenever the game moves on. */}
      <div key={step} className="contents">
        <Together>
          <Phase view={view} pending={pending} send={send} picked={picked} />
        </Together>
      </div>

      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>

      {phase === "done" && view.next && (
        <NavLink
          href={`/games/avalon/${view.next}`}
          className={`${buttonClass} flex items-center justify-center`}
        >
          {t("Go to the next game")}
        </NavLink>
      )}
      {phase === "done" && !view.next && me.seated && !canOpen && (
        <p className="text-muted">
          {t("If the host opens another game, a link to it appears here.")}
        </p>
      )}
      {phase === "done" && !view.next && me.seated && canOpen && (
        <button disabled={pending} onClick={playAgain} className={buttonClass}>
          {t("Play again")}
        </button>
      )}

      {underway && phase !== "reveal" && <GameButtons view={view} />}
      <History view={view} />
      {underway && me.id === view.host && (
        <AskFirst
          question={t("End the game for everyone and show all roles?")}
          cancel={t("Cancel")}
          disabled={pending}
          onYes={() => send({ type: "end" })}
          className={`${quietButtonClass} self-start`}
        >
          {t("End the game early")}
        </AskFirst>
      )}
    </Page>
  );
}
