import type { Member } from "@/lib/auth";
import { achievementsFor, type Progress } from "./achievements";
import { rowsClass } from "./parts";
import { getPlayed } from "./store";
import { SubPage } from "./sub-page";

/** A ring that fills with progress and becomes a solid seal once earned. */
function Seal({ goal, done, earned }: Progress) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden className="size-11 shrink-0" fill="none" strokeWidth="2.5">
      {earned ? (
        <>
          <circle cx="22" cy="22" r="20" className="fill-tk-god" />
          <path
            d="M14 22.5l5.5 5.5L30 17"
            className="stroke-on-art"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <circle cx="22" cy="22" r="20" className="stroke-white/20" />
          {done > 0 && (
            <circle
              cx="22"
              cy="22"
              r="20"
              pathLength={goal}
              strokeDasharray={`${done} ${goal}`}
              transform="rotate(-90 22 22)"
              className="ring-fill stroke-tk-god"
            />
          )}
        </>
      )}
    </svg>
  );
}

export async function AchievementsPage({ member }: { member: Member }) {
  const all = achievementsFor(await getPlayed(member));
  // Earned ones first; otherwise keep the listed order.
  const sorted = [...all].sort((a, b) => Number(b.earned) - Number(a.earned));
  return (
    <SubPage title="成就">
      <div>
        <p className="display text-7xl">{all.filter((a) => a.earned).length}</p>
        <p className="mt-2 text-muted">
          已达成，共 {all.length} 项。提前结束的游戏不计入。
        </p>
      </div>
      <ul className={rowsClass}>
        {sorted.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-4">
            <Seal {...item} />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg leading-snug font-semibold">{item.name}</h2>
              <p className="text-muted">{item.how}</p>
            </div>
            {item.earned ? (
              <span className="sr-only">已达成</span>
            ) : (
              item.goal > 1 && (
                <span className="shrink-0 text-muted tabular-nums">
                  {item.done} / {item.goal}
                </span>
              )
            )}
          </li>
        ))}
      </ul>
    </SubPage>
  );
}
