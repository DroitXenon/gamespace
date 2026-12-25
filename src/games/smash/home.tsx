import { NavLink } from "@/components/motion";
import type { Member } from "@/lib/auth";
import { getPlayers, type Player } from "./data";
import { Face } from "./face";
import { FighterList } from "./fighter-list";
import { FindMain } from "./find-main";
import { findFighter } from "./roster";
import { shuffledSuggestions, STYLES } from "./suggestions";
import { TierList } from "./tier-list";

const nameOf = (id: string) => findFighter(id)?.name ?? id;

/** Stands in for a fighter until someone picks one. */
function MysteryFace() {
  return (
    <svg viewBox="0 0 135 82" aria-hidden className="w-full rounded-lg bg-surface">
      <path
        d="M67 8c-15 0-25 11-25 26 0 9 4 16 10 21-16 4-28 13-32 27h95c-4-14-16-23-32-27 6-5 10-12 10-21 0-15-11-26-26-26Z"
        className="fill-ground"
      />
      <path
        d="M59 30c0-6 4-9 9-9s9 3 9 8c0 7-9 7-9 14"
        className="fill-none stroke-smash"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="68" cy="52" r="3.2" className="fill-smash" />
    </svg>
  );
}

/** Every row shares these columns, so faces and names line up down the page. */
function PlayerRow({ player, isMe }: { player: Player; isMe: boolean }) {
  const { name, picks } = player;
  return (
    <li className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-4 border-b border-rule py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
      {picks ? <Face id={picks.main} /> : <MysteryFace />}
      <div>
        <p className="truncate text-sm text-muted">{isMe ? "You" : name}</p>
        {picks ? (
          <>
            <NavLink
              href={`/games/smash/fighters/${picks.main}`}
              className="-my-2 inline-block py-2 text-xl leading-7 font-bold text-smash"
            >
              {nameOf(picks.main)}
            </NavLink>
            {picks.secondaries.length > 0 && (
              <p className="text-sm text-muted">{picks.secondaries.map(nameOf).join(", ")}</p>
            )}
          </>
        ) : (
          <p className="leading-7">Still deciding</p>
        )}
      </div>
    </li>
  );
}

export async function SmashHome({ member }: { member: Member }) {
  const players = await getPlayers();
  const rank = (player: Player) => (player.id === member.id ? 0 : player.picks ? 1 : 2);
  const hasPicked = players.some((player) => player.id === member.id && player.picks);
  // Until they pick, the member sees suggestions instead of their own empty row.
  const listed = players
    .filter((player) => hasPicked || player.id !== member.id)
    .toSorted((a, b) => rank(a) - rank(b));
  return (
    <div className="flex flex-col gap-12">
      {!hasPicked && <FindMain all={shuffledSuggestions()} styles={STYLES} />}

      {listed.length > 0 && (
        <section>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">Our mains</h2>
            {hasPicked && (
              <NavLink
                href="/games/smash/pick"
                className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              >
                Change yours
              </NavLink>
            )}
          </div>
          <ul className="mt-3 border-t border-rule">
            {listed.map((player) => (
              <PlayerRow key={player.id} player={player} isMe={player.id === member.id} />
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-2xl font-bold">Fighters</h2>
        <p className="mt-1 mb-4 text-muted">Tutorials, frame data and guides for each one.</p>
        <FighterList />
      </section>

      <TierList />

      <p className="text-sm text-muted">
        The logo and fighter art belong to Nintendo and the characters&apos; owners.
      </p>
    </div>
  );
}
