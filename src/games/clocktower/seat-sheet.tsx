"use client";

import { AskFirst } from "@/components/ask-first";
import { Late, Together } from "@/components/motion";
import { useEffect, useRef } from "react";
import { CHARACTERS, TEAMS, type Character } from "./characters";
import { CharacterSelect } from "./character-select";
import { NoteField } from "./note-field";
import {
  claimOf,
  isExile,
  LIMITS,
  leanOf,
  MARKS,
  phaseLabel,
  phaseNow,
  seatName,
  timeline,
  withClaim,
  type Moment,
  type Notebook,
  type Seat,
} from "./notebook";
import { choiceClass, inputClass, quietButtonClass } from "./parts";
import { charactersOf } from "./script";
import { characterName, nameOfId, t } from "./t";
import { nameOfSeat } from "./votes";

function choicesFor(book: Notebook, seat: Seat): Character[] {
  const onScript = charactersOf(book.script).filter(
    (c) => c.team !== "other" && c.team !== "fabled",
  );
  if (!seat.traveller) return onScript.filter((c) => c.team !== "traveller");
  // Any Traveller can join any script.
  const custom = onScript.filter((c) => c.team === "traveller" && c.homebrew);
  return [...custom, ...[...CHARACTERS.values()].filter((c) => c.team === "traveller")];
}

function momentText(book: Notebook, moment: Moment) {
  if (moment.kind === "died") return t("Died");
  if (moment.kind === "claim") {
    return t("Said they are {name}", { name: nameOfId(book.script, moment.character) });
  }
  const { vote } = moment;
  if (moment.kind === "nominated") {
    return t("Nominated {name}", { name: nameOfSeat(book, vote.on) });
  }
  if (moment.kind === "voted") return t("Voted on {name}", { name: nameOfSeat(book, vote.on) });
  const text = t("Nominated by {name}, votes: {n}", {
    name: nameOfSeat(book, vote.by),
    n: vote.voters.length,
  });
  if (!vote.executed) return text;
  return [text, isExile(book, vote) ? t("Exiled") : t("Executed")].join(t(", "));
}

function Timeline({ book, seat }: { book: Notebook; seat: Seat }) {
  const moments = timeline(book, seat);
  if (moments.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xl font-bold">{t("Timeline")}</h3>
      <ol className="flex flex-col">
        {moments.map((moment, i) => (
          <li key={i} className="flex gap-3 border-t border-line/40 py-2">
            <span className="w-16 shrink-0 text-muted">
              {moment.phase !== moments[i - 1]?.phase && phaseLabel(moment.phase)}
            </span>
            <span className="min-w-0 break-words">{momentText(book, moment)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SeatSheet({
  book,
  seat,
  onChange,
  onMe,
  onMove,
  onRemove,
  onClose,
}: {
  book: Notebook;
  seat: Seat;
  onChange: (change: Partial<Seat>) => void;
  onMe: () => void;
  onMove: (by: 1 | -1) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  /** Slides away first; closing at once would make it vanish. */
  function close() {
    const sheet = dialog.current;
    if (!sheet) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timing = { duration: still ? 0 : 200, easing: "ease-in", fill: "forwards" } as const;
    sheet.animate({ opacity: 0 }, { ...timing, pseudoElement: "::backdrop" });
    const leaving = sheet.animate({ transform: "translateY(100%)" }, timing);
    leaving.onfinish = () => sheet.close();
  }

  const isMe = book.me === seat.id;
  const choices = choicesFor(book, seat);

  function toggle(character: Character) {
    const picked = seat.characters.includes(character.id);
    // You are exactly one character; anyone else can be several until you know.
    const characters = picked
      ? seat.characters.filter((id) => id !== character.id)
      : isMe
        ? [character.id]
        : [...seat.characters, character.id];
    onChange({ characters, ...(isMe && !picked && { lean: leanOf(character.team) }) });
  }

  return (
    <dialog
      ref={dialog}
      aria-label={seatName(book, seat)}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="sheet mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-xl overscroll-contain rounded-t-3xl bg-ground text-ink outline outline-line backdrop:bg-black/70 sm:mb-auto sm:rounded-3xl"
    >
      <Together>
        <div className="gutter flex flex-col gap-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-ground py-3">
            <h2 className="min-w-0 truncate text-2xl font-bold">{seatName(book, seat)}</h2>
            <button onClick={close} className={`${quietButtonClass} shrink-0`}>
              {t("Done")}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              aria-pressed={seat.dead}
              onClick={() =>
                onChange({
                  dead: !seat.dead,
                  diedAt: seat.dead ? null : phaseNow(book),
                  ghostVoteUsed: false,
                })
              }
              className={choiceClass(seat.dead)}
            >
              {t("Dead")}
            </button>
            {seat.dead && (
              <Late how="pop">
                <button
                  aria-pressed={seat.ghostVoteUsed}
                  onClick={() => onChange({ ghostVoteUsed: !seat.ghostVoteUsed })}
                  className={choiceClass(seat.ghostVoteUsed)}
                >
                  {t("Ghost vote used")}
                </button>
              </Late>
            )}
            {(["good", "evil"] as const).map((lean) => (
              <button
                key={lean}
                aria-pressed={seat.lean === lean}
                onClick={() => onChange({ lean: seat.lean === lean ? null : lean })}
                className={choiceClass(seat.lean === lean)}
              >
                {isMe
                  ? lean === "good"
                    ? t("Good")
                    : t("Evil")
                  : lean === "good"
                    ? t("Seems good")
                    : t("Seems evil")}
              </button>
            ))}
          </div>

          <div role="group" aria-label={t("Tonight or today")} className="flex flex-col gap-2">
            <p className="font-medium">{t("Tonight or today")}</p>
            <div className="flex flex-wrap gap-2">
              {MARKS.map(({ id, label }) => {
                const marked = seat.marks.includes(id);
                return (
                  <button
                    key={id}
                    aria-pressed={marked}
                    onClick={() =>
                      onChange({
                        marks: marked ? seat.marks.filter((m) => m !== id) : [...seat.marks, id],
                      })
                    }
                    className={choiceClass(marked)}
                  >
                    {t(label)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p aria-hidden className="font-medium">
              {isMe ? t("You say you are") : t("Says they are")}
            </p>
            <CharacterSelect
              label={isMe ? t("You say you are") : t("Says they are")}
              script={book.script}
              choices={choices}
              value={claimOf(seat)}
              onChange={(id) => onChange({ claims: withClaim(seat, phaseNow(book), id) })}
            />
          </div>

          <NoteField
            book={book}
            label={t("Notes")}
            heading="font-medium"
            rows={3}
            value={seat.note}
            max={LIMITS.seatNote}
            placeholder={
              isMe ? t("What you've told people") : t("Claims, votes, who they talked to")
            }
            onChange={(note) => onChange({ note })}
          />

          <Timeline book={book} seat={seat} />

          <section className="flex flex-col gap-4">
            <h3 className="text-xl font-bold">{isMe ? t("Your character") : t("Could be")}</h3>
            {TEAMS.map(({ id: team, label }) => {
              const members = choices.filter((c) => c.team === team);
              return (
                members.length > 0 && (
                  <div key={team} role="group" aria-label={t(label)}>
                    <h4 className="mb-2 text-sm font-semibold text-muted">{t(label)}</h4>
                    <div className="flex flex-wrap gap-2">
                      {members.map((character) => {
                        const picked = seat.characters.includes(character.id);
                        return (
                          <button
                            key={character.id}
                            aria-pressed={picked}
                            onClick={() => toggle(character)}
                            className={choiceClass(picked)}
                          >
                            {characterName(character)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              );
            })}
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-xl font-bold">{t("Seat")}</h3>
            <label className="flex flex-col gap-1.5 font-medium">
              {t("Name")}
              <input
                value={seat.name}
                maxLength={LIMITS.name}
                autoComplete="off"
                onChange={(event) => onChange({ name: event.target.value })}
                className={`${inputClass} font-normal`}
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {!isMe && (
                <button onClick={onMe} className={quietButtonClass}>
                  {t("This is me")}
                </button>
              )}
              <button
                aria-pressed={seat.traveller}
                onClick={() => onChange({ traveller: !seat.traveller, characters: [], claims: [] })}
                className={choiceClass(seat.traveller)}
              >
                {t("Traveller")}
              </button>
              <button onClick={() => onMove(1)} className={quietButtonClass}>
                {t("Move clockwise")}
              </button>
              <button onClick={() => onMove(-1)} className={quietButtonClass}>
                {t("Move anticlockwise")}
              </button>
              {book.seats.length > 1 && (
                <AskFirst
                  question={t("Remove {name} and your notes on them?", {
                    name: seatName(book, seat),
                  })}
                  cancel={t("Cancel")}
                  onYes={onRemove}
                  className={`${quietButtonClass} text-danger`}
                >
                  {t("Remove")}
                </AskFirst>
              )}
            </div>
          </section>
        </div>
      </Together>
    </dialog>
  );
}
