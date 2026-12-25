"use client";

import { useState, useTransition } from "react";
import { deleteNotebook } from "./actions";
import { TeamCounts } from "./new-form";
import {
  LIMITS,
  MAX_LOG,
  MAX_SEATS,
  moveSeat,
  newSeat,
  nextSeatId,
  phaseLabel,
  seatName,
  type Notebook,
  type Seat,
} from "./notebook";
import { choiceClass, quietButtonClass, textareaClass } from "./parts";
import { charactersOf } from "./script";
import { ScriptReference } from "./script-reference";
import { SeatCircle } from "./seat-circle";
import { SeatSheet } from "./seat-sheet";
import { characterName, scriptName, t } from "./t";
import { useNotebook, type SaveStatus } from "./use-notebook";

type Update = (change: (book: Notebook) => Notebook) => void;
const TABS = ["Players", "Notes", "Script"] as const;

function SaveLine(props: { status: SaveStatus; retry: () => void; overwrite: () => void }) {
  const { status, retry, overwrite } = props;
  if (status === "conflict") {
    return (
      <div role="alert" className="flex flex-col gap-3 rounded-2xl bg-surface p-4">
        <p className="font-semibold">
          {t("This notebook was changed somewhere else. Changes here aren't being saved.")}
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.location.reload()} className={quietButtonClass}>
            {t("Load the other copy")}
          </button>
          <button onClick={overwrite} className={quietButtonClass}>
            {t("Keep this copy")}
          </button>
        </div>
      </div>
    );
  }
  if (status === "error") {
    return (
      <div role="alert" className="flex items-center justify-between gap-3 text-danger">
        <p>{t("Not saved. Check your connection.")}</p>
        <button onClick={retry} className={`${quietButtonClass} shrink-0`}>
          {t("Try again")}
        </button>
      </div>
    );
  }
  return <p className="text-sm text-muted">{status === "saving" ? t("Saving...") : t("Saved")}</p>;
}

function Players({ book, update }: { book: Notebook; update: Update }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = book.seats.find((seat) => seat.id === openId);
  const setups = charactersOf(book.script).filter((c) => c.setup);
  const change = (id: string, changes: Partial<Seat>) =>
    update((b) => ({
      ...b,
      seats: b.seats.map((seat) => (seat.id === id ? { ...seat, ...changes } : seat)),
    }));

  return (
    <div className="flex flex-col gap-6">
      <SeatCircle book={book} onPick={setOpenId} />
      <button
        disabled={book.seats.length >= MAX_SEATS}
        onClick={() =>
          update((b) => ({ ...b, seats: [...b.seats, newSeat(nextSeatId(b.seats), "", true)] }))
        }
        className={`${quietButtonClass} self-center`}
      >
        {t("Add a Traveller")}
      </button>
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">{t("Starting teams")}</h2>
        <TeamCounts players={book.seats.filter((seat) => !seat.traveller).length} />
        {setups.length > 0 && (
          <p className="text-sm text-muted">
            {t("May change it: {list}.", {
              list: t.list(
                setups.map((c) =>
                  t("{name} ({setup})", { name: characterName(c), setup: t(c.setup!) }),
                ),
              ),
            })}
          </p>
        )}
      </section>
      {open && (
        <SeatSheet
          key={open.id}
          book={book}
          seat={open}
          onChange={(changes) => change(open.id, changes)}
          onMe={() => update((b) => ({ ...b, me: open.id }))}
          onMove={(by) => update((b) => ({ ...b, seats: moveSeat(b.seats, open.id, by) }))}
          onRemove={() => {
            setOpenId(null);
            update((b) => ({
              ...b,
              me: b.me === open.id ? null : b.me,
              seats: b.seats.filter((seat) => seat.id !== open.id),
            }));
          }}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

function Notes({ book, update }: { book: Notebook; update: Update }) {
  const next = phaseLabel(book.log.length);
  return (
    <div className="flex flex-col gap-5">
      {book.log.map((entry, i) => (
        <label key={i} className="flex flex-col gap-1.5 text-lg font-bold">
          {phaseLabel(i)}
          <textarea
            rows={3}
            value={entry}
            maxLength={LIMITS.log}
            placeholder={
              i % 2 === 0
                ? t("Who you chose, what you learned")
                : t("Claims, nominations, votes, executions")
            }
            onChange={(event) => {
              const text = event.target.value;
              update((b) => ({ ...b, log: b.log.map((old, n) => (n === i ? text : old)) }));
            }}
            className={`${textareaClass} font-normal`}
          />
        </label>
      ))}
      <div className="flex flex-wrap gap-2">
        {book.log.length < MAX_LOG && (
          <button
            onClick={() => update((b) => ({ ...b, log: [...b.log, ""] }))}
            className={quietButtonClass}
          >
            {t("Add {phase}", { phase: next })}
          </button>
        )}
        {book.log.length > 1 && !book.log.at(-1)?.trim() && (
          <button
            onClick={() => update((b) => ({ ...b, log: b.log.slice(0, -1) }))}
            className={quietButtonClass}
          >
            {t("Remove {phase}", { phase: phaseLabel(book.log.length - 1) })}
          </button>
        )}
      </div>
      <label className="flex flex-col gap-1.5 text-lg font-bold">
        {t("Anything else")}
        <textarea
          rows={5}
          value={book.notes}
          maxLength={LIMITS.notes}
          placeholder={t("Theories, bluffs, plans")}
          onChange={(event) => {
            const notes = event.target.value;
            update((b) => ({ ...b, notes }));
          }}
          className={`${textareaClass} font-normal`}
        />
      </label>
    </div>
  );
}

function DeleteNotebook({ id }: { id: string }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <div className="border-t border-line/40 pt-4">
      <button
        disabled={pending}
        onClick={() => {
          if (!window.confirm(t("Delete this notebook for good?"))) return;
          start(async () => {
            try {
              setError((await deleteNotebook(id))?.error);
            } catch {
              setError(t("Could not delete it. Check your connection."));
            }
          });
        }}
        className={`${quietButtonClass} text-danger`}
      >
        {pending ? t("Deleting...") : t("Delete notebook")}
      </button>
      <p role="alert" className="mt-2 text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

export function NotebookView({ id, initial, rev }: { id: string; initial: Notebook; rev: string }) {
  const { book, status, update, retry, overwrite } = useNotebook(id, initial, rev);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Players");
  const [moved, setMoved] = useState(false);
  const suspects: Record<string, string[]> = {};
  for (const seat of book.seats) {
    for (const character of seat.characters) {
      (suspects[character] ??= []).push(seat.id === book.me ? t("you") : seatName(book, seat));
    }
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-2">
        {TABS.map((name) => (
          <button
            key={name}
            aria-pressed={tab === name}
            onClick={() => {
              setTab(name);
              setMoved(true);
            }}
            className={choiceClass(tab === name)}
          >
            {t(name)}
          </button>
        ))}
      </div>
      <SaveLine status={status} retry={retry} overwrite={overwrite} />
      <div key={tab} className={`flex flex-col gap-5 ${moved ? "rise" : ""}`}>
        {tab === "Players" && <Players book={book} update={update} />}
        {tab === "Notes" && <Notes book={book} update={update} />}
        {tab === "Script" && (
          <>
            <p className="font-semibold break-words">{scriptName(book.script.name)}</p>
            <ScriptReference script={book.script} suspects={suspects} />
          </>
        )}
      </div>
      <DeleteNotebook id={id} />
    </div>
  );
}
