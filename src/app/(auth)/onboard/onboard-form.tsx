"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { ActionForm, Field, PinField } from "@/components/form";
import { BAD_PICTURE, squarePicture } from "@/components/square-picture";
import type { FormState } from "@/lib/form-state";
import { finishOnboarding } from "../actions";

type Picture = { blob: Blob; url: string };

export function OnboardForm(props: {
  /** Empty for a new account. */
  name: string;
  avatarUrl: string | null;
  /** The invitation to open afterwards. */
  night: string | null;
}) {
  const [name, setName] = useState(props.name);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (picture) return () => URL.revokeObjectURL(picture.url);
  }, [picture]);

  async function choose(file: File) {
    try {
      const blob = await squarePicture(file);
      setPicture({ blob, url: URL.createObjectURL(blob) });
      setProblem("");
    } catch {
      setProblem(BAD_PICTURE);
    }
  }

  // The picture is sent with the rest, because a new account has nowhere to keep it before then.
  function finish(state: FormState, form: FormData) {
    if (picture) form.set("picture", picture.blob, "picture.jpg");
    return finishOnboarding(state, form);
  }

  const url = picture?.url ?? props.avatarUrl;
  return (
    <ActionForm action={finish} submit="Save and log in" pendingLabel="Saving...">
      <input type="hidden" name="night" value={props.night ?? ""} />
      <div className="flex flex-col items-center gap-3">
        <Avatar name={name.trim() || "?"} url={url} className="size-28 text-5xl" />
        {/* It has no name, so the full-size photo is never sent. */}
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Cleared so choosing the same file again still counts as a change.
            event.target.value = "";
            if (file) choose(file);
          }}
        />
        <div className="flex flex-wrap items-center justify-center gap-x-4">
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="min-h-11 rounded-full border border-line px-4 font-semibold active:bg-surface"
          >
            {url ? "Change picture" : "Add a picture"}
          </button>
          {picture && (
            <button
              type="button"
              onClick={() => setPicture(null)}
              className="min-h-11 text-muted underline underline-offset-4"
            >
              Undo
            </button>
          )}
        </div>
        <p role="alert" className="text-danger empty:hidden">
          {problem}
        </p>
      </div>
      <Field
        name="displayName"
        label="Nickname"
        autoComplete="nickname"
        maxLength={30}
        value={name}
        onChange={(event) => setName(event.target.value)}
        hint="Your friends see this, and you pick it when you log in."
      />
      <PinField
        name="newPin"
        label="New PIN"
        hint="6 digits. No repeats or runs like 123456. You'll use it to log in."
      />
      <PinField name="repeatPin" label="New PIN again" />
    </ActionForm>
  );
}
