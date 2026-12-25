import { ROLES, type Role, type State } from "./engine";

export type FinishedGame = { id: string; playedAt: string; state: State };
export type Tally = { played: number; won: number };
export type PastGame = {
  id: string;
  playedAt: string;
  role: Role;
  players: number;
  /** Null when the host ended it early; such games count towards no win rate. */
  won: boolean | null;
};
export type Stats = {
  total: Tally;
  good: Tally;
  evil: Tally;
  roles: Record<Role, Tally>;
  games: PastGame[];
};

/** Whether this player's side won. Null if the game was ended early. */
export function didWin({ roles, outcome }: State, player: string): boolean | null {
  const role = roles[player];
  if (!role || !outcome?.winner) return null;
  return (outcome.winner === "evil") === ROLES[role].evil;
}

/** One player's record. Games closed before roles were dealt are left out. */
export function statsFor(player: string, finished: FinishedGame[]): Stats {
  const tally = (): Tally => ({ played: 0, won: 0 });
  const roles = Object.fromEntries(Object.keys(ROLES).map((r) => [r, tally()])) as Record<Role, Tally>;
  const stats: Stats = { total: tally(), good: tally(), evil: tally(), roles, games: [] };

  for (const { id, playedAt, state } of finished) {
    const role = state.roles[player];
    if (!role || !state.outcome) continue;
    const { evil } = ROLES[role];
    const won = didWin(state, player);
    stats.games.push({ id, playedAt, role, players: state.players.length, won });
    if (won === null) continue;
    for (const count of [stats.total, evil ? stats.evil : stats.good, roles[role]]) {
      count.played++;
      if (won) count.won++;
    }
  }
  return stats;
}

export const winRate = ({ played, won }: Tally) =>
  played === 0 ? null : `${Math.round((won / played) * 100)}%`;
