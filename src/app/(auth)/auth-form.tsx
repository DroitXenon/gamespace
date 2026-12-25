"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "./actions";

type Field = {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  autoCapitalize?: string;
  hint?: string;
  minLength?: number;
  maxLength?: number;
};

export function AuthForm({
  action,
  fields,
  submit,
  pendingLabel,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
  pendingLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    // Submitting by hand keeps what was typed; React clears forms with an action prop.
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => formAction(form));
      }}
      className="flex flex-col gap-5"
    >
      {fields.map(({ name, label, hint, type = "text", ...rest }) => (
        <div key={name} className="flex flex-col gap-1.5">
          <label htmlFor={name} className="font-medium">
            {label}
          </label>
          <input
            id={name}
            name={name}
            type={type}
            required
            aria-describedby={hint ? `${name}-hint` : undefined}
            className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg"
            {...rest}
          />
          {hint && (
            <p id={`${name}-hint`} className="text-sm text-muted">
              {hint}
            </p>
          )}
        </div>
      ))}
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <button
        disabled={pending}
        className="h-14 rounded-full bg-ink px-6 text-lg font-bold text-ground transition-transform active:scale-[0.98] disabled:opacity-60 motion-reduce:transform-none"
      >
        {pending ? pendingLabel : submit}
      </button>
    </form>
  );
}
