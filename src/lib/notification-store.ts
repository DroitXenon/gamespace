import "server-only";
import { after } from "next/server";
import { avatarUrl } from "./avatar";
import type { Answer } from "./nights";
import { didOf, nightLine, type Happening, type Notification } from "./notifications";
import { alertsKey, savedPhone, sendAlert } from "./phone-store";
import { createAdminClient } from "./supabase/server";

/** The table from migration 0012 is not there yet, so there is nothing to tell. */
const NO_TABLE = "PGRST205";
/** The page shows the latest ones, and the count stops here too. */
const MOST = 100;

/** Tells the admin. A failure is only logged: it must never stop what the member was doing. */
export async function notifyAdmin(happening: Happening): Promise<void> {
  try {
    // Once the member has their page, so that they never wait for Apple.
    if (alertsKey()) after(() => alertAdmin(happening));
    const table = createAdminClient().from("notifications");
    const row = { kind: happening.kind, profile_id: happening.memberId };
    if (happening.kind !== "reply") {
      report((await table.insert(row)).error);
      return;
    }
    const { nightId, answer } = happening;
    // Someone changing their mind leaves only their latest answer to read.
    const { error } = await table
      .delete()
      .eq("profile_id", happening.memberId)
      .eq("night_id", nightId)
      .is("read_at", null);
    report(error ?? (await table.insert({ ...row, night_id: nightId, answer })).error);
  } catch (error) {
    console.error("Could not notify the admin:", error);
  }
}

/** Sends it to the admin's iPhone, unless the admin did it. */
async function alertAdmin(happening: Happening) {
  try {
    const saved = await savedPhone();
    if (!saved || saved.memberId === happening.memberId) return;
    const admin = createAdminClient();
    const { data: person } = await admin
      .from("profiles")
      .select("display_name")
      .eq("id", happening.memberId)
      .single();
    if (!person) return;
    const title = `${person.display_name} ${didOf(happening)}`;
    if (happening.kind !== "reply") {
      await sendAlert(saved.phone, { title, body: "" });
      return;
    }
    const { nightId, memberId } = happening;
    const { data: night } = await admin
      .from("game_nights")
      .select("starts_at, time_zone, place")
      .eq("id", nightId)
      .single();
    if (!night) return;
    const { starts_at: startsAt, time_zone: zone, place } = night;
    await sendAlert(saved.phone, {
      title,
      body: nightLine({ startsAt, zone, place }, new Date()),
      tag: `${nightId}:${memberId}`,
    });
  } catch (error) {
    console.error("Could not alert the admin:", error);
  }
}

function report(error: { code: string; message: string } | null) {
  if (error && error.code !== NO_TABLE) {
    console.error("Could not notify the admin:", error.message);
  }
}

type Row = {
  id: number;
  kind: Notification["kind"];
  answer: Answer | null;
  created_at: string;
  read_at: string | null;
  profiles: { id: string; display_name: string; avatar: string | null };
  game_nights: { id: string; starts_at: string; time_zone: string; place: string } | null;
};

/** Newest first, without what the admin did. Callers must check requireAdmin() first. */
export async function listNotifications(adminId: string): Promise<Notification[]> {
  const { data, error } = await createAdminClient()
    .from("notifications")
    .select(
      "id, kind, answer, created_at, read_at, profiles(id, display_name, avatar), game_nights(id, starts_at, time_zone, place)",
    )
    .neq("profile_id", adminId)
    .order("id", { ascending: false })
    .limit(MOST)
    .overrideTypes<Row[], { merge: false }>();
  if (error?.code === NO_TABLE) return [];
  if (error) throw new Error(`Could not load notifications: ${error.message}`);
  return data.flatMap((row): Notification[] => {
    const { profiles, game_nights: night } = row;
    const base = {
      id: row.id,
      person: {
        id: profiles.id,
        name: profiles.display_name,
        avatarUrl: avatarUrl(profiles.avatar),
      },
      at: row.created_at,
      unread: row.read_at === null,
    };
    if (row.kind !== "reply") return [{ ...base, kind: row.kind }];
    if (!night) return [];
    return [
      {
        ...base,
        kind: "reply",
        answer: row.answer,
        night: {
          id: night.id,
          startsAt: night.starts_at,
          zone: night.time_zone,
          place: night.place,
        },
      },
    ];
  });
}

/** How many are unread, up to 100. Callers must check isAdmin() first. */
export async function countUnread(adminId: string): Promise<number> {
  const { data, error } = await createAdminClient()
    .from("notifications")
    .select("id")
    .neq("profile_id", adminId)
    .is("read_at", null)
    .limit(MOST);
  if (error?.code === NO_TABLE) return 0;
  if (error) throw new Error(`Could not count notifications: ${error.message}`);
  return data.length;
}

/** Marks everything up to `newest` as read. Callers must check requireAdmin() first. */
export async function markRead(newest: number): Promise<boolean> {
  const { error } = await createAdminClient()
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .lte("id", newest)
    .is("read_at", null);
  return !error;
}
