import Link from "next/link";
import { logOut } from "@/app/(auth)/actions";
import { requireMember } from "@/lib/auth";

// Depends on who is asking, so never prerender.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="py-2 text-xl font-bold">
          Gamespace
        </Link>
        <div className="flex min-w-0 items-center gap-4">
          <span className="truncate">{member.displayName}</span>
          <form action={logOut}>
            <button className="py-2 whitespace-nowrap text-muted underline-offset-4 hover:underline">
              Log out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-8 pb-16">{children}</main>
    </>
  );
}
