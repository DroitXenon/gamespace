"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { ANSWERS, type Answer } from "@/lib/nights";
import { reply } from "./actions";
import { holdPageHeight, SPRING, still } from "./pop";
import { playReplyEffect, stopReplyEffect } from "./reply-effect";

export function ReplyButtons({ nightId, mine }: { nightId: string; mine: Answer | null }) {
  const [shown, show] = useOptimistic(mine);
  const [error, setError] = useState<string>();
  const [, start] = useTransition();

  useEffect(() => stopReplyEffect, []);

  function choose(answer: Answer) {
    const next = shown === answer ? null : answer;
    if (next) playReplyEffect(next);
    else stopReplyEffect();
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
              holdPageHeight(event.currentTarget);
              if (shown !== key && !still())
                event.currentTarget.animate([{ transform: "scale(0.88)" }, {}], SPRING);
              choose(key);
            }}
            className="min-h-12 rounded-xl bg-rule font-semibold transition-colors aria-pressed:bg-ink aria-pressed:text-ground"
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
