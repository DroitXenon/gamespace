import Link from "next/link";
import { logOut } from "@/app/(auth)/actions";

export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="gutter mx-auto flex w-full max-w-5xl items-center justify-between gap-4 pt-[env(safe-area-inset-top)]">
      <Link href="/" className="display flex min-h-14 items-center text-base min-[360px]:text-lg">
        Gamespace
      </Link>
      <div className="flex min-w-0 items-center gap-3">
        <span className="truncate font-semibold">{name}</span>
        <form action={logOut}>
          <button className="min-h-11 rounded-full border border-line px-3 min-[360px]:px-4 whitespace-nowrap active:bg-surface">
            Log out
          </button>
        </form>
      </div>
    </header>
  );
}
