"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Choice, Dropdown } from "@/components/dropdown";
import { ActionForm, PinField, primaryButton } from "@/components/form";
import type { LoginChoice } from "@/lib/members";
import { chooseFirstPin, logIn } from "../actions";

/** Two steps: pick a name, then enter its PIN. */
export function LoginForm(props: {
  members: LoginChoice[];
  /** The invitation to open afterwards. */
  night: string | null;
}) {
  const { members, night } = props;
  const [chosenId, setChosenId] = useState("");
  const [enteringPin, setEnteringPin] = useState(false);
  const chosen = members.find((member) => member.id === chosenId);

  if (chosen && enteringPin) {
    return <PinStep member={chosen} night={night} onBack={() => setEnteringPin(false)} />;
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
      <div className="relative grid">
        <Dropdown
          label="Your name"
          value={chosen?.name ?? "Choose your name"}
          columns="grid-cols-1"
          closeOnChoose
        >
          {members.map((member) => (
            <Choice
              key={member.id}
              chosen={member.id === chosenId}
              onChoose={() => setChosenId(member.id)}
            >
              <Avatar name={member.name} url={member.avatarUrl} className="size-9 text-base" />
              <span className="truncate text-lg">{member.name}</span>
            </Choice>
          ))}
        </Dropdown>
      </div>
      <button disabled={!chosen} className={primaryButton}>
        Log in
      </button>
    </form>
  );
}

function PinStep(props: { member: LoginChoice; night: string | null; onBack: () => void }) {
  const { member, night, onBack } = props;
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

  if (state?.choosePin) return <ChoosePin member={member} night={night} />;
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
      <input type="hidden" name="night" value={night ?? ""} />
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

/** After the starter PIN: no one is logged in until they have a PIN of their own. */
function ChoosePin({ member, night }: { member: LoginChoice; night: string | null }) {
  return (
    <div className="rise flex flex-col gap-5">
      <h1 className="display text-center text-4xl">Choose your PIN</h1>
      <div className="flex items-center gap-3">
        <Avatar name={member.name} url={member.avatarUrl} className="size-14 text-2xl" />
        <p className="min-w-0 flex-1 truncate text-xl font-bold">{member.name}</p>
      </div>
      <p className="text-muted">
        000000 only works once. Pick a PIN only you know: you&apos;ll use it to log in from now on.
      </p>
      <ActionForm action={chooseFirstPin} submit="Save and log in" pendingLabel="Saving...">
        <input type="hidden" name="member" value={member.id} />
        <input type="hidden" name="night" value={night ?? ""} />
        <PinField
          name="newPin"
          label="New PIN"
          hint="6 digits. No repeats or runs like 123456."
          autoFocus
        />
        <PinField name="repeatPin" label="New PIN again" />
      </ActionForm>
    </div>
  );
}
