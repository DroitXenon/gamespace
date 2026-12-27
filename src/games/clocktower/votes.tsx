"use client";

import { AskFirst } from "@/components/ask-first";
import { Late } from "@/components/motion";
import { useState } from "react";
import { selectClass } from "./character-select";
import {
  dayNow,
  isExile,
  MAX_VOTES,
  nextVoteId,
  phaseLabel,
  seatName,
  tally,
  withVotes,
  type Notebook,
  type Vote,
} from "./notebook";
import { choiceClass, quietButtonClass } from "./parts";
import { t } from "./t";

type Update = (change: (book: Notebook) => Notebook) => void;

export const nameOfSeat = (book: Notebook, id: string | null) => {
  const seat = book.seats.find((s) => s.id === id);
  return seat ? seatName(book, seat) : t("Someone");
};

function SeatSelect(props: {
  label: string;
  book: Notebook;
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const { label, book, value, onChange } = props;
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-semibold">
      {label}
      <select
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || null)}
        className={`${selectClass} font-normal`}
      >
        <option value="">{t("Not set")}</option>
        {book.seats.map((seat) => (
          <option key={seat.id} value={seat.id}>
            {seatName(book, seat)}
          </option>
        ))}
      </select>
    </label>
  );
}

function Editor({ book, vote, update }: { book: Notebook; vote: Vote; update: Update }) {
  const exile = isExile(book, vote);
  const nominee = book.seats.find((seat) => seat.id === vote.on);
  const change = (changes: Partial<Vote>) =>
    update((b) =>
      withVotes(
        b,
        b.votes.map((v) => (v.id === vote.id ? { ...v, ...changes } : v)),
      ),
    );
  const { votesNeeded, exileNeeded } = tally(book.seats);
  const days = Array.from({ length: (dayNow(book) + 1) / 2 }, (_, i) => i * 2 + 1);

  return (
    <div className="rise flex flex-col gap-4 pb-4">
      <div className="flex gap-3">
        <SeatSelect
          label={t("Nominated by")}
          book={book}
          value={vote.by}
          onChange={(by) => change({ by })}
        />
        <SeatSelect
          label={t("Nominee")}
          book={book}
          value={vote.on}
          onChange={(on) => change({ on })}
        />
      </div>
      <div role="group" aria-label={t("Who voted")} className="flex flex-col gap-2">
        <p className="text-sm font-semibold">{t("Who voted")}</p>
        <div className="flex flex-wrap gap-2">
          {book.seats.map((seat) => {
            const voted = vote.voters.includes(seat.id);
            const name = seatName(book, seat);
            return (
              <button
                key={seat.id}
                aria-pressed={voted}
                onClick={() =>
                  change({
                    voters: voted
                      ? vote.voters.filter((id) => id !== seat.id)
                      : [...vote.voters, seat.id],
                  })
                }
                className={`${choiceClass(voted)} max-w-full truncate`}
              >
                {seat.dead ? t("{name} (dead)", { name }) : name}
              </button>
            );
          })}
        </div>
        {vote.phase === dayNow(book) && (
          <p className="text-sm text-muted">
            {exile
              ? t("Exile needs {n} with the players as they are now. No ghost votes are spent.", {
                  n: exileNeeded,
                })
              : t(
                  "Execution needs {n} with the players as they are now, and the most votes today.",
                  {
                    n: votesNeeded,
                  },
                )}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          aria-pressed={vote.executed}
          onClick={() => change({ executed: !vote.executed })}
          className={choiceClass(vote.executed)}
        >
          {exile ? t("Exiled") : t("Executed")}
        </button>
        {vote.executed && nominee && !nominee.dead && (
          <button
            onClick={() =>
              update((b) => ({
                ...b,
                seats: b.seats.map((seat) =>
                  seat.id === nominee.id
                    ? { ...seat, dead: true, diedAt: vote.phase, ghostVoteUsed: false }
                    : seat,
                ),
              }))
            }
            className={quietButtonClass}
          >
            {t("Mark {name} dead", { name: seatName(book, nominee) })}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("Day")}
          <select
            value={vote.phase}
            onChange={(event) => change({ phase: Number(event.target.value) })}
            className={`${selectClass} font-normal`}
          >
            {[...new Set([...days, vote.phase])].map((phase) => (
              <option key={phase} value={phase}>
                {phaseLabel(phase)}
              </option>
            ))}
          </select>
        </label>
        <AskFirst
          question={t("Delete this nomination?")}
          cancel={t("Cancel")}
          onYes={() =>
            update((b) =>
              withVotes(
                b,
                b.votes.filter((v) => v.id !== vote.id),
              ),
            )
          }
          className={`${quietButtonClass} text-danger`}
        >
          {t("Delete")}
        </AskFirst>
      </div>
    </div>
  );
}

export function Votes({ book, update }: { book: Notebook; update: Update }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const days = [...new Set(book.votes.map((vote) => vote.phase))].sort((a, b) => b - a);
  const today = dayNow(book);
  return (
    <div className="flex flex-col gap-6">
      <button
        disabled={book.votes.length >= MAX_VOTES}
        onClick={() => {
          const id = nextVoteId(book.votes);
          const vote = { id, phase: today, by: null, on: null, voters: [], executed: false };
          update((b) => withVotes(b, [...b.votes, vote]));
          setOpenId(id);
        }}
        className={`${quietButtonClass} self-start`}
      >
        {t("Add a nomination, {day}", { day: phaseLabel(today) })}
      </button>
      {days.length === 0 && (
        <p className="text-muted">
          {t("Write down who nominated whom and who voted. Votes by the dead use up ghost votes.")}
        </p>
      )}
      {days.map((day) => (
        <section key={day} className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">{phaseLabel(day)}</h2>
          <ul className="flex flex-col gap-2">
            {book.votes
              .filter((vote) => vote.phase === day)
              .map((vote) => {
                const open = openId === vote.id;
                const names = { by: nameOfSeat(book, vote.by), on: nameOfSeat(book, vote.on) };
                return (
                  <Late as="li" key={vote.id} className="rounded-2xl border border-line px-4">
                    <button
                      aria-expanded={open}
                      onClick={() => setOpenId(open ? null : vote.id)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 py-2 text-left"
                    >
                      <span className="min-w-0 font-semibold break-words">
                        {t("{by} nominated {on}", names)}
                      </span>
                      <span className="shrink-0 text-right text-sm text-muted">
                        {t(vote.voters.length === 1 ? "{n} vote" : "{n} votes", {
                          n: vote.voters.length,
                        })}
                        {vote.executed && (
                          <span className="block font-semibold text-ink">
                            {isExile(book, vote) ? t("Exiled") : t("Executed")}
                          </span>
                        )}
                      </span>
                    </button>
                    {open && <Editor book={book} vote={vote} update={update} />}
                  </Late>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
