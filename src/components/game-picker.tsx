import Link from "next/link";
import { games } from "@/games/registry";
import { upcoming } from "@/games/upcoming";

const poster = "relative flex h-full flex-col justify-end overflow-hidden rounded-2xl text-on-art";
/** Half-width titles drop the wide lettering on phones so "Clocktower" fits on one line. */
const halfTitle =
  "display relative text-[clamp(1.05rem,5.4vw,1.75rem)] max-sm:[font-stretch:88%]! sm:max-w-68";

/** The first game gets a full row; the rest sit in pairs, on phones too. */
export function GamePicker() {
  const [first, ...rest] = games;
  return (
    <main className="gutter mx-auto flex w-full max-w-5xl flex-1 flex-col pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="display text-[clamp(2rem,9.5vw,4rem)]">What are we playing?</h1>
      <ul className="mt-5 grid flex-1 auto-rows-fr grid-cols-2 gap-3 sm:max-h-[46rem]">
        <li className="col-span-2 min-h-44">
          <Link
            href={`/games/${first.slug}`}
            style={{ backgroundColor: first.color }}
            className={`${poster} p-4 sm:p-5 transition-transform active:scale-[0.98] motion-reduce:transform-none`}
          >
            {/* On wide screens the art keeps to the right and fades out, clear of the title. */}
            <first.Art className="absolute inset-0 size-full sm:left-auto sm:w-[24rem] sm:[mask-image:linear-gradient(to_right,transparent,black_55%)]" />
            <span className="display relative text-[clamp(1.35rem,6.8vw,2rem)] sm:text-[clamp(2rem,4.4vw,3rem)]">
              {first.name}
            </span>
            <span className="relative mt-1.5 text-base font-semibold">{first.summary}</span>
          </Link>
        </li>
        {rest.map(({ slug, name, summary, color, Art }) => (
          <li key={slug} className="min-h-44">
            <Link
              href={`/games/${slug}`}
              style={{ backgroundColor: color }}
              className={`${poster} p-3.5 transition-transform active:scale-[0.98] motion-reduce:transform-none sm:p-5`}
            >
              <Art className="absolute inset-0 size-full" />
              <span className={halfTitle}>{name}</span>
              <span className="relative mt-1.5 max-w-60 leading-snug font-semibold max-sm:hidden">
                {summary}
              </span>
            </Link>
          </li>
        ))}
        {upcoming.map(({ slug, name, color, Art }) => (
          <li key={slug} className="min-h-44">
            <div style={{ backgroundColor: color }} className={`${poster} p-3.5 sm:p-5`}>
              <Art className="absolute inset-0 size-full" />
              <span className={halfTitle}>{name}</span>
              <span className="relative mt-1.5 text-sm font-semibold sm:text-base">
                Coming soon
              </span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
