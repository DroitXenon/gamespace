import { NavLink, Page } from "@/components/motion";
import Image from "next/image";
import type { Game } from "@/games/types";
import type { Member } from "@/lib/auth";
import { PosterArt, posterGrey } from "./poster-art";

const banner = "relative flex flex-col justify-end overflow-hidden p-4 sm:rounded-2xl sm:p-6";

/** Lies over the banner without taking up room, then stays under the header while the page scrolls. */
function AllGames() {
  return (
    <div className="sticky top-(--header) z-10 h-0 px-4 sm:px-6">
      <NavLink
        data-pill
        lang="en"
        href="/"
        className="mt-4 inline-flex min-h-11 items-center rounded-full bg-on-art px-4 font-semibold text-ink sm:mt-6"
      >
        All games
      </NavLink>
    </div>
  );
}

export async function GameView({ game, member }: { game: Game; member: Member }) {
  const { logo, Home } = game;
  const home = await Home({ member });
  return (
    <Page className="mx-auto w-full max-w-5xl flex-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <AllGames />
      {logo ? (
        <div className={`${banner} ${posterGrey} h-60 sm:h-80`}>
          <div className="absolute inset-0 m-auto aspect-[1920/598] w-[64%] max-w-119">
            <Image
              decoding="sync"
              src={logo}
              alt=""
              fill
              priority
              sizes="(min-width: 744px) 476px, 64vw"
              className="object-contain invert"
            />
          </div>
          <h1 className="sr-only">{game.name}</h1>
        </div>
      ) : (
        <div
          data-hero={game.slug}
          data-hero-main
          className={`${banner} ${posterGrey} h-60 sm:h-80`}
        >
          <PosterArt
            game={game}
            icon="top-5 right-5 size-24 min-[380px]:size-32 sm:top-8 sm:right-8 sm:size-52"
          />
          <h1 lang="en" className="display relative text-[clamp(2rem,9vw,4rem)]">
            {game.name}
          </h1>
        </div>
      )}
      <div className="gutter pt-6">{home}</div>
    </Page>
  );
}
