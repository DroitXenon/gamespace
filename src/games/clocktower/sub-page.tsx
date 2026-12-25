"use client";

import { BackLink } from "@/components/back-link";
import { Page } from "@/components/motion";

/** `title` arrives already translated. */
export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackLink href="/games/clocktower" className="-mb-2" />
      <h1 className="display text-[clamp(1.6rem,7.5vw,2.5rem)] break-words text-clocktower">
        {title}
      </h1>
      {children}
    </Page>
  );
}
