import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { avatarUrl } from "./avatar";
import { isHostEmail } from "./host";
import { askedNight, NIGHT_HEADER, withNight } from "./night-invite";
import { isGameOpen } from "./settings";
import { isSupabaseConfigured } from "./supabase/env";
import { createUserClient } from "./supabase/server";

export type Member = { id: string; displayName: string; avatarUrl: string | null };

/** The signed-in member, or null. Accounts without a profile are not members. */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createUserClient();
  const { data: auth } = await supabase.auth.getClaims();
  const id = auth?.claims.sub;
  if (!id) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load profile: ${error.message}`);
  if (!data) return null;
  return { id: data.id, displayName: data.display_name, avatarUrl: avatarUrl(data.avatar) };
});

/**
 * Call in every protected page and action; layouts alone do not protect pages. Logging in leads
 * back to the invitation someone came for.
 */
export async function requireMember(): Promise<Member> {
  const member = await getMember();
  if (!member) redirect(withNight("/login", askedNight((await headers()).get(NIGHT_HEADER))));
  return member;
}

/** Whether the signed-in account runs the site. Set by HOST_EMAIL, never by a name, which members can change. */
export const isAdmin = cache(async (): Promise<boolean> => {
  if (!(await getMember())) return false;
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getClaims();
  return isHostEmail(data?.claims.email, process.env.HOST_EMAIL);
});

/** Call in every admin page and action. Everyone else sees a page that does not exist. */
export async function requireAdmin(): Promise<Member> {
  const member = await requireMember();
  if (!(await isAdmin())) notFound();
  return member;
}

/** Like requireMember(), for one game's pages. While a game is closed only the admin gets in. */
export async function requireGame(slug: string): Promise<Member> {
  const member = await requireMember();
  if (!(await isGameOpen(slug)) && !(await isAdmin())) redirect("/");
  return member;
}
