import { NavLink } from "@/components/motion";
import type { Member } from "@/lib/auth";
import { headingClass, KingdomBadge, rowsClass } from "./parts";
import { statsFor, winRate, type Tally } from "./stats";
import { getPlayed } from "./store";
import { SubPage } from "./sub-page";

const day = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeZone: "Europe/London" });

function Rate({ tally }: { tally: Tally }) {
  if (tally.played === 0) return <span className="text-muted">没玩过</span>;
  return (
    <span className="shrink-0 text-right">
      <span className="block text-lg font-bold">{winRate(tally)}</span>
      <span className="text-muted">
        {tally.played} 局 {tally.won} 胜
      </span>
    </span>
  );
}

export async function StatsPage({ member }: { member: Member }) {
  const { total, identities, heroes, games } = statsFor(await getPlayed(member));
  if (games.length === 0) {
    return (
      <SubPage title="战绩">
        <p className="text-lg">完成第一局后，战绩会显示在这里。</p>
      </SubPage>
    );
  }
  const row = "flex min-h-16 items-center gap-3 py-2.5";
  return (
    <SubPage title="战绩">
      <section>
        <h2 className="text-muted">胜率</h2>
        <p className="display mt-1 text-7xl">{winRate(total)}</p>
        <p className="mt-2 text-muted">
          {total.played} 局 {total.won} 胜
        </p>
      </section>
      <section>
        <h2 className={headingClass}>身份</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {identities.map(({ identity, tally }) => (
            <li key={identity} className={`${row} justify-between`}>
              <span className="text-lg font-semibold">{identity}</span>
              <Rate tally={tally} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className={headingClass}>武将</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {heroes.map(({ hero, tally }) => (
            <li key={hero.id} className={row}>
              <KingdomBadge kingdom={hero.kingdom} />
              <span className="min-w-0 flex-1 text-lg font-semibold">{hero.name}</span>
              <Rate tally={tally} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className={headingClass}>每一局</h2>
        <ul className={`mt-4 ${rowsClass}`}>
          {games.map(({ id, playedAt, players, identity, hero, won }) => (
            <li key={id}>
              <NavLink
                href={`/games/three-kingdoms/${id}`}
                className={`${row} justify-between active:bg-surface`}
              >
                <span>
                  <span className="block text-lg font-semibold">
                    {hero?.name}，{identity}
                  </span>
                  <span className="text-muted">
                    {day.format(new Date(playedAt))}，{players} 人
                  </span>
                </span>
                <span className={`shrink-0 font-semibold ${won ? "" : "text-muted"}`}>
                  {won ? "胜" : "负"}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-muted">提前结束的游戏不计入。</p>
      </section>
    </SubPage>
  );
}
