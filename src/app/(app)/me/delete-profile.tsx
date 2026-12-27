"use client";

import { useState } from "react";
import { ActionForm, PinField } from "@/components/form";
import { deleteProfile } from "./actions";

export function DeleteProfile() {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="h-14 rounded-full border border-danger px-6 text-lg font-bold text-danger active:bg-surface"
      >
        Delete profile
      </button>
    );
  }
  return (
    <div className="rise flex flex-col gap-5">
      <p>
        This deletes your account and picture, your Smash main and matchup votes, the guides and
        combos you added, and your Clocktower notebooks. Finished Avalon games keep your name. You
        can&apos;t undo this.
      </p>
      <ActionForm leads="out" action={deleteProfile} submit="Delete forever" pendingLabel="Deleting..." danger>
        <PinField
          name="deletePin"
          label="Enter your PIN to confirm"
          autoComplete="current-password"
          autoFocus
        />
      </ActionForm>
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="min-h-11 text-muted underline underline-offset-4"
      >
        Keep my profile
      </button>
    </div>
  );
}
