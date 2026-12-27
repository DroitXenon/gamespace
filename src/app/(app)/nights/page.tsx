import type { Metadata } from "next";
import { Avatar } from "@/components/avatar";
import { BackLink } from "@/components/back-link";
import { NavLink, Page } from "@/components/motion";
import { DateTile } from "@/components/night-parts";
import { posterGrey } from "@/components/poster-art";
import { findGame } from "@/games/registry";
import { isAdmin, requireMember } from "@/lib/auth";
import { calendarPath } from "@/lib/calendar-key";
import { googleCalendarLink, mapLinks } from "@/lib/night-links";
import { listNights } from "@/lib/night-store";
import { ANSWERS, answerOf, whenOf, type Night } from "@/lib/nights";
import { NightLinks } from "./night-links";
import { orderBadge } from "./order-badge";
import { GameTile } from "./game-tile";
import { Notes } from "./notes";
import { Reactions } from "./reactions";
import { ReplyButtons } from "./reply-buttons";

export const metadata: Metadata = { title: "Game nights" };

export default async function NightsPage() {
  const member = await requireMember();
  const admin = await isAdmin();
  const nights = await listNights(admin);
  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackLink href="/" />
      <h1 className="display text-[clamp(1.75rem,8.5vw,2.5rem)]">Game nights</h1>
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
  const playing = slugs.map(findGame).filter((game) => game !== undefined);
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
  const emojiOf = (id: string) => night.reactions.find(({ person }) => person.id === id)?.emoji;
  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-surface p-4">
      <div className="flex items-start gap-3">
        <DateTile {...when} />
        <div className="min-w-0 flex-1">
          {when.soon && <p className="text-sm font-semibold text-smash">{when.soon}</p>}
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
          <NavLink
            href={`/nights/${night.id}`}
            className="flex min-h-11 shrink-0 items-center rounded-full border border-line px-4 font-semibold"
          >
            Edit
          </NavLink>
        )}
      </div>
      <NightLinks
        calendar={calendarPath(night.id, memberId)}
        googleCalendar={googleCalendarLink(
          night,
          night.games.flatMap((slug) => findGame(slug)?.name ?? []),
        )}
        maps={night.address ? mapLinks(night.address) : null}
      />
      <Playing slugs={night.games} />
      {night.note && (
        <p className="rounded-xl bg-smash/15 px-4 py-3 leading-snug font-semibold break-words">
          {night.note}
        </p>
      )}
      <ReplyButtons nightId={night.id} mine={answerOf(night, memberId)} />
      <Reactions nightId={night.id} memberId={memberId} reactions={night.reactions} />
      <Notes nightId={night.id} memberId={memberId} reactions={night.reactions} />
      <div className="flex flex-col gap-4">
        {ANSWERS.map(
          ({ key, label }) =>
            night.answers[key].length > 0 && (
              <section key={key}>
                <h3 className="font-semibold">
                  {label} <span className="text-muted">{night.answers[key].length}</span>
                </h3>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                  {night.answers[key].map(({ id, name, avatarUrl }) => (
                    <li key={id} className="flex min-w-0 items-center gap-2">
                      <span className="relative shrink-0">
                        <Avatar name={name} url={avatarUrl} className="size-8 text-sm" />
                        {emojiOf(id) && (
                          <span className="absolute -top-1.5 -right-2 text-base leading-none">
                            {emojiOf(id)}
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 truncate">{name}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ),
        )}
        {night.waiting.length > 0 && (
          <p className="text-sm break-words text-muted">
            No reply yet:{" "}
            {night.waiting
              .map(({ id, name }) => [name, emojiOf(id)].filter(Boolean).join(" "))
              .join(", ")}
          </p>
        )}
      </div>
    </article>
  );
}
