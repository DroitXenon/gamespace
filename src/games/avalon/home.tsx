import { NavLink, TripForm } from "@/components/motion";
import type { Member } from "@/lib/auth";
import { newGame } from "./actions";
import { buttonClass, rowsClass } from "./parts";
import { canOpenGames } from "./settings";
import { winRate } from "./stats";
import { getOpenGame, getRecord } from "./store";
import { t } from "./t";

export async function AvalonHome({ member }: { member: Member }) {
  const [game, canOpen, { stats, achievements }] = await Promise.all([
    getOpenGame(member),
    canOpenGames(),
    getRecord(member),
  ]);
  const rate = winRate(stats.total);
  const pages = [
    { path: "stats", label: t("My stats"), note: rate && t("{rate} won", { rate }) },
    {
      path: "achievements",
      label: t("Achievements"),
      note: t("{done} of {goal}", {
        done: achievements.filter((a) => a.earned).length,
        goal: achievements.length,
      }),
    },
    { path: "rules", label: t("How to play"), note: null },
  ];
  return (
    <div className="flex max-w-xl flex-col gap-8 pt-3">
      {game && (game.mine || !game.started) && (
        <NavLink
          href={`/games/avalon/${game.id}`}
          className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-avalon px-5 py-4"
        >
          <span className="min-w-0">
            <span className="block text-lg font-bold">{t("Game")}</span>
            <span className="text-muted">
              {t(game.players === 1 ? "{n} player" : "{n} players", { n: game.players })}
              {game.started && t(", in progress")}
            </span>
          </span>
          <span className="shrink-0 font-bold text-avalon">
            {game.mine ? t("Return") : t("Join")}
          </span>
        </NavLink>
      )}
      {game?.started && !game.mine && (
        <p className="text-lg">{t("A game is in progress. You can join the next one.")}</p>
      )}
      {!game && canOpen && (
        <TripForm action={newGame} way="forward">
          <button className={buttonClass}>Start Game</button>
        </TripForm>
      )}
      {!game && !canOpen && (
        <p className="text-lg">{t("No game is open yet.")}</p>
      )}
      <nav aria-label="Avalon">
        <ul className={rowsClass}>
          {pages.map(({ path, label, note }) => (
            <li key={path}>
              <NavLink
                href={`/games/avalon/${path}`}
                className="flex min-h-16 items-center gap-3 text-lg font-semibold active:bg-surface"
              >
                <span className="flex-1">{label}</span>
                {note && <span className="text-base font-normal text-muted">{note}</span>}
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden
                  className="size-4 text-avalon"
                  fill="none"
                  stroke="currentColor"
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
