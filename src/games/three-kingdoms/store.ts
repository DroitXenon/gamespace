import "server-only";
import { randomInt } from "node:crypto";
import { isAdmin, type Member } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { applyMove, createGame, MoveError, type Move, type Player, type State, type Winner } from "./engine";
import { playedBy, type FinishedGame, type Played } from "./stats";
import { viewFor, type Snapshot } from "./view";

// Members cannot read this table (see migration 0008), so everything here uses
// the admin client. Callers must check membership first, and must only send
// browsers a Snapshot, never a State.

type Row = { id: string; state: State; version: number };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** Every failed write means another one landed, so a full table needs about ten. */
const ATTEMPTS = 15;
const UNIQUE_VIOLATION = "23505";

const asPlayer = (member: Member): Player => ({ id: member.id, name: member.displayName });

async function load(id: string): Promise<Row | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await createAdminClient()
    .from("kingdoms_games")
    .select("id, state, version")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the game: ${error.message}`);
  return data;
}

/** The one unfinished game, if there is one. The database allows no more. */
async function loadOpen(): Promise<Row | null> {
  const { data, error } = await createAdminClient()
    .from("kingdoms_games")
    .select("id, state, version")
    .neq("state->>phase", "done")
    .maybeSingle();
  if (error) throw new Error(`Could not load the open game: ${error.message}`);
  return data;
}

/** Opens a game, or finds the one that is already open. */
async function open(state: State): Promise<{ id: string; created: boolean }> {
  const { data, error } = await createAdminClient()
    .from("kingdoms_games")
    .insert({ state })
    .select("id")
    .single();
  if (!error) return { id: data.id, created: true };
  if (error.code !== UNIQUE_VIOLATION) throw new Error(`Could not create the game: ${error.message}`);
  const current = await loadOpen();
  if (!current) throw new MoveError("上一局刚刚结束，请再试一次。");
  return { id: current.id, created: false };
}

/** Saves only if nobody else has moved since `row` was read. */
async function save(row: Row, state: State): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from("kingdoms_games")
    .update({ state, version: row.version + 1, updated_at: new Date().toISOString() })
    .eq("id", row.id)
    .eq("version", row.version)
    .select("id");
  if (error) throw new Error(`Could not save the game: ${error.message}`);
  return data.length === 1;
}

const pause = () => new Promise((resolve) => setTimeout(resolve, randomInt(10, 80)));

export async function getSnapshot(id: string, member: Member): Promise<Snapshot | null> {
  const row = await load(id);
  return row && { version: row.version, view: viewFor(row.state, member.id, await isAdmin()) };
}

export const openGame = async (member: Member) =>
  (await open(createGame([asPlayer(member)]))).id;

export async function makeMove(
  id: string,
  member: Member,
  turn: number,
  move: Move,
): Promise<Snapshot> {
  const admin = await isAdmin();
  for (let i = 0; i < ATTEMPTS; i++) {
    const row = await load(id);
    if (!row) throw new MoveError("这局游戏已经不存在了。");
    if (row.state.turn !== turn) throw new MoveError("游戏已经进入下一步。");
    const state = applyMove(row.state, asPlayer(member), move, admin);
    if (state === row.state) return { version: row.version, view: viewFor(state, member.id, admin) };
    if (await save(row, state)) {
      return { version: row.version + 1, view: viewFor(state, member.id, admin) };
    }
    await pause();
  }
  throw new MoveError("操作太多，请再试一次。");
}

/** Opens a lobby with the same table, or finds the game that is already open. */
export async function openRematch(id: string, member: Member): Promise<string> {
  const row = await load(id);
  if (!row || row.state.phase !== "done" || row.state.host !== member.id) {
    throw new MoveError("游戏结束后，只有房主可以这样做。");
  }
  if (row.state.next) return row.state.next;
  const next = await open(createGame(row.state.players, member.id));
  // Points the other phones at the new game. Nothing else changes a finished one.
  if (next.created) await save(row, { ...row.state, next: next.id });
  return next.id;
}

export type OpenGame = { id: string; players: number; started: boolean; mine: boolean };

export async function getOpenGame(member: Member): Promise<OpenGame | null> {
  const row = await loadOpen();
  if (!row) return null;
  const { players, phase } = row.state;
  return {
    id: row.id,
    players: players.length,
    started: phase !== "lobby",
    mine: players.some((p) => p.id === member.id),
  };
}

/** What the admin may know of the open game. The admin plays too, so never a pick. */
export async function getOpenTable() {
  const row = await loadOpen();
  if (!row) return null;
  const { players, host, phase } = row.state;
  return {
    id: row.id,
    host: players.find((p) => p.id === host)?.name ?? "someone",
    players: players.map((p) => p.name),
    started: phase !== "lobby",
  };
}

/** Ends the open game as its host would. For the admin, who may not be at the table. */
export async function endGame(id: string): Promise<void> {
  for (let i = 0; i < ATTEMPTS; i++) {
    const row = await load(id);
    if (!row || row.state.phase === "done") return;
    const host = row.state.players.find((p) => p.id === row.state.host);
    if (!host) throw new Error("The open game has no host");
    if (await save(row, applyMove(row.state, host, { type: "end" }))) return;
    await pause();
  }
  throw new Error("Too many moves at once to end the game");
}

export type PastTable = {
  id: string;
  playedAt: string;
  players: Player[];
  winner: Winner | null;
};

export async function getPastTables(limit: number): Promise<PastTable[]> {
  const { data, error } = await createAdminClient()
    .from("kingdoms_games")
    .select("id, created_at, players:state->players, winner:state->outcome->>winner")
    .eq("state->>phase", "done")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Could not load past games: ${error.message}`);
  return data.map(({ id, created_at, players, winner }) => ({
    id,
    playedAt: created_at,
    players: players as unknown as Player[],
    winner: winner as unknown as PastTable["winner"],
  }));
}

/** Finished games only: an open one has to be ended first. */
export async function deletePastGame(id: string): Promise<void> {
  const { error } = await createAdminClient()
    .from("kingdoms_games")
    .delete()
    .eq("id", id)
    .eq("state->>phase", "done");
  if (error) throw new Error(`Could not delete the game: ${error.message}`);
}

/** This member's finished games, newest first. Never a game in progress, so no live secrets. */
async function loadFinished(member: Member): Promise<FinishedGame[]> {
  const { data, error } = await createAdminClient()
    .from("kingdoms_games")
    .select("id, state, created_at")
    .eq("state->>phase", "done")
    .contains("state", { players: [{ id: member.id }] })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load past games: ${error.message}`);
  return data.map(({ id, state, created_at }) => ({ id, state, playedAt: created_at }));
}

/** This member's games with a result, newest first; stats and achievements both start here. */
export const getPlayed = async (member: Member): Promise<Played[]> =>
  playedBy(member.id, await loadFinished(member));
