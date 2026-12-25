"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { createAdminClient } from "@/lib/supabase/server";

/** What may be deleted, and the column that says which rows. */
const TARGETS = {
  guide: { table: "smash_guides", column: "id" },
  combo: { table: "smash_combos", column: "id" },
  main: { table: "smash_players", column: "profile_id" },
  votes: { table: "smash_matchups", column: "profile_id" },
} as const;
export type Target = keyof typeof TARGETS;

/** `id` is the entry's id for a guide or combo, and the member's for their main or votes. */
export async function removeAsAdmin(target: Target, id: string): Promise<FormState> {
  await requireAdmin();
  const failed = { error: "Could not remove it. Try again." };
  if (!Object.hasOwn(TARGETS, target) || typeof id !== "string") return failed;
  const { table, column } = TARGETS[target];
  const { error } = await createAdminClient().from(table).delete().eq(column, id);
  if (error) return failed;
  revalidatePath("/games/smash", "layout");
  revalidatePath("/admin", "layout");
  return { saved: "Removed." };
}
