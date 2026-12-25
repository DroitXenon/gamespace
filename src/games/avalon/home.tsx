import Link from "next/link";
import { canOpenGames, type Member } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { newGame } from "./actions";
import { buttonClass, rowsClass } from "./parts";
import { winRate } from "./stats";
import { getOpenGame, getRecord } from "./store";
import { avalonText } from "./t";

export async function AvalonHome({ member }: { member: Member }) {
  const t = avalonText(await getLang());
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
    <div className="flex max-w-xl flex-col gap-8">
      {game && (game.mine || !game.started) && (
        <Link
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
        </Link>
      )}
      {game?.started && !game.mine && (
        <p className="text-lg">{t("A game is in progress. You can join the next one.")}</p>
      )}
      <section className="flex flex-col gap-4">
        {!game && canOpen && (
          <form action={newGame}>
            <button className={buttonClass}>{t("Start a new game")}</button>
          </form>
        )}
        {!game && !canOpen && (
          <p className="text-lg">{t("No game is open yet. Ask the host to start one.")}</p>
        )}
        <p className="text-muted">
          {t(
            "For 5 to 10 people in the same room, each with their own phone. The host starts the game; everyone else opens this page and joins.",
          )}
        </p>
      </section>
      <nav aria-label="Avalon">
        <ul className={rowsClass}>
          {pages.map(({ path, label, note }) => (
            <li key={path}>
              <Link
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
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
