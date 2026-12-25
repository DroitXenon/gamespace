import Link from "next/link";
import { BASE_SCRIPTS } from "./characters";
import { getNotebooks } from "./data";
import { buttonClass, Unofficial } from "./parts";

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/London" });

export async function ClocktowerHome() {
  const notebooks = await getNotebooks();
  return (
    <div className="flex max-w-xl flex-col gap-10">
      <section className="flex flex-col gap-4">
        <Link href="/games/clocktower/new" className={buttonClass}>
          Start a notebook
        </Link>
        <p className="text-muted">
          Track who claims what while you play. Other members can&apos;t open your notebooks.
        </p>
      </section>
      {notebooks.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold">Your notebooks</h2>
          <ul className="mt-3 flex flex-col gap-3">
            {notebooks.map(({ id, title, script, createdAt }) => (
              <li key={id}>
                <Link
                  href={`/games/clocktower/${id}`}
                  className="flex min-h-16 flex-col justify-center rounded-2xl bg-surface px-4 py-3"
                >
                  <span className="text-lg font-bold break-words">{title}</span>
                  <span className="break-words text-muted">
                    {title === script ? "" : `${script}, `}
                    {day.format(new Date(createdAt))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2 className="text-2xl font-bold">Scripts</h2>
        <p className="mt-1 text-muted">Characters and night order.</p>
        <ul className="mt-3 flex flex-col gap-3">
          {BASE_SCRIPTS.map(({ id, name }) => (
            <li key={id}>
              <Link
                href={`/games/clocktower/scripts/${id}`}
                className="flex min-h-14 items-center rounded-2xl bg-clocktower px-4 text-lg font-bold text-on-art"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Unofficial />
    </div>
  );
}
