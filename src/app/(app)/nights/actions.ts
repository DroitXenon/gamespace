"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { saveReply } from "@/lib/night-store";
import { isAnswer } from "@/lib/nights";

/** Saves the member's own answer. Null takes it back. */
export async function reply(nightId: string, answer: unknown): Promise<FormState> {
  const member = await requireMember();
  if (answer !== null && !isAnswer(answer)) return { error: "Choose one of the answers." };
  const saved = await saveReply(String(nightId), member.id, answer);
  revalidatePath("/", "layout");
  return saved ? null : { error: "Could not save your answer. Try again." };
}
