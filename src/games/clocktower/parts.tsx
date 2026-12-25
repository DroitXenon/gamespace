export const buttonClass =
  "flex min-h-14 w-full items-center justify-center rounded-full bg-ink px-6 text-lg font-bold text-ground transition-transform active:scale-[0.98] disabled:opacity-50 motion-reduce:transform-none";
export const quietButtonClass =
  "min-h-11 rounded-full border border-line px-4 font-semibold active:bg-surface disabled:opacity-50";
export const inputClass =
  "h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg placeholder:text-muted";
export const textareaClass =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-base placeholder:text-muted";

/** A button in a row of choices; also marked with aria-pressed, never colour alone. */
export const choiceClass = (picked: boolean) =>
  `min-h-11 rounded-xl border-2 px-3 py-1.5 font-semibold ${
    picked ? "border-ink bg-ink text-ground" : "border-line bg-surface"
  }`;
