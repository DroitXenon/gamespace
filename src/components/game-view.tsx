import Image from "next/image";
import Link from "next/link";
import type { Game } from "@/games/types";
import type { Member } from "@/lib/auth";

const banner = "relative flex flex-col justify-between overflow-hidden p-4 sm:rounded-2xl sm:p-6";

function AllGames() {
  return (
    <Link
      href="/"
      className="relative flex min-h-11 items-center self-start rounded-full bg-on-art px-4 font-semibold text-ink"
    >
      All games
    </Link>
  );
}

export function GameView({ game, member }: { game: Game; member: Member }) {
  const { name, color, cover, Art, Home } = game;
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {cover ? (
        <div className={`${banner} aspect-video sm:aspect-2/1`}>
          <Image
            src={cover}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover object-bottom"
          />
          <AllGames />
          <h1 className="sr-only">{name}</h1>
        </div>
      ) : (
        <div style={{ backgroundColor: color }} className={`${banner} h-60 text-on-art sm:h-80`}>
          {/* On wide screens the art keeps to the right and fades out, clear of the title. */}
          <Art className="absolute inset-0 size-full sm:left-auto sm:w-[27rem] sm:[mask-image:linear-gradient(to_right,transparent,black_35%)]" />
          <AllGames />
          <h1 className="display relative text-[clamp(2rem,9vw,4rem)]">{name}</h1>
        </div>
      )}
      <div className="gutter pt-6">
        <Home member={member} />
      </div>
    </main>
  );
}
