"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { PinField, primaryButton } from "@/components/form";
import type { LoginChoice } from "@/lib/members";
import { logIn } from "../actions";

/** Two steps: pick a name, then enter its PIN. */
export function LoginForm({ members }: { members: LoginChoice[] }) {
  const [chosenId, setChosenId] = useState("");
  const [enteringPin, setEnteringPin] = useState(false);
  const chosen = members.find((member) => member.id === chosenId);

  if (chosen && enteringPin) {
    return <PinStep member={chosen} onBack={() => setEnteringPin(false)} />;
  }
  if (members.length === 0) {
    return (
      <>
        <h1 className="display text-center text-4xl">Log in</h1>
        <p className="text-center">No one has an account yet.</p>
      </>
    );
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setEnteringPin(true);
      }}
      className="flex flex-col gap-5"
    >
      <h1 className="display text-center text-4xl">Who are you?</h1>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="member" className="font-medium">
          Your name
        </label>
        <div className="relative">
          <select
            id="member"
            required
            value={chosenId}
            onChange={(event) => setChosenId(event.target.value)}
            className="h-14 w-full cursor-pointer appearance-none truncate rounded-xl border border-line bg-surface pr-12 pl-4 text-lg"
          >
            <option value="" disabled>
              Choose your name
            </option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 fill-none stroke-current stroke-2"
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <button disabled={!chosen} className={primaryButton}>
        Log in
      </button>
    </form>
  );
}

function PinStep({ member, onBack }: { member: LoginChoice; onBack: () => void }) {
  const [state, action, pending] = useActionState(logIn, null);
  const form = useRef<HTMLFormElement>(null);

  // A wrong PIN is always retyped from the start.
  useEffect(() => {
    if (!state?.error) return;
    form.current?.reset();
    const pin = form.current?.querySelector<HTMLInputElement>("#pin");
    pin?.focus();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      pin?.animate({ translate: ["0", "-8px", "8px", "-5px", "5px", "0"] }, 360);
  }, [state]);

  return (
    <form
      ref={form}
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="rise flex flex-col gap-5"
    >
      <h1 className="sr-only">Enter your PIN</h1>
      <div className="flex items-center gap-3">
        <Avatar name={member.name} url={member.avatarUrl} className="size-14 text-2xl" />
        <p className="min-w-0 flex-1 truncate text-xl font-bold">{member.name}</p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 shrink-0 text-muted underline underline-offset-4"
        >
          Not you?
        </button>
      </div>
      <input type="hidden" name="member" value={member.id} />
      <PinField
        name="pin"
        label="6-digit PIN"
        autoComplete="current-password"
        autoFocus
        readOnly={pending}
        onChange={(event) => {
          if (/^[0-9]{6}$/.test(event.target.value)) event.target.form?.requestSubmit();
        }}
      />
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <button disabled={pending} className={primaryButton}>
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}
