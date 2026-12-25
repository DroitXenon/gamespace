"use client";

import { BackLink } from "@/components/back-link";
import { Page } from "@/components/motion";

export const BackToKingdoms = ({ className }: { className?: string }) => (
  <BackLink href="/games/three-kingdoms" className={className} />
);

export function SubPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackToKingdoms className="-mb-3" />
      <h1 className="display text-[clamp(1.75rem,8.5vw,2.75rem)] text-tk-god">{title}</h1>
      {children}
    </Page>
  );
}
