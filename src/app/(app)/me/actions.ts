"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { AVATAR_BUCKET, AVATAR_MAX_BYTES, isJpeg } from "@/lib/avatar";
import type { FormState } from "@/lib/form-state";
import { deleteAccount, memberPassword, setAvatar, signInWithPin, WRONG_PIN } from "@/lib/members";
import { pinProblem } from "@/lib/pin";
import { NAME_TAKEN, parseName } from "@/lib/signup";
import { createAdminClient, createUserClient } from "@/lib/supabase/server";

export async function changeName(_: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const { name, error: invalid } = parseName(form);
  if (invalid) return { error: invalid };
  const supabase = await createUserClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: name })
    .eq("id", member.id);
  if (error) {
    return { error: error.code === "23505" ? NAME_TAKEN : "Could not save your name. Try again." };
  }
  revalidatePath("/", "layout");
  return { saved: "Name saved." };
}

export async function changePin(_: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const newPin = String(form.get("newPin") ?? "");
  const invalid = pinProblem(newPin);
  if (invalid) return { error: invalid };
  const wrong = await signInWithPin(member.id, String(form.get("currentPin") ?? ""));
  if (wrong) return { error: wrong === WRONG_PIN ? "Your current PIN isn't right." : wrong };

  const { error } = await createAdminClient().auth.admin.updateUserById(member.id, {
    password: memberPassword(member.id, newPin),
  });
  if (error) return { error: "Could not change your PIN. Try again." };
  // Changing a password can end every session, so start a new one here and end the rest.
  await signInWithPin(member.id, newPin);
  const supabase = await createUserClient();
  await supabase.auth.signOut({ scope: "others" });
  return { saved: "PIN changed. Other devices will be logged out soon." };
}

export async function savePicture(picture: Blob): Promise<FormState> {
  const member = await requireMember();
  const failed = { error: "Could not save your picture. Try again." };
  if (!(picture instanceof Blob) || picture.size > AVATAR_MAX_BYTES) return failed;
  const bytes = new Uint8Array(await picture.arrayBuffer());
  if (!isJpeg(bytes)) return failed;

  // A new path each time, so browsers never show a stored copy of the old picture.
  const path = `${member.id}/${randomUUID()}.jpg`;
  const bucket = createAdminClient().storage.from(AVATAR_BUCKET);
  const { error } = await bucket.upload(path, bytes, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
  });
  if (error) return failed;
  if (await setAvatar(member.id, path)) {
    revalidatePath("/", "layout");
    return { saved: "Picture saved." };
  }
  await bucket.remove([path]);
  return failed;
}

export async function removePicture(): Promise<FormState> {
  const member = await requireMember();
  if (!(await setAvatar(member.id, null))) {
    return { error: "Could not remove your picture. Try again." };
  }
  revalidatePath("/", "layout");
  return { saved: "Picture removed." };
}

/** Deletes the account. The database removes everything the member added along with it. */
export async function deleteProfile(_: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const wrong = await signInWithPin(member.id, String(form.get("deletePin") ?? ""));
  if (wrong) return { error: wrong };

  if (!(await deleteAccount(member.id))) {
    return { error: "Could not delete your profile. Try again." };
  }

  const supabase = await createUserClient();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/login");
}
