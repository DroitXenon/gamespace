"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { createUserClient } from "@/lib/supabase/server";
import { isNotebookId } from "./data";
import { LIMITS, parseNotebook } from "./notebook";
import { clip } from "./script";
import { clocktowerText } from "./t";

const failed = async (text: string) => ({ error: clocktowerText(await getLang())(text) });

export async function createNotebook(title: unknown, input: unknown): Promise<{ error: string }> {
  const member = await requireMember();
  const book = parseNotebook(input);
  if (!book) return failed("Check the players and script, then try again.");
  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("clocktower_notebooks")
    .insert({
      owner: member.id,
      title: clip(title, LIMITS.title).trim() || book.script.name,
      data: book,
    })
    .select("id")
    .single();
  if (error) return failed("Could not start the notebook. Try again in a moment.");
  revalidatePath("/games/clocktower", "layout");
  redirect(`/games/clocktower/${data.id}`);
}

export type SaveResult = { rev: string } | { conflict: true } | { error: true };

/** Saves only if nobody has saved since `rev`. A null `rev` overwrites whatever is there. */
export async function saveNotebook(
  id: string,
  rev: string | null,
  input: unknown,
): Promise<SaveResult> {
  await requireMember();
  const book = parseNotebook(input);
  if (!book || !isNotebookId(id) || (rev !== null && !isNotebookId(rev))) return { error: true };
  const next = randomUUID();
  const supabase = await createUserClient();
  const update = supabase
    .from("clocktower_notebooks")
    .update({ data: book, rev: next, updated_at: new Date().toISOString() })
    .eq("id", id);
  const { data, error } = await (rev === null ? update : update.eq("rev", rev)).select("id");
  if (error) return { error: true };
  if (data.length === 0) return rev === null ? { error: true } : { conflict: true };
  // Without this, going back to the notebook could show an older copy.
  revalidatePath("/games/clocktower", "layout");
  return { rev: next };
}

export async function deleteNotebook(id: string): Promise<{ error: string }> {
  await requireMember();
  const supabase = await createUserClient();
  const { error } = isNotebookId(id)
    ? await supabase.from("clocktower_notebooks").delete().eq("id", id)
    : { error: true };
  if (error) return failed("Could not delete it. Try again in a moment.");
  revalidatePath("/games/clocktower", "layout");
  redirect("/games/clocktower");
}
