"use client";

import { unstable_rethrow } from "next/navigation";
import { AskFirst } from "@/components/ask-first";
import { Late, Together, useTrip } from "@/components/motion";
import { useState, useTransition } from "react";
import { deleteNotebook, renameNotebook } from "./actions";
import { CharacterList } from "./character-list";
import { CharacterSelect } from "./character-select";
import { TeamCounts } from "./new-form";
import { EXAMPLE_ID } from "./example";
import { NoteField } from "./note-field";
import {
  LIMITS,
  MAX_BLUFFS,
  MAX_LOG,
  MAX_SEATS,
  moveSeat,
  newSeat,
  nextSeatId,
  phaseLabel,
  removeSeat,
  seatName,
  type Notebook,
  type Seat,
} from "./notebook";
import { choiceClass, inputClass, quietButtonClass } from "./parts";
import { charactersOf } from "./script";
import { RuleList } from "./rule-list";
import { ScriptReference } from "./script-reference";
import { SeatCircle } from "./seat-circle";
import { SeatSheet } from "./seat-sheet";
import { characterName, scriptName, t } from "./t";
import { Votes } from "./votes";
import { useNotebook, type SaveStatus } from "./use-notebook";

type Update = (change: (book: Notebook) => Notebook) => void;
const TABS = ["Players", "Characters", "Votes", "Notes", "Script", "Rules"] as const;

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
            update((b) => removeSeat(b, open.id));
          }}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}

/** Closed at first, so a glance at your phone does not show that you are evil. */
function Bluffs({ book, update }: { book: Notebook; update: Update }) {
  const good = charactersOf(book.script).filter(
    (c) => c.team === "townsfolk" || c.team === "outsider",
  );
  return (
    <details className="rounded-2xl bg-surface px-4">
      <summary className="min-h-14 cursor-pointer content-center text-lg font-bold">
        {t("Demon's bluffs")}
      </summary>
      <div className="flex flex-col gap-2 pb-4">
        <p className="text-sm text-muted">
          {t("If you are evil: the good characters that are not in play.")}
        </p>
        {Array.from({ length: MAX_BLUFFS }, (_, i) => (
          <CharacterSelect
            key={i}
            label={t("Bluff {n}", { n: i + 1 })}
            script={book.script}
            choices={good.filter((c) => c.id === book.bluffs[i] || !book.bluffs.includes(c.id))}
            value={book.bluffs[i] ?? null}
            onChange={(id) =>
              update((b) => {
                const bluffs = [...b.bluffs];
                bluffs.splice(i, 1, ...(id ? [id] : []));
                return { ...b, bluffs };
              })
            }
          />
        ))}
      </div>
    </details>
  );
}

function Notes({ book, update }: { book: Notebook; update: Update }) {
  const next = phaseLabel(book.log.length);
  // Only the box last used shows its insert buttons.
  const [active, setActive] = useState<number | "notes">(book.log.length - 1);
  return (
    <div className="flex flex-col gap-5">
      {book.log.map((entry, i) => (
        <Late key={i}>
          <NoteField
            book={book}
            label={phaseLabel(i)}
            rows={3}
            value={entry}
            max={LIMITS.log}
            tools={active === i}
            onFocus={() => setActive(i)}
            placeholder={
              i % 2 === 0
                ? t("Who you chose, what you learned")
                : t("Claims, nominations, votes, executions")
            }
            onChange={(text) =>
              update((b) => ({ ...b, log: b.log.map((old, n) => (n === i ? text : old)) }))
            }
          />
        </Late>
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
      <Bluffs book={book} update={update} />
      <NoteField
        book={book}
        label={t("Anything else")}
        rows={5}
        value={book.notes}
        max={LIMITS.notes}
        tools={active === "notes"}
        onFocus={() => setActive("notes")}
        placeholder={t("Theories, bluffs, plans")}
        onChange={(notes) => update((b) => ({ ...b, notes }))}
      />
    </div>
  );
}

function RenameNotebook({ id, title }: { id: string; title: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  if (draft === null) {
    return (
      <button onClick={() => setDraft(title)} className={quietButtonClass}>
        {t("Rename notebook")}
      </button>
    );
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        start(async () => {
          try {
            const result = await renameNotebook(id, draft);
            setError(result.error);
            if (!result.error) setDraft(null);
          } catch {
            setError(t("Could not reach the server. Check your connection and try again."));
          }
        });
      }}
      className="rise flex w-full flex-col gap-3"
    >
      <input
        autoFocus
        aria-label={t("Notebook name")}
        value={draft}
        maxLength={LIMITS.title}
        autoComplete="off"
        onChange={(event) => setDraft(event.target.value)}
        className={inputClass}
      />
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
      <div className="flex gap-2">
        <button disabled={pending || !draft.trim()} className={quietButtonClass}>
          {pending ? t("Saving...") : t("Save")}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setDraft(null);
            setError(undefined);
          }}
          className={quietButtonClass}
        >
          {t("Cancel")}
        </button>
      </div>
    </form>
  );
}

function DeleteNotebook({ id }: { id: string }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const startTrip = useTrip(pending);
  return (
    <div>
      <AskFirst
        question={t("Delete this notebook for good?")}
        cancel={t("Cancel")}
        disabled={pending}
        onYes={() => {
          startTrip("back");
          start(async () => {
            try {
              setError((await deleteNotebook(id))?.error);
            } catch (problem) {
              // Success comes here too: the redirect is thrown.
              unstable_rethrow(problem);
              setError(t("Could not delete it. Check your connection."));
            }
          });
        }}
        className={`${quietButtonClass} text-danger`}
      >
        {pending ? t("Deleting...") : t("Delete notebook")}
      </AskFirst>
      <p role="alert" className="mt-2 text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

export function NotebookView(props: {
  id: string;
  /** As it is shown, already translated. */
  title: string;
  initial: Notebook;
  rev: string;
}) {
  const { id, title, initial, rev } = props;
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
      {id === EXAMPLE_ID ? (
        <p className="text-sm text-muted">{t("Try anything here. Changes are not saved.")}</p>
      ) : (
        <SaveLine status={status} retry={retry} overwrite={overwrite} />
      )}
      <div key={tab} className={`flex flex-col gap-5 ${moved ? "rise" : ""}`}>
        <Together>
          {tab === "Players" && <Players book={book} update={update} />}
          {tab === "Votes" && <Votes book={book} update={update} />}
          {tab === "Notes" && <Notes book={book} update={update} />}
          {tab === "Script" && (
            <>
              <p className="font-semibold break-words">{scriptName(book.script.name)}</p>
              <ScriptReference script={book.script} />
            </>
          )}
          {tab === "Characters" && (
            <CharacterList characters={charactersOf(book.script)} suspects={suspects} />
          )}
          {tab === "Rules" && <RuleList />}
        </Together>
      </div>
      {id !== EXAMPLE_ID && (
        <div className="flex flex-wrap items-start gap-2 border-t border-line/40 pt-4">
          <RenameNotebook id={id} title={title} />
          <DeleteNotebook id={id} />
        </div>
      )}
    </div>
  );
}
