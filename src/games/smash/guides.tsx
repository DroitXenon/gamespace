"use client";

import { useActionState, useTransition, startTransition } from "react";
import { addGuide, removeGuide, type ActionState } from "./actions";

export function RemoveGuide({
  fighter,
  id,
  title,
}: {
  fighter: string;
  id: string;
  title: string;
}) {
  const [removing, startRemoving] = useTransition();
  return (
    <button
      type="button"
      disabled={removing}
      aria-label={`Remove ${title}`}
      onClick={() => {
        if (window.confirm(`Remove "${title}"?`)) {
          startRemoving(() => removeGuide(fighter, id));
        }
      }}
      className="min-h-11 pl-3 text-muted underline underline-offset-4 disabled:opacity-60"
    >
      {removing ? "Removing..." : "Remove"}
    </button>
  );
}

export function AddGuide({ fighter }: { fighter: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addGuide.bind(null, fighter),
    null,
  );
  const field = "h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg";
  return (
    <form
      // A new key after each success clears the fields; errors keep what was typed.
      key={state?.added ?? 0}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={80}
          autoComplete="off"
          className={field}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="url" className="font-medium">
          Link
        </label>
        <input
          id="url"
          name="url"
          type="url"
          required
          placeholder="https://"
          autoComplete="off"
          className={field}
        />
      </div>
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <button
        disabled={pending}
        className="h-14 rounded-full bg-ink px-6 text-lg font-bold text-ground disabled:opacity-60"
      >
        {pending ? "Adding..." : "Add guide"}
      </button>
    </form>
  );
}
