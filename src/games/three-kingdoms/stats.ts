import { didWin, findHero, IDENTITIES, type Identity, type State } from "./engine";
import type { Hero } from "./heroes";

export type FinishedGame = { id: string; playedAt: string; state: State };
export type Tally = { played: number; won: number };
/** A game with a result, from one player's side. */
export type Played = {
  id: string;
  playedAt: string;
  players: number;
  identity: Identity;
  hero: Hero | undefined;
  won: boolean;
  died: boolean;
};

/** Leaves out games the host ended without a result. Keeps the order given. */
export const playedBy = (me: string, finished: FinishedGame[]): Played[] =>
  finished.flatMap(({ id, playedAt, state }) => {
    const won = didWin(state, me);
    const identity = state.outcome?.identities[me];
    if (won === null || !identity) return [];
    return {
      id,
      playedAt,
      players: state.players.length,
      identity,
      hero: findHero(state.heroes[me]),
      won,
      died: state.dead.includes(me),
    };
  });

const tally = (games: Played[]): Tally => ({
  played: games.length,
  won: games.filter(({ won }) => won).length,
});

export function statsFor(games: Played[]) {
  const heroes = new Set(games.flatMap(({ hero }) => hero ?? []));
  return {
    total: tally(games),
    identities: IDENTITIES.map((identity) => ({
      identity,
      tally: tally(games.filter((game) => game.identity === identity)),
    })),
    heroes: [...heroes]
      .map((hero) => ({ hero, tally: tally(games.filter((game) => game.hero === hero)) }))
      .sort((a, b) => b.tally.played - a.tally.played || b.tally.won - a.tally.won),
    games,
  };
}

export const winRate = ({ played, won }: Tally) =>
  played === 0 ? null : `${Math.round((won / played) * 100)}%`;
