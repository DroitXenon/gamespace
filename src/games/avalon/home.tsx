import Link from "next/link";
import { canOpenGames, type Member } from "@/lib/auth";
import { newGame } from "./actions";
import { buttonClass } from "./parts";
import { listGames } from "./store";

export async function AvalonHome({ member }: { member: Member }) {
  const [games, canOpen] = await Promise.all([listGames(member), canOpenGames()]);
  return (
    <div className="flex max-w-xl flex-col gap-8">
      {games.length > 0 && (
        <section>
          <h2 className="display text-2xl">Open games</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {games.map((game) => (
              <li key={game.id}>
                <Link
                  href={`/games/avalon/${game.id}`}
                  className="flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3"
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-bold break-words">{game.host}&apos;s game</span>
                    <span className="text-muted">
                      {game.players} {game.players === 1 ? "player" : "players"}
                      {game.started && ", in progress"}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-avalon">{game.mine ? "Return" : "Join"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex flex-col gap-4">
        {canOpen ? (
          <form action={newGame}>
            <button className={buttonClass}>Start a new game</button>
          </form>
        ) : (
          games.length === 0 && <p className="text-lg">No game is open yet. Ask the host to start one.</p>
        )}
        <p className="text-muted">
          For 5 to 10 people in the same room, each with their own phone. The host starts the game;
          everyone else opens this page and joins.
        </p>
      </section>
    </div>
  );
}
