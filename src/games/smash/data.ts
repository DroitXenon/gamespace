import "server-only";
import { createUserClient } from "@/lib/supabase/server";
import type { Picks } from "./input";

export type Player = { id: string; name: string; picks: Picks | null };
export type Guide = { id: string; title: string; url: string; addedBy: string };

function check(error: { message: string } | null, what: string) {
  if (error) throw new Error(`Could not load ${what}: ${error.message}`);
}

/** Every member, including those who have not picked yet. */
export async function getPlayers(): Promise<Player[]> {
  const supabase = await createUserClient();
  const [profiles, picks] = await Promise.all([
    supabase.from("profiles").select("id, display_name").order("display_name"),
    supabase.from("smash_players").select("profile_id, main, secondaries"),
  ]);
  check(profiles.error, "members");
  check(picks.error, "picks");
  const byProfile = new Map(picks.data!.map((row) => [row.profile_id, row]));
  return profiles.data!.map((profile) => {
    const row = byProfile.get(profile.id);
    return {
      id: profile.id,
      name: profile.display_name,
      picks: row ? { main: row.main, secondaries: row.secondaries } : null,
    };
  });
}

export async function getGuides(fighter: string): Promise<Guide[]> {
  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("smash_guides")
    .select("id, title, url, added_by")
    .eq("fighter", fighter)
    .order("created_at", { ascending: false });
  check(error, "guides");
  return data!.map(({ added_by, ...guide }) => ({ ...guide, addedBy: added_by }));
}
