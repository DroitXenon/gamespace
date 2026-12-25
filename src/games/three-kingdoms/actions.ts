"use server";

import { redirect } from "next/navigation";
import { requireGame, requireMember } from "@/lib/auth";
import { MoveError, parseMove } from "./engine";
import { canOpenGames } from "./settings";
import { makeMove, openGame, openRematch } from "./store";
import type { Snapshot } from "./view";

export type Reply = { snapshot: Snapshot } | { error: string };

const failed = (error: unknown): { error: string } => {
  if (error instanceof MoveError) return { error: error.message };
  console.error(error);
  return { error: "出错了，请稍后再试。" };
};

export async function newGame() {
  const member = await requireGame("three-kingdoms");
  if (!(await canOpenGames())) redirect("/games/three-kingdoms");
  redirect(`/games/three-kingdoms/${await openGame(member)}`);
}

export async function play(id: string, turn: number, input: unknown): Promise<Reply> {
  const member = await requireMember();
  const move = parseMove(input);
  if (!move || typeof id !== "string") return failed(new MoveError("无法识别的操作。"));
  try {
    return { snapshot: await makeMove(id, member, turn, move) };
  } catch (error) {
    return failed(error);
  }
}

export async function rematch(id: string): Promise<{ next: string } | { error: string }> {
  const member = await requireGame("three-kingdoms");
  if (!(await canOpenGames())) {
    return failed(new MoveError("你不能开新的一局。"));
  }
  try {
    return { next: await openRematch(String(id), member) };
  } catch (error) {
    return failed(error);
  }
}
