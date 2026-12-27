"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { AskFirst } from "@/components/ask-first";
import { NavLink, Page, Together, useChanged, useTrip } from "@/components/motion";
import { play, rematch } from "./actions";
import type { Move } from "./engine";
import { buttonClass, quietButtonClass } from "./parts";
import { Lobby, PickHero, Result } from "./phases";
import { BackToKingdoms } from "./sub-page";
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
        const response = await fetch(`/games/three-kingdoms/${id}/state?version=${version.current}`, {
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

const PHASES = { lobby: Lobby, heroes: PickHero, table: Table, done: Result };

function title({ phase, outcome }: View) {
  if (phase === "lobby") return "等待玩家";
  if (phase === "heroes") return "选择武将";
  if (phase === "table") return "对局中";
  if (!outcome?.winner) return "游戏结束";
  return outcome.winner === "主公" ? "主公和忠臣获胜" : `${outcome.winner}获胜`;
}

export function Room(props: { id: string; initial: Snapshot; canOpen: boolean }) {
  const { id, initial, canOpen } = props;
  const { snapshot, accept, offline } = useSnapshot(id, initial);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const startTrip = useTrip(pending);
  const { view } = snapshot;
  const { phase, turn, me } = view;
  const Phase = PHASES[phase];
  const step = `${phase}-${turn}`;
  const moved = useChanged(step);
  const underway = phase === "heroes" || phase === "table";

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
        setError("连接不上服务器，请再试一次。");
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
      (reply) => router.push(`/games/three-kingdoms/${reply.next}`),
    );
  };

  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackToKingdoms />
      <h1
        aria-live="polite"
        className="display text-[clamp(1.75rem,8.5vw,2.75rem)] text-tk-god"
      >
        <span key={title(view)} className={`block ${moved ? "rise" : ""}`}>
          {title(view)}
        </span>
      </h1>
      {offline && (
        <p role="status" className="font-semibold text-danger">
          连接断开，正在重试。
        </p>
      )}
      {underway && !me.seated && <p className="text-muted">你正在旁观这局游戏。</p>}

      {/* The key clears half-made choices whenever the game moves on. */}
      <div key={step} className={`flex flex-col gap-6 ${moved ? "rise" : ""}`}>
        <Together>
          <Phase view={view} pending={pending} send={send} />
        </Together>
      </div>

      {/* Sticks to the bottom, since the button that caused it may be far down a long list. */}
      <p
        role="alert"
        className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] rounded-2xl bg-danger px-4 py-3 font-semibold text-on-art empty:hidden"
      >
        {error}
      </p>

      {phase === "done" && view.next && (
        <NavLink
          href={`/games/three-kingdoms/${view.next}`}
          className={`${buttonClass} flex items-center justify-center`}
        >
          进入下一局
        </NavLink>
      )}
      {phase === "done" && !view.next && me.seated && !canOpen && (
        <p className="text-muted">房主再开一局后，这里会出现链接。</p>
      )}
      {phase === "done" && !view.next && canOpen && (
        <button disabled={pending} onClick={playAgain} className={buttonClass}>
          再来一局
        </button>
      )}
      {underway && (me.id === view.host || me.admin) && (
        <AskFirst
          question="为所有人结束这局？不会记录战绩。"
          cancel="取消"
          disabled={pending}
          onYes={() => send({ type: "end" })}
          className={`${quietButtonClass} self-start`}
        >
          提前结束
        </AskFirst>
      )}
    </Page>
  );
}
