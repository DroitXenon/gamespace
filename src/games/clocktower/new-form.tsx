"use client";

import { Late, useNews, useTrip } from "@/components/motion";
import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { createNotebook } from "./actions";
import { BASE_SCRIPTS, TEAMS, type BaseScript } from "./characters";
import { LIMITS, MAX_PLAYERS, MAX_TRAVELLERS, MIN_PLAYERS, newSeat, teamCounts } from "./notebook";
import { buttonClass, choiceClass, inputClass, quietButtonClass, textareaClass } from "./parts";
import { baseScript, charactersOf, parseScriptFile } from "./script";
import { scriptName, t } from "./t";

function Stepper(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const { label, value, min, max, onChange } = props;
  const number = useNews<HTMLOutputElement>(value, "pop");
  const button = `${quietButtonClass} w-12 px-0 text-xl`;
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-3">
      <span className="text-lg font-semibold">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={t("Fewer {label}", { label })}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className={button}
        >
          -
        </button>
        <output ref={number} className="w-9 text-center text-2xl font-extrabold">{value}</output>
        <button
          type="button"
          aria-label={t("More {label}", { label })}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className={button}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function TeamCounts({ players }: { players: number }) {
  const list = useNews<HTMLDListElement>(players);
  const counts = teamCounts(players);
  if (!counts) return null;
  return (
    <dl ref={list} className="grid grid-cols-4 gap-1.5 text-center">
      {TEAMS.map(({ id, label }) => {
        const count = counts[id as keyof typeof counts];
        return (
          count !== undefined && (
            <div key={id} className="flex flex-col-reverse rounded-xl bg-surface py-2">
              <dt className="text-xs font-semibold">{t(label)}</dt>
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

/** A notebook's name when none is typed, by this phone's clock. */
const now = () => new Date().toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" });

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
  const startTrip = useTrip(pending);
  const parsed = choice === "custom" && custom.trim() ? parseScriptFile(custom) : null;

  const parseError = parsed?.error && t(parsed.error.text, parsed.error.values);

  function submit() {
    const script = choice === "custom" ? parsed?.script : baseScript(choice);
    if (!script) {
      setError(parseError ?? t("Paste or choose a script file first."));
      return;
    }
    const seats = Array.from({ length: players + travellers }, (_, i) =>
      newSeat(`s${i + 1}`, names[i] ?? "", i >= players),
    );
    setError(undefined);
    startTrip("forward");
    start(async () => {
      try {
        const result = await createNotebook(title.trim() || now(), {
          script,
          seats,
          me: "s1",
          notes: "",
          log: [""],
          votes: [],
          bluffs: [],
        });
        setError(result?.error);
      } catch (problem) {
        // Success comes here too: the redirect is thrown.
        unstable_rethrow(problem);
        setError(t("Could not reach the server. Check your connection and try again."));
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
        <h2 className="text-2xl font-bold">{t("Script")}</h2>
        <div className="flex flex-wrap gap-2">
          {[...BASE_SCRIPTS, { id: "custom" as const, name: "Custom" }].map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={choice === id}
              onClick={() => setChoice(id)}
              className={choiceClass(choice === id)}
            >
              {t(name)}
            </button>
          ))}
        </div>
        {choice === "custom" && (
          <div className="rise flex flex-col gap-3">
            <label htmlFor="script-file" className="font-medium">
              {t("Choose the script's JSON file")}
            </label>
            <input
              id="script-file"
              type="file"
              accept=".json,application/json"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (file.size > 500_000) return setError(t("That file is too big to be a script."));
                try {
                  setCustom(await file.text());
                  setError(undefined);
                } catch {
                  setError(t("Could not read that file."));
                }
              }}
              className="min-h-11 w-full text-base file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-surface file:px-4 file:font-semibold file:text-ink"
            />
            <label htmlFor="script-json" className="font-medium">
              {t("Or paste it")}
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
            <p role="status" className={parseError ? "text-danger" : "break-words text-muted"}>
              {parseError ??
                (parsed?.script &&
                  t("{name}: {n} characters", {
                    name: scriptName(parsed.script.name),
                    n: charactersOf(parsed.script).length,
                  }))}
            </p>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">{t("Players")}</h2>
        <Stepper
          label={t("Players")}
          value={players}
          min={MIN_PLAYERS}
          max={MAX_PLAYERS}
          onChange={setPlayers}
        />
        <Stepper
          label={t("Travellers")}
          value={travellers}
          min={0}
          max={MAX_TRAVELLERS}
          onChange={setTravellers}
        />
        <TeamCounts players={players} />
        <p className="text-muted">{t("Some characters change these numbers.")}</p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">
          {t("Seats")}{" "}
          <span className="text-base font-normal text-muted">{t("(can be filled in later)")}</span>
        </h2>
        <ol className="flex flex-col gap-2">
          {Array.from({ length: players + travellers }, (_, i) => (
            <Late as="li" key={i} className="flex items-center gap-3">
              <span aria-hidden className="w-6 text-right font-bold text-muted">
                {i + 1}
              </span>
              <input
                aria-label={i === 0 ? t("Your name") : t("Seat {n} name", { n: i + 1 })}
                value={names[i] ?? ""}
                maxLength={LIMITS.name}
                autoComplete="off"
                placeholder={i === 0 ? t("You") : i >= players ? t("Traveller") : t("Name")}
                onChange={(event) => {
                  const next = Array.from(
                    { length: Math.max(names.length, i + 1) },
                    (_, n) => names[n] ?? "",
                  );
                  next[i] = event.target.value;
                  setNames(next);
                }}
                className={inputClass}
              />
            </Late>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3">
        <label htmlFor="title" className="font-medium">
          {t("Notebook name")} <span className="font-normal text-muted">{t("(optional)")}</span>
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
          {pending ? t("Starting...") : t("Start notebook")}
        </button>
      </section>
    </form>
  );
}
