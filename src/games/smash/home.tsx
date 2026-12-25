import Link from "next/link";
import type { Member } from "@/lib/auth";
import { getPlayers, type Player } from "./data";
import { FighterList } from "./fighter-list";
import { findFighter } from "./roster";

const nameOf = (id: string) => findFighter(id)?.name ?? id;

function MyPicks({ player }: { player: Player | undefined }) {
  const picks = player?.picks;
  if (!picks) {
    return (
      <Link
        href="/games/smash/pick"
        className="flex min-h-14 items-center justify-center rounded-full bg-ink px-6 text-lg font-bold text-ground"
      >
        Pick your main
      </Link>
    );
  }
  return (
    <section className="rounded-2xl bg-smash p-5 text-on-art">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">You play</h2>
        <Link
          href="/games/smash/pick"
          className="flex min-h-11 items-center rounded-full bg-on-art px-5 font-semibold text-ink"
        >
          Change
        </Link>
      </div>
      <Link
        href={`/games/smash/fighters/${picks.main}`}
        className="display mt-2 block text-[clamp(1.4rem,7.3vw,3rem)] break-words"
      >
        {nameOf(picks.main)}
      </Link>
      {picks.secondaries.length > 0 && (
        <p className="mt-2 font-semibold">Also {picks.secondaries.map(nameOf).join(", ")}</p>
      )}
    </section>
  );
}

export async function SmashHome({ member }: { member: Member }) {
  const players = await getPlayers();
  const others = players
    .filter((player) => player.id !== member.id)
    .sort((a, b) => Number(!a.picks) - Number(!b.picks));
  return (
    <div className="flex flex-col gap-10">
      <MyPicks player={players.find((player) => player.id === member.id)} />

      <section>
        <h2 className="display text-2xl">Your friends</h2>
        {others.length === 0 && <p className="mt-3 text-muted">Nobody else has joined yet.</p>}
        <ul className="mt-2 divide-y divide-surface">
          {others.map(({ id, name, picks }) => (
            <li key={id} className="py-3">
              <p className="text-muted">{name}</p>
              {picks ? (
                <>
                  <Link
                    href={`/games/smash/fighters/${picks.main}`}
                    className="inline-flex min-h-11 items-center text-xl font-bold text-smash"
                  >
                    {nameOf(picks.main)}
                  </Link>
                  {picks.secondaries.length > 0 && (
                    <p>Also {picks.secondaries.map(nameOf).join(", ")}</p>
                  )}
                </>
              ) : (
                <p>No main yet</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="display text-2xl">Fighters</h2>
        <p className="mt-2 mb-4 text-muted">Frame data and guides for each one.</p>
        <FighterList />
      </section>
    </div>
  );
}
