import Link from "next/link";
import type { Member } from "@/lib/auth";
import type { Translate } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { ROLES, type Role } from "./engine";
import { headingClass, rowsClass } from "./parts";
import { winRate, type Tally } from "./stats";
import { getStats } from "./store";
import { SubPage } from "./sub-page";
import { avalonText } from "./t";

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

function Side(props: { t: Translate; label: string; tally: Tally; evil: boolean }) {
  const { t, label, tally, evil } = props;
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className={`display block py-1 text-3xl ${evil ? "text-evil" : "text-avalon"}`}>
          {winRate(tally) ?? t("None")}
        </span>
        <span className="text-muted">
          {tally.played ? t("{won} of {played} won", tally) : t("Not played")}
        </span>
        <Bar tally={tally} evil={evil} />
      </dd>
    </div>
  );
}

export async function StatsPage({ member }: { member: Member }) {
  const t = avalonText(await getLang());
  const { total, good, evil, roles, games } = await getStats(member);
  if (games.length === 0) {
    return (
      <SubPage title={t("My stats")}>
        <p className="text-lg">{t("Your record appears here after your first finished game.")}</p>
      </SubPage>
    );
  }
  return (
    <SubPage title={t("My stats")}>
      <section>
        <h2 className="text-muted">{t("Win rate")}</h2>
        <p className="display mt-1 text-7xl">{winRate(total) ?? t("None")}</p>
        <p className="mt-2 text-muted">
          {t(
            total.played === 1 ? "{won} of {played} game won" : "{won} of {played} games won",
            total,
          )}
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-6">
          <Side t={t} label={t("As good")} tally={good} evil={false} />
          <Side t={t} label={t("As evil")} tally={evil} evil />
        </dl>
      </section>

      <section>
        <h2 className={headingClass}>{t("By role")}</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {(Object.keys(ROLES) as Role[]).map((role) => (
            <li key={role} className="flex min-h-14 items-center justify-between gap-3 py-2">
              <span>
                <span className="block text-lg font-semibold">{t(ROLES[role].name)}</span>
                <span className={ROLES[role].evil ? "text-evil" : "text-avalon"}>
                  {ROLES[role].evil ? t("Evil") : t("Good")}
                </span>
              </span>
              {roles[role].played > 0 ? (
                <span className="text-right">
                  <span className="block text-lg font-bold">{winRate(roles[role])}</span>
                  <span className="text-muted">{t("{won} of {played} won", roles[role])}</span>
                </span>
              ) : (
                <span className="text-muted">{t("Not played")}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={headingClass}>{t("Every game")}</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {games.map((game) => (
            <li key={game.id}>
              <Link
                href={`/games/avalon/${game.id}`}
                className="flex min-h-16 items-center justify-between gap-3 py-2.5 active:bg-surface"
              >
                <span>
                  <span className="block text-lg font-semibold">{t(ROLES[game.role].name)}</span>
                  <span className="text-muted">
                    {t("{date}, {n} players", { date: t.date(game.playedAt), n: game.players })}
                  </span>
                </span>
                <span className={`shrink-0 font-semibold ${game.won ? "" : "text-muted"}`}>
                  {game.won === null ? t("Ended early") : game.won ? t("Won") : t("Lost")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-muted">{t("Games ended early don't count towards win rates.")}</p>
      </section>
    </SubPage>
  );
}
