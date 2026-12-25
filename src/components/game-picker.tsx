import Link from "next/link";
import { games } from "@/games/registry";

/** On a phone the posters share the height of the screen; wider screens put them side by side. */
export function GamePicker() {
  return (
    <main className="gutter mx-auto flex w-full max-w-5xl flex-1 flex-col pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="display text-[clamp(2rem,9.5vw,4rem)]">What are we playing?</h1>
      <ul className="mt-5 grid flex-1 auto-rows-fr gap-3 sm:max-h-[32rem] sm:grid-cols-2">
        {games.map(({ slug, name, summary, color, Art }) => (
          <li key={slug} className="min-h-56 sm:last:odd:col-span-2">
            <Link
              href={`/games/${slug}`}
              style={{ backgroundColor: color }}
              className="relative flex h-full flex-col justify-end overflow-hidden rounded-2xl p-5 text-on-art transition-transform active:scale-[0.98] motion-reduce:transform-none"
            >
              <Art className="absolute inset-0 size-full" />
              <span className="display relative text-[clamp(1.6rem,7.5vw,2.25rem)]">{name}</span>
              <span className="relative mt-1.5 text-base font-semibold">{summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
