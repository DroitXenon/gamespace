"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import { clearGuesses, guessBlocked, inviteGuesses } from "@/lib/guesses";
import {
  checkStarterPin,
  dropPicture,
  memberPassword,
  setAvatar,
  setPin,
  signInWithPin,
  uploadPicture,
  WRONG_PIN,
} from "@/lib/members";
import { afterLogin, askedNight, withNight } from "@/lib/night-invite";
import { notifyAdmin } from "@/lib/notification-store";
import { allowOnboarding, endOnboarding, onboardTicket } from "@/lib/onboard";
import { FIXED_PIN, hasFixedPin, ownPinProblem, STARTER } from "@/lib/pin";
import { inviteCode, signupsOpen } from "@/lib/settings";
import { inviteMatches, NAME_TAKEN, parseName } from "@/lib/signup";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createAdminClient, createUserClient } from "@/lib/supabase/server";

const NOT_READY = { error: "Accounts are not set up on this site yet." };
const CLOSED = "New accounts are closed for now.";
const FAILED = "Could not create the account. Try again in a moment.";
const NO_PICTURE = "Could not save your picture. Try again, or go on without it.";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const memberId = String(form.get("member") ?? "");
  if (!UUID.test(memberId)) return { error: "Choose your name first." };
  const pin = String(form.get("pin") ?? "");
  if (pin === STARTER && !hasFixedPin(memberId)) {
    const wrong = await checkStarterPin(memberId);
    if (wrong) return { error: wrong };
    await allowOnboarding({ kind: "starter", memberId });
    redirect(withNight("/onboard", askedNight(form.get("night"))));
  }
  const problem = await signInWithPin(memberId, pin);
  if (problem) return { error: problem };
  await notifyAdmin({ kind: "login", memberId });
  redirect(afterLogin(form.get("night")));
}

/** The first step of creating an account. The onboard page asks for the rest. */
export async function checkInvite(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  if (!(await signupsOpen())) return { error: CLOSED };
  const blocked = await guessBlocked(inviteGuesses.key, inviteGuesses.max);
  if (blocked) return { error: blocked };
  if (!inviteMatches(String(form.get("invite") ?? ""), await inviteCode())) {
    return { error: "That invite code isn't right." };
  }
  await clearGuesses(inviteGuesses.key);
  await allowOnboarding({ kind: "invite", memberId: randomUUID() });
  redirect(withNight("/onboard", askedNight(form.get("night"))));
}

/** Saves the picture, name and PIN from the onboard page, then logs in. */
export async function finishOnboarding(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return NOT_READY;
  const ticket = await onboardTicket();
  if (!ticket) return { error: "This page was open for too long. Go to Log in and start again." };
  const { name, error: badName } = parseName(form);
  if (badName) return { error: badName };
  const pin = String(form.get("newPin") ?? "");
  const badPin = ownPinProblem(pin);
  if (badPin) return { error: badPin };
  if (pin !== String(form.get("repeatPin") ?? "")) return { error: "Those two PINs don't match." };

  const { kind, memberId } = ticket;
  const details = { memberId, name, pin, picture: form.get("picture") };
  const problem = await (kind === "starter" ? replaceStarter(details) : createAccount(details));
  if (problem) return { error: problem };

  await endOnboarding();
  if (kind === "starter") await notifyAdmin({ kind: "pin", memberId });
  const night = form.get("night");
  // Their PIN is saved by now, so if this fails they can simply log in with it.
  if (await signInWithPin(memberId, pin)) redirect(withNight("/login", askedNight(night)));
  await notifyAdmin({ kind: "login", memberId });
  redirect(afterLogin(night));
}

type Details = { memberId: string; name: string; pin: string; picture: unknown };

/** For a member the host added. Changes nothing for one who already has a PIN of their own. */
async function replaceStarter({ memberId, name, pin, picture }: Details): Promise<string | null> {
  if (hasFixedPin(memberId)) return FIXED_PIN;
  const wrong = await checkStarterPin(memberId);
  if (wrong) {
    return wrong === WRONG_PIN ? "This PIN was already changed. Go to Log in and use it." : wrong;
  }
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ display_name: name })
    .eq("id", memberId);
  if (error) return error.code === "23505" ? NAME_TAKEN : "Could not save your name. Try again.";
  if (picture) {
    const path = await uploadPicture(memberId, picture);
    if (!path) return NO_PICTURE;
    if (!(await setAvatar(memberId, path))) {
      await dropPicture(path);
      return NO_PICTURE;
    }
  }
  // Last, because the starter PIN is what lets them try again if something above fails.
  return (await setPin(memberId, pin)) ? null : "Could not save your PIN. Try again.";
}

async function createAccount({ memberId, name, pin, picture }: Details): Promise<string | null> {
  if (!(await signupsOpen())) return CLOSED;
  // Supabase needs an email to log in with. Members never see this one, and nothing is sent to it.
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    id: memberId,
    email: `${memberId}@members.gamespace.invalid`,
    password: memberPassword(memberId, pin),
    email_confirm: true,
  });
  if (error) {
    console.error("Could not create user:", error.message);
    return FAILED;
  }
  const avatar = picture ? await uploadPicture(memberId, picture) : null;
  if (picture && !avatar) {
    await admin.auth.admin.deleteUser(memberId);
    return NO_PICTURE;
  }
  const { error: profileError } = await admin
    .from("profiles")
    .insert({ id: memberId, display_name: name, avatar });
  if (!profileError) return null;
  await admin.auth.admin.deleteUser(memberId);
  if (avatar) await dropPicture(avatar);
  return profileError.code === "23505" ? NAME_TAKEN : FAILED;
}

export async function logOut() {
  if (isSupabaseConfigured) {
    const supabase = await createUserClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/login");
}
