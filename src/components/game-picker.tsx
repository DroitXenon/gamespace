import Link from "next/link";
import { games } from "@/games/registry";
import { upcoming } from "@/games/upcoming";
import type { Member } from "@/lib/auth";
import { Avatar } from "./avatar";
import { PosterArt } from "./poster-art";

const poster = "relative flex h-full flex-col justify-end overflow-hidden rounded-2xl text-on-art";
/** One size and place for every icon on the page. */
const icon =
  "top-2 right-2 size-[clamp(4.75rem,24vw,6rem)] sm:top-3 sm:right-3 lg:top-5 lg:right-5 lg:size-36";
/** Tall enough that a three-line title stays clear of the icon. */
const tile = "min-h-52 sm:min-h-59 lg:min-h-44";
/** Half-width titles drop the wide lettering on phones so "Clocktower" fits on one line. */
const halfTitle =
  "display relative text-[clamp(1.05rem,5.4vw,1.75rem)] max-sm:[font-stretch:88%]! sm:max-w-68";

/** The first game gets a full row; the rest sit in pairs, on phones too. */
export function GamePicker({ member }: { member: Member }) {
  const [first, ...rest] = games;
  return (
    <main className="gutter mx-auto flex w-full max-w-5xl flex-1 flex-col pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="display text-[clamp(2rem,9.5vw,4rem)]">What are we playing?</h1>
      <ul className="mt-5 grid flex-1 auto-rows-fr grid-cols-2 gap-3 sm:max-h-[46rem]">
        <li className={`col-span-2 ${tile}`}>
          <Link
            href={`/games/${first.slug}`}
            style={{ backgroundColor: first.color }}
            className={`${poster} p-4 sm:p-5 transition-transform active:scale-[0.98] motion-reduce:transform-none`}
          >
            <PosterArt game={first} icon={icon} />
            <span className="display relative text-[clamp(1.35rem,6.8vw,2rem)] sm:text-[clamp(2rem,4.4vw,3rem)]">
              {first.name}
            </span>
            <span className="relative mt-1.5 text-base font-semibold max-sm:hidden">
              {first.summary}
            </span>
          </Link>
        </li>
        {rest.map((game) => (
          <li key={game.slug} className={tile}>
            <Link
              href={`/games/${game.slug}`}
              style={{ backgroundColor: game.color }}
              className={`${poster} p-3.5 transition-transform active:scale-[0.98] motion-reduce:transform-none sm:p-5`}
            >
              <PosterArt game={game} icon={icon} />
              <span className={halfTitle}>{game.name}</span>
              <span className="relative mt-1.5 max-w-60 leading-snug font-semibold max-sm:hidden">
                {game.summary}
              </span>
            </Link>
          </li>
        ))}
        {upcoming.map((game) => (
          <li key={game.slug} className={tile}>
            <div style={{ backgroundColor: game.color }} className={`${poster} p-3.5 sm:p-5`}>
              <PosterArt game={game} icon={icon} />
              <span className={halfTitle}>{game.name}</span>
              <span className="relative mt-1.5 text-sm font-semibold sm:text-base">
                Coming soon
              </span>
            </div>
          </li>
        ))}
      </ul>
      <Link
        href="/me"
        className="mt-3 flex items-center gap-3 rounded-2xl bg-surface p-3.5 transition-transform active:scale-[0.98] motion-reduce:transform-none"
      >
        <Avatar name={member.displayName} url={member.avatarUrl} className="size-12 text-xl" />
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold">{member.displayName}</span>
          <span className="block text-muted">Change your name, PIN or picture</span>
        </span>
      </Link>
    </main>
  );
}
