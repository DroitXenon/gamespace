// Sent to the browser, so take only types from the facts and styles.
import type { Stats } from "./facts";
import type { Fighter } from "./roster";
import type { Style } from "./styles";

/** What the fighter list needs to know about each fighter to filter and sort. */
export type Details = { tier: string; stats: Stats[]; styles: Style[] };

/** Best first. */
export const TIERS = ["S+", "S", "S-", "A+", "A", "A-", "B+", "B-", "C+", "C-", "D", "E"];

const STAT_DIGITS = { run: 2, air: 2, fall: 2, weight: 0 } as const;
type StatKey = keyof typeof STAT_DIGITS;

export const SORTS = [
  { key: "order", label: "Sort: game order" },
  { key: "rank", label: "Sort: rank" },
  { key: "name", label: "Sort: name" },
  { key: "run", label: "Sort: run speed" },
  { key: "air", label: "Sort: air speed" },
  { key: "fall", label: "Sort: fall speed" },
  { key: "weight", label: "Sort: weight" },
] as const;
export type Sort = (typeof SORTS)[number]["key"];

export const isStat = (sort: Sort): sort is StatKey => sort in STAT_DIGITS;

type Entry = { id: string; name: string; value?: string };
/** `tier` is set only when sorting by rank. */
export type Group = { tier?: string; entries: Entry[] };

/** Fighters who switch forms are placed by their best one, which is named beside the number. */
function best(stats: Stats[], key: StatKey) {
  return stats.reduce((top, next) => (next[key] > top[key] ? next : top));
}

export function sortFighters(
  found: Fighter[],
  sort: Sort,
  details: Record<string, Details>,
): Group[] {
  const entries: Entry[] = found.map(({ id, name }) => ({ id, name }));
  if (sort === "rank") {
    return TIERS.map((tier) => ({
      tier,
      entries: entries.filter(({ id }) => details[id].tier === tier),
    })).filter((group) => group.entries.length > 0);
  }
  if (sort === "name") {
    return [{ entries: entries.toSorted((a, b) => a.name.localeCompare(b.name, "en")) }];
  }
  if (isStat(sort)) {
    const ranked = entries
      .map((entry) => ({ entry, top: best(details[entry.id].stats, sort) }))
      .toSorted((a, b) => b.top[sort] - a.top[sort]);
    return [
      {
        entries: ranked.map(({ entry, top }) => ({
          ...entry,
          value: [top[sort].toFixed(STAT_DIGITS[sort]), top.form].filter(Boolean).join(" "),
        })),
      },
    ];
  }
  return [{ entries }];
}
