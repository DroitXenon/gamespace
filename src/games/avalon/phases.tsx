"use client";

import { useState } from "react";
import { MAX_PLAYERS, OPTIONAL_ROLES, ROLES, startProblem, teamSizes } from "./engine";
import {
  buttonClass,
  choiceClass,
  headingClass,
  LatestNews,
  nameOf,
  names,
  panelClass,
  quietButtonClass,
  rowsClass,
  Waiting,
  type PhaseProps,
} from "./parts";
import { SeatList } from "./seat-list";
import { useAvalonText } from "./t";
import { OPTION_HINTS, ROLE_HINTS } from "./text";
import type { View } from "./view";

/**
 * Hidden until tapped. It looks the same for every role, so a glance across the
 * table gives nothing away.
 */
export function RoleCard({ view, onShow }: { view: View; onShow?: () => void }) {
  const t = useAvalonText();
  const [open, setOpen] = useState(false);
  const { role, knows } = view.me;
  if (!role) return null;
  return (
    <section className={panelClass}>
      <button
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          onShow?.();
        }}
        className={`${quietButtonClass} w-full`}
      >
        {open ? t("Hide my role") : t("Show my role")}
      </button>
      {open && (
        <div className="pt-4">
          <p className="display text-3xl">{t(ROLES[role].name)}</p>
          <p className="mt-2 font-bold">
            {ROLES[role].evil ? t("You are evil.") : t("You are good.")}
          </p>
          <p className="mt-1">{t(ROLE_HINTS[role])}</p>
          {knows && (
            <p className="mt-3 break-words">
              {t(knows.as)}
              {t(": ")}
              <strong>{names(t, view, knows.players) || t("nobody")}</strong>
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export function Lobby({ view, pending, send }: PhaseProps) {
  const t = useAvalonText();
  const { me, players, host, options } = view;
  const isHost = me.id === host;
  const problem = startProblem(players.length, options);
  return (
    <>
      <section>
        <h2 className={headingClass}>
          {t("{n} of {max} players", { n: players.length, max: MAX_PLAYERS })}
        </h2>
        {isHost && (
          <p className="mt-1 text-muted">
            {t("Drag people into the order they are sitting. The leader passes down this list.")}
          </p>
        )}
        {isHost ? (
          <SeatList
            players={players}
            me={me.id}
            pending={pending}
            onOrder={(order) => send({ type: "seats", order })}
            onRemove={(player) => send({ type: "remove", player })}
          />
        ) : (
          <ol className={`mt-4 ${rowsClass}`}>
            {players.map((player) => (
              <li
                key={player.id}
                className="flex min-h-14 items-center py-1.5 text-lg font-semibold"
              >
                <span className="min-w-0 break-words">
                  {player.name}
                  {player.id === host && (
                    <span className="font-normal text-muted">{t(" (host)")}</span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className={headingClass}>{t("Special roles")}</h2>
        <p className="mt-1 text-muted">{t("Merlin and the Assassin are always in.")}</p>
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
                    {t(ROLES[role].name)}
                    <span className="block text-base font-normal">{t(OPTION_HINTS[role])}</span>
                  </span>
                  <span className="shrink-0 text-base">{on ? t("In") : t("Out")}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 font-semibold">
            {options.length > 0
              ? t("Also in: {roles}", { roles: t.list(options.map((r) => t(ROLES[r].name))) })
              : t("No others yet.")}
          </p>
        )}
      </section>

      {!me.seated ? (
        <button
          disabled={pending || players.length >= MAX_PLAYERS}
          onClick={() => send({ type: "join" })}
          className={buttonClass}
        >
          {players.length >= MAX_PLAYERS ? t("This game is full") : t("Join this game")}
        </button>
      ) : (
        <div className="flex flex-col gap-3">
          {problem && <p className="text-muted">{t(problem.text, problem.values)}</p>}
          {isHost ? (
            <button
              disabled={pending || problem !== null}
              onClick={() => send({ type: "start" })}
              className={buttonClass}
            >
              {t("Deal the roles")}
            </button>
          ) : (
            <p className="text-muted">
              {t("Waiting for {name} to start the game.", { name: nameOf(t, players, host) })}
            </p>
          )}
          {isHost ? (
            <button
              disabled={pending}
              onClick={() => {
                if (window.confirm(t("Close this game for everyone?"))) send({ type: "end" });
              }}
              className={quietButtonClass}
            >
              {t("Close this game")}
            </button>
          ) : (
            <button
              disabled={pending}
              onClick={() => send({ type: "leave" })}
              className={quietButtonClass}
            >
              {t("Leave this game")}
            </button>
          )}
        </div>
      )}
    </>
  );
}

export function Reveal({ view, pending, send }: PhaseProps) {
  const t = useAvalonText();
  const [seen, setSeen] = useState(false);
  const ready = view.acted.includes(view.me.id);
  return (
    <>
      <p className="text-lg">{t("Keep your screen to yourself.")}</p>
      <RoleCard view={view} onShow={() => setSeen(true)} />
      {view.me.seated && !ready && (
        <button
          disabled={pending || !seen}
          onClick={() => send({ type: "ready" })}
          className={buttonClass}
        >
          {t("I know my role")}
        </button>
      )}
      <Waiting view={view} on={view.players.map((p) => p.id)} />
    </>
  );
}

export function PickTeam({ view, pending, send }: PhaseProps) {
  const t = useAvalonText();
  const [team, setTeam] = useState<string[]>([]);
  const size = teamSizes(view.players.length)[view.quests.length];
  if (view.leader !== view.me.id) {
    return (
      <>
        <LatestNews view={view} />
        <p className="text-lg">
          <strong>{nameOf(t, view.players, view.leader ?? "")}</strong>
          {t(" is choosing {size} players.", { size })}
        </p>
      </>
    );
  }
  return (
    <>
      <LatestNews view={view} />
      <p className="text-lg">
        {t("You are the leader. Talk it over, then pick {size} players.", { size })}
      </p>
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
                {id === view.me.id && t(" (you)")}
              </span>
              {picked && <span className="shrink-0 text-base">{t("Going")}</span>}
            </button>
          );
        })}
      </div>
      <button
        disabled={pending || team.length !== size}
        onClick={() => send({ type: "team", team })}
        className={buttonClass}
      >
        {team.length === size
          ? t("Propose this team")
          : t("{n} of {size} picked", { n: team.length, size })}
      </button>
    </>
  );
}

function TeamList({ view }: { view: View }) {
  const t = useAvalonText();
  return (
    <ul className="flex flex-wrap gap-2">
      {view.team.map((id) => (
        <li
          key={id}
          className="max-w-full rounded-full border border-avalon px-4 py-2 text-lg font-semibold break-words text-avalon"
        >
          {nameOf(t, view.players, id)}
        </li>
      ))}
    </ul>
  );
}

export function Vote({ view, pending, send }: PhaseProps) {
  const t = useAvalonText();
  const { vote, seated } = view.me;
  return (
    <>
      <p className="text-lg">
        <strong>{nameOf(t, view.players, view.leader ?? "")}</strong>
        {t(" wants to send:")}
      </p>
      <TeamList view={view} />
      {view.rejections === 4 && (
        <p className="font-bold text-evil">{t("If this team is rejected, evil wins the game.")}</p>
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
                {approve ? t("Approve") : t("Reject")}
              </button>
            ))}
          </div>
          <p className="text-muted">
            {vote === null
              ? t("Everyone's vote is shown once all are in.")
              : t("Vote saved. You can change it until everyone has voted.")}
          </p>
        </>
      )}
      <Waiting view={view} on={view.players.map((p) => p.id)} />
    </>
  );
}

export function Quest({ view, pending, send }: PhaseProps) {
  const t = useAvalonText();
  const [success, setSuccess] = useState<boolean | null>(null);
  const { id, role } = view.me;
  const playing = view.team.includes(id) && !view.acted.includes(id);
  // Both cards look the same for everyone; only the note below differs.
  const barred = success === false && role !== null && !ROLES[role].evil;
  return (
    <>
      <p className="text-lg">{t("The team was approved. On this quest:")}</p>
      <TeamList view={view} />
      {playing && (
        <>
          <p>
            {t("Pick a card in secret. The cards are shuffled, so nobody sees who played what.")}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[true, false].map((card) => (
              <button
                key={String(card)}
                aria-pressed={success === card}
                onClick={() => setSuccess(card)}
                className={`${choiceClass(success === card)} min-h-24 justify-center!`}
              >
                {card ? t("Success") : t("Fail")}
              </button>
            ))}
          </div>
          {barred && <p role="alert">{t("You are good, so you can only play Success.")}</p>}
          <button
            disabled={pending || success === null || barred}
            onClick={() => success !== null && send({ type: "card", success })}
            className={buttonClass}
          >
            {t("Play this card")}
          </button>
        </>
      )}
      <Waiting view={view} on={view.team} />
    </>
  );
}

export function Assassin({ view, pending, send }: PhaseProps) {
  const t = useAvalonText();
  const [target, setTarget] = useState<string | null>(null);
  const { id, role, knows } = view.me;
  return (
    <>
      <LatestNews view={view} />
      <p className="text-lg">
        {t(
          "Good has won three quests, but evil can still steal the game by naming Merlin. Evil players may now reveal themselves and talk it over.",
        )}
      </p>
      {role === "assassin" ? (
        <>
          <p className="font-bold">{t("You are the Assassin. Who is Merlin?")}</p>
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
            {target
              ? t("Name {name}", { name: nameOf(t, view.players, target) })
              : t("Pick a player")}
          </button>
        </>
      ) : (
        <p className="text-muted">{t("Waiting for the Assassin to choose.")}</p>
      )}
    </>
  );
}

export function Result({ view }: { view: View }) {
  const t = useAvalonText();
  const { outcome, roles, players } = view;
  if (!outcome || !roles) return null;
  // Closed from the lobby, so no roles were ever dealt.
  if (Object.keys(roles).length === 0)
    return <p className="text-lg">{t("The host closed this game.")}</p>;
  const target = outcome.target ? nameOf(t, players, outcome.target) : "";
  const why = {
    quests: t("Three quests failed."),
    rejections: t("Five teams in a row were rejected."),
    "merlin-found": t("The Assassin named {name}, who was Merlin.", { name: target }),
    "merlin-missed": t("The Assassin named {name}, who was not Merlin.", { name: target }),
    ended: t("The host ended the game early."),
  }[outcome.reason];
  return (
    <>
      <p className="text-lg">{why}</p>
      <ul className={rowsClass}>
        {players.map(({ id, name }) => {
          const { name: role, evil } = ROLES[roles[id]];
          return (
            <li
              key={id}
              className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 py-2"
            >
              <span className="min-w-0 text-lg font-semibold break-words">{name}</span>
              <span className={evil ? "text-evil" : "text-avalon"}>
                {t(role)}
                {t(", ")}
                {evil ? t("evil") : t("good")}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
