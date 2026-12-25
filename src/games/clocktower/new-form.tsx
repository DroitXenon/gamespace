"use client";

import { useState, useTransition } from "react";
import { createNotebook } from "./actions";
import { BASE_SCRIPTS, TEAMS, type BaseScript } from "./characters";
import {
  LIMITS,
  MAX_PLAYERS,
  MAX_TRAVELLERS,
  MIN_PLAYERS,
  newSeat,
  teamCounts,
} from "./notebook";
import { buttonClass, choiceClass, inputClass, quietButtonClass, textareaClass } from "./parts";
import { baseScript, charactersOf, parseScriptFile } from "./script";

function Stepper(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const { label, value, min, max, onChange } = props;
  const button = `${quietButtonClass} w-12 px-0 text-xl`;
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-3">
      <span className="text-lg font-semibold">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={button}>
          -
        </button>
        <output className="w-9 text-center text-2xl font-extrabold">{value}</output>
        <button type="button" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
          +
        </button>
      </div>
    </div>
  );
}

export function TeamCounts({ players }: { players: number }) {
  const counts = teamCounts(players);
  if (!counts) return null;
  return (
    <dl className="grid grid-cols-4 gap-1.5 text-center">
      {TEAMS.map(({ id, label }) => {
        const count = counts[id as keyof typeof counts];
        return (
          count !== undefined && (
            <div key={id} className="flex flex-col-reverse rounded-xl bg-surface py-2">
              <dt className="text-xs font-semibold">{label}</dt>
              <dd
                className={`text-2xl font-extrabold ${
                  id === "minion" || id === "demon" ? "text-ct-evil" : "text-ct-good"
                }`}
              >
                {count}
              </dd>
            </div>
          )
        );
      })}
    </dl>
  );
}

export function NewForm({ myName }: { myName: string }) {
  const [players, setPlayers] = useState(7);
  const [travellers, setTravellers] = useState(0);
  // Longer than the number shown, so lowering the count and raising it keeps the names.
  const [names, setNames] = useState<string[]>([myName]);
  const [title, setTitle] = useState("");
  const [choice, setChoice] = useState<BaseScript | "custom">("tb");
  const [custom, setCustom] = useState("");
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const parsed = choice === "custom" && custom.trim() ? parseScriptFile(custom) : null;

  function submit() {
    const script = choice === "custom" ? parsed?.script : baseScript(choice);
    if (!script) {
      setError(parsed?.error ?? "Paste or choose a script file first.");
      return;
    }
    const seats = Array.from({ length: players + travellers }, (_, i) =>
      newSeat(`s${i + 1}`, names[i] ?? "", i >= players),
    );
    setError(undefined);
    start(async () => {
      try {
        const result = await createNotebook(title, { script, seats, me: "s1", notes: "", log: [""] });
        setError(result?.error);
      } catch {
        setError("Could not reach the server. Check your connection and try again.");
      }
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex flex-col gap-10"
    >
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Script</h2>
        <div className="flex flex-wrap gap-2">
          {[...BASE_SCRIPTS, { id: "custom" as const, name: "Custom" }].map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={choice === id} onClick={() => setChoice(id)} className={choiceClass(choice === id)}>
              {name}
            </button>
          ))}
        </div>
        {choice === "custom" && (
          <div className="flex flex-col gap-3">
            <label htmlFor="script-file" className="font-medium">
              Choose the script&apos;s JSON file
            </label>
            <input
              id="script-file"
              type="file"
              accept=".json,application/json"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (file.size > 500_000) return setError("That file is too big to be a script.");
                try {
                  setCustom(await file.text());
                  setError(undefined);
                } catch {
                  setError("Could not read that file.");
                }
              }}
              className="min-h-11 w-full text-base file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-surface file:px-4 file:font-semibold file:text-ink"
            />
            <label htmlFor="script-json" className="font-medium">
              Or paste it
            </label>
            <textarea
              id="script-json"
              rows={4}
              value={custom}
              onChange={(event) => setCustom(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              placeholder='[{"id":"_meta","name":"..."}, "chef", ...]'
              className={textareaClass}
            />
            <p role="status" className={parsed?.error ? "text-danger" : "break-words text-muted"}>
              {parsed?.error ??
                (parsed?.script &&
                  `${parsed.script.name}: ${charactersOf(parsed.script).length} characters`)}
            </p>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Players</h2>
        <Stepper label="Players" value={players} min={MIN_PLAYERS} max={MAX_PLAYERS} onChange={setPlayers} />
        <Stepper label="Travellers" value={travellers} min={0} max={MAX_TRAVELLERS} onChange={setTravellers} />
        <TeamCounts players={players} />
        <p className="text-muted">Some characters change these numbers.</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Seats</h2>
        <p className="text-muted">Start with yourself and go clockwise. You can fill these in later.</p>
        <ol className="flex flex-col gap-2">
          {Array.from({ length: players + travellers }, (_, i) => (
            <li key={i} className="flex items-center gap-3">
              <span aria-hidden className="w-6 text-right font-bold text-muted">
                {i + 1}
              </span>
              <input
                aria-label={i === 0 ? "Your name" : `Seat ${i + 1} name`}
                value={names[i] ?? ""}
                maxLength={LIMITS.name}
                autoComplete="off"
                placeholder={i === 0 ? "You" : i >= players ? "Traveller" : "Name"}
                onChange={(event) => {
                  const next = Array.from({ length: Math.max(names.length, i + 1) }, (_, n) => names[n] ?? "");
                  next[i] = event.target.value;
                  setNames(next);
                }}
                className={inputClass}
              />
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3">
        <label htmlFor="title" className="font-medium">
          Notebook name <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="title"
          value={title}
          maxLength={LIMITS.title}
          autoComplete="off"
          onChange={(event) => setTitle(event.target.value)}
          className={inputClass}
        />
        <p role="alert" className="text-danger empty:hidden">
          {error}
        </p>
        <button disabled={pending} className={buttonClass}>
          {pending ? "Starting..." : "Start notebook"}
        </button>
      </section>
    </form>
  );
}
