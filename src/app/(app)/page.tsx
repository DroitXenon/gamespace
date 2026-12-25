import Link from "next/link";
import { games } from "@/games/registry";
import { requireMember } from "@/lib/auth";

export default async function GamePicker() {
  await requireMember();
  return (
    <>
      <h1 className="text-4xl font-bold sm:text-5xl">What are we playing?</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {games.map((game) => (
          <li key={game.slug}>
            <Link
              href={`/games/${game.slug}`}
              style={{ backgroundColor: game.color }}
              className="flex min-h-52 flex-col justify-end rounded-lg p-6 text-ground transition-transform hover:-translate-y-1 motion-reduce:transform-none sm:min-h-72"
            >
              <span className="text-4xl leading-none font-bold">{game.name}</span>
              <span className="mt-2 text-lg">{game.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
