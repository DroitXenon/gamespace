import Image from "next/image";
import { BackLink } from "@/components/back-link";
import type { Member } from "@/lib/auth";
import { getGuides, getPlayers, type Player } from "./data";
import { AddGuide, RemoveGuide } from "./guides";
import { bodyUrl } from "./portraits";
import { frameDataLinks, type Fighter } from "./roster";
import { VideoList } from "./video-list";
import { videos } from "./videos";

const namesOf = (players: Player[]) => players.map((player) => player.name).join(", ");

/** One line in a ruled list that opens another site. */
function LinkRow({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex min-h-14 min-w-0 flex-1 flex-col justify-center py-2.5 active:text-smash"
    >
      <span className="text-lg leading-snug font-semibold break-words">{title}</span>
      <span className="truncate text-sm text-muted">{detail}</span>
    </a>
  );
}

export async function FighterPage({ fighter, member }: { fighter: Fighter; member: Member }) {
  const [players, guides] = await Promise.all([getPlayers(), getGuides(fighter.id)]);
  const names = new Map(players.map((player) => [player.id, player.name]));
  const mains = players.filter(({ picks }) => picks?.main === fighter.id);
  const secondaries = players.filter(({ picks }) => picks?.secondaries.includes(fighter.id));
  const tutorials = videos[fighter.id] ?? [];
  const youtube = `https://www.youtube.com/results?${new URLSearchParams({
    search_query: `Smash Ultimate ${fighter.name} guide`,
  })}`;

  return (
    <main className="gutter mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header>
        <BackLink href="/games/smash">Smash Ultimate</BackLink>
        <div className="relative mt-3 h-72 overflow-hidden rounded-2xl bg-linear-to-b from-smash-deep to-smash sm:h-96">
          <Image
            src={bodyUrl(fighter.id)}
            alt=""
            fill
            priority
            sizes="(min-width: 640px) 640px, 100vw"
            className="object-contain p-3"
          />
        </div>
        <h1 className="display mt-5 text-[clamp(1.5rem,8.4vw,3.5rem)] break-words text-smash">
          {fighter.name}
        </h1>
        <p className="mt-3 text-muted">
          {mains.length > 0 && <>Mained by {namesOf(mains)}. </>}
          {secondaries.length > 0 && <>Secondary for {namesOf(secondaries)}.</>}
          {mains.length + secondaries.length === 0 && <>Nobody here plays them yet.</>}
        </p>
      </header>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Tutorials</h2>
        {tutorials.length > 0 ? (
          <VideoList videos={tutorials} />
        ) : (
          <p className="text-muted">IzAwSmash has no Ultimate tutorial for {fighter.name}.</p>
        )}
        <div className="mt-4 flex border-y border-rule">
          <LinkRow href={youtube} title="Find more videos" detail="Search YouTube" />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">Frame data</h2>
        <ul className="border-t border-rule">
          {frameDataLinks(fighter).map(({ label, url }) => (
            <li key={url} className="flex border-b border-rule">
              <LinkRow href={url} title={label} detail="Ultimate Frame Data" />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">Guides from friends</h2>
        {guides.length === 0 && <p className="mb-3 text-muted">Nobody has shared one yet.</p>}
        <ul className="border-t border-rule">
          {guides.map((guide) => (
            <li key={guide.id} className="flex items-center gap-2 border-b border-rule">
              <LinkRow
                href={guide.url}
                title={guide.title}
                detail={`${new URL(guide.url).hostname.replace(/^www\./, "")}, added by ${names.get(guide.addedBy) ?? "a member"}`}
              />
              {guide.addedBy === member.id && (
                <RemoveGuide fighter={fighter.id} id={guide.id} title={guide.title} />
              )}
            </li>
          ))}
        </ul>
        <details className="group border-b border-rule">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold [&::-webkit-details-marker]:hidden">
            Add a guide
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="size-5 fill-none stroke-current stroke-2 group-open:rotate-45"
            >
              <path d="M12 4v16M4 12h16" />
            </svg>
          </summary>
          <div className="pt-2 pb-6">
            <AddGuide fighter={fighter.id} />
          </div>
        </details>
      </section>
    </main>
  );
}
