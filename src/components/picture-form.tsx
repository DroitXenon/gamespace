"use client";

import { useRef, useState, useTransition } from "react";
import type { FormState } from "@/lib/form-state";
import { Avatar } from "./avatar";
import { useNews } from "./motion";
import { BAD_PICTURE, squarePicture } from "./square-picture";

/** A member's picture, and a button to choose another. */
export function PictureForm(props: {
  name: string;
  url: string | null;
  save: (picture: Blob) => Promise<FormState>;
  /** Leave it out where removing is offered elsewhere. */
  remove?: () => Promise<FormState>;
}) {
  const { name, url, save, remove } = props;
  const [state, setState] = useState<FormState>(null);
  const [pending, start] = useTransition();
  const face = useNews<HTMLDivElement>(url, "pop");
  const input = useRef<HTMLInputElement>(null);

  function choose(file: File) {
    start(async () => {
      let picture: Blob;
      try {
        picture = await squarePicture(file);
      } catch {
        setState({ error: BAD_PICTURE });
        return;
      }
      setState(await save(picture));
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div ref={face}>
          <Avatar name={name} url={url} className="size-24 text-4xl" />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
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
          <button
            type="button"
            disabled={pending}
            onClick={() => input.current?.click()}
            className="min-h-11 rounded-full border border-line px-4 font-semibold active:bg-surface disabled:opacity-60"
          >
            {pending ? "Saving..." : url ? "Change picture" : "Add a picture"}
          </button>
          {url && remove && (
            <button
              type="button"
              disabled={pending}
              onClick={() => start(async () => setState(await remove()))}
              className="min-h-11 text-muted underline underline-offset-4 disabled:opacity-60"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      <p role="alert" className="text-danger empty:hidden">
        {state?.error}
      </p>
      <p role="status" className="empty:hidden">
        {state?.saved}
      </p>
    </div>
  );
}
