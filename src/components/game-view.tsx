import { NavLink, Page } from "@/components/motion";
import Image from "next/image";
import type { Game } from "@/games/types";
import type { Member } from "@/lib/auth";
import { PosterArt, PosterCard } from "./poster-art";

const banner = "relative flex flex-col justify-between overflow-hidden p-4 sm:rounded-2xl sm:p-6";

function AllGames() {
  return (
    <NavLink
      lang="en"
      href="/"
      className="relative flex min-h-11 items-center self-start rounded-full bg-on-art px-4 font-semibold text-ink"
    >
      All games
    </NavLink>
  );
}

export async function GameView({ game, member }: { game: Game; member: Member }) {
  const { cover, Home } = game;
  const home = await Home({ member });
  return (
    <Page className="mx-auto w-full max-w-5xl flex-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
      {cover ? (
        <div
          data-hero={game.slug}
          data-hero-main
          className={`${banner} aspect-video sm:aspect-2/1`}
        >
          <PosterCard className="sm:rounded-2xl" />
          <Image
            data-hero-art
            decoding="sync"
            src={cover}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover object-bottom"
          />
          <AllGames />
          <h1 className="sr-only">{game.name}</h1>
        </div>
      ) : (
        <div data-hero={game.slug} data-hero-main className={`${banner} h-60 sm:h-80`}>
          <PosterCard className="sm:rounded-2xl" />
          <PosterArt
            game={game}
            icon="top-5 right-5 size-24 min-[380px]:size-32 sm:top-8 sm:right-8 sm:size-52"
          />
          <AllGames />
          <h1 lang="en" className="display relative text-[clamp(2rem,9vw,4rem)]">
            {game.name}
          </h1>
        </div>
      )}
      <div className="gutter pt-6">{home}</div>
    </Page>
  );
}
