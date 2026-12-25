"use client";

import { useState } from "react";
import {
  MAX_PLAYERS,
  OPTIONAL_ROLES,
  ROLES,
  startProblem,
  teamSizes,
  type OptionalRole,
  type Role,
} from "./engine";
import { buttonClass, choiceClass, LatestNews, nameOf, names, quietButtonClass, Waiting, type PhaseProps } from "./parts";
import type { View } from "./view";

const OPTION_HINTS: Record<OptionalRole, string> = {
  percival: "Good. Knows who Merlin is.",
  morgana: "Evil. Looks like Merlin to Percival.",
  mordred: "Evil. Hidden from Merlin.",
  oberon: "Evil. He and the other evil players don't know each other.",
};

const ROLE_HINTS: Record<Role, string> = {
  merlin: "You know who is evil. Guide the others without giving yourself away.",
  percival: "Protect Merlin.",
  servant: "You know nothing, so watch the votes closely.",
  assassin: "If good wins three quests, you get one guess at Merlin.",
  morgana: "You look like Merlin to Percival.",
  mordred: "Merlin does not know you are evil.",
  oberon: "You are evil, but you and the others don't know each other.",
  minion: "Sink the quests without being caught.",
};

/**
 * Hidden until tapped. It looks the same for every role, so a glance across the
 * table gives nothing away.
 */
export function RoleCard({ view, onShow }: { view: View; onShow?: () => void }) {
  const [open, setOpen] = useState(false);
  const { role, knows } = view.me;
  if (!role) return null;
  return (
    <section className="rounded-2xl bg-surface p-4">
      <button
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          onShow?.();
        }}
        className={`${quietButtonClass} w-full`}
      >
        {open ? "Hide my role" : "Show my role"}
      </button>
      {open && (
        <div className="pt-4">
          <p className="display text-3xl">{ROLES[role].name}</p>
          <p className="mt-2 font-bold">You are {ROLES[role].evil ? "evil" : "good"}.</p>
          <p className="mt-1">{ROLE_HINTS[role]}</p>
          {knows && (
            <p className="mt-3 break-words">
              {knows.as}: <strong>{names(view, knows.players) || "nobody"}</strong>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export function Lobby({ view, pending, send }: PhaseProps) {
  const { me, players, host, options } = view;
  const isHost = me.id === host;
  const problem = startProblem(players.length, options);
  return (
    <>
      <section>
        <h2 className="text-lg font-bold">
          {players.length} of {MAX_PLAYERS} players
        </h2>
        {isHost && (
          <p className="mt-1 text-muted">
            Put people in the order they are sitting. The leader passes down this list.
          </p>
        )}
        <ol className="mt-3 flex flex-col gap-2">
          {players.map((player, i) => (
            <li
              key={player.id}
              className="flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface px-4 py-1.5"
            >
              <span className="min-w-0 text-lg font-bold break-words">
                {player.name}
                {player.id === host && <span className="font-normal text-muted"> (host)</span>}
              </span>
              {isHost && (
                <span className="flex gap-2">
                  {i > 0 && (
                    <button
                      disabled={pending}
                      aria-label={`Move ${player.name} up`}
                      onClick={() => send({ type: "seatUp", player: player.id })}
                      className={quietButtonClass}
                    >
                      Up
                    </button>
                  )}
                  {player.id !== me.id && (
                    <button
                      disabled={pending}
                      aria-label={`Remove ${player.name}`}
                      onClick={() => send({ type: "remove", player: player.id })}
                      className={quietButtonClass}
                    >
                      Remove
                    </button>
                  )}
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold">Special roles</h2>
        <p className="mt-1 text-muted">Merlin and the Assassin are always in.</p>
        {isHost ? (
          <div className="mt-3 flex flex-col gap-2">
            {OPTIONAL_ROLES.map((role) => {
              const on = options.includes(role);
              return (
                <button
                  key={role}
                  role="switch"
                  aria-checked={on}
                  disabled={pending}
                  onClick={() =>
                    send({
                      type: "options",
                      options: on ? options.filter((r) => r !== role) : [...options, role],
                    })
                  }
                  className={choiceClass(on)}
                >
                  <span>
                    {ROLES[role].name}
                    <span className="block text-base font-normal">{OPTION_HINTS[role]}</span>
                  </span>
                  <span className="shrink-0 text-base">{on ? "In" : "Out"}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 font-semibold">
            {options.length > 0 ? `Also in: ${options.map((r) => ROLES[r].name).join(", ")}` : "No others yet."}
          </p>
        )}
      </section>

      {!me.seated ? (
        <button
          disabled={pending || players.length >= MAX_PLAYERS}
          onClick={() => send({ type: "join" })}
          className={buttonClass}
        >
          {players.length >= MAX_PLAYERS ? "This game is full" : "Join this game"}
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          {problem && <p className="text-muted">{problem}</p>}
          {isHost ? (
            <button
              disabled={pending || problem !== null}
              onClick={() => send({ type: "start" })}
              className={buttonClass}
            >
              Deal the roles
            </button>
          ) : (
            <p className="text-muted">Waiting for {nameOf(players, host)} to start the game.</p>
          )}
          <button disabled={pending} onClick={() => send({ type: "leave" })} className={quietButtonClass}>
            Leave this game
          </button>
        </div>
      )}
    </>
  );
}

export function Reveal({ view, pending, send }: PhaseProps) {
  const [seen, setSeen] = useState(false);
  const ready = view.acted.includes(view.me.id);
  return (
    <>
      <p className="text-lg">Keep your screen to yourself.</p>
      <RoleCard view={view} onShow={() => setSeen(true)} />
      {view.me.seated && !ready && (
        <button disabled={pending || !seen} onClick={() => send({ type: "ready" })} className={buttonClass}>
          I know my role
        </button>
      )}
      <Waiting view={view} on={view.players.map((p) => p.id)} />
    </>
  );
}

export function PickTeam({ view, pending, send }: PhaseProps) {
  const [team, setTeam] = useState<string[]>([]);
  const size = teamSizes(view.players.length)[view.quests.length];
  if (view.leader !== view.me.id) {
    return (
      <>
        <LatestNews view={view} />
        <p className="text-lg">
          <strong>{nameOf(view.players, view.leader ?? "")}</strong> is choosing {size} players.
        </p>
      </>
    );
  }
  return (
    <>
      <LatestNews view={view} />
      <p className="text-lg">You are the leader. Talk it over, then pick {size} players.</p>
      <div className="flex flex-col gap-2">
        {view.players.map(({ id, name }) => {
          const picked = team.includes(id);
          return (
            <button
              key={id}
              aria-pressed={picked}
              disabled={!picked && team.length >= size}
              onClick={() => setTeam(picked ? team.filter((other) => other !== id) : [...team, id])}
              className={`${choiceClass(picked)} disabled:opacity-50`}
            >
              <span className="min-w-0 break-words">
                {name}
                {id === view.me.id && " (you)"}
              </span>
              {picked && <span className="shrink-0 text-base">Going</span>}
            </button>
          );
        })}
      </div>
      <button
        disabled={pending || team.length !== size}
        onClick={() => send({ type: "team", team })}
        className={buttonClass}
      >
        {team.length === size ? "Propose this team" : `${team.length} of ${size} picked`}
      </button>
    </>
  );
}

function TeamList({ view }: { view: View }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {view.team.map((id) => (
        <li key={id} className="max-w-full rounded-full bg-avalon px-4 py-2 text-lg font-bold break-words text-on-art">
          {nameOf(view.players, id)}
        </li>
      ))}
    </ul>
  );
}

export function Vote({ view, pending, send }: PhaseProps) {
  const { vote, seated } = view.me;
  return (
    <>
      <p className="text-lg">
        <strong>{nameOf(view.players, view.leader ?? "")}</strong> wants to send:
      </p>
      <TeamList view={view} />
      {view.rejections === 4 && (
        <p className="font-bold text-evil">If this team is rejected, evil wins the game.</p>
      )}
      {seated && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((approve) => (
              <button
                key={String(approve)}
                aria-pressed={vote === approve}
                disabled={pending}
                onClick={() => send({ type: "vote", approve })}
                className={`${choiceClass(vote === approve)} min-h-24 justify-center!`}
              >
                {approve ? "Approve" : "Reject"}
              </button>
            ))}
          </div>
          <p className="text-muted">
            {vote === null
              ? "Everyone's vote is shown once all are in."
              : "Vote saved. You can change it until everyone has voted."}
          </p>
        </>
      )}
      <Waiting view={view} on={view.players.map((p) => p.id)} />
    </>
  );
}

export function Quest({ view, pending, send }: PhaseProps) {
  const [success, setSuccess] = useState<boolean | null>(null);
  const { id, role } = view.me;
  const playing = view.team.includes(id) && !view.acted.includes(id);
  // Both cards look the same for everyone; only the note below differs.
  const barred = success === false && role !== null && !ROLES[role].evil;
  return (
    <>
      <p className="text-lg">The team was approved. On this quest:</p>
      <TeamList view={view} />
      {playing && (
        <>
          <p>Pick a card in secret. The cards are shuffled, so nobody sees who played what.</p>
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((card) => (
              <button
                key={String(card)}
                aria-pressed={success === card}
                onClick={() => setSuccess(card)}
                className={`${choiceClass(success === card)} min-h-24 justify-center!`}
              >
                {card ? "Success" : "Fail"}
              </button>
            ))}
          </div>
          {barred && <p role="alert">You are good, so you can only play Success.</p>}
          <button
            disabled={pending || success === null || barred}
            onClick={() => success !== null && send({ type: "card", success })}
            className={buttonClass}
          >
            Play this card
          </button>
        </>
      )}
      <Waiting view={view} on={view.team} />
    </>
  );
}

export function Assassin({ view, pending, send }: PhaseProps) {
  const [target, setTarget] = useState<string | null>(null);
  const { id, role, knows } = view.me;
  return (
    <>
      <LatestNews view={view} />
      <p className="text-lg">
        Good has won three quests, but evil can still steal the game by naming Merlin. Evil players may
        now reveal themselves and talk it over.
      </p>
      {role === "assassin" ? (
        <>
          <p className="font-bold">You are the Assassin. Who is Merlin?</p>
          <div className="flex flex-col gap-2">
            {view.players
              .filter((p) => p.id !== id && !knows?.players.includes(p.id))
              .map((p) => (
                <button
                  key={p.id}
                  aria-pressed={target === p.id}
                  onClick={() => setTarget(p.id)}
                  className={choiceClass(target === p.id)}
                >
                  <span className="min-w-0 break-words">{p.name}</span>
                </button>
              ))}
          </div>
          <button
            disabled={pending || !target}
            onClick={() => target && send({ type: "assassinate", player: target })}
            className={buttonClass}
          >
            {target ? `Name ${nameOf(view.players, target)}` : "Pick a player"}
          </button>
        </>
      ) : (
        <p className="text-muted">Waiting for the Assassin to choose.</p>
      )}
    </>
  );
}

export function Result({ view }: { view: View }) {
  const { outcome, roles, players } = view;
  if (!outcome || !roles) return null;
  const target = outcome.target ? nameOf(players, outcome.target) : "";
  const why = {
    quests: "Three quests failed.",
    rejections: "Five teams in a row were rejected.",
    "merlin-found": `The Assassin named ${target}, who was Merlin.`,
    "merlin-missed": `The Assassin named ${target}, who was not Merlin.`,
    ended: "The host ended the game early.",
  }[outcome.reason];
  return (
    <>
      <p className="text-lg">{why}</p>
      <ul className="flex flex-col gap-2">
        {players.map(({ id, name }) => {
          const { name: role, evil } = ROLES[roles[id]];
          return (
            <li
              key={id}
              className={`flex min-h-14 flex-wrap items-center justify-between gap-x-3 rounded-2xl px-4 py-2 text-on-art ${
                evil ? "bg-evil" : "bg-avalon"
              }`}
            >
              <span className="min-w-0 text-lg font-bold break-words">{name}</span>
              <span className="font-semibold">
                {role}, {evil ? "evil" : "good"}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
