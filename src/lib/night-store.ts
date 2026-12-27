import "server-only";
import { avatarUrl } from "./avatar";
import { NIGHT_LASTS, type Answer, type Night, type NightDetails, type Person } from "./nights";
import { createAdminClient, createUserClient } from "./supabase/server";
import { isTestMember } from "./test-members";

/** The tables from migration 0009 are not there yet, so nothing is planned. */
const NO_TABLE = "PGRST205";

const toPerson = (row: { id: string; display_name: string; avatar: string | null }): Person => ({
  id: row.id,
  name: row.display_name,
  avatarUrl: avatarUrl(row.avatar),
});

/** Every member but the test accounts, to choose guests from. */
export async function listPeople(): Promise<Person[]> {
  const { data, error } = await (
    await createUserClient()
  )
    .from("profiles")
    .select("id, display_name, avatar")
    .order("display_name");
  if (error) throw new Error(`Could not load members: ${error.message}`);
  return data.filter(({ id }) => !isTestMember(id)).map(toPerson);
}

/**
 * Nights still to come or going on, soonest first. Row level security leaves out the ones a member
 * is not invited to; only pass `all` for the admin, who sees every night.
 */
export async function listNights(all: boolean): Promise<Night[]> {
  const supabase = all ? createAdminClient() : await createUserClient();
  const { data: rows, error } = await supabase
    .from("game_nights")
    .select("id, starts_at, time_zone, place, address, note, games")
    .gte("starts_at", new Date(Date.now() - NIGHT_LASTS).toISOString())
    .order("starts_at");
  if (error?.code === NO_TABLE) return [];
  if (error) throw new Error(`Could not load game nights: ${error.message}`);
  if (rows.length === 0) return [];

  const [guests, members] = await Promise.all([
    supabase
      .from("game_night_guests")
      .select("night_id, profile_id, answer, emoji")
      .in(
        "night_id",
        rows.map(({ id }) => id),
      )
      .order("updated_at"),
    listPeople(),
  ]);
  if (guests.error) throw new Error(`Could not load guests: ${guests.error.message}`);

  const people = new Map(members.map((person) => [person.id, person]));
  return rows.map((row) => {
    const answers: Night["answers"] = { yes: [], maybe: [], no: [] };
    const waiting: Person[] = [];
    const emojis: Night["emoji"] = {};
    for (const { night_id, profile_id, answer, emoji } of guests.data) {
      const person = people.get(profile_id);
      if (night_id !== row.id || !person) continue;
      (answer ? answers[answer as Answer] : waiting).push(person);
      if (emoji) emojis[profile_id] = emoji;
    }
    return {
      id: row.id,
      startsAt: row.starts_at,
      zone: row.time_zone,
      place: row.place,
      address: row.address,
      note: row.note,
      games: row.games,
      answers,
      waiting,
      emoji: emojis,
    };
  });
}

/**
 * One night, if this member is invited to it. For links that open without a login, so it reads with
 * the secret key: check the link's key first.
 */
export async function nightForGuest(id: string, memberId: string): Promise<NightDetails | null> {
  const { data, error } = await createAdminClient()
    .from("game_nights")
    .select(
      "starts_at, time_zone, place, address, note, games, game_night_guests!inner(profile_id)",
    )
    .eq("id", id)
    .eq("game_night_guests.profile_id", memberId)
    .maybeSingle();
  if (error) throw new Error(`Could not load game night: ${error.message}`);
  if (!data) return null;
  return {
    startsAt: data.starts_at,
    zone: data.time_zone,
    place: data.place,
    address: data.address,
    note: data.note,
    games: data.games,
  };
}

export type Reply = { answer: Answer | null } | { emoji: string | null };

/** Row level security limits this to the member's own place on the list. Null clears that part. */
export async function saveReply(nightId: string, memberId: string, reply: Reply) {
  const { data, error } = await (
    await createUserClient()
  )
    .from("game_night_guests")
    .update("answer" in reply ? { ...reply, updated_at: new Date().toISOString() } : reply)
    .eq("night_id", nightId)
    .eq("profile_id", memberId)
    .select("night_id");
  return !error && data.length > 0;
}

/** Callers must check requireAdmin() first. Without an id it adds a night. */
export async function saveNight(
  night: NightDetails,
  guests: string[],
  id?: string,
): Promise<boolean> {
  const admin = createAdminClient();
  const nights = admin.from("game_nights");
  const row = {
    starts_at: night.startsAt,
    time_zone: night.zone,
    place: night.place,
    address: night.address,
    note: night.note,
    games: night.games,
  };
  const { data, error } = id
    ? await nights.update(row).eq("id", id).select("id")
    : await nights.insert(row).select("id");
  if (error) console.error("Could not save game night:", error.message);
  if (error || data.length === 0) return false;

  const nightId: string = data[0].id;
  const list = admin.from("game_night_guests");
  // Those already invited keep their answers.
  const added = await list.upsert(
    guests.map((profile_id) => ({ night_id: nightId, profile_id })),
    { onConflict: "night_id,profile_id", ignoreDuplicates: true },
  );
  if (added.error) {
    console.error("Could not invite guests:", added.error.message);
    if (!id) await deleteNight(nightId);
    return false;
  }
  if (!id) return true;
  const removed = await list
    .delete()
    .eq("night_id", nightId)
    .not("profile_id", "in", `(${guests.join(",")})`);
  return !removed.error;
}

/** Callers must check requireAdmin() first. The guest list goes with it. */
export async function deleteNight(id: string): Promise<boolean> {
  const { error } = await createAdminClient().from("game_nights").delete().eq("id", id);
  return !error;
}
