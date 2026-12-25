import Link from "next/link";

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

export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-4">
        <Link
          href="/games/clocktower"
          className="flex min-h-11 items-center self-start rounded-full bg-surface px-4 font-semibold"
        >
          Back to Clocktower
        </Link>
        <h1 className="display text-[clamp(1.6rem,7.5vw,2.5rem)] break-words text-clocktower">
          {title}
        </h1>
      </div>
      {children}
    </main>
  );
}

export function Unofficial() {
  return (
    <p className="text-sm text-muted">
      Community-made and unofficial. Blood on the Clocktower belongs to The Pandemonium Institute.
      Summaries are our own words; the{" "}
      <a
        href="https://wiki.bloodontheclocktower.com/"
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        official wiki
      </a>{" "}
      and your Storyteller have the final say.
    </p>
  );
}
