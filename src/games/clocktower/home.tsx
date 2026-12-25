import { NavLink } from "@/components/motion";
import { BASE_SCRIPTS } from "./characters";
import { getNotebooks } from "./data";
import { EXAMPLE_ID } from "./example";
import { buttonClass } from "./parts";
import { scriptName, t } from "./t";

export async function ClocktowerHome() {
  const notebooks = await getNotebooks();
  return (
    <div className="flex max-w-xl flex-col gap-10 pt-3">
      <section className="flex flex-col gap-4">
        <NavLink href="/games/clocktower/new" className={buttonClass}>
          {t("Start a notebook")}
        </NavLink>
        <p className="text-muted">{t("Other members can't open your notebooks.")}</p>
      </section>
      <section>
        <h2 className="text-2xl font-bold">{t("Your notebooks")}</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {notebooks.map(({ id, title, script, createdAt }) => (
            <li key={id}>
              <NavLink
                href={`/games/clocktower/${id}`}
                className="flex min-h-16 flex-col justify-center rounded-2xl bg-surface px-4 py-3"
              >
                <span className="text-lg font-bold break-words">{scriptName(title)}</span>
                <span className="break-words text-muted">
                  {[
                    title !== script && scriptName(script),
                    !title.startsWith(t.date(createdAt)) && t.date(createdAt),
                  ]
                    .filter(Boolean)
                    .join(t(", "))}
                </span>
              </NavLink>
            </li>
          ))}
          <li>
            <NavLink
              href={`/games/clocktower/${EXAMPLE_ID}`}
              className="flex min-h-16 flex-col justify-center rounded-2xl bg-surface px-4 py-3"
            >
              <span className="text-lg font-bold">{t("Example notebook")}</span>
              <span className="text-muted">{t("Trouble Brewing")}</span>
            </NavLink>
          </li>
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-bold">{t("Scripts")}</h2>
        <ul className="mt-3 flex flex-col gap-3">
          {BASE_SCRIPTS.map(({ id, name }) => (
            <li key={id}>
              <NavLink
                href={`/games/clocktower/scripts/${id}`}
                className="flex min-h-14 items-center rounded-2xl bg-surface px-4 text-lg font-bold"
              >
                {t(name)}
              </NavLink>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-bold">{t("Characters")}</h2>
        <NavLink
          href="/games/clocktower/characters"
          className="mt-3 flex min-h-14 items-center rounded-2xl bg-surface px-4 text-lg font-bold"
        >
          {t("All characters")}
        </NavLink>
      </section>
      <section>
        <h2 className="text-2xl font-bold">{t("Rules")}</h2>
        <NavLink
          href="/games/clocktower/rules"
          className="mt-3 flex min-h-14 items-center rounded-2xl bg-surface px-4 text-lg font-bold"
        >
          {t("Quick rules")}
        </NavLink>
      </section>
    </div>
  );
}
