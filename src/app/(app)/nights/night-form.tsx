"use client";

import { ActionForm, Field } from "@/components/form";
import type { FormState } from "@/lib/form-state";
import type { Person } from "@/lib/nights";
import { GuestPicker } from "./guest-picker";

type Values = { date: string; time: string; zone: string; place: string; note: string | null };

/** Without `values` it is a new night, at the time on this phone's own clock. */
export function NightForm(props: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  /** Everyone who can be invited. The host always is, so leave them out. */
  people: Person[];
  invited?: string[];
  values?: Values;
}) {
  const { action, submit, people, invited = [], values } = props;
  return (
    <ActionForm action={action} submit={submit} pendingLabel="Saving...">
      <input
        type="hidden"
        name="zone"
        defaultValue={values?.zone}
        ref={(input) => {
          // Only the browser knows it, so it cannot come from the server.
          if (input && !input.value) {
            input.value = Intl.DateTimeFormat().resolvedOptions().timeZone;
          }
        }}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field name="date" label="Date" type="date" defaultValue={values?.date} />
        <Field name="time" label="Time" type="time" defaultValue={values?.time ?? "19:00"} />
      </div>
      <Field
        name="place"
        label="Place"
        autoComplete="off"
        maxLength={80}
        defaultValue={values?.place}
      />
      <Field
        name="note"
        label="Note (optional)"
        required={false}
        autoComplete="off"
        maxLength={200}
        defaultValue={values?.note ?? ""}
        hint="What you're playing, what to bring."
      />
      <GuestPicker people={people} invited={invited} />
    </ActionForm>
  );
}
