"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { saveAnyoneStarts } from "./settings";
import { deletePastGame, endGame } from "./store";

const refresh = () => revalidatePath("/", "layout");

export async function setAnyoneStarts(on: boolean): Promise<FormState> {
  await requireAdmin();
  const reply = await saveAnyoneStarts(on === true);
  refresh();
  return reply;
}

async function attempt(task: () => Promise<void>, problem: string): Promise<FormState> {
  try {
    await task();
  } catch (error) {
    console.error(error);
    return { error: problem };
  }
  refresh();
  return { saved: "Done." };
}

export async function endOpenGame(id: string): Promise<FormState> {
  await requireAdmin();
  return attempt(() => endGame(id), "Could not end the game. Try again.");
}

export async function deleteGame(id: string): Promise<FormState> {
  await requireAdmin();
  return attempt(() => deletePastGame(id), "Could not delete the game. Try again.");
}
