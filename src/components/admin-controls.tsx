"use client";

import { unstable_rethrow } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import type { FormState } from "@/lib/form-state";
import { AskFirst } from "./ask-first";
import { useTrip } from "./motion";

const UNREACHABLE = { error: "Could not reach the server. Try again." };

/** Shows the change at once, and goes back if it could not be saved. */
export function SettingSwitch(props: {
  label: string;
  hint?: string;
  on: boolean;
  action: (on: boolean) => Promise<FormState>;
}) {
  const { label, hint, on, action } = props;
  const [shown, show] = useOptimistic(on);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const flip = () =>
    start(async () => {
      show(!shown);
      const reply = await action(!shown).catch(() => UNREACHABLE);
      setError(reply?.error);
    });
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        disabled={pending}
        onClick={flip}
        className="flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left"
      >
        <span className="min-w-0">
          <span className="block text-lg font-semibold">{label}</span>
          {hint && <span className="block text-sm text-muted">{hint}</span>}
        </span>
        <span
          aria-hidden
          className={`flex h-8 w-14 shrink-0 items-center rounded-full border p-1 transition-colors motion-reduce:transition-none ${
            shown ? "border-smash bg-smash" : "border-line bg-surface"
          }`}
        >
          <span
            className={`size-5.5 rounded-full transition-transform motion-reduce:transition-none ${
              shown ? "translate-x-6 bg-on-art" : "bg-ink"
            }`}
          />
        </span>
      </button>
      <p role="alert" className="pb-3 text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

/** A button for something that cannot be undone, so it asks first. */
export function DangerButton(props: {
  question: string;
  action: () => Promise<FormState>;
  /** Says which one, for screen readers, when many buttons share a text. */
  label?: string;
  /** It ends on the page this one was opened from. */
  leadsBack?: boolean;
  children: React.ReactNode;
}) {
  const { question, action, label, leadsBack, children } = props;
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const startTrip = useTrip(pending);
  return (
    <>
      <AskFirst
        question={question}
        cancel="Cancel"
        label={label}
        disabled={pending}
        onYes={() => {
          if (leadsBack) startTrip("back");
          start(async () => {
            const reply = await action().catch((problem) => {
              // Success comes here too: the redirect is thrown.
              unstable_rethrow(problem);
              return UNREACHABLE;
            });
            setError(reply?.error);
          });
        }}
        className="min-h-11 self-start rounded-full border border-line px-4 font-semibold text-danger active:bg-surface disabled:opacity-60"
      >
        {children}
      </AskFirst>
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
    </>
  );
}
