"use client";

import { useEffect, useRef } from "react";
import { CHARACTERS, TEAMS, type Character } from "./characters";
import { LIMITS, leanOf, seatName, type Notebook, type Seat } from "./notebook";
import { choiceClass, inputClass, quietButtonClass, textareaClass } from "./parts";
import { charactersOf } from "./script";

function choicesFor(book: Notebook, seat: Seat): Character[] {
  const onScript = charactersOf(book.script).filter((c) => c.team !== "other");
  if (!seat.traveller) return onScript.filter((c) => c.team !== "traveller");
  // Any Traveller can join any script.
  const custom = onScript.filter((c) => c.team === "traveller" && c.homebrew);
  return [...custom, ...[...CHARACTERS.values()].filter((c) => c.team === "traveller")];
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
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-xl overscroll-contain rounded-t-3xl bg-ground text-ink outline outline-line backdrop:bg-black/70 sm:mb-auto sm:rounded-3xl"
    >
      <div className="gutter flex flex-col gap-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-ground py-3">
          <h2 className="min-w-0 truncate text-2xl font-bold">{seatName(book, seat)}</h2>
          <button onClick={() => dialog.current?.close()} className={`${quietButtonClass} shrink-0`}>
            Done
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            aria-pressed={seat.dead}
            onClick={() => onChange({ dead: !seat.dead, ghostVoteUsed: false })}
            className={choiceClass(seat.dead)}
          >
            Dead
          </button>
          {seat.dead && (
            <button
              aria-pressed={seat.ghostVoteUsed}
              onClick={() => onChange({ ghostVoteUsed: !seat.ghostVoteUsed })}
              className={choiceClass(seat.ghostVoteUsed)}
            >
              Ghost vote used
            </button>
          )}
          {(["good", "evil"] as const).map((lean) => (
            <button
              key={lean}
              aria-pressed={seat.lean === lean}
              onClick={() => onChange({ lean: seat.lean === lean ? null : lean })}
              className={choiceClass(seat.lean === lean)}
            >
              {isMe ? (lean === "good" ? "Good" : "Evil") : lean === "good" ? "Seems good" : "Seems evil"}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1.5 font-medium">
          Notes
          <textarea
            rows={3}
            value={seat.note}
            maxLength={LIMITS.seatNote}
            placeholder={isMe ? "What you've told people" : "Claims, votes, who they talked to"}
            onChange={(event) => onChange({ note: event.target.value })}
            className={`${textareaClass} font-normal`}
          />
        </label>

        <section className="flex flex-col gap-4">
          <h3 className="text-xl font-bold">{isMe ? "Your character" : "Could be"}</h3>
          {TEAMS.map(({ id: team, label }) => {
            const members = choices.filter((c) => c.team === team);
            return (
              members.length > 0 && (
                <div key={team} role="group" aria-label={label}>
                  <h4 className="mb-2 text-sm font-semibold text-muted">{label}</h4>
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
                          {character.name}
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
          <h3 className="text-xl font-bold">Seat</h3>
          <label className="flex flex-col gap-1.5 font-medium">
            Name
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
                This is me
              </button>
            )}
            <button
              aria-pressed={seat.traveller}
              onClick={() => onChange({ traveller: !seat.traveller, characters: [] })}
              className={choiceClass(seat.traveller)}
            >
              Traveller
            </button>
            <button onClick={() => onMove(1)} className={quietButtonClass}>
              Move clockwise
            </button>
            <button onClick={() => onMove(-1)} className={quietButtonClass}>
              Move anticlockwise
            </button>
            {book.seats.length > 1 && (
              <button
                onClick={() => {
                  if (window.confirm(`Remove ${seatName(book, seat)} and your notes on them?`)) onRemove();
                }}
                className={`${quietButtonClass} text-danger`}
              >
                Remove
              </button>
            )}
          </div>
        </section>
      </div>
    </dialog>
  );
}
