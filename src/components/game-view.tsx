import Link from "next/link";
import type { Game } from "@/games/types";
import type { Member } from "@/lib/auth";

export function GameView({ game, member }: { game: Game; member: Member }) {
  const { name, color, Art, Home } = game;
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div
        style={{ backgroundColor: color }}
        className="relative flex h-60 flex-col justify-between overflow-hidden p-4 text-on-art sm:h-80 sm:rounded-2xl sm:p-6"
      >
        {/* On wide screens the art keeps to the right and fades out, clear of the title. */}
        <Art className="absolute inset-0 size-full sm:left-auto sm:w-[27rem] sm:[mask-image:linear-gradient(to_right,transparent,black_35%)]" />
        <Link
          href="/"
          className="relative flex min-h-11 items-center self-start rounded-full bg-on-art px-4 font-semibold text-ink"
        >
          All games
        </Link>
        <h1 className="display relative text-[clamp(2rem,9vw,4rem)]">{name}</h1>
      </div>
      <div className="gutter pt-6">
        <Home member={member} />
      </div>
    </main>
  );
}
