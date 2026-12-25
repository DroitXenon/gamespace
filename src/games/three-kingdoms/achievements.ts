import type { Identity } from "./engine";
import { KINGDOMS } from "./heroes";
import type { Played } from "./stats";

type Achievement = {
  id: string;
  name: string;
  how: string;
  goal: number;
  /** How far this player has got; reaching the goal earns it. */
  progress: (games: Played[]) => number;
};

const count = (match: (game: Played) => boolean) => (games: Played[]) => games.filter(match).length;
const winsAs = (identity: Identity) => count((g) => g.won && g.identity === identity);
const different = (value: (game: Played) => unknown) => (games: Played[]) =>
  new Set(games.map(value).filter((v) => v !== undefined)).size;
const won = (games: Played[]) => games.filter((g) => g.won);

function bestStreak(games: Played[]) {
  let best = 0;
  let run = 0;
  for (const game of games) {
    run = game.won ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

function mostWinsWithOneHero(games: Played[]) {
  const wins = new Map<string, number>();
  for (const { hero } of won(games)) if (hero) wins.set(hero.id, (wins.get(hero.id) ?? 0) + 1);
  return Math.max(0, ...wins.values());
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-game", name: "初出茅庐", how: "完成一局游戏。", goal: 1, progress: count(() => true) },
  { id: "first-win", name: "旗开得胜", how: "赢下一局游戏。", goal: 1, progress: count((g) => g.won) },
  { id: "ten-games", name: "身经百战", how: "完成10局游戏。", goal: 10, progress: count(() => true) },
  { id: "fifty-games", name: "三国老将", how: "完成50局游戏。", goal: 50, progress: count(() => true) },
  { id: "streak", name: "势如破竹", how: "连赢3局。", goal: 3, progress: bestStreak },
  { id: "lord", name: "一统天下", how: "以主公身份赢5局。", goal: 5, progress: winsAs("主公") },
  { id: "loyal", name: "鞠躬尽瘁", how: "以忠臣身份赢5局。", goal: 5, progress: winsAs("忠臣") },
  { id: "rebel", name: "揭竿而起", how: "以反贼身份赢5局。", goal: 5, progress: winsAs("反贼") },
  { id: "spy", name: "笑到最后", how: "以内奸身份赢一局。", goal: 1, progress: winsAs("内奸") },
  { id: "identities", name: "千人千面", how: "四种身份都玩过。", goal: 4, progress: different((g) => g.identity) },
  { id: "kingdoms", name: "纵横天下", how: "用五种势力的武将各赢一局。", goal: KINGDOMS.length, progress: (games) => different((g) => g.hero?.kingdom)(won(games)) },
  { id: "heroes", name: "阅将无数", how: "玩过20名不同的武将。", goal: 20, progress: different((g) => g.hero?.id) },
  { id: "main", name: "得心应手", how: "用同一名武将赢3局。", goal: 3, progress: mostWinsWithOneHero },
  { id: "god", name: "神将下凡", how: "用神势力武将赢一局。", goal: 1, progress: count((g) => g.won && g.hero?.kingdom === "神") },
  { id: "fallen", name: "虽死犹荣", how: "阵亡后，己方仍然获胜。", goal: 1, progress: count((g) => g.won && g.died) },
  { id: "full-table", name: "群雄逐鹿", how: "赢下一局8人或以上的游戏。", goal: 1, progress: count((g) => g.won && g.players >= 8) },
];

export type Progress = { id: string; name: string; how: string; goal: number; done: number; earned: boolean };

/** Games must be in order of play, either way round. */
export const achievementsFor = (games: Played[]): Progress[] =>
  ACHIEVEMENTS.map(({ id, name, how, goal, progress }) => {
    const done = Math.min(progress(games), goal);
    return { id, name, how, goal, done, earned: done === goal };
  });
