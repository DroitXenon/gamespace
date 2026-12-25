"use server";

import { redirect } from "next/navigation";
import { inviteMatches, parseCredentials, parseSignup } from "@/lib/signup";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminClient, createUserClient } from "@/lib/supabase/server";

export type FormState = { error: string } | null;

const NOT_READY = { error: "Accounts are not set up on this site yet." };

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signInWithPassword(parseCredentials(form));
  if (error) {
    return {
      error:
        error.code === "invalid_credentials"
          ? "That email and password don't match."
          : "Could not log in. Try again in a moment.",
    };
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      error: profileError
        ? "Could not load your profile. Try again in a moment."
        : "This account hasn't been invited.",
    };
  }
  redirect("/");
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const { values, error: invalid } = parseSignup(form);
  if (invalid) return { error: invalid };
  if (!inviteMatches(values.invite, process.env.INVITE_CODE)) {
    return { error: "That invite code isn't right." };
  }

  // The invite code vouches for the person, so no confirmation email is sent.
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: values.email,
    password: values.password,
    email_confirm: true,
  });
  if (error) {
    return {
      error:
        error.code === "email_exists"
          ? "That email already has an account. Log in instead."
          : error.code === "weak_password"
            ? "Choose a stronger password."
            : "Could not create the account. Try again in a moment.",
    };
  }
  const { error: profileError } = await admin
    .from("profiles")
    .insert({ id: data.user.id, display_name: values.displayName });
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "Could not create the account. Try again in a moment." };
  }

  const supabase = await createUserClient();
  const { error: loginError } = await supabase.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  });
  redirect(loginError ? "/login" : "/");
}

export async function logOut() {
  if (isSupabaseConfigured) {
    const supabase = await createUserClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/login");
}
