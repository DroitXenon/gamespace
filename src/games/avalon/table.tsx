"use client";

import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { MIN_PLAYERS, ROLES, teamSizes, type Role } from "./engine";
import { t } from "./t";
import type { View } from "./view";

type Note = { text: string; tone: string };
const GOOD = "text-avalon";
const EVIL = "text-evil";

/** Half the table's height in pixels: more people need longer sides. */
const reach = (seats: number) => (seats <= 7 ? 120 : seats === 8 ? 130 : seats === 9 ? 155 : 170);

/** Whether this member chooses people at the table right now, and how many. */
export function picking(view: View): { size: number; can: (id: string) => boolean } | null {
  const { id, role, knows } = view.me;
  if (view.phase === "team" && view.leader === id) {
    return { size: teamSizes(view.players.length)[view.quests.length], can: () => true };
  }
  if (view.phase === "assassin" && role === "assassin") {
    return { size: 1, can: (other) => other !== id && !knows?.players.includes(other) };
  }
  return null;
}

/** The line under a name. Roles appear only once the server has sent them, after the game. */
function noteOf(view: View, id: string): Note | null {
  const { phase, roles, proposals, host } = view;
  if (phase === "lobby") return id === host ? { text: t("Host"), tone: "text-muted" } : null;
  const role: Role | undefined = roles?.[id];
  if (role) return { text: t(ROLES[role].name), tone: ROLES[role].evil ? EVIL : GOOD };
  const last = proposals.at(-1);
  // The vote that led here: a rejected team, or the one now on its quest.
  if (last && (phase === "quest" || (phase === "team" && !last.approved))) {
    return last.approvals.includes(id)
      ? { text: t("Approve"), tone: GOOD }
      : { text: t("Reject"), tone: EVIL };
  }
  return null;
}

/** What the middle of the table says. */
function middleOf(view: View, picked: string[]): { big: string; small: string } | null {
  const { phase, players, acted, team, quests } = view;
  const count = players.length;
  switch (phase) {
    case "lobby":
      return { big: String(count), small: t("players here") };
    case "reveal":
      return { big: `${acted.length} / ${count}`, small: t("ready") };
    case "team": {
      const size = teamSizes(count)[quests.length];
      return picking(view)
        ? { big: `${picked.length} / ${size}`, small: t("picked") }
        : { big: String(size), small: t("to go on the quest") };
    }
    case "vote":
      return { big: `${acted.length} / ${count}`, small: t("voted") };
    case "quest":
      return { big: `${acted.length} / ${team.length}`, small: t("cards played") };
    case "assassin":
      return { big: "?", small: t("Merlin") };
    case "done": {
      const won = quests.filter((q) => q.success).length;
      return quests.length > 0
        ? { big: `${won} : ${quests.length - won}`, small: t("Success : Failed") }
        : null;
    }
  }
}

const badge = "absolute grid size-6 place-items-center rounded-full border-2 border-ground";

const Crown = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
    <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z" />
  </svg>
);
const Tick = () => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden
    className="size-3.5 fill-none stroke-current"
    strokeWidth="4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 13l4.5 4.5L19 7" />
  </svg>
);

/**
 * Everyone at the table, clockwise in seating order, with the person holding the phone at the
 * bottom, as they sit. A seat's number is that player's ID for the game.
 */
export function Table(props: {
  view: View;
  faces: Record<string, string>;
  picked: string[];
  onPick: (picked: string[]) => void;
}) {
  const { view, faces, picked, onPick } = props;
  const { players, me, phase, leader, team, acted } = view;
  // Whoever sits down after this was opened comes in with a movement.
  const [early] = useState(() => players.map((p) => p.id));
  const seats = phase === "lobby" ? Math.max(players.length, MIN_PLAYERS) : players.length;
  const mine = Math.max(
    players.findIndex((p) => p.id === me.id),
    0,
  );
  const ry = reach(seats);
  const place = (i: number) => {
    const angle = ((i - mine) / seats) * 2 * Math.PI;
    // Rounded, so the server and the browser write the same numbers.
    const x = (-Math.sin(angle)).toFixed(4);
    return {
      left: `calc(50% + (50% - 2rem) * ${x})`,
      top: `${Math.round(ry + Math.cos(angle) * ry)}px`,
    };
  };
  const pick = picking(view);
  const middle = middleOf(view, picked);
  const onTeam = phase === "vote" || phase === "quest" ? team : picked;
  const face = seats > 8 ? "size-12 text-lg" : "size-14 text-xl";
  const seatClass =
    "absolute flex w-16 -translate-x-1/2 flex-col items-center transition-[left,top] duration-300 motion-reduce:transition-none";

  function toggle(id: string) {
    if (!pick) return;
    if (picked.includes(id)) onPick(picked.filter((other) => other !== id));
    else if (pick.size === 1) onPick([id]);
    else if (picked.length < pick.size) onPick([...picked, id]);
  }

  return (
    <section
      aria-label={t("The table")}
      className="relative mx-auto w-full max-w-md"
      style={{ height: ry * 2 + 96 }}
    >
      <div
        className="absolute inset-x-8 top-7 grid place-items-center rounded-[50%] border border-white/15 bg-surface/60"
        style={{ height: ry * 2 }}
      >
        {middle && (
          <p className="text-center">
            <span className="block text-4xl font-bold tabular-nums">{middle.big}</span>
            <span className="mt-1 block text-sm text-muted">{middle.small}</span>
          </p>
        )}
      </div>
      <ol>
        {players.map(({ id, name }, i) => {
          const going = onTeam.includes(id);
          const note = noteOf(view, id);
          const barred = pick !== null && !pick.can(id);
          const dim = barred || ((phase === "vote" || phase === "quest") && !going);
          const seat = (
            <>
              <span
                className={`relative rounded-full ${going ? "outline-3 outline-offset-2 outline-avalon" : ""}`}
              >
                <span className={`block ${dim ? "opacity-45" : ""}`}>
                  <Avatar name={name} url={faces[id] ?? null} className={face} />
                </span>
                <span
                  className={`${badge} -top-1 -left-1.5 text-xs font-bold tabular-nums ${
                    id === me.id ? "bg-ink text-ground" : "bg-line text-ink"
                  }`}
                >
                  {i + 1}
                </span>
                {id === leader && phase !== "done" && phase !== "reveal" && phase !== "assassin" && (
                  <span className={`${badge} -top-1 -right-1.5 bg-ink text-ground`}>
                    <Crown />
                    <span className="sr-only">{t("Leader")}</span>
                  </span>
                )}
                {acted.includes(id) && (
                  <span className={`${badge} pop -right-1.5 -bottom-1 bg-avalon text-on-art`}>
                    <Tick />
                    <span className="sr-only">{t("Done")}</span>
                  </span>
                )}
              </span>
              <span
                className={`mt-1.5 block w-full truncate text-center text-sm leading-5 ${id === me.id ? "font-bold" : "font-semibold"}`}
              >
                {id === me.id ? t("You") : name}
              </span>
              {note && (
                <span className={`block text-center text-xs leading-4 font-semibold ${note.tone}`}>
                  {note.text}
                </span>
              )}
              {going && !pick && <span className="sr-only">{t("Going")}</span>}
            </>
          );
          return (
            <li key={id} className={seatClass} style={place(i)}>
              {pick ? (
                <button
                  type="button"
                  aria-pressed={going}
                  disabled={barred || (!going && pick.size > 1 && picked.length >= pick.size)}
                  onClick={() => toggle(id)}
                  className="flex w-full flex-col items-center"
                >
                  {seat}
                </button>
              ) : (
                <div
                  className={`flex w-full flex-col items-center ${early.includes(id) ? "" : "pop"}`}
                >
                  {seat}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {Array.from({ length: seats - players.length }, (_, i) => (
        <div key={i} aria-hidden className={seatClass} style={place(players.length + i)}>
          <span className={`block rounded-full border-2 border-dashed border-line bg-ground ${face}`} />
        </div>
      ))}
    </section>
  );
}
