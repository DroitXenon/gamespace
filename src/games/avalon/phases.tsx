"use client";

import { useRef, useState } from "react";
import { AskFirst } from "@/components/ask-first";
import { Late } from "@/components/motion";
import { Sheet } from "@/components/sheet";
import { dealtRoles, MAX_PLAYERS, OPTIONAL_ROLES, ROLES, startProblem, teamSizes } from "./engine";
import {
  Action,
  buttonClass,
  choiceClass,
  headingClass,
  nameOf,
  quietButtonClass,
  roleList,
  type PhaseProps,
} from "./parts";
import { SeatList } from "./seat-list";
import { t } from "./t";
import type { View } from "./view";

/** One line under the title: what is happening, and what this member should do about it. */
export function Guide({ view }: { view: View }) {
  const { phase, me, players, host, leader, acted, team } = view;
  const size = teamSizes(players.length)[view.quests.length];
  const done = acted.includes(me.id);
  const others = t("Waiting for the others.");
  switch (phase) {
    case "lobby":
      if (!me.seated) return t("Join to take a seat.");
      return me.id === host
        ? null
        : t("Waiting for {name} to start the game.", { name: nameOf(players, host) });
    case "reveal":
      return !me.seated || done ? others : t("Don't let anyone see your screen.");
    case "team":
      if (leader === me.id) {
        return team.length === size
          ? t("Everyone can see your team. Talk it over, then start the vote.")
          : t("You are the leader. Talk it over, then tap {size} players.", { size });
      }
      if (view.talk?.speaker === me.id)
        return t("Your turn to talk. Tap the button when you finish.");
      return team.length === size
        ? t("{name} has chosen a team. Talk it over until the vote starts.", {
            name: nameOf(players, leader ?? ""),
          })
        : t("{name} is choosing {size} players.", { name: nameOf(players, leader ?? ""), size });
    case "vote":
      if (!me.seated) return others;
      return done
        ? t("Vote saved. You can change it until everyone has voted.")
        : t("Should the marked players go on this quest?");
    case "quest":
      if (!team.includes(me.id)) return t("The team was approved, and is playing its cards.");
      return done ? others : t("You are on this quest. Pick a card in secret.");
    case "assassin":
      return me.role === "assassin"
        ? t("You are the Assassin. Tap who you think is Merlin.")
        : t("Good has won three quests. If the Assassin finds Merlin, evil still wins.");
    case "report":
    case "done":
      return null;
  }
}

function LobbyRoles({ view, pending, send }: Omit<PhaseProps, "picked">) {
  const { players, options, me, host } = view;
  const problem = startProblem(players.length, options);
  const roles = problem ? [] : dealtRoles(players.length, options);
  const side = (evil: boolean) => roleList(roles.filter((role) => ROLES[role].evil === evil));
  return (
    <section>
      <h2 className={headingClass}>{t("Roles in this game")}</h2>
      {/* Always room for two lines, so the buttons below stay under the finger. */}
      <div className="mt-2 flex min-h-[calc(2lh+0.25rem)] flex-col gap-1">
        {problem ? (
          <p className="text-muted">{t(problem.text, problem.values)}</p>
        ) : (
          <>
            <p className="text-good">{side(false)}</p>
            <p className="text-evil">{side(true)}</p>
          </>
        )}
      </div>
      {me.id === host && (
        <div className="mt-4 grid grid-cols-2 gap-3">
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
                className={`${choiceClass(false)} text-base! ${on ? "bg-poster-light!" : "text-muted"}`}
              >
                {t(ROLES[role].name)}
                <span className="shrink-0 text-sm font-normal">{on ? t("In") : t("Out")}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function Lobby({ view, pending, send }: PhaseProps) {
  const { me, players, host, options } = view;
  const [seating, setSeating] = useState(false);
  const full = players.length >= MAX_PLAYERS;
  const roles = <LobbyRoles view={view} pending={pending} send={send} />;
  if (!me.seated) {
    return (
      <>
        <button
          disabled={pending || full}
          onClick={() => send({ type: "join" })}
          className={buttonClass}
        >
          {full ? t("This game is full") : t("Join this game")}
        </button>
        {roles}
      </>
    );
  }
  if (me.id !== host) {
    return (
      <>
        {roles}
        <button
          disabled={pending}
          onClick={() => send({ type: "leave" })}
          className={quietButtonClass}
        >
          {t("Leave this game")}
        </button>
      </>
    );
  }
  return (
    <>
      <button type="button" onClick={() => setSeating(true)} className={quietButtonClass}>
        {t("Arrange the seats")}
      </button>
      {seating && (
        <Sheet title={t("Arrange the seats")} done={t("Close")} onClose={() => setSeating(false)}>
          <p className="text-muted">
            {t(
              "Drag people into the order they are sitting, clockwise. The leader passes down this list.",
            )}
          </p>
          <SeatList
            players={players}
            me={me.id}
            pending={pending}
            onOrder={(order) => send({ type: "seats", order })}
            onRemove={(player) => send({ type: "remove", player })}
          />
        </Sheet>
      )}
      {roles}
      <div className="flex flex-col gap-3">
        <button
          disabled={pending || startProblem(players.length, options) !== null}
          onClick={() => send({ type: "start" })}
          className={buttonClass}
        >
          {t("Deal the roles")}
        </button>
        <AskFirst
          question={t("Close this game for everyone?")}
          cancel={t("Cancel")}
          disabled={pending}
          onYes={() => send({ type: "end" })}
          className={quietButtonClass}
        >
          {t("Close this game")}
        </AskFirst>
      </div>
    </>
  );
}

export function PickTeam({ view, pending, send, picked }: PhaseProps) {
  const size = teamSizes(view.players.length)[view.quests.length];
  const { talk, me } = view;
  const chosen = picked.length === size;
  const confirmed = chosen && view.team.length === size;
  // Both buttons stand in the same place, so a double tap on the first must not open the vote.
  const confirmedAt = useRef(-Infinity);
  return (
    <>
      {talk?.speaker === me.id && (
        <Late className="grid">
          <button
            type="button"
            disabled={pending}
            onClick={() => send({ type: "spoke", player: talk.speaker })}
            className={view.leader !== me.id ? buttonClass : quietButtonClass}
          >
            {t("Finish talking")}
          </button>
        </Late>
      )}
      {view.leader === view.me.id && (
        <button
          type="button"
          disabled={pending || !chosen}
          onClick={(event) => {
            if (!confirmed) {
              confirmedAt.current = event.timeStamp;
              send({ type: "team", team: picked });
            } else if (event.timeStamp - confirmedAt.current > 600) send({ type: "call" });
          }}
          className={buttonClass}
        >
          {confirmed
            ? t("Start the vote")
            : chosen
              ? t("Confirm")
              : t("{n} of {size} picked", { n: picked.length, size })}
        </button>
      )}
    </>
  );
}

export function Vote({ view, pending, send }: PhaseProps) {
  const { vote, seated } = view.me;
  return (
    <>
      {view.rejections === 4 && (
        <p className="font-bold text-evil">{t("If this team is rejected, evil wins the game.")}</p>
      )}
      {seated && (
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map((approve) => (
            <button
              key={String(approve)}
              aria-pressed={vote === approve}
              disabled={pending}
              onClick={() => send({ type: "vote", approve })}
              className={`${choiceClass(vote === approve)} min-h-16 justify-center!`}
            >
              {approve ? t("Approve") : t("Reject")}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function Quest({ view, pending, send }: PhaseProps) {
  const [success, setSuccess] = useState<boolean | null>(null);
  const { id, role } = view.me;
  if (!view.team.includes(id) || view.acted.includes(id)) return null;
  // Both cards look the same for everyone; only the note below differs.
  const barred = success === false && role !== null && !ROLES[role].evil;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {[true, false].map((card) => (
          <button
            key={String(card)}
            aria-pressed={success === card}
            onClick={() => setSuccess(card)}
            className={`${choiceClass(success === card)} min-h-16 justify-center!`}
          >
            {card ? t("Success") : t("Fail")}
          </button>
        ))}
      </div>
      {barred && <p role="alert">{t("You are good, so you can only play Success.")}</p>}
      {success !== null && (
        <Late>
          <button
            disabled={pending || barred}
            onClick={() => send({ type: "card", success })}
            className={buttonClass}
          >
            {t("Play this card")}
          </button>
        </Late>
      )}
    </div>
  );
}

export function Assassin({ view, pending, send, picked }: PhaseProps) {
  const [target] = picked;
  return (
    <>
      {view.me.role === "assassin" && (
        <Action>
          <button
            disabled={pending || !target}
            onClick={() => target && send({ type: "assassinate", player: target })}
            className={buttonClass}
          >
            {target ? t("Name {name}", { name: nameOf(view.players, target) }) : t("Pick a player")}
          </button>
        </Action>
      )}
    </>
  );
}

/** Everyone's role is under their name at the table. */
export function Result({ view }: { view: View }) {
  const { outcome, roles, players } = view;
  if (!outcome || !roles) return null;
  // Closed from the lobby, so no roles were ever dealt.
  if (Object.keys(roles).length === 0)
    return <p className="text-lg">{t("The host closed this game.")}</p>;
  const target = outcome.target ? nameOf(players, outcome.target) : "";
  const why = {
    quests: t("Three quests failed."),
    rejections: t("Five teams in a row were rejected."),
    "merlin-found": t("The Assassin named {name}, who was Merlin.", { name: target }),
    "merlin-missed": t("The Assassin named {name}, who was not Merlin.", { name: target }),
    ended: t("The host ended the game early."),
  }[outcome.reason];
  return <p className="text-lg">{why}</p>;
}
