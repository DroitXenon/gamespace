"use client";

import { useState, useTransition } from "react";
import { voteMatchup } from "./actions";
import { SCORES } from "./matchups";
import { fighters, type Fighter } from "./roster";

/** `mine` holds this member's votes by opponent id. */
export function MatchupVote({ fighter, mine }: { fighter: Fighter; mine: Record<string, number> }) {
  const [opponent, setOpponent] = useState("");
  const [error, setError] = useState<string>();
  const [saving, startSaving] = useTransition();
  const current = mine[opponent];

  function vote(score: number | null) {
    setError(undefined);
    startSaving(async () => setError((await voteMatchup(fighter.id, opponent, score)).error));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="opponent" className="font-medium">
          {fighter.name} against
        </label>
        <select
          id="opponent"
          value={opponent}
          onChange={(event) => setOpponent(event.target.value)}
          className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg"
        >
          <option value="">Choose a fighter</option>
          {fighters
            .filter(({ id }) => id !== fighter.id)
            .map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
        </select>
      </div>
      {opponent && (
        <div
          key={opponent}
          role="group"
          aria-label={`Rating for ${fighter.name}`}
          className="rise flex flex-col gap-2"
        >
          {SCORES.map(({ score, label }) => (
            <button
              key={score}
              type="button"
              disabled={saving}
              aria-pressed={current === score}
              onClick={() => vote(current === score ? null : score)}
              className="min-h-12 rounded-xl bg-surface px-4 text-left font-semibold disabled:opacity-60 aria-pressed:bg-smash aria-pressed:text-on-art"
            >
              {label}
            </button>
          ))}
          <p className="text-sm text-muted">
            {current === undefined
              ? "Tap to save your rating."
              : "Saved. Tap it again to clear it."}
          </p>
        </div>
      )}
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
