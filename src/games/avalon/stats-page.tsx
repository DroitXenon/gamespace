import Link from "next/link";
import type { Member } from "@/lib/auth";
import { ROLES, type Role } from "./engine";
import { SubPage } from "./parts";
import { winRate, type Tally } from "./stats";
import { getStats } from "./store";

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/London" });

function Side({ label, tally, className }: { label: string; tally: Tally; className: string }) {
  return (
    <div className={`rounded-2xl p-4 text-on-art ${className}`}>
      <dt className="font-bold">{label}</dt>
      <dd>
        <span className="display block text-3xl">{winRate(tally) ?? "None"}</span>
        <span className="font-semibold">{tally.played ? `${tally.won} of ${tally.played} won` : "Not played"}</span>
      </dd>
    </div>
  );
}

export async function StatsPage({ member }: { member: Member }) {
  const { total, good, evil, roles, games } = await getStats(member);
  if (games.length === 0) {
    return (
      <SubPage title="My stats">
        <p className="text-lg">Your record appears here after your first finished game.</p>
      </SubPage>
    );
  }
  return (
    <SubPage title="My stats">
      <section>
        <h2 className="font-bold">Win rate</h2>
        <p className="display text-6xl">{winRate(total) ?? "None"}</p>
        <p className="mt-1 text-muted">
          {total.won} of {total.played} {total.played === 1 ? "game" : "games"} won
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          <Side label="As good" tally={good} className="bg-avalon" />
          <Side label="As evil" tally={evil} className="bg-evil" />
        </dl>
      </section>

      <section>
        <h2 className="display text-2xl">By role</h2>
        <ul className="mt-2 divide-y divide-surface">
          {(Object.keys(ROLES) as Role[]).map((role) => (
            <li key={role} className="flex min-h-14 items-center justify-between gap-3 py-2">
              <span>
                <span className="block text-lg font-bold">{ROLES[role].name}</span>
                <span className={ROLES[role].evil ? "text-evil" : "text-avalon"}>
                  {ROLES[role].evil ? "Evil" : "Good"}
                </span>
              </span>
              {roles[role].played > 0 ? (
                <span className="text-right">
                  <span className="block text-lg font-bold">{winRate(roles[role])}</span>
                  <span className="text-muted">
                    {roles[role].won} of {roles[role].played} won
                  </span>
                </span>
              ) : (
                <span className="text-muted">Not played</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="display text-2xl">Every game</h2>
        <ul className="mt-4 flex flex-col gap-2">
          {games.map((game) => (
            <li key={game.id}>
              <Link
                href={`/games/avalon/${game.id}`}
                className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-2"
              >
                <span>
                  <span className="block text-lg font-bold">{ROLES[game.role].name}</span>
                  <span className="text-muted">
                    {day.format(new Date(game.playedAt))}, {game.players} players
                  </span>
                </span>
                <span className="shrink-0 font-bold">
                  {game.won === null ? "Ended early" : game.won ? "Won" : "Lost"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-muted">Games ended early don&apos;t count towards win rates.</p>
      </section>
    </SubPage>
  );
}
