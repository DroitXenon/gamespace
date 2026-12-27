import "server-only";
import { avatarUrl } from "./avatar";
import { NIGHT_LASTS, type Answer, type Night, type NightDetails, type Person } from "./nights";
import { createAdminClient, createUserClient } from "./supabase/server";

/** The tables from migration 0009 are not there yet, so nothing is planned. */
const NO_TABLE = "PGRST205";

/** Nights still to come or going on, soonest first, with everyone's replies. */
export async function listNights(): Promise<Night[]> {
  const supabase = await createUserClient();
  const { data: rows, error } = await supabase
    .from("game_nights")
    .select("id, starts_at, time_zone, place, note")
    .gte("starts_at", new Date(Date.now() - NIGHT_LASTS).toISOString())
    .order("starts_at");
  if (error?.code === NO_TABLE) return [];
  if (error) throw new Error(`Could not load game nights: ${error.message}`);
  if (rows.length === 0) return [];

  const [replies, members] = await Promise.all([
    supabase
      .from("game_night_replies")
      .select("night_id, profile_id, answer")
      .in(
        "night_id",
        rows.map(({ id }) => id),
      )
      .order("updated_at"),
    supabase.from("profiles").select("id, display_name, avatar").order("display_name"),
  ]);
  const problem = replies.error ?? members.error;
  if (problem) throw new Error(`Could not load replies: ${problem.message}`);

  const people = new Map<string, Person>(
    members.data!.map((row) => [
      row.id,
      { id: row.id, name: row.display_name, avatarUrl: avatarUrl(row.avatar) },
    ]),
  );
  return rows.map((row) => {
    const answers: Night["answers"] = { yes: [], maybe: [], no: [] };
    const waiting = new Map(people);
    for (const { night_id, profile_id, answer } of replies.data!) {
      const person = people.get(profile_id);
      if (night_id !== row.id || !person) continue;
      answers[answer as Answer].push(person);
      waiting.delete(profile_id);
    }
    return {
      id: row.id,
      startsAt: row.starts_at,
      zone: row.time_zone,
      place: row.place,
      note: row.note,
      answers,
      waiting: [...waiting.values()],
    };
  });
}

/** Row level security limits this to the member's own reply. Null clears it. */
export async function saveReply(nightId: string, memberId: string, answer: Answer | null) {
  const replies = (await createUserClient()).from("game_night_replies");
  const { error } = answer
    ? await replies.upsert({
        night_id: nightId,
        profile_id: memberId,
        answer,
        updated_at: new Date().toISOString(),
      })
    : await replies.delete().eq("night_id", nightId).eq("profile_id", memberId);
  return !error;
}

/** Callers must check requireAdmin() first. Without an id it adds a night. */
export async function saveNight(night: NightDetails, id?: string): Promise<boolean> {
  const nights = createAdminClient().from("game_nights");
  const row = {
    starts_at: night.startsAt,
    time_zone: night.zone,
    place: night.place,
    note: night.note,
  };
  const { data, error } = id
    ? await nights.update(row).eq("id", id).select("id")
    : await nights.insert(row).select("id");
  if (error) console.error("Could not save game night:", error.message);
  return !error && data.length > 0;
}

/** Callers must check requireAdmin() first. Everyone's replies go with it. */
export async function deleteNight(id: string): Promise<boolean> {
  const { error } = await createAdminClient().from("game_nights").delete().eq("id", id);
  return !error;
}
