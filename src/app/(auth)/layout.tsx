import { redirect } from "next/navigation";
import { PosterArt } from "@/components/poster-art";
import { games } from "@/games/registry";
import { getMember } from "@/lib/auth";

// Depends on who is asking, so never prerender.
export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getMember()) redirect("/");
  return (
    <main className="mx-auto w-full max-w-md flex-1 pb-[max(2rem,env(safe-area-inset-bottom))] sm:pt-10">
      <div className="grid h-40 grid-cols-2 overflow-hidden sm:rounded-2xl">
        {games.slice(0, 2).map((game) => (
          <div key={game.slug} className="relative">
            <PosterArt game={game} icon="inset-0 m-auto size-28" />
          </div>
        ))}
      </div>
      <div className="gutter flex flex-col gap-6 pt-6">
        <p className="display text-lg">Gamespace</p>
        {children}
      </div>
    </main>
  );
}
