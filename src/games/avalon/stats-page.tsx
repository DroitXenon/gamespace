import Link from "next/link";
import type { Member } from "@/lib/auth";
import { ROLES, type Role } from "./engine";
import { headingClass, rowsClass, SubPage } from "./parts";
import { winRate, type Tally } from "./stats";
import { getStats } from "./store";

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/London" });

function Bar({ tally, evil }: { tally: Tally; evil: boolean }) {
  return (
    <div aria-hidden className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/10">
      <div
        className={`h-full rounded-full ${evil ? "bg-evil" : "bg-avalon"}`}
        style={{ width: `${tally.played ? (tally.won / tally.played) * 100 : 0}%` }}
      />
    </div>
  );
}

function Side({ label, tally, evil }: { label: string; tally: Tally; evil: boolean }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className={`display block py-1 text-3xl ${evil ? "text-evil" : "text-avalon"}`}>
          {winRate(tally) ?? "0 games"}
        </span>
        <span className="text-muted">{tally.played ? `${tally.won} of ${tally.played} won` : "Not played"}</span>
        <Bar tally={tally} evil={evil} />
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
        <h2 className="text-muted">Win rate</h2>
        <p className="display mt-1 text-7xl">{winRate(total) ?? "None"}</p>
        <p className="mt-2 text-muted">
          {total.won} of {total.played} {total.played === 1 ? "game" : "games"} won
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-6">
          <Side label="As good" tally={good} evil={false} />
          <Side label="As evil" tally={evil} evil />
        </dl>
      </section>

      <section>
        <h2 className={headingClass}>By role</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {(Object.keys(ROLES) as Role[]).map((role) => (
            <li key={role} className="flex min-h-14 items-center justify-between gap-3 py-2">
              <span>
                <span className="block text-lg font-semibold">{ROLES[role].name}</span>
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
        <h2 className={headingClass}>Every game</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {games.map((game) => (
            <li key={game.id}>
              <Link
                href={`/games/avalon/${game.id}`}
                className="flex min-h-16 items-center justify-between gap-3 py-2.5 active:bg-surface"
              >
                <span>
                  <span className="block text-lg font-semibold">{ROLES[game.role].name}</span>
                  <span className="text-muted">
                    {day.format(new Date(game.playedAt))}, {game.players} players
                  </span>
                </span>
                <span className={`shrink-0 font-semibold ${game.won ? "" : "text-muted"}`}>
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
