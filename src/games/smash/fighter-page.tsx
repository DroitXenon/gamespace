import { BackLink } from "@/components/back-link";
import type { Member } from "@/lib/auth";
import { getGuides, getPlayers } from "./data";
import { AddGuide, RemoveGuide } from "./guides";
import { frameDataLinks, type Fighter } from "./roster";

const linkButton =
  "flex min-h-14 items-center justify-center rounded-full border border-line px-6 text-center text-lg font-bold active:bg-surface";

export async function FighterPage({ fighter, member }: { fighter: Fighter; member: Member }) {
  const [players, guides] = await Promise.all([getPlayers(), getGuides(fighter.id)]);
  const names = new Map(players.map((player) => [player.id, player.name]));
  const mains = players.filter(({ picks }) => picks?.main === fighter.id);
  const secondaries = players.filter(({ picks }) => picks?.secondaries.includes(fighter.id));
  const links = frameDataLinks(fighter);
  const youtube = `https://www.youtube.com/results?${new URLSearchParams({
    search_query: `${fighter.name} guide Smash Ultimate`,
  })}`;

  return (
    <main className="gutter mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div>
        <BackLink href="/games/smash">Smash Ultimate</BackLink>
        <h1 className="display mt-4 text-[clamp(1.5rem,8.4vw,3.5rem)] break-words text-smash">
          {fighter.name}
        </h1>
        <p className="mt-3 text-lg">
          {mains.length > 0 && <>Mained by {mains.map((player) => player.name).join(", ")}. </>}
          {secondaries.length > 0 && (
            <>Secondary for {secondaries.map((player) => player.name).join(", ")}.</>
          )}
          {mains.length + secondaries.length === 0 && (
            <span className="text-muted">Nobody here plays them yet.</span>
          )}
        </p>
      </div>

      <section>
        <h2 className="display text-2xl">Frame data</h2>
        <div className="mt-4 flex flex-col gap-2">
          {links.map(({ label, url }) => (
            <a key={url} href={url} target="_blank" rel="noreferrer" className={linkButton}>
              {links.length > 1 ? `${label} on Ultimate Frame Data` : "Open Ultimate Frame Data"}
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="display text-2xl">Guides</h2>
        {guides.length === 0 && (
          <p className="mt-3 text-muted">No guides yet. Found a good one? Add it below.</p>
        )}
        <ul className="mt-2 divide-y divide-surface">
          {guides.map((guide) => (
            <li key={guide.id} className="flex items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <a
                  href={guide.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block py-1 text-lg font-bold break-words underline underline-offset-4"
                >
                  {guide.title}
                </a>
                <p className="truncate text-sm text-muted">
                  {new URL(guide.url).hostname.replace(/^www\./, "")}, added by{" "}
                  {names.get(guide.addedBy) ?? "a member"}
                </p>
              </div>
              {guide.addedBy === member.id && (
                <RemoveGuide fighter={fighter.id} id={guide.id} title={guide.title} />
              )}
            </li>
          ))}
        </ul>
        <a href={youtube} target="_blank" rel="noreferrer" className={`${linkButton} mt-4`}>
          Search YouTube
        </a>
        <h3 className="mt-10 mb-4 text-xl font-bold">Add a guide</h3>
        <AddGuide fighter={fighter.id} />
      </section>
    </main>
  );
}
