"use client";

import { startTransition, useActionState, useTransition } from "react";
import { addCombo, addGuide, removeCombo, removeGuide, type ActionState } from "./actions";
import { useSmashText } from "./t";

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
  const t = useSmashText();
  const [removing, startRemoving] = useTransition();
  return (
    <button
      type="button"
      disabled={removing}
      aria-label={t("Remove {title}", { title })}
      onClick={() => {
        if (window.confirm(t('Remove "{title}"?', { title }))) {
          startRemoving(() => kinds[kind].remove(fighter, id));
        }
      }}
      className="min-h-11 pl-3 text-muted underline underline-offset-4 disabled:opacity-60"
    >
      {removing ? t("Removing...") : t("Remove")}
    </button>
  );
}

export function AddEntry({ kind, fighter }: { kind: Kind; fighter: string }) {
  const t = useSmashText();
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
      {fields.map(({ name, label, optional, placeholder, ...rest }) => (
        <div key={name} className="flex flex-col gap-1.5">
          <label htmlFor={`${kind}-${name}`} className="font-medium">
            {t(label)}{" "}
            {optional && <span className="font-normal text-muted">{t("(optional)")}</span>}
          </label>
          <input
            id={`${kind}-${name}`}
            name={name}
            required={!optional}
            autoComplete="off"
            className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg placeholder:text-muted"
            placeholder={placeholder && t(placeholder)}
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
        {pending ? t("Adding...") : t(submit)}
      </button>
    </form>
  );
}
