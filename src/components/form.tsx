"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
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

const PIN_LENGTH = 6;

/**
 * The PIN on the login page: six blocks with one real input lying unseen over them, so pasting, password managers and screen
 * readers work as in any other field. It is see-through rather than hidden: password managers skip
 * hidden ones.
 */
export function PinBlocks({ label, hint, onChange, ...input }: FieldProps) {
  const { name } = input;
  const field = useRef<HTMLInputElement>(null);
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    const count = () => setFilled(field.current?.value.length ?? 0);
    // A browser may fill it in before the page is ready.
    count();
    // The input is emptied just after this event.
    const later = () => setTimeout(count);
    const form = field.current?.form;
    form?.addEventListener("reset", later);
    return () => form?.removeEventListener("reset", later);
  }, []);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          ref={field}
          id={name}
          required
          type="password"
          inputMode="numeric"
          pattern={`[0-9]{${PIN_LENGTH}}`}
          title="6 digits"
          aria-describedby={hint ? `${name}-hint` : undefined}
          onChange={(event) => {
            // No maxLength, which would cut a pasted "123 456" short before the space is dropped.
            const digits = event.target.value.replace(/[^0-9]/g, "").slice(0, PIN_LENGTH);
            if (digits !== event.target.value) event.target.value = digits;
            setFilled(digits.length);
            onChange?.(event);
          }}
          // Typing always goes on from the last block, wherever the tap was.
          onSelect={({ currentTarget: { value, selectionStart, selectionEnd }, currentTarget }) => {
            if (selectionStart === selectionEnd && selectionEnd !== value.length)
              currentTarget.setSelectionRange(value.length, value.length);
          }}
          className="pin-input peer absolute inset-0 z-1 size-full rounded-xl bg-transparent text-lg"
          {...input}
        />
        <div
          aria-hidden
          className="grid grid-cols-6 gap-2 peer-focus:*:data-now:border-ink peer-focus:*:data-now:ring-1 peer-focus:*:data-now:ring-ink"
        >
          {Array.from({ length: PIN_LENGTH }, (_, i) => (
            <span
              key={i}
              data-now={i === Math.min(filled, PIN_LENGTH - 1) || undefined}
              className="flex h-14 items-center justify-center rounded-xl border border-line bg-surface transition-colors"
            >
              <span
                className={`size-3 rounded-full bg-ink transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none ${i < filled ? "" : "scale-0"}`}
              />
            </span>
          ))}
        </div>
      </div>
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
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
