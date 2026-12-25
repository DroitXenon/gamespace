import Link from "next/link";
import { logOut } from "@/app/(auth)/actions";
import { LanguageButton, LogOutLabel } from "./language";

export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="gutter mx-auto flex w-full max-w-5xl items-center justify-between gap-2 pt-[env(safe-area-inset-top)]">
      <Link href="/" className="display flex min-h-14 items-center text-base min-[360px]:text-lg">
        Gamespace
      </Link>
      <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
        <LanguageButton>
          <span className="truncate font-semibold">{name}</span>
        </LanguageButton>
        <form action={logOut}>
          <button className="min-h-11 rounded-full border border-line px-3 min-[360px]:px-4 whitespace-nowrap active:bg-surface">
            <LogOutLabel />
          </button>
        </form>
      </div>
    </header>
  );
}
