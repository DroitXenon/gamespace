"use client";

import { Late } from "@/components/motion";
import { useId, useRef, useState } from "react";
import { phaseLabel, seatName, type Notebook } from "./notebook";
import { choiceClass, quietButtonClass, textareaClass } from "./parts";
import { charactersOf } from "./script";
import { characterName, t } from "./t";

type Kind = "Player" | "Character" | "Day or night";

/** A text box with buttons that type a player, character or day for you. */
export function NoteField(props: {
  book: Notebook;
  label: string;
  value: string;
  max: number;
  rows: number;
  placeholder: string;
  onChange: (text: string) => void;
  /** Hidden until the box is used, when a page has many of them. */
  tools?: boolean;
  onFocus?: () => void;
  heading?: string;
}) {
  const { book, label, value, max, rows, placeholder, onChange, tools = true, onFocus } = props;
  const id = useId();
  const box = useRef<HTMLTextAreaElement>(null);
  const [open, setOpen] = useState<Kind | null>(null);

  const words: Record<Kind, () => string[]> = {
    Player: () => book.seats.map((seat) => seatName(book, seat)),
    Character: () =>
      charactersOf(book.script)
        .filter((c) => c.team !== "fabled" && c.team !== "other")
        .map(characterName),
    "Day or night": () => book.log.map((_, i) => phaseLabel(i)),
  };

  function insert(word: string) {
    const field = box.current;
    if (!field || value.length + word.length > max) return;
    const [start, end] = [field.selectionStart, field.selectionEnd];
    onChange(value.slice(0, start) + word + value.slice(end));
    // Once React has put the new text in the box, carry on typing after the word.
    requestAnimationFrame(() => {
      field.focus({ preventScroll: true });
      field.setSelectionRange(start + word.length, start + word.length);
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={props.heading ?? "text-lg font-bold"}>
        {label}
      </label>
      <textarea
        ref={box}
        id={id}
        rows={rows}
        value={value}
        maxLength={max}
        placeholder={placeholder}
        onFocus={onFocus}
        onChange={(event) => onChange(event.target.value)}
        className={textareaClass}
      />
      {tools && (
        <Late role="group" aria-label={t("Insert into {label}", { label })}>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["Player", t("+ Player")],
                ["Character", t("+ Character")],
                ["Day or night", t("+ Day")],
              ] as const
            ).map(([kind, text]) => (
              <button
                key={kind}
                type="button"
                aria-expanded={open === kind}
                onClick={() => setOpen(open === kind ? null : kind)}
                className={`${quietButtonClass} ${open === kind ? "bg-surface" : ""}`}
              >
                {text}
              </button>
            ))}
          </div>
          {open && (
            <div
              key={open}
              className="rise mt-2 flex max-h-52 flex-wrap gap-2 overflow-y-auto overscroll-contain"
            >
              {words[open]().map((word, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => insert(word)}
                  className={choiceClass(false)}
                >
                  {word}
                </button>
              ))}
            </div>
          )}
        </Late>
      )}
    </div>
  );
}
