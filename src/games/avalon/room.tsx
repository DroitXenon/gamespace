"use client";

import { AskFirst } from "@/components/ask-first";
import { Fold } from "@/components/fold";
import {
  NavLink,
  Page,
  Together,
  useChanged,
  useGlide,
  useNews,
  useTrip,
} from "@/components/motion";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { play, rematch } from "./actions";
import { teamSizes, type Move } from "./engine";
import { NotesSheet, useNotes } from "./notes-sheet";
import { buttonClass, History, QuestTrack, quietButtonClass } from "./parts";
import { Assassin, Guide, Lobby, PickTeam, Quest, Result, Vote } from "./phases";
import { Report } from "./report";
import { GameButtons, Reveal } from "./role-panel";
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
    case "report":
      return t(view.quests.at(-1)?.success ? "Quest {n} succeeded" : "Quest {n} failed", {
        n: view.quests.length,
      });
    case "assassin":
      return t("Find Merlin");
    case "done":
      if (!view.outcome?.winner) return t("Game over");
      return view.outcome.winner === "good" ? t("Good wins") : t("Evil wins");
  }
}

const PHASES = {
  lobby: Lobby,
  reveal: Reveal,
  team: PickTeam,
  vote: Vote,
  quest: Quest,
  report: Report,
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
  const { faces, now } = snapshot;
  // Adding a role shows at once, while the server is still being told.
  const [view, showOptions] = useOptimistic(snapshot.view, (view, options: View["options"]) => ({
    ...view,
    options,
  }));
  const [quiet, setQuiet] = useState(false);
  const { phase, turn, me, talk } = view;
  const Phase = PHASES[phase];
  const step = `${phase}-${turn}`;
  const moved = useChanged(step);
  // Half-made choices are forgotten whenever the game moves on.
  const [choice, setChoice] = useState<{ step: string; ids: string[] }>({ step, ids: [] });
  const picked = choice.step === step ? choice.ids : phase === "team" ? view.team : [];
  const underway = phase !== "lobby" && phase !== "done";
  // The report of a quest is a page of its own.
  const atTable = underway && phase !== "report";
  const reporting = useRef(phase === "report");
  // Before it is painted, so nobody sees the new page from its middle.
  useLayoutEffect(() => {
    if (reporting.current === (phase === "report")) return;
    reporting.current = phase === "report";
    window.scrollTo(0, 0);
  }, [phase]);
  const glide = useGlide<HTMLHeadingElement>();
  // The parts of the game that change what the guide says.
  const guide = useNews<HTMLParagraphElement>(
    `${step}-${talk?.speaker === me.id}-${view.team.length > 0}`,
  );

  const { notes, change: changeNote } = useNotes(id, me.id);
  /** Kept here, so both stay as they were while a quest's result is shown. */
  const [unfolded, setUnfolded] = useState({ history: false, admin: false });
  /** Whose notes are open. */
  const [noting, setNoting] = useState<string | null>(null);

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
  function send(move: Move) {
    // Nothing else has to wait for this one, so the other buttons do not dim.
    setQuiet(move.type === "options");
    run<{ snapshot: Snapshot }>(
      () => {
        if (move.type === "options") showOptions(move.options);
        return play(id, turn, move);
      },
      (reply) => accept(reply.snapshot),
    );
  }
  /** A full team is shown to everyone at once, and taken back when the leader changes it. */
  function pick(ids: string[]) {
    setChoice({ step, ids });
    if (phase !== "team") return;
    const size = teamSizes(view.players.length)[view.quests.length];
    if (ids.length === size) send({ type: "team", team: ids });
    else if (picked.length === size) send({ type: "team", team: [] });
  }
  const playAgain = () => {
    startTrip("forward");
    run<{ next: string }>(
      () => rematch(id),
      (reply) => router.push(`/games/avalon/${reply.next}`),
    );
  };

  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {phase === "done" && <BackToAvalon />}
      <h1 ref={glide} aria-live="polite" className="display text-[clamp(1.6rem,7.5vw,2.5rem)]">
        <span key={title(view)} className={`block ${moved ? "rise" : ""}`}>
          {title(view)}
        </span>
      </h1>
      <p ref={guide} className="-mt-3 text-lg empty:hidden">
        <Guide view={view} />
      </p>
      {offline && (
        <p role="status" className="font-semibold text-evil">
          {t("Connection lost. Trying again.")}
        </p>
      )}
      {phase !== "lobby" && phase !== "reveal" && phase !== "report" && view.leader && (
        <QuestTrack view={view} />
      )}
      {underway && !me.seated && <p className="text-muted">{t("You are watching this game.")}</p>}

      {phase !== "report" && !(phase === "done" && !view.roles?.[view.host]) && (
        <Table
          view={view}
          faces={faces}
          now={now}
          picked={picked}
          onPick={pick}
          arriving={moved}
          noted={notes}
          onNote={phase === "lobby" ? null : setNoting}
        />
      )}

      {/* The key clears half-made choices whenever the game moves on. */}
      <div key={step} className={`contents ${moved ? "phase-in" : ""}`}>
        <Together>
          <Phase view={view} pending={pending && !quiet} send={send} picked={picked} />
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

      {atTable && phase !== "reveal" && (
        <GameButtons
          view={view}
          onNotes={() => setNoting(view.players.find((p) => p.id !== me.id)?.id ?? me.id)}
        />
      )}
      {phase !== "report" && (
        <History
          view={view}
          open={unfolded.history}
          onToggle={() => setUnfolded((was) => ({ ...was, history: !was.history }))}
        />
      )}
      {underway && me.id === view.host && (
        <Fold
          title={t("Admin")}
          open={unfolded.admin}
          onToggle={() => setUnfolded((was) => ({ ...was, admin: !was.admin }))}
        >
          <div className="flex flex-wrap gap-3">
            <AskFirst
              question={t("End the game for everyone and show all roles?")}
              cancel={t("Cancel")}
              disabled={pending}
              onYes={() => send({ type: "end" })}
              className={quietButtonClass}
            >
              {t("End the game early")}
            </AskFirst>
            {talk && talk.speaker !== me.id && (
              <button
                type="button"
                disabled={pending}
                onClick={() => send({ type: "spoke", player: talk.speaker })}
                className={quietButtonClass}
              >
                {t("Skip no. {n}", { n: view.players.findIndex((p) => p.id === talk.speaker) + 1 })}
              </button>
            )}
          </div>
        </Fold>
      )}
      {noting && (
        <NotesSheet
          view={view}
          faces={faces}
          first={noting}
          notes={notes}
          onChange={changeNote}
          onClose={() => setNoting(null)}
        />
      )}
    </Page>
  );
}
