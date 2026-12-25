import { RULES } from "./rules";
import { t } from "./t";

export function RuleList() {
  return (
    <ul className="flex flex-col gap-2">
      {RULES.map(({ title, text }) => (
        <li key={title}>
          <details className="rounded-2xl bg-surface px-4">
            <summary className="min-h-14 cursor-pointer content-center py-2 font-bold">
              {t(title)}
            </summary>
            <p className="pb-4">{t(text)}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
