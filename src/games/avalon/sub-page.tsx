"use client";

import { BackLink } from "@/components/back-link";
import { Page } from "@/components/motion";

export const BackToAvalon = ({ className }: { className?: string }) => (
  <BackLink href="/games/avalon" className={className} />
);

/** `title` arrives already translated. */
export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-10 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackToAvalon className="-mb-5" />
      <h1 className="display text-[clamp(1.75rem,8.5vw,2.75rem)] text-avalon">{title}</h1>
      {children}
    </Page>
  );
}
