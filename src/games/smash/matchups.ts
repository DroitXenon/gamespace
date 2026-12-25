export const SCORES = [
  { score: 2, label: "Big advantage" },
  { score: 1, label: "Slight advantage" },
  { score: 0, label: "Even" },
  { score: -1, label: "Slight disadvantage" },
  { score: -2, label: "Big disadvantage" },
] as const;

export type Vote = { profileId: string; opponent: string; score: number };

type Row = { profile_id: string; fighter: string; opponent: string; score: number };

/** `|| 0` turns -0 into 0. */
const flip = (score: number) => -score || 0;

/** The database keeps each pair once, in byte order; plain ids compare the same way here. */
export function toRow(profileId: string, fighter: string, opponent: string, score: number): Row {
  return fighter < opponent
    ? { profile_id: profileId, fighter, opponent, score }
    : { profile_id: profileId, fighter: opponent, opponent: fighter, score: flip(score) };
}

/** Rewrites stored rows so that every score is seen from `fighter`. */
export function votesFor(fighter: string, rows: Row[]): Vote[] {
  return rows.map((row) =>
    row.fighter === fighter
      ? { profileId: row.profile_id, opponent: row.opponent, score: row.score }
      : { profileId: row.profile_id, opponent: row.fighter, score: flip(row.score) },
  );
}

/** Averages the votes on each opponent. Halves round away from even, so both sides agree. */
export function chart(votes: Vote[]) {
  const byOpponent = Map.groupBy(votes, (vote) => vote.opponent);
  const averages = [...byOpponent].map(([opponent, list]) => {
    const mean = list.reduce((sum, vote) => sum + vote.score, 0) / list.length;
    return {
      opponent,
      votes: list.length,
      score: Math.sign(mean) * Math.round(Math.abs(mean)) || 0,
    };
  });
  return SCORES.map(({ score, label }) => ({
    label,
    opponents: averages.filter((entry) => entry.score === score),
  })).filter((group) => group.opponents.length > 0);
}
