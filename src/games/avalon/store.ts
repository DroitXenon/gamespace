import "server-only";
import { randomInt } from "node:crypto";
import type { Member } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { applyMove, createGame, MoveError, type Move, type Player, type State } from "./engine";
import { viewFor, type Snapshot } from "./view";

// Members cannot read this table (see migration 0003), so everything here uses
// the admin client. Callers must check membership first, and must only send
// browsers a Snapshot, never a State.

type Row = { id: string; state: State; version: number };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** Every failed write means another one landed, so a full table needs about ten. */
const ATTEMPTS = 15;
const RECENT_MS = 12 * 60 * 60 * 1000;

const asPlayer = (member: Member): Player => ({ id: member.id, name: member.displayName });

async function load(id: string): Promise<Row | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await createAdminClient()
    .from("avalon_games")
    .select("id, state, version")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the game: ${error.message}`);
  return data;
}

async function insert(state: State): Promise<string> {
  const { data, error } = await createAdminClient()
    .from("avalon_games")
    .insert({ state })
    .select("id")
    .single();
  if (error) throw new Error(`Could not create the game: ${error.message}`);
  return data.id;
}

/** Saves only if nobody else has moved since `row` was read. */
async function save(row: Row, state: State): Promise<boolean> {
  const { data, error } = await createAdminClient()
    .from("avalon_games")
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
  return row && { version: row.version, view: viewFor(row.state, member.id) };
}

export const openGame = (member: Member) => insert(createGame([asPlayer(member)]));

export async function makeMove(
  id: string,
  member: Member,
  turn: number,
  move: Move,
): Promise<Snapshot> {
  for (let i = 0; i < ATTEMPTS; i++) {
    const row = await load(id);
    if (!row) throw new MoveError("This game no longer exists.");
    if (row.state.turn !== turn) throw new MoveError("The game has moved on.");
    const state = applyMove(row.state, asPlayer(member), move, (max) => randomInt(max));
    if (state === row.state) return { version: row.version, view: viewFor(state, member.id) };
    if (await save(row, state)) {
      return { version: row.version + 1, view: viewFor(state, member.id) };
    }
    await pause();
  }
  throw new MoveError("The table is busy. Try again.");
}

/** Opens a lobby with the same table. Everyone who asks gets the same one. */
export async function openRematch(id: string, member: Member): Promise<string> {
  for (let i = 0; i < ATTEMPTS; i++) {
    const row = await load(id);
    if (!row?.state.players.some((p) => p.id === member.id) || row.state.phase !== "done") {
      throw new MoveError("This game has not finished.");
    }
    if (row.state.next) return row.state.next;
    const { players, options } = row.state;
    const next = await insert({ ...createGame(players, options), host: member.id });
    if (await save(row, { ...row.state, next })) return next;
    // Someone else got there first: drop ours and use theirs.
    await createAdminClient().from("avalon_games").delete().eq("id", next);
    await pause();
  }
  throw new MoveError("The table is busy. Try again.");
}

export type Listing = { id: string; host: string; players: number; started: boolean; mine: boolean };

/** Recent games this member can go back to, and lobbies they can join. */
export async function listGames(member: Member): Promise<Listing[]> {
  const { data, error } = await createAdminClient()
    .from("avalon_games")
    .select("id, state")
    .gte("updated_at", new Date(Date.now() - RECENT_MS).toISOString())
    .neq("state->>phase", "done")
    .order("updated_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Could not load games: ${error.message}`);
  return (data as Pick<Row, "id" | "state">[])
    .map(({ id, state }) => ({
      id,
      host: state.players.find((p) => p.id === state.host)?.name ?? "",
      players: state.players.length,
      started: state.phase !== "lobby",
      mine: state.players.some((p) => p.id === member.id),
    }))
    .filter((game) => game.players > 0 && (game.mine || !game.started))
    .sort((a, b) => Number(b.mine) - Number(a.mine));
}
