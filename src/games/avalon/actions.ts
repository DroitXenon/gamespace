"use server";

import { redirect } from "next/navigation";
import { canOpenGames, requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { MoveError, parseMove } from "./engine";
import { makeMove, openGame, openRematch } from "./store";
import { avalonText } from "./t";
import type { Snapshot } from "./view";

export type Reply = { snapshot: Snapshot } | { error: string };

const failed = async (error: unknown): Promise<{ error: string }> => {
  const t = avalonText(await getLang());
  if (error instanceof MoveError) return { error: t(error.text, error.values) };
  console.error(error);
  return { error: t("Something went wrong. Try again in a moment.") };
};

export async function newGame() {
  const member = await requireMember();
  if (!(await canOpenGames())) redirect("/games/avalon");
  redirect(`/games/avalon/${await openGame(member)}`);
}

export async function play(id: string, turn: number, input: unknown): Promise<Reply> {
  const member = await requireMember();
  const move = parseMove(input);
  if (!move || typeof id !== "string") return failed(new MoveError("That is not a move."));
  try {
    return { snapshot: await makeMove(id, member, turn, move) };
  } catch (error) {
    return failed(error);
  }
}

export async function rematch(id: string): Promise<{ next: string } | { error: string }> {
  const member = await requireMember();
  if (!(await canOpenGames())) {
    return failed(new MoveError("Only the site's host can open a game."));
  }
  try {
    return { next: await openRematch(String(id), member) };
  } catch (error) {
    return failed(error);
  }
}
