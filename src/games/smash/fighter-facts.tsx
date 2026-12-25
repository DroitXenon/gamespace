import { rankOf, type Facts, type Stats } from "./facts";

const ROWS = [
  { key: "weight", label: "Weight", digits: 0 },
  { key: "run", label: "Run speed", digits: 2 },
  { key: "air", label: "Air speed", digits: 2 },
  { key: "fall", label: "Fall speed", digits: 2 },
] as const;

function StatTable({ stats }: { stats: Stats }) {
  return (
    <div>
      {stats.form && <h3 className="mb-1 text-lg font-semibold">{stats.form}</h3>}
      <dl className="border-t border-rule">
        {ROWS.map(({ key, label, digits }) => {
          const { rank, of, share } = rankOf(key, stats[key]);
          return (
            <div
              key={key}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)_3rem_4.5rem] items-center gap-x-3 border-b border-rule py-3"
            >
              <dt>{label}</dt>
              <dd aria-hidden className="h-2 rounded-full bg-surface">
                <div
                  className="bar h-full rounded-full bg-smash"
                  style={{ width: `${share * 100}%` }}
                />
              </dd>
              <dd className="text-right font-bold tabular-nums">{stats[key].toFixed(digits)}</dd>
              <dd className="text-right text-sm text-muted tabular-nums">
                #{rank} of {of}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function KeyStats({ facts }: { facts: Facts }) {
  return (
    <div className="flex flex-col gap-6">
      {facts.stats.map((stats) => (
        <StatTable key={stats.form ?? "only"} stats={stats} />
      ))}
    </div>
  );
}

/** The word is always there for screen readers and for tiers without a plus or minus. */
export function TierBadge({ tier }: { tier: string }) {
  return (
    <div className="flex shrink-0 flex-col items-center rounded-xl bg-smash px-4 py-2 text-on-art">
      <span className="display text-3xl">{tier}</span>
      <span className="text-sm font-semibold">tier</span>
    </div>
  );
}
