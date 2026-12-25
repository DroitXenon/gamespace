"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { createUserClient } from "@/lib/supabase/server";
import { parseCombo, parseGuide, parseMatchup, parsePicks } from "./input";
import { toRow } from "./matchups";
import { findFighter } from "./roster";
import { smashText } from "./t";

export type ActionState = { error?: string; added?: number } | null;

const failed = async (text: string) => ({ error: smashText(await getLang())(text) });

export async function savePicks(input: unknown): Promise<{ error: string }> {
  const member = await requireMember();
  const picks = parsePicks(input);
  if (!picks) return failed("Choose a main and up to four different secondaries.");
  const supabase = await createUserClient();
  const { error } = await supabase
    .from("smash_players")
    .upsert({ profile_id: member.id, ...picks, updated_at: new Date().toISOString() });
  if (error) return failed("Could not save your picks. Try again in a moment.");
  revalidatePath("/games/smash", "layout");
  redirect("/games/smash");
}

type Table = "smash_guides" | "smash_combos";

async function addEntry(
  table: Table,
  fighter: string,
  state: ActionState,
  parsed: { row: object } | { row?: undefined; error: string },
): Promise<ActionState> {
  const member = await requireMember();
  if (!findFighter(fighter)) return failed("That fighter doesn't exist.");
  if (!parsed.row) return failed(parsed.error);
  const supabase = await createUserClient();
  const { error } = await supabase
    .from(table)
    .insert({ ...parsed.row, fighter, added_by: member.id });
  if (error) return failed("Could not add it. Try again in a moment.");
  revalidatePath(`/games/smash/fighters/${fighter}`);
  return { added: (state?.added ?? 0) + 1 };
}

/** Row level security limits this to entries the member added. */
async function removeEntry(table: Table, fighter: string, id: string) {
  await requireMember();
  const supabase = await createUserClient();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw new Error("Could not remove it.");
  if (findFighter(fighter)) revalidatePath(`/games/smash/fighters/${fighter}`);
}

export async function addGuide(fighter: string, state: ActionState, form: FormData) {
  return addEntry("smash_guides", fighter, state, parseGuide(form));
}
export async function addCombo(fighter: string, state: ActionState, form: FormData) {
  return addEntry("smash_combos", fighter, state, parseCombo(form));
}
export async function removeGuide(fighter: string, id: string) {
  await removeEntry("smash_guides", fighter, id);
}
export async function removeCombo(fighter: string, id: string) {
  await removeEntry("smash_combos", fighter, id);
}

/** A null score clears the member's vote. */
export async function voteMatchup(
  fighter: string,
  opponent: string,
  score: number | null,
): Promise<{ error?: string }> {
  const member = await requireMember();
  const vote = parseMatchup(fighter, opponent, score);
  if (!vote) return failed("Choose an opponent and a rating.");
  const row = toRow(member.id, fighter, vote.opponent, vote.score ?? 0);
  const supabase = await createUserClient();
  const votes = supabase.from("smash_matchups");
  const { error } =
    vote.score === null
      ? await votes
          .delete()
          .eq("profile_id", member.id)
          .eq("fighter", row.fighter)
          .eq("opponent", row.opponent)
      : await votes.upsert(row, { onConflict: "profile_id,fighter,opponent" });
  if (error) return failed("Could not save your rating. Try again in a moment.");
  revalidatePath(`/games/smash/fighters/${fighter}`);
  revalidatePath(`/games/smash/fighters/${vote.opponent}`);
  return {};
}
