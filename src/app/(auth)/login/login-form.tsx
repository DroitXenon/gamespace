"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Choice, Dropdown } from "@/components/dropdown";
import { PinBlocks, primaryButton } from "@/components/form";
import { useTrip } from "@/components/motion";
import type { LoginChoice } from "@/lib/members";
import { logIn } from "../actions";
import { useStepGlide } from "./step-glide";

/** Two steps: pick a name, then enter its PIN. */
export function LoginForm(props: {
  members: LoginChoice[];
  /** The invitation to open afterwards. */
  night: string | null;
}) {
  const { members, night } = props;
  const [chosenId, setChosenId] = useState("");
  const [enteringPin, setEnteringPin] = useState(false);
  const beforeStep = useStepGlide(enteringPin);
  const chosen = members.find((member) => member.id === chosenId);

  if (chosen && enteringPin) {
    return (
      <PinStep
        member={chosen}
        night={night}
        onBack={() => {
          beforeStep();
          setEnteringPin(false);
        }}
      />
    );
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
        beforeStep();
        setEnteringPin(true);
      }}
      className="flex flex-col gap-5"
    >
      <h1 data-swap className="display text-center text-4xl">
        Who are you?
      </h1>
      <div data-swap className="relative grid">
        <Dropdown
          label="Your name"
          value={
            chosen ? (
              <span data-glide="name" className="inline-block">
                {chosen.name}
              </span>
            ) : (
              "Choose your name"
            )
          }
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
      <button data-glide="go" disabled={!chosen} className={primaryButton}>
        Log in
      </button>
    </form>
  );
}

function PinStep(props: { member: LoginChoice; night: string | null; onBack: () => void }) {
  const { member, night, onBack } = props;
  const [state, action, pending] = useActionState(logIn, null);
  const startTrip = useTrip(pending);
  const form = useRef<HTMLFormElement>(null);

  // A wrong PIN is always retyped from the start.
  useEffect(() => {
    if (!state?.error) return;
    form.current?.reset();
    const pin = form.current?.querySelector<HTMLInputElement>("#pin");
    pin?.focus();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      pin?.parentElement?.animate({ translate: ["0", "-8px", "8px", "-5px", "5px", "0"] }, 360);
  }, [state]);

  return (
    <form
      ref={form}
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTrip("in");
        startTransition(() => action(data));
      }}
      className="flex flex-col gap-5"
    >
      <h1 className="sr-only">Enter your PIN</h1>
      <div className="flex items-center gap-3">
        <div data-swap>
          <Avatar name={member.name} url={member.avatarUrl} className="size-14 text-2xl" />
        </div>
        <p data-glide="name" className="min-w-0 flex-1 truncate text-xl font-bold">
          {member.name}
        </p>
        <button
          data-swap
          type="button"
          onClick={onBack}
          className="min-h-11 shrink-0 text-muted underline underline-offset-4"
        >
          Not you?
        </button>
      </div>
      <input type="hidden" name="member" value={member.id} />
      <input type="hidden" name="night" value={night ?? ""} />
      <div data-swap>
        <PinBlocks
          name="pin"
          label="6-digit PIN"
          autoComplete="current-password"
          autoFocus
          readOnly={pending}
          onChange={(event) => {
            if (/^[0-9]{6}$/.test(event.target.value)) event.target.form?.requestSubmit();
          }}
        />
      </div>
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <button data-glide="go" disabled={pending} className={primaryButton}>
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}
