"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import { clearGuesses, guessBlocked, inviteGuesses } from "@/lib/guesses";
import { checkStarterPin, memberPassword, setPin, signInWithPin, WRONG_PIN } from "@/lib/members";
import { afterLogin, askedNight, withNight } from "@/lib/night-invite";
import { FIXED_PIN, hasFixedPin, ownPinProblem, STARTER } from "@/lib/pin";
import { inviteCode, signupsOpen } from "@/lib/settings";
import { inviteMatches, NAME_TAKEN, parseSignup } from "@/lib/signup";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminClient, createUserClient } from "@/lib/supabase/server";

const NOT_READY = { error: "Accounts are not set up on this site yet." };
const FAILED = { error: "Could not create the account. Try again in a moment." };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const memberId = String(form.get("member") ?? "");
  if (!UUID.test(memberId)) return { error: "Choose your name first." };
  const pin = String(form.get("pin") ?? "");
  if (pin === STARTER && !hasFixedPin(memberId)) {
    const wrong = await checkStarterPin(memberId);
    return wrong ? { error: wrong } : { choosePin: true };
  }
  const problem = await signInWithPin(memberId, pin);
  if (problem) return { error: problem };
  redirect(afterLogin(form.get("night")));
}

/** Replaces the starter PIN, then logs in. Does nothing for a member who already has their own. */
export async function chooseFirstPin(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const memberId = String(form.get("member") ?? "");
  if (!UUID.test(memberId)) return { error: "Choose your name first." };
  if (hasFixedPin(memberId)) return { error: FIXED_PIN };
  const pin = String(form.get("newPin") ?? "");
  const invalid = ownPinProblem(pin);
  if (invalid) return { error: invalid };
  if (pin !== String(form.get("repeatPin") ?? "")) return { error: "Those two PINs don't match." };

  const wrong = await checkStarterPin(memberId);
  if (wrong)
    return {
      error:
        wrong === WRONG_PIN ? "This PIN was already changed. Go back and log in with it." : wrong,
    };
  if (!(await setPin(memberId, pin))) return { error: "Could not save your PIN. Try again." };
  if (await signInWithPin(memberId, pin)) {
    return { error: "Your PIN is saved. Go back and log in with it." };
  }
  redirect(afterLogin(form.get("night")));
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  if (!(await signupsOpen())) return { error: "New accounts are closed for now." };
  const { values, error: invalid } = parseSignup(form);
  if (invalid) return { error: invalid };
  const blocked = await guessBlocked(inviteGuesses.key, inviteGuesses.max);
  if (blocked) return { error: blocked };
  if (!inviteMatches(values.invite, await inviteCode())) {
    return { error: "That invite code isn't right." };
  }
  await clearGuesses(inviteGuesses.key);

  // Supabase needs an email to log in with. Members never see this one, and nothing is sent to it.
  const id = randomUUID();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    id,
    email: `${id}@members.gamespace.invalid`,
    password: memberPassword(id, values.pin),
    email_confirm: true,
  });
  if (error) {
    console.error("Could not create user:", error.message);
    return FAILED;
  }
  const { error: profileError } = await admin
    .from("profiles")
    .insert({ id, display_name: values.name });
  if (profileError) {
    await admin.auth.admin.deleteUser(id);
    return profileError.code === "23505" ? { error: NAME_TAKEN } : FAILED;
  }

  const night = form.get("night");
  redirect(
    (await signInWithPin(id, values.pin))
      ? withNight("/login", askedNight(night))
      : afterLogin(night),
  );
}

export async function logOut() {
  if (isSupabaseConfigured) {
    const supabase = await createUserClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/login");
}
