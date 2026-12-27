"use client";

import { useRef, useState, useTransition } from "react";
import { Avatar } from "@/components/avatar";
import type { Reaction } from "@/lib/nights";
import { MESSAGE_LIMIT } from "@/lib/reactions";
import { leaveNote } from "./actions";

const small = "min-h-11 px-2 text-sm font-semibold text-muted underline underline-offset-4";

/** Short notes as chat bubbles, yours on the right. Each guest has one, which they can change. */
export function Notes(props: { nightId: string; memberId: string; reactions: Reaction[] }) {
  const { nightId, memberId, reactions } = props;
  const notes = reactions.filter(({ message }) => message);
  const mine = notes.find(({ person }) => person.id === memberId)?.message;
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const save = (text: string) =>
    start(async () => {
      const result = await leaveNote(nightId, text);
      setError(result?.error);
      if (!result?.error) setEditing(false);
    });

  return (
    <div className="flex flex-col gap-2">
      {notes.length > 0 && (
        <ul aria-label="Notes" className="flex flex-col gap-2">
          {notes.map(({ person, message }) =>
            person.id === memberId ? (
              <li key={person.id} className="flex flex-col items-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-smash px-3.5 py-2 leading-snug break-words text-on-art">
                  <span className="sr-only">You: </span>
                  {message}
                </p>
                {!editing && (
                  <span className="flex">
                    <button type="button" className={small} onClick={() => setEditing(true)}>
                      Change
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      className={small}
                      onClick={() => save("")}
                    >
                      Delete
                    </button>
                  </span>
                )}
              </li>
            ) : (
              <li key={person.id} className="flex items-end gap-2">
                <Avatar name={person.name} url={person.avatarUrl} className="size-8 text-sm" />
                <div className="max-w-[80%] min-w-0 rounded-2xl rounded-bl-sm bg-rule px-3.5 py-2">
                  <p className="truncate text-xs font-semibold text-muted">{person.name}</p>
                  <p className="leading-snug break-words">{message}</p>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
      {(!mine || editing) && (
        <form
          className="relative"
          onSubmit={(event) => {
            event.preventDefault();
            const text = input.current?.value ?? "";
            if (text.trim()) save(text);
          }}
        >
          <input
            ref={input}
            aria-label="Your note"
            placeholder="Add a short note"
            autoComplete="off"
            enterKeyHint="send"
            autoFocus={editing}
            maxLength={MESSAGE_LIMIT}
            defaultValue={mine ?? ""}
            className="h-12 w-full rounded-full border border-line bg-ground pr-13 pl-4 text-base"
          />
          <button
            aria-label="Send note"
            disabled={saving}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center disabled:opacity-50"
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-smash text-on-art">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-5 fill-none stroke-current"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
              </svg>
            </span>
          </button>
        </form>
      )}
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}
