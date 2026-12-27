import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { NavLink, Page } from "@/components/motion";
import { DateTile } from "@/components/night-parts";
import { posterGrey } from "@/components/poster-art";
import { findPlayable } from "@/games/playable";
import { isAdmin, requireMember } from "@/lib/auth";
import { calendarPath } from "@/lib/calendar-key";
import { googleCalendarLink, mapLinks } from "@/lib/night-links";
import { askedNight } from "@/lib/night-invite";
import { listNights } from "@/lib/night-store";
import { answerOf, whenOf, type Night } from "@/lib/nights";
import { GuestReplies } from "./guest-replies";
import { NightLinks } from "./night-links";
import { orderBadge } from "./order-badge";
import { GameTile } from "./game-tile";
import { ReplyButtons } from "./reply-buttons";

export const metadata: Metadata = { title: "Game nights" };

export default async function NightsPage(props: {
  searchParams: Promise<{ night?: string | string[] }>;
}) {
  const asked = askedNight((await props.searchParams).night);
  const member = await requireMember(asked);
  const admin = await isAdmin();
  const planned = await listNights(admin);
  // The one a shared link is about comes first.
  const found = planned.find(({ id }) => id === asked);
  const nights = found ? [found, ...planned.filter((night) => night !== found)] : planned;
  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackLink href="/" />
      <h1 className="display text-[clamp(1.75rem,8.5vw,2.5rem)] [text-shadow:-0.05em_0_var(--color-night-hot),0.05em_0_var(--color-night)]">
        Game nights
      </h1>
      {asked && !found && (
        <p className="rounded-xl bg-night-hot/15 px-4 py-3 leading-snug font-semibold">
          You&apos;re not on the guest list for that game night, or it&apos;s over. Ask the host.
        </p>
      )}
      {nights.length === 0 && <p className="text-lg">No game night is planned yet.</p>}
      {nights.map((night) => (
        <NightCard key={night.id} night={night} memberId={member.id} isAdmin={admin} />
      ))}
      {admin && (
        <NavLink
          href="/nights/new"
          className="flex h-14 items-center justify-center rounded-full bg-ink px-6 text-lg font-bold text-ground"
        >
          Plan a game night
        </NavLink>
      )}
    </Page>
  );
}

/** What is being played, in order, as small versions of the posters on the main page. */
function Playing({ slugs }: { slugs: string[] }) {
  const playing = slugs.map(findPlayable).filter((game) => game !== undefined);
  if (playing.length === 0) return null;
  return (
    <ol
      aria-label="What we're playing, in order"
      className={`grid gap-2 ${playing.length === 1 ? "grid-cols-1" : playing.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}
    >
      {playing.map((game, i) => (
        <li key={game.slug} className={`relative min-w-0 rounded-xl ${posterGrey}`}>
          <GameTile game={game} />
          {playing.length > 1 && (
            <span aria-hidden className={orderBadge}>
              {i + 1}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function NightCard(props: { night: Night; memberId: string; isAdmin: boolean }) {
  const { night, memberId, isAdmin } = props;
  const when = whenOf(night, new Date());
  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-surface p-4">
      <div className="flex items-start gap-3">
        <DateTile {...when} />
        <div className="min-w-0 flex-1">
          {when.soon && <p className="text-sm font-semibold text-night-hot">{when.soon}</p>}
          <h2 className="text-lg leading-snug font-bold">
            {when.weekday}
            <span className="sr-only">
              {" "}
              {when.day} {when.month}
            </span>
            , {when.time}
          </h2>
          <p className="break-words text-muted">{night.place}</p>
          {night.address && <p className="text-sm break-words text-muted">{night.address}</p>}
        </div>
        {isAdmin && (
          <div className="flex shrink-0 flex-col gap-2">
            {[
              { label: "Share", href: `/nights/${night.id}/share` },
              { label: "Edit", href: `/nights/${night.id}` },
            ].map(({ label, href }) => (
              <NavLink
                key={label}
                href={href}
                className="flex min-h-11 items-center justify-center rounded-full border border-line px-4 font-semibold"
              >
                {label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
      <NightLinks
        calendar={calendarPath(night.id, memberId)}
        googleCalendar={googleCalendarLink(
          night,
          night.games.flatMap((slug) => findPlayable(slug)?.name ?? []),
        )}
        maps={night.address ? mapLinks(night.address) : null}
      />
      <Playing slugs={night.games} />
      {night.note && (
        <p className="rounded-xl bg-night-hot/15 px-4 py-3 leading-snug font-semibold break-words">
          {night.note}
        </p>
      )}
      <ReplyButtons nightId={night.id} mine={answerOf(night, memberId)} />
      <GuestReplies night={night} memberId={memberId} />
    </article>
  );
}
