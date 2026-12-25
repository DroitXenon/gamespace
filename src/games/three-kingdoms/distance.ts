import { findHero, gearOf, type State } from "./engine";

type Table = Pick<State, "players" | "heroes" | "gear" | "dead">;

const has = ({ heroes }: Table, id: string, skill: string) =>
  findHero(heroes[id])?.skills.some(({ name }) => name === skill) ?? false;

/**
 * How far `to` is from `from`: the shorter way round the living players, then horses and the
 * skills that change it (马术, 屯田, 飞影). Never below 1. Null if either is dead.
 */
export function distance(table: Table, from: string, to: string): number | null {
  if (from === to) return 0;
  const living = table.players.map(({ id }) => id).filter((id) => !table.dead.includes(id));
  const a = living.indexOf(from);
  const b = living.indexOf(to);
  if (a < 0 || b < 0) return null;
  const steps = Math.abs(a - b);
  const mine = gearOf(table, from);
  const closer =
    Number(mine.minus) +
    Number(has(table, from, "马术")) +
    (has(table, from, "屯田") ? mine.fields : 0);
  const further = Number(gearOf(table, to).plus) + Number(has(table, to, "飞影"));
  return Math.max(1, Math.min(steps, living.length - steps) - closer + further);
}

/** Whether `to` is within `from`'s attack range. */
export function reaches(table: Table, from: string, to: string): boolean {
  const far = distance(table, from, to);
  return far !== null && far > 0 && far <= gearOf(table, from).range;
}

/** The 主公 has one more 体力 with five or more players. */
export function maxHp({ players, heroes, lord }: Pick<State, "players" | "heroes" | "lord">, id: string) {
  const hp = findHero(heroes[id])?.hp ?? 0;
  return id === lord && players.length >= 5 ? hp + 1 : hp;
}
