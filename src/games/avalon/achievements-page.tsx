import type { Member } from "@/lib/auth";
import { SubPage } from "./parts";
import { getAchievements } from "./store";

export async function AchievementsPage({ member }: { member: Member }) {
  const all = await getAchievements(member);
  // Earned ones first; otherwise keep the listed order.
  const sorted = [...all].sort((a, b) => Number(b.earned) - Number(a.earned));
  return (
    <SubPage title="Achievements">
      <p className="text-lg">
        <strong>
          {all.filter((a) => a.earned).length} of {all.length}
        </strong>{" "}
        earned. Games ended early don&apos;t count.
      </p>
      <ul className="flex flex-col gap-3">
        {sorted.map(({ id, name, how, goal, done, earned }) => (
          <li key={id} className={`rounded-2xl p-4 ${earned ? "bg-avalon text-on-art" : "bg-surface"}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-bold">{name}</h2>
              <span className={`shrink-0 font-semibold ${earned ? "" : "text-muted"}`}>
                {earned ? "Earned" : goal > 1 ? `${done} of ${goal}` : "Not yet"}
              </span>
            </div>
            <p className={earned ? "" : "text-muted"}>{how}</p>
            {!earned && goal > 1 && (
              <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-ground">
                <div className="h-full bg-avalon" style={{ width: `${(done / goal) * 100}%` }} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </SubPage>
  );
}
