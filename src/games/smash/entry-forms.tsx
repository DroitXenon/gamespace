"use client";

import { AskFirst } from "@/components/ask-first";
import { startTransition, useActionState, useTransition } from "react";
import { addCombo, addGuide, removeCombo, removeGuide, type ActionState } from "./actions";

type Field = {
  name: string;
  label: string;
  optional?: boolean;
  type?: string;
  placeholder?: string;
  maxLength?: number;
};

const kinds = {
  guide: {
    add: addGuide,
    remove: removeGuide,
    submit: "Add guide",
    fields: [
      { name: "title", label: "Title", maxLength: 80 },
      { name: "url", label: "Link", type: "url", placeholder: "https://" },
    ] as Field[],
  },
  combo: {
    add: addCombo,
    remove: removeCombo,
    submit: "Add combo",
    fields: [
      { name: "inputs", label: "Moves", placeholder: "Down throw > forward air", maxLength: 120 },
      { name: "percent", label: "Works at", optional: true, placeholder: "0-30%", maxLength: 20 },
      { name: "note", label: "Note", optional: true, maxLength: 200 },
      { name: "url", label: "Clip link", optional: true, type: "url", placeholder: "https://" },
    ] as Field[],
  },
};

type Kind = keyof typeof kinds;

export function RemoveEntry(props: { kind: Kind; fighter: string; id: string; title: string }) {
  const { kind, fighter, id, title } = props;
  const [removing, startRemoving] = useTransition();
  return (
    <AskFirst
      question={`Remove "${title}"?`}
      cancel="Cancel"
      label={`Remove ${title}`}
      disabled={removing}
      onYes={() => startRemoving(() => kinds[kind].remove(fighter, id))}
      className="min-h-11 pl-3 text-muted underline underline-offset-4 disabled:opacity-60"
    >
      {removing ? "Removing..." : "Remove"}
    </AskFirst>
  );
}

export function AddEntry({ kind, fighter }: { kind: Kind; fighter: string }) {
  const { add, fields, submit } = kinds[kind];
  const [state, action, pending] = useActionState<ActionState, FormData>(
    add.bind(null, fighter),
    null,
  );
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
      {fields.map(({ name, label, optional, ...rest }) => (
        <div key={name} className="flex flex-col gap-1.5">
          <label htmlFor={`${kind}-${name}`} className="font-medium">
            {label} {optional && <span className="font-normal text-muted">(optional)</span>}
          </label>
          <input
            id={`${kind}-${name}`}
            name={name}
            required={!optional}
            autoComplete="off"
            className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg placeholder:text-muted"
            {...rest}
          />
        </div>
      ))}
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <button
        disabled={pending}
        className="h-14 rounded-full bg-ink px-6 text-lg font-bold text-ground disabled:opacity-60"
      >
        {pending ? "Adding..." : submit}
      </button>
    </form>
  );
}
