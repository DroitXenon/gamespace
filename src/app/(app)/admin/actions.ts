"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findGame } from "@/games/registry";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { clearGuesses, inviteGuesses, pinGuesses } from "@/lib/guesses";
import { changePicture, createMember, deleteAccount, memberPassword, setAvatar } from "@/lib/members";
import { markRead } from "@/lib/notification-store";
import { parsePhone } from "@/lib/phone";
import { forgetPhone, savePhone, sendAlert } from "@/lib/phone-store";
import { FIXED_PIN, hasFixedPin, pinProblem, STARTER } from "@/lib/pin";
import { saveGameOpen, saveInviteCode, saveSignups } from "@/lib/settings";
import { NAME_TAKEN, parseName } from "@/lib/signup";
import { createAdminClient } from "@/lib/supabase/server";

// Every action here checks requireAdmin() itself: a browser can call any of them directly.

const refresh = () => revalidatePath("/", "layout");
const USE_OWN_PAGE = { error: "Use your own page for that." };

export async function setGameOpen(slug: string, open: boolean): Promise<FormState> {
  await requireAdmin();
  const game = findGame(slug);
  if (!game) return { error: "That game doesn't exist." };
  const reply = await saveGameOpen(game.slug, open === true);
  refresh();
  return reply;
}

export async function setSignups(open: boolean): Promise<FormState> {
  await requireAdmin();
  const reply = await saveSignups(open === true);
  refresh();
  return reply;
}

export async function setInviteCode(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const code = String(form.get("inviteCode") ?? "").trim();
  if (code.length < 6 || code.length > 60) return { error: "Use a code of 6 to 60 characters." };
  const reply = await saveInviteCode(code);
  if (reply?.saved) await clearGuesses(inviteGuesses.key);
  refresh();
  return reply;
}

/** They get the starter PIN, so logging in for the first time asks them for their own. */
export async function addMember(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { name, error: invalid } = parseName(form);
  if (invalid) return { error: invalid };
  const problem = await createMember({ memberId: randomUUID(), name, pin: STARTER });
  if (problem) return { error: problem };
  refresh();
  return { saved: `${name} can now log in with ${STARTER}.` };
}

export async function renameMember(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { name, error: invalid } = parseName(form);
  if (invalid) return { error: invalid };
  const { data, error } = await createAdminClient()
    .from("profiles")
    .update({ display_name: name })
    .eq("id", id)
    .select("id");
  if (error?.code === "23505") return { error: NAME_TAKEN };
  if (error || data.length === 0) return { error: "Could not save the name. Try again." };
  refresh();
  return { saved: "Name saved." };
}

export async function resetPin(id: string, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  if (id === admin.id) return USE_OWN_PAGE;
  if (hasFixedPin(id)) return { error: FIXED_PIN };
  const pin = String(form.get("newPin") ?? "");
  const invalid = pinProblem(pin);
  if (invalid) return { error: invalid };
  const { error } = await createAdminClient().auth.admin.updateUserById(id, {
    password: memberPassword(id, pin),
  });
  if (error) return { error: "Could not set the PIN. Try again." };
  // They may be locked out from guessing the old one.
  await clearGuesses(pinGuesses.key(id));
  return { saved: "PIN set. Tell them the new one." };
}

export async function saveMemberPicture(id: string, picture: Blob): Promise<FormState> {
  await requireAdmin();
  if (!(await changePicture(id, picture))) {
    return { error: "Could not save the picture. Try again." };
  }
  refresh();
  return { saved: "Picture saved." };
}

export async function removeMemberPicture(id: string): Promise<FormState> {
  await requireAdmin();
  if (!(await setAvatar(id, null))) return { error: "Could not remove the picture. Try again." };
  refresh();
  return { saved: "Picture removed." };
}

/** `newest` is the last one the admin has seen, so one that arrives meanwhile stays new. */
export async function markNotificationsRead(newest: number): Promise<FormState> {
  await requireAdmin();
  if (!Number.isSafeInteger(newest) || !(await markRead(newest))) {
    return { error: "Could not mark them as read." };
  }
  refresh();
  return null;
}

/** Sends a first alert, and only saves the iPhone if Apple takes it. */
export async function turnOnAlerts(subscription: unknown): Promise<FormState> {
  const admin = await requireAdmin();
  const phone = parsePhone(subscription);
  if (!phone) return { error: "This only works on an iPhone." };
  const hello = { title: "Notifications are on", body: "You'll hear about game nights here." };
  if (!(await sendAlert(phone, hello))) return { error: "Apple refused the test notification." };
  if (!(await savePhone(phone, admin.id))) return { error: "Could not save that. Try again." };
  refresh();
  return null;
}

export async function turnOffAlerts(): Promise<FormState> {
  await requireAdmin();
  if (!(await forgetPhone())) return { error: "Could not turn them off. Try again." };
  refresh();
  return null;
}

export async function deleteMember(id: string): Promise<FormState> {
  const admin = await requireAdmin();
  if (id === admin.id) return USE_OWN_PAGE;
  if (!(await deleteAccount(id))) return { error: "Could not delete the account. Try again." };
  refresh();
  redirect("/admin");
}
