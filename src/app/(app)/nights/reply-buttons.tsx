"use client";

import { useOptimistic, useState, useTransition } from "react";
import { ANSWERS, type Answer } from "@/lib/nights";
import { reply } from "./actions";
import { SPRING, still } from "./pop";

const chosen: Record<Answer, string> = {
  yes: "aria-pressed:bg-secondary aria-pressed:text-on-art",
  maybe: "aria-pressed:bg-secondary/30 aria-pressed:text-ink",
  no: "aria-pressed:bg-ink aria-pressed:text-ground",
};

export function ReplyButtons({ nightId, mine }: { nightId: string; mine: Answer | null }) {
  const [shown, show] = useOptimistic(mine);
  const [error, setError] = useState<string>();
  const [, start] = useTransition();

  function choose(answer: Answer) {
    const next = shown === answer ? null : answer;
    start(async () => {
      show(next);
      const result = await reply(nightId, next);
      setError(result?.error);
    });
  }

  return (
    <div>
      <div role="group" aria-label="Your answer" className="grid grid-cols-3 gap-2">
        {ANSWERS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={shown === key}
            onClick={(event) => {
              if (shown !== key && !still())
                event.currentTarget.animate([{ transform: "scale(0.88)" }, {}], SPRING);
              choose(key);
            }}
            className={`min-h-12 rounded-xl bg-rule font-semibold transition-colors ${chosen[key]}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="alert" className="mt-2 text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
