"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { saveReply } from "@/lib/night-store";
import { isAnswer } from "@/lib/nights";
import { notifyAdmin } from "@/lib/notification-store";
import { findEmoji } from "@/lib/reactions";

/** Saves the member's own answer. Null takes it back. */
export async function reply(nightId: string, answer: unknown): Promise<FormState> {
  const member = await requireMember();
  if (answer !== null && !isAnswer(answer)) return { error: "Choose one of the answers." };
  const saved = await saveReply(String(nightId), member.id, { answer });
  if (saved) {
    await notifyAdmin({ kind: "reply", memberId: member.id, nightId: String(nightId), answer });
  }
  revalidatePath("/", "layout");
  return saved ? null : { error: "Could not save your answer. Try again." };
}

/** Saves the member's one emoji. Null takes it back. */
export async function react(nightId: string, emoji: unknown): Promise<FormState> {
  const member = await requireMember();
  if (emoji !== null && (typeof emoji !== "string" || findEmoji(emoji) !== emoji))
    return { error: "Choose one emoji." };
  const saved = await saveReply(String(nightId), member.id, { emoji });
  revalidatePath("/invite");
  return saved ? null : { error: "Could not save your emoji. Try again." };
}
