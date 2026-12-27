"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Late, useChanged } from "@/components/motion";
import { MIN_PLAYERS, ROLES, teamSizes, type Role } from "./engine";
import { isEmpty, type Notes } from "./notes";
import { nameOf } from "./parts";
import { t } from "./t";
import type { View } from "./view";

type Note = { text: string; tone: string; passing?: boolean };
const GOOD = "text-good";
const EVIL = "text-evil";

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
function noteOf(view: View, id: string, voted: boolean): Note | null {
  const { phase, roles, proposals, host, talk } = view;
  if (phase === "lobby") return id === host ? { text: t("Host"), tone: "text-muted" } : null;
  const role: Role | undefined = roles?.[id];
  if (role) return { text: t(ROLES[role].name), tone: ROLES[role].evil ? EVIL : GOOD };
  const last = proposals.at(-1);
  if (voted && last && (phase === "quest" || phase === "team")) {
    return last.approvals.includes(id)
      ? { text: t("Approve"), tone: GOOD, passing: true }
      : { text: t("Reject"), tone: EVIL, passing: true };
  }
  if (talk?.speaker === id) return { text: t("Talking"), tone: "text-ink" };
  return null;
}

/** What the middle of the table says. */
function middleOf(view: View, picked: string[]): { big: string; small: string } | null {
  const { phase, players, acted, team, quests } = view;
  const count = players.length;
  switch (phase) {
    case "report":
      return null;
    case "lobby":
      return { big: String(count), small: t("players here") };
    case "reveal":
      return { big: `${acted.length} / ${count}`, small: t("ready") };
    case "team": {
      const size = teamSizes(count)[quests.length];
      return picking(view)
        ? { big: `${picked.length} / ${size}`, small: t("picked") }
        : { big: `${team.length} / ${size}`, small: t("picked") };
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

const Pencil = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="size-3 fill-current">
    <path d="M4 20l1.2-5L16.6 3.6a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8L9 18.8z" />
  </svg>
);

/** How long this person has been talking. Counts on from the server's clock. */
function Clock({ since, now }: { since: number; now: number }) {
  const [passed, setPassed] = useState(now - since);
  useEffect(() => {
    const began = Date.now();
    const show = () => setPassed(now - since + Date.now() - began);
    show();
    const timer = setInterval(show, 250);
    return () => clearInterval(timer);
  }, [since, now]);
  const seconds = Math.max(Math.floor(passed / 1000), 0);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** `.passing` in `globals.css` fades a vote out just before this. */
const VOTES_SHOWN_MS = 10_000;

/** True for ten seconds after a vote ends while this is open, not for one that is already over. */
function useJustVoted(votes: number) {
  const [seen, setSeen] = useState(votes);
  useEffect(() => {
    if (votes === seen) return;
    const timer = setTimeout(() => setSeen(votes), VOTES_SHOWN_MS);
    return () => clearTimeout(timer);
  }, [votes, seen]);
  return votes !== seen;
}

const FULL = 360;

/**
 * How far round the table has turned, in degrees. Every new `step` takes it the short way to
 * `home`, or after a full turn if `twirl`. The CSS variable `--turn` does the moving.
 */
function useTurn(home: number, step: string, twirl: boolean) {
  const [now, setNow] = useState({ step, angle: home, twirl: false });
  if (now.step !== step) {
    const near = home + Math.round((now.angle - home) / FULL) * FULL;
    setNow({ step, angle: near + (twirl ? FULL : 0), twirl });
  }
  return {
    "--turn": `${now.angle.toFixed(2)}deg`,
    transitionDuration: now.twirl ? "1700ms" : "1000ms",
  } as React.CSSProperties;
}

/**
 * Everyone at the table, clockwise in seating order. Whoever is talking is at the bottom, and
 * otherwise the person holding the phone. A seat's number is that player's ID for the game.
 */
export function Table(props: {
  view: View;
  faces: Record<string, string>;
  now: number;
  picked: string[];
  onPick: (picked: string[]) => void;
  /** The game was already on screen, so a table that comes back moves in. */
  arriving: boolean;
  noted: Notes;
  /** Opens this member's own notes on a player. Null before the game starts. */
  onNote: ((id: string) => void) | null;
}) {
  const { view, faces, now, picked, onPick, noted, onNote } = props;
  const { players, me, phase, turn, leader, team, acted, talk } = view;
  const [late] = useState(props.arriving);
  // Whoever sits down after this was opened comes in with a movement.
  const [early] = useState(() => players.map((p) => p.id));
  const seats = phase === "lobby" ? Math.max(players.length, MIN_PLAYERS) : players.length;
  const mine = Math.max(
    players.findIndex((p) => p.id === me.id),
    0,
  );
  const place = (i: number) =>
    ({ "--at": `${(((i - mine) * 360) / seats).toFixed(2)}deg` }) as React.CSSProperties;
  const speaking = players.findIndex((p) => p.id === talk?.speaker);
  const turned = useTurn(
    speaking < 0 ? 0 : ((mine - speaking) * FULL) / seats,
    `${phase}-${turn}-${seats}-${talk?.speaker}`,
    phase === "reveal",
  );
  const voted = useJustVoted(view.proposals.length);
  const crowned = useChanged(leader);
  const spoke = useChanged(talk?.speaker);
  const ticked = useChanged(acted.length);
  const counted = useChanged(middleOf(view, picked)?.big);
  const pick = picking(view);
  const middle = middleOf(view, picked);
  const onTeam = pick || phase === "assassin" ? picked : team;
  const face = seats > 8 ? "size-10 text-lg" : "size-14 text-xl";
  const half = seats > 8 ? "1.25rem" : "1.75rem";
  const seatClass = "seat flex w-16 flex-col items-center select-none";

  function toggle(id: string) {
    if (!pick) return;
    if (picked.includes(id)) onPick(picked.filter((other) => other !== id));
    else if (pick.size === 1) onPick([id]);
    else if (picked.length < pick.size) onPick([...picked, id]);
  }

  return (
    <section
      aria-label={t("The table")}
      className={`relative mx-auto w-full max-w-88 pt-8 pb-16 ${seats > 8 ? "px-5" : "px-8"} ${late ? "rise" : ""}`}
    >
      <div className="relative grid aspect-square place-items-center">
        <span aria-hidden className="absolute inset-0 rounded-full border-3 border-ink bg-ground" />
        {talk ? (
          <p key={talk.speaker} className={`relative max-w-36 text-center ${spoke ? "rise" : ""}`}>
            <span className="block text-5xl font-bold tabular-nums">
              <Clock since={talk.since} now={now} />
            </span>
            <span className="mt-1 block text-sm break-words text-muted">
              {talk.speaker === me.id
                ? t("You are talking")
                : t("{name} is talking", { name: nameOf(players, talk.speaker) })}
            </span>
          </p>
        ) : (
          middle && (
            <p className="relative text-center">
              <span
                key={middle.big}
                className={`block text-4xl font-bold tabular-nums ${counted ? "pop" : ""}`}
              >
                {middle.big}
              </span>
              <span className="mt-1 block text-sm text-muted">{middle.small}</span>
            </p>
          )
        )}
        <ol
          className="table-seats absolute inset-0"
          style={{ ...turned, "--half": half } as React.CSSProperties}
        >
          {players.map(({ id, name }, i) => {
            const going = onTeam.includes(id);
            const note = noteOf(view, id, voted);
            const barred = pick !== null && !pick.can(id);
            const dim = barred || ((phase === "vote" || phase === "quest") && !going);
            const seat = (
              <>
                <span
                  className={`relative rounded-full bg-ground outline-3 transition-[outline-color,outline-offset] duration-300 ${talk?.speaker === id ? "beacon" : ""} ${
                    going ? "outline-offset-2 outline-avalon" : "outline-offset-0 outline-ground"
                  }`}
                  style={{ transitionDelay: going && !pick ? `${team.indexOf(id) * 90}ms` : "0ms" }}
                >
                  <span
                    className={`block transition-opacity duration-300 ${dim ? "opacity-45" : ""}`}
                  >
                    <Avatar name={name} url={faces[id] ?? null} className={face} />
                  </span>
                  <span
                    className={`${badge} -top-1 -left-1.5 text-xs font-bold tabular-nums ${
                      id === me.id ? "bg-ink text-ground" : "bg-line text-ink"
                    }`}
                  >
                    {i + 1}
                  </span>
                  {id === leader &&
                    phase !== "done" &&
                    phase !== "reveal" &&
                    phase !== "assassin" && (
                      <span
                        className={`${badge} -top-1 -right-1.5 bg-ink text-ground ${crowned ? "pop" : ""}`}
                      >
                        <Crown />
                        <span className="sr-only">{t("Leader")}</span>
                      </span>
                    )}
                  {/* Says only that there is a note, since neighbours can see this screen. */}
                  {noted[id] && !isEmpty(noted[id]) && (
                    <span className={`${badge} -bottom-1 -left-1.5 bg-line text-ink`}>
                      <Pencil />
                      <span className="sr-only">{t("Has a note")}</span>
                    </span>
                  )}
                  {acted.includes(id) && (
                    <span
                      className={`${badge} -right-1.5 -bottom-1 bg-avalon text-on-art ${ticked ? "pop" : ""}`}
                    >
                      <Tick />
                      <span className="sr-only">{t("Done")}</span>
                    </span>
                  )}
                </span>
                {/* Its own ground, so the table's rim never runs through a name. */}
                <span className="mt-0.5 block max-w-full rounded-lg bg-ground px-1.5 text-center">
                  <span
                    className={`block truncate text-sm ${seats > 8 ? "leading-4" : "leading-5"} ${id === me.id ? "font-bold" : "font-semibold"}`}
                  >
                    {id === me.id ? t("You") : name}
                  </span>
                  {note && (
                    <Late
                      key={note.text}
                      as="span"
                      className={`block text-xs leading-4 font-semibold ${note.tone}`}
                      style={{
                        animationDelay:
                          note.passing || phase !== "team" ? `${i * 60}ms` : undefined,
                      }}
                    >
                      <span className={note.passing ? "passing block" : ""}>{note.text}</span>
                    </Late>
                  )}
                </span>
                {going && !pick && <span className="sr-only">{t("Going")}</span>}
              </>
            );
            return (
              <li key={id} className={seatClass} style={place(i)}>
                {pick || onNote ? (
                  <button
                    type="button"
                    aria-pressed={pick ? going : undefined}
                    disabled={
                      pick !== null &&
                      (barred || (!going && pick.size > 1 && picked.length >= pick.size))
                    }
                    onClick={() => (pick ? toggle(id) : onNote?.(id))}
                    className="flex w-full flex-col items-center transition-transform duration-150 active:scale-90"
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
          {Array.from({ length: seats - players.length }, (_, i) => (
            <li key={i} aria-hidden className={seatClass} style={place(players.length + i)}>
              <span
                className={`block rounded-full border-2 border-dashed border-line bg-ground ${face}`}
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
