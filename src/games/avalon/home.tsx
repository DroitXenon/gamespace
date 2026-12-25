import Link from "next/link";
import { canOpenGames, type Member } from "@/lib/auth";
import { newGame } from "./actions";
import { buttonClass } from "./parts";
import { getOpenGame } from "./store";

export async function AvalonHome({ member }: { member: Member }) {
  const [game, canOpen] = await Promise.all([getOpenGame(member), canOpenGames()]);
  return (
    <div className="flex max-w-xl flex-col gap-8">
      {game && (game.mine || !game.started) && (
        <Link
          href={`/games/avalon/${game.id}`}
          className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3"
        >
          <span className="min-w-0">
            <span className="block text-lg font-bold">Game</span>
            <span className="text-muted">
              {game.players} {game.players === 1 ? "player" : "players"}
              {game.started && ", in progress"}
            </span>
          </span>
          <span className="shrink-0 font-bold text-avalon">{game.mine ? "Return" : "Join"}</span>
        </Link>
      )}
      {game?.started && !game.mine && (
        <p className="text-lg">A game is in progress. You can join the next one.</p>
      )}
      <section className="flex flex-col gap-4">
        {!game && canOpen && (
          <form action={newGame}>
            <button className={buttonClass}>Start a new game</button>
          </form>
        )}
        {!game && !canOpen && (
          <p className="text-lg">No game is open yet. Ask the host to start one.</p>
        )}
        <p className="text-muted">
          For 5 to 10 people in the same room, each with their own phone. The host starts the game;
          everyone else opens this page and joins.
        </p>
      </section>
      <nav aria-label="Avalon" className="grid grid-cols-2 gap-3">
        {[
          ["rules", "How to play"],
          ["stats", "My stats"],
          ["achievements", "Achievements"],
        ].map(([path, label]) => (
          <Link
            key={path}
            href={`/games/avalon/${path}`}
            className="flex min-h-16 items-center justify-center rounded-2xl bg-avalon px-3 text-center text-lg font-bold text-on-art last:col-span-2"
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
