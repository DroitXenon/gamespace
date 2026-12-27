"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/avatar";
import { Sheet } from "@/components/sheet";
import { ROLES } from "./engine";
import { EMPTY_NOTE, MAX_NOTE, parseNotes, writeNotes, type Note } from "./notes";
import { nameOf } from "./parts";
import { t } from "./t";
import { ROLE_LETTERS } from "./text";
import type { View } from "./view";

const readers = new Set<() => void>();
/** For browsers that refuse to store anything: the notes then last until the page is closed. */
const unsaved = new Map<string, string>();

function read(key: string) {
  try {
    return unsaved.get(key) ?? localStorage.getItem(key);
  } catch {
    return unsaved.get(key) ?? null;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, value);
  }
  for (const tell of readers) tell();
}
function subscribe(tell: () => void) {
  readers.add(tell);
  window.addEventListener("storage", tell);
  return () => {
    readers.delete(tell);
    window.removeEventListener("storage", tell);
  };
}

/** This member's notes on the game, kept on this phone. A new game starts with none. */
export function useNotes(game: string, me: string) {
  const key = `avalon.notes.${me}`;
  const saved = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const notes = useMemo(() => parseNotes(saved, game), [saved, game]);
  const change = useCallback(
    (id: string, part: Partial<Note>) => {
      const now = parseNotes(read(key), game);
      save(key, writeNotes(game, { ...now, [id]: { ...(now[id] ?? EMPTY_NOTE), ...part } }));
    },
    [key, game],
  );
  return { notes, change };
}

const chip = (on: boolean, colour: string) =>
  `min-h-11 rounded-full border px-4 font-semibold ${on ? colour : "border-line active:bg-surface"}`;
const GREEN = "border-quest-won bg-quest-won text-on-art";
const RED = "border-quest-lost bg-quest-lost text-on-art";
/** The colour round a player. Only here: neighbours can see the table. */
const ring = (lean: Note["lean"]) =>
  `outline-3 outline-offset-2 transition-[outline-color] duration-300 ${
    lean === "good"
      ? "outline-quest-won"
      : lean === "evil"
        ? "outline-quest-lost"
        : "outline-transparent"
  }`;
/** Everyone's picture and name lie on top of each other, so one fades into the next. */
const layer = (on: boolean) =>
  `col-start-1 row-start-1 transition-opacity duration-200 ${on ? "" : "opacity-0"}`;
/** As many roles as fit on the corner of a number. */
const SHOWN_ROLES = 2;

/** Your own notes on each player. `first` is whose notes it opens on. */
export function NotesSheet(props: {
  view: View;
  faces: Record<string, string>;
  first: string;
  notes: ReturnType<typeof useNotes>["notes"];
  onChange: ReturnType<typeof useNotes>["change"];
  onClose: () => void;
}) {
  const { view, faces, first, notes, onChange, onClose } = props;
  const { players, inPlay } = view;
  const [id, setId] = useState(first);
  const note = notes[id] ?? EMPTY_NOTE;
  const change = (part: Partial<Note>) => onChange(id, part);
  return (
    <Sheet title={t("Notes")} done={t("Close")} onClose={onClose}>
      <div
        role="group"
        aria-label={t("Player")}
        className="grid grid-cols-[repeat(5,2.75rem)] justify-between gap-y-4 pt-3"
      >
        {players.map((player, i) => {
          const { lean, roles, text } = notes[player.id] ?? EMPTY_NOTE;
          return (
            <button
              key={player.id}
              type="button"
              aria-pressed={player.id === id}
              aria-label={nameOf(players, player.id)}
              onClick={() => setId(player.id)}
              className={`relative grid size-11 place-items-center rounded-full font-bold tabular-nums ${ring(lean)} ${
                player.id === id ? "bg-ink text-ground" : "bg-rule text-ink"
              }`}
            >
              {i + 1}
              {roles.length > 0 ? (
                <span
                  key={roles.join()}
                  aria-hidden
                  className="pop absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-sheet bg-line px-0.5 text-xs leading-none text-ink"
                >
                  {roles.slice(0, SHOWN_ROLES).map((role) => t(ROLE_LETTERS[role]))}
                </span>
              ) : (
                text.trim() !== "" && (
                  <span
                    aria-hidden
                    className="absolute top-0 right-0 size-3 rounded-full border-2 border-sheet bg-ink"
                  />
                )
              )}
            </button>
          );
        })}
      </div>
      {/* The same boxes for everyone, so going to another player only changes what is in them. */}
      <div className="mt-6 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <span className={`grid rounded-full ${ring(note.lean)}`}>
            {players.map((player) => (
              <span key={player.id} className={layer(player.id === id)}>
                <Avatar
                  name={player.name}
                  url={faces[player.id] ?? null}
                  className="size-11 text-lg"
                />
              </span>
            ))}
          </span>
          <h3 className="grid min-w-0 flex-1 text-xl font-bold">
            {players.map((player) => (
              <span
                key={player.id}
                aria-hidden={player.id !== id}
                className={`truncate ${layer(player.id === id)}`}
              >
                {player.name}
              </span>
            ))}
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["good", "evil"] as const).map((lean) => (
            <button
              key={lean}
              type="button"
              aria-pressed={note.lean === lean}
              onClick={() => change({ lean: note.lean === lean ? null : lean })}
              className={chip(note.lean === lean, lean === "good" ? GREEN : RED)}
            >
              {lean === "good" ? t("Good (note)") : t("Evil (note)")}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t("Could be")}>
          <p className="font-semibold">{t("Could be")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...new Set(inPlay)].map((role) => {
              const on = note.roles.includes(role);
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    change({
                      roles: on ? note.roles.filter((r) => r !== role) : [...note.roles, role],
                    })
                  }
                  className={chip(on, ROLES[role].evil ? RED : GREEN)}
                >
                  {t(ROLES[role].name)}
                </button>
              );
            })}
          </div>
        </div>
        <label className="flex flex-col gap-2 font-semibold">
          {t("Write it down")}
          <textarea
            rows={4}
            value={note.text}
            maxLength={MAX_NOTE}
            onChange={(event) => change({ text: event.target.value })}
            className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base font-normal"
          />
        </label>
      </div>
    </Sheet>
  );
}
