"use client";

import Link from "next/link";
import { useAvalonText } from "./t";

export function BackToAvalon() {
  const t = useAvalonText();
  return (
    <Link
      href="/games/avalon"
      className="flex min-h-11 items-center gap-2 self-start pr-4 font-semibold text-muted"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 4l-6 6 6 6" />
      </svg>
      {t("Back to Avalon")}
    </Link>
  );
}

/** `title` arrives already translated. */
export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-10 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-5">
        <BackToAvalon />
        <h1 className="display text-[clamp(1.75rem,8.5vw,2.75rem)] text-avalon">{title}</h1>
      </div>
      {children}
    </main>
  );
}
