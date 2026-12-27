import { NavLink, Page } from "@/components/motion";
import { games } from "@/games/registry";
import type { Game } from "@/games/types";
import { upcoming } from "@/games/upcoming";
import type { Member } from "@/lib/auth";
import type { Night } from "@/lib/nights";
import { Avatar } from "./avatar";
import { InstallApp } from "./install-app";
import { NextNight } from "./next-night";
import { NotificationsRow } from "./notifications-row";
import { PosterArt, posterGrey } from "./poster-art";

const poster = `relative flex h-full flex-col justify-end overflow-hidden rounded-2xl ${posterGrey}`;
/** One size and place for every icon on the page. */
const icon =
  "top-2 right-2 size-[clamp(4.75rem,24vw,6rem)] sm:top-3 sm:right-3 lg:top-5 lg:right-5 lg:size-36";
/** Tall enough that a three-line title stays clear of the icon. */
const tile = "min-h-52 sm:min-h-59 lg:min-h-44";
/** Half-width titles drop the wide lettering on phones so "Clocktower" fits on one line. */
const halfTitle =
  "display relative text-[clamp(1.05rem,5.4vw,1.75rem)] max-sm:[font-stretch:88%]! sm:max-w-68";

const Closed = () => (
  <span className="relative mt-1.5 text-sm text-muted sm:text-base">Closed for now</span>
);

/** A link to the game, or only its poster while it is closed to this member. */
function Poster(props: {
  game: Game;
  locked: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const { game, locked, children } = props;
  const className = `${poster} ${props.className}`;
  if (locked) return <div className={className}>{children}</div>;
  return (
    <NavLink
      data-hero={game.logo ? undefined : game.slug}
      href={`/games/${game.slug}`}
      className={className}
    >
      {children}
    </NavLink>
  );
}

/** A game with a logo has no drawing on its page, so nothing flies there. The first game gets a full row; the rest sit in pairs, on phones too. */
export function GamePicker(props: {
  member: Member;
  isAdmin: boolean;
  closed: string[];
  /** The next game night, if one is planned. */
  night?: Night;
  /** How many notifications the admin has not seen. */
  unread: number;
}) {
  const { member, isAdmin, closed, night, unread } = props;
  const [first, ...rest] = games;
  return (
    <Page className="gutter mx-auto flex w-full max-w-5xl flex-1 flex-col pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="display text-[clamp(2rem,9.5vw,4rem)]">What are we playing?</h1>
      <NextNight night={night} memberId={member.id} isAdmin={isAdmin} />
      {/* At the top while there is news, otherwise down beside the admin panel. */}
      {isAdmin && unread > 0 && <NotificationsRow unread={unread} />}
      <ul className="mt-5 grid flex-1 auto-rows-fr grid-cols-2 gap-3 sm:max-h-[46rem]">
        <li className={`col-span-2 ${tile}`}>
          <Poster game={first} locked={closed.includes(first.slug) && !isAdmin} className="p-4 sm:p-5">
            <PosterArt game={first} icon={icon} />
            <span className="display relative text-[clamp(1.35rem,6.8vw,2rem)] sm:text-[clamp(2rem,4.4vw,3rem)]">
              {first.name}
            </span>
            {closed.includes(first.slug) ? (
              <Closed />
            ) : (
              <span className="relative mt-1.5 text-muted max-sm:hidden">{first.summary}</span>
            )}
          </Poster>
        </li>
        {rest.map((game) => (
          <li key={game.slug} className={tile}>
            <Poster
              game={game}
              locked={closed.includes(game.slug) && !isAdmin}
              className="p-3.5 sm:p-5"
            >
              <PosterArt game={game} icon={icon} />
              <span className={halfTitle}>{game.name}</span>
              {closed.includes(game.slug) ? (
                <Closed />
              ) : (
                <span className="relative mt-1.5 max-w-60 leading-snug text-muted max-sm:hidden">
                  {game.summary}
                </span>
              )}
            </Poster>
          </li>
        ))}
        {upcoming.map((game) => (
          <li key={game.slug} className={tile}>
            <div className={`${poster} p-3.5 sm:p-5`}>
              <PosterArt game={game} icon={icon} />
              <span className={halfTitle}>{game.name}</span>
              <span className="relative mt-1.5 text-sm text-muted sm:text-base">Coming soon</span>
            </div>
          </li>
        ))}
      </ul>
      <NavLink href="/me" className="mt-3 flex items-center gap-3 rounded-2xl bg-surface p-3.5">
        <Avatar name={member.displayName} url={member.avatarUrl} className="size-12 text-xl" />
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold">{member.displayName}</span>
          <span className="block text-muted">Profile Setting</span>
        </span>
      </NavLink>
      {isAdmin && unread === 0 && <NotificationsRow unread={0} />}
      {isAdmin && (
        <NavLink href="/admin" className="mt-3 flex items-center gap-3 rounded-2xl bg-surface p-3.5">
          <span
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-smash text-on-art"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M4 8h7M17 8h3M4 16h3M13 16h7" />
              <circle cx="14" cy="8" r="2.5" />
              <circle cx="10" cy="16" r="2.5" />
            </svg>
          </span>
          <span className="min-w-0">
            <span className="block text-lg font-bold">Admin panel</span>
            <span className="block text-muted">Games, members and sign-ups</span>
          </span>
        </NavLink>
      )}
      <InstallApp />
    </Page>
  );
}
