import Link from "next/link";
import type { Member } from "@/lib/auth";
import { getPlayers, type Player } from "./data";
import { Face } from "./face";
import { FighterList } from "./fighter-list";
import { findFighter } from "./roster";
import { TierList } from "./tier-list";

const nameOf = (id: string) => findFighter(id)?.name ?? id;

/** Every row shares these columns, so faces and names line up down the page. */
function PlayerRow({ player, isMe }: { player: Player; isMe: boolean }) {
  const { name, picks } = player;
  return (
    <li className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 border-b border-rule py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
      {picks ? (
        <Face id={picks.main} />
      ) : (
        <div className="aspect-[135/82] rounded-lg border border-dashed border-line" />
      )}
      <div>
        <p className="truncate text-sm text-muted">{isMe ? "You" : name}</p>
        {picks ? (
          <>
            <Link
              href={`/games/smash/fighters/${picks.main}`}
              className="-my-2 inline-block py-2 text-xl leading-7 font-bold text-smash"
            >
              {nameOf(picks.main)}
            </Link>
            {picks.secondaries.length > 0 && (
              <p className="text-sm text-muted">{picks.secondaries.map(nameOf).join(", ")}</p>
            )}
          </>
        ) : (
          <p className="leading-7">No main yet</p>
        )}
      </div>
    </li>
  );
}

export async function SmashHome({ member }: { member: Member }) {
  const players = await getPlayers();
  const rank = (player: Player) => (player.id === member.id ? 0 : player.picks ? 1 : 2);
  const sorted = players.toSorted((a, b) => rank(a) - rank(b));
  const hasPicked = players.some((player) => player.id === member.id && player.picks);
  return (
    <div className="flex flex-col gap-12">
      <section>
        <div className="flex min-h-11 items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">Our mains</h2>
          {hasPicked && (
            <Link
              href="/games/smash/pick"
              className="flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Change yours
            </Link>
          )}
        </div>
        {!hasPicked && (
          <Link
            href="/games/smash/pick"
            className="mt-3 flex min-h-14 items-center justify-center rounded-full bg-ink px-6 text-lg font-bold text-ground sm:max-w-sm"
          >
            Pick your main
          </Link>
        )}
        <ul className="mt-3 border-t border-rule">
          {sorted.map((player) => (
            <PlayerRow key={player.id} player={player} isMe={player.id === member.id} />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Fighters</h2>
        <p className="mt-1 mb-4 text-muted">Tutorials, frame data and guides for each one.</p>
        <FighterList />
      </section>

      <TierList />

      <p className="text-sm text-muted">
        Fighter art belongs to Nintendo and the characters&apos; owners, shown from smashbros.com.
      </p>
    </div>
  );
}
