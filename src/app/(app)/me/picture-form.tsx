"use client";

import { useRef, useState, useTransition } from "react";
import { Avatar } from "@/components/avatar";
import type { FormState } from "@/lib/form-state";
import { removePicture, savePicture } from "./actions";

const SIZE = 320;

/** The middle square of a photo as a small JPEG. Redrawing also drops its location data. */
async function squarePicture(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.fillStyle = "white";
  context.fillRect(0, 0, SIZE, SIZE);
  context.imageSmoothingQuality = "high";
  const left = (image.width - side) / 2;
  const top = (image.height - side) / 2;
  context.drawImage(image, left, top, side, side, 0, 0, SIZE, SIZE);
  image.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/jpeg", 0.85),
  );
}

export function PictureForm({ name, url }: { name: string; url: string | null }) {
  const [state, setState] = useState<FormState>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function choose(file: File) {
    start(async () => {
      let picture: Blob;
      try {
        picture = await squarePicture(file);
      } catch {
        setState({ error: "Could not open that picture. Try a JPEG or PNG." });
        return;
      }
      setState(await savePicture(picture));
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Avatar name={name} url={url} className="size-24 text-4xl" />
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
          {url && (
            <button
              type="button"
              disabled={pending}
              onClick={() => start(async () => setState(await removePicture()))}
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
