"use client";

import { useState, useTransition } from "react";
import { AskFirst } from "@/components/ask-first";
import { useTrip } from "@/components/motion";
import { cancelNight } from "./admin-actions";

export function CancelNight({ id }: { id: string }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const startTrip = useTrip(pending);
  return (
    <div className="flex flex-col gap-3">
      <AskFirst
        question="Cancel this game night? Everyone's answers go with it."
        cancel="Keep it"
        disabled={pending}
        onYes={() => {
          startTrip("back");
          start(async () => setError((await cancelNight(id))?.error));
        }}
        className="h-14 rounded-full border border-danger px-6 text-lg font-bold text-danger active:bg-surface"
      >
        Cancel game night
      </AskFirst>
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
