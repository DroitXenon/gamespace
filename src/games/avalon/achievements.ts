import { ROLES, type Role, type State } from "./engine";
import { didWin, type FinishedGame } from "./stats";

/** A finished game from one player's side. */
type Played = { state: State; me: string; role: Role; evil: boolean; won: boolean };

type Achievement = {
  id: string;
  name: string;
  how: string;
  goal: number;
  /** How far this player has got; reaching the goal earns it. */
  progress: (games: Played[]) => number;
};

const count = (match: (game: Played) => boolean) => (games: Played[]) => games.filter(match).length;

function bestStreak(games: Played[]) {
  let best = 0;
  let run = 0;
  for (const { won } of games) {
    run = won ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** Was the only one against a team that was sent anyway, and then failed. */
const loneDoubter = ({ state, me }: Played) =>
  state.proposals.some(
    ({ approved, approvals, quest }) =>
      approved &&
      !approvals.includes(me) &&
      approvals.length === state.players.length - 1 &&
      state.quests[quest]?.success === false,
  );

// Nothing here may depend on who played a Fail card: that is never recorded.
export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-game", name: "Seat at the table", how: "Finish a game.", goal: 1, progress: count(() => true) },
  { id: "first-win", name: "First victory", how: "Win a game.", goal: 1, progress: count((g) => g.won) },
  { id: "ten-games", name: "Regular", how: "Finish 10 games.", goal: 10, progress: count(() => true) },
  { id: "fifty-games", name: "Knight of the Round Table", how: "Finish 50 games.", goal: 50, progress: count(() => true) },
  { id: "streak", name: "On a roll", how: "Win 3 games in a row.", goal: 3, progress: bestStreak },
  {
    id: "both-sides",
    name: "Both sides",
    how: "Win as good and as evil.",
    goal: 2,
    progress: (games) => new Set(games.filter((g) => g.won).map((g) => g.evil)).size,
  },
  { id: "good-wins", name: "For Arthur", how: "Win 10 games as good.", goal: 10, progress: count((g) => g.won && !g.evil) },
  { id: "evil-wins", name: "Dark arts", how: "Win 10 games as evil.", goal: 10, progress: count((g) => g.won && g.evil) },
  {
    id: "every-role",
    name: "Many faces",
    how: "Play every role.",
    goal: Object.keys(ROLES).length,
    progress: (games) => new Set(games.map((g) => g.role)).size,
  },
  {
    id: "merlin",
    name: "Hidden in plain sight",
    how: "Win as Merlin.",
    goal: 1,
    progress: count((g) => g.won && g.role === "merlin"),
  },
  {
    id: "assassin",
    name: "Found you",
    how: "Name Merlin as the Assassin.",
    goal: 1,
    progress: count((g) => g.role === "assassin" && g.state.outcome?.reason === "merlin-found"),
  },
  {
    id: "decoy",
    name: "Decoy",
    how: "Be named by the Assassin when you are not Merlin.",
    goal: 1,
    progress: count((g) => g.state.outcome?.reason === "merlin-missed" && g.state.outcome.target === g.me),
  },
  {
    id: "good-sweep",
    name: "Spotless",
    how: "Win as good without a single failed quest.",
    goal: 1,
    progress: count((g) => g.won && !g.evil && g.state.quests.every((q) => q.success)),
  },
  {
    id: "evil-sweep",
    name: "Total sabotage",
    how: "Win as evil by failing the first three quests.",
    goal: 1,
    progress: count(
      (g) => g.won && g.evil && g.state.quests.length === 3 && g.state.quests.every((q) => !q.success),
    ),
  },
  {
    id: "every-quest",
    name: "First pick",
    how: "Go on every quest in a game.",
    goal: 1,
    progress: count(
      (g) => g.state.quests.length >= 3 && g.state.quests.every((q) => q.team.includes(g.me)),
    ),
  },
  {
    id: "lone-doubter",
    name: "Told you so",
    how: "Be the only one to reject a team that then fails its quest.",
    goal: 1,
    progress: count(loneDoubter),
  },
];

export type Progress = { id: string; name: string; how: string; goal: number; done: number; earned: boolean };

/** Games must be in order of play, either way round. Games ended early don't count. */
export function achievementsFor(me: string, finished: FinishedGame[]): Progress[] {
  const games = finished.flatMap(({ state }): Played[] => {
    const role = state.roles[me];
    const won = didWin(state, me);
    return role && won !== null ? [{ state, me, role, evil: ROLES[role].evil, won }] : [];
  });
  return ACHIEVEMENTS.map(({ id, name, how, goal, progress }) => {
    const done = Math.min(progress(games), goal);
    return { id, name, how, goal, done, earned: done === goal };
  });
}
