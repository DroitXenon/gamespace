import { NavLink, TripForm } from "@/components/motion";
import { isAdmin, type Member } from "@/lib/auth";
import { achievementsFor } from "./achievements";
import { newGame } from "./actions";
import { HEROES } from "./heroes";
import { buttonClass, rowsClass } from "./parts";
import { canOpenGames } from "./settings";
import { statsFor, winRate } from "./stats";
import { getOpenGame, getPlayed } from "./store";

export async function KingdomsHome({ member }: { member: Member }) {
  const [game, canOpen, admin, played] = await Promise.all([
    getOpenGame(member),
    canOpenGames(),
    isAdmin(),
    getPlayed(member),
  ]);
  const rate = winRate(statsFor(played).total);
  const achievements = achievementsFor(played);
  const pages = [
    { path: "stats", label: "战绩", note: rate && `胜率 ${rate}` },
    {
      path: "achievements",
      label: "成就",
      note: `${achievements.filter((a) => a.earned).length} / ${achievements.length}`,
    },
    { path: "rules", label: "规则", note: null },
    { path: "heroes", label: "角色", note: `${HEROES.length} 名武将` },
  ];
  return (
    <div className="flex max-w-xl flex-col gap-8 pt-3">
      {game && (game.mine || !game.started || admin) && (
        <NavLink
          href={`/games/three-kingdoms/${game.id}`}
          className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-tk-god px-5 py-4"
        >
          <span className="min-w-0">
            <span className="block text-lg font-bold">游戏</span>
            <span className="text-muted">
              {game.players} 名玩家{game.started && "，进行中"}
            </span>
          </span>
          <span className="shrink-0 font-bold text-tk-god">{game.mine ? "返回" : game.started ? "管理" : "加入"}</span>
        </NavLink>
      )}
      {game?.started && !game.mine && !admin && (
        <p className="text-lg">有一局正在进行，你可以加入下一局。</p>
      )}
      {!game && canOpen && (
        <TripForm action={newGame} way="forward">
          <button className={buttonClass}>Start Game</button>
        </TripForm>
      )}
      {!game && !canOpen && <p className="text-lg">还没有开放的对局。</p>}
      <nav aria-label="三国杀">
        <ul className={rowsClass}>
          {pages.map(({ path, label, note }) => (
            <li key={path}>
              <NavLink
                href={`/games/three-kingdoms/${path}`}
                className="flex min-h-16 items-center gap-3 text-lg font-semibold active:bg-surface"
              >
                <span className="flex-1">{label}</span>
                {note && <span className="text-base font-normal text-muted">{note}</span>}
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden
                  className="size-4 fill-none stroke-tk-god"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 4l6 6-6 6" />
                </svg>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
