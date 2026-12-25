"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { createUserClient } from "@/lib/supabase/server";
import { parseGuide, parsePicks } from "./input";
import { findFighter } from "./roster";

export type ActionState = { error?: string; added?: number } | null;

export async function savePicks(input: unknown): Promise<{ error: string }> {
  const member = await requireMember();
  const picks = parsePicks(input);
  if (!picks) return { error: "Choose a main and up to four different secondaries." };
  const supabase = await createUserClient();
  const { error } = await supabase
    .from("smash_players")
    .upsert({ profile_id: member.id, ...picks, updated_at: new Date().toISOString() });
  if (error) return { error: "Could not save your picks. Try again in a moment." };
  revalidatePath("/games/smash", "layout");
  redirect("/games/smash");
}

export async function addGuide(
  fighter: string,
  state: ActionState,
  form: FormData,
): Promise<ActionState> {
  const member = await requireMember();
  if (!findFighter(fighter)) return { error: "That fighter doesn't exist." };
  const { guide, error: invalid } = parseGuide(form);
  if (!guide) return { error: invalid };
  const supabase = await createUserClient();
  const { error } = await supabase
    .from("smash_guides")
    .insert({ ...guide, fighter, added_by: member.id });
  if (error) return { error: "Could not add the guide. Try again in a moment." };
  revalidatePath(`/games/smash/fighters/${fighter}`);
  return { added: (state?.added ?? 0) + 1 };
}

export async function removeGuide(fighter: string, id: string) {
  await requireMember();
  const supabase = await createUserClient();
  // Row level security limits this to guides the member added.
  const { error } = await supabase.from("smash_guides").delete().eq("id", id);
  if (error) throw new Error("Could not remove the guide.");
  if (findFighter(fighter)) revalidatePath(`/games/smash/fighters/${fighter}`);
}
