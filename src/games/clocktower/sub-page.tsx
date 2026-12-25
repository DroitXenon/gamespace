"use client";

import Link from "next/link";
import { useClocktowerText } from "./t";

/** `title` arrives already translated. */
export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useClocktowerText();
  return (
    <main className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-4">
        <Link
          href="/games/clocktower"
          className="flex min-h-11 items-center self-start rounded-full bg-surface px-4 font-semibold"
        >
          {t("Back to Clocktower")}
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
  const t = useClocktowerText();
  return (
    <p className="text-sm text-muted">
      {t(
        "Community-made and unofficial. Blood on the Clocktower belongs to The Pandemonium Institute. Summaries are our own words; the ",
      )}
      <a
        href="https://wiki.bloodontheclocktower.com/"
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        {t("official wiki")}
      </a>
      {t(" and your Storyteller have the final say.")}
    </p>
  );
}
