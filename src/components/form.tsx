"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/form-state";
import { useTrip } from "./motion";
import type { Way } from "./progress";

export const primaryButton =
  "h-14 rounded-full bg-ink px-6 text-lg font-bold text-ground transition-transform active:scale-[0.98] disabled:opacity-60 motion-reduce:transform-none";

type FieldProps = React.ComponentProps<"input"> & { name: string; label: string; hint?: string };

export function Field({ label, hint, ...input }: FieldProps) {
  const { name } = input;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="font-medium">
        {label}
      </label>
      <input
        id={name}
        required
        aria-describedby={hint ? `${name}-hint` : undefined}
        className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg"
        {...input}
      />
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function PinField(props: FieldProps) {
  return (
    <Field
      type="password"
      inputMode="numeric"
      pattern="[0-9]{6}"
      title="6 digits"
      maxLength={6}
      autoComplete="new-password"
      {...props}
    />
  );
}

export function ActionForm({
  action,
  submit,
  pendingLabel,
  danger,
  leads,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  pendingLabel: string;
  /** For something that cannot be undone. */
  danger?: boolean;
  /** When success ends on another page: which way that page lies. */
  leads?: Way;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const startTrip = useTrip(pending);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.saved) ref.current?.reset();
  }, [state]);
  return (
    // Submitting by hand keeps what was typed; React clears forms with an action prop.
    <form
      ref={ref}
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        if (leads) startTrip(leads);
        startTransition(() => formAction(form));
      }}
      className="flex flex-col gap-5"
    >
      {children}
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <p role="status" className="empty:hidden">
        {state?.saved}
      </p>
      <button disabled={pending} className={`${primaryButton} ${danger ? "bg-danger!" : ""}`}>
        {pending ? pendingLabel : submit}
      </button>
    </form>
  );
}
