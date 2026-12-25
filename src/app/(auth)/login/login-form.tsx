"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { PinField, primaryButton } from "@/components/form";
import type { LoginChoice } from "@/lib/members";
import { logIn } from "../actions";

/** Two steps: pick a name, then enter its PIN. */
export function LoginForm({ members }: { members: LoginChoice[] }) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [enteringPin, setEnteringPin] = useState(false);
  const chosen = members.find((member) => member.id === chosenId);

  if (chosen && enteringPin) {
    return <PinStep member={chosen} onBack={() => setEnteringPin(false)} />;
  }
  if (members.length === 0) {
    return (
      <>
        <h1 className="display text-4xl">Log in</h1>
        <p>No one has an account yet.</p>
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
      <h1 className="display text-4xl">Who are you?</h1>
      <fieldset>
        <legend className="sr-only">Your name</legend>
        <div className="flex flex-col gap-2">
          {members.map((member) => (
            <label
              key={member.id}
              className="flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 has-checked:border-ink has-checked:bg-rule has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name="member"
                required
                checked={member.id === chosenId}
                onChange={() => setChosenId(member.id)}
                className="peer sr-only"
              />
              <Avatar name={member.name} url={member.avatarUrl} className="size-11 text-lg" />
              <span className="min-w-0 flex-1 truncate text-lg font-semibold">{member.name}</span>
              <span
                aria-hidden
                className="size-5 shrink-0 rounded-full border-2 border-line peer-checked:border-6 peer-checked:border-ink"
              />
            </label>
          ))}
        </div>
      </fieldset>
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
    form.current?.querySelector<HTMLInputElement>("#pin")?.focus();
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
      className="flex flex-col gap-5"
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
