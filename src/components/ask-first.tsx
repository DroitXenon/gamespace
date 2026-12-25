"use client";

import { useState } from "react";

const answer = "min-h-11 rounded-full border border-line px-4 font-semibold active:bg-ground";

/**
 * A button that asks before it acts, on the page itself. Never use `window.confirm()`: some phone
 * browsers block it without a word, and then the button seems to do nothing.
 */
export function AskFirst(props: {
  question: string;
  cancel: string;
  onYes: () => void;
  /** The button's text, which also answers yes. */
  children: React.ReactNode;
  label?: string;
  disabled?: boolean;
  className: string;
}) {
  const { question, cancel, onYes, children, label, disabled, className } = props;
  const [asking, setAsking] = useState(false);
  if (!asking || disabled) {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        onClick={() => setAsking(true)}
        className={className}
      >
        {children}
      </button>
    );
  }
  return (
    <div role="group" aria-label={question} className="rise w-full rounded-2xl bg-surface p-4">
      <p className="font-semibold break-words">{question}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {/* First, so a double tap on the button lands here and changes nothing. */}
        <button type="button" autoFocus onClick={() => setAsking(false)} className={answer}>
          {cancel}
        </button>
        <button
          type="button"
          onClick={() => {
            setAsking(false);
            onYes();
          }}
          className={`${answer} text-danger`}
        >
          {children}
        </button>
      </div>
    </div>
  );
}
