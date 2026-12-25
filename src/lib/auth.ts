import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isHostEmail } from "./host";
import { isSupabaseConfigured } from "./supabase/env";
import { createUserClient } from "./supabase/server";

export type Member = { id: string; displayName: string };

/** The signed-in member, or null. Accounts without a profile are not members. */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createUserClient();
  const { data: auth } = await supabase.auth.getClaims();
  const id = auth?.claims.sub;
  if (!id) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load profile: ${error.message}`);
  return data ? { id: data.id, displayName: data.display_name } : null;
});

/** Call in every protected page and action; layouts alone do not protect pages. */
export async function requireMember(): Promise<Member> {
  const member = await getMember();
  if (!member) redirect("/login");
  return member;
}

/** Whether the signed-in account may open games. Set by HOST_EMAIL. */
export async function canOpenGames(): Promise<boolean> {
  if (!(await getMember())) return false;
  const supabase = await createUserClient();
  const { data } = await supabase.auth.getClaims();
  return isHostEmail(data?.claims.email, process.env.HOST_EMAIL);
}
