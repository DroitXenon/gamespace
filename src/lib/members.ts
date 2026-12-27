import "server-only";
import { randomUUID } from "node:crypto";
import { AVATAR_BUCKET, AVATAR_MAX_BYTES, avatarUrl, isJpeg } from "./avatar";
import { clearGuesses, guessBlocked, pinGuesses } from "./guesses";
import { pinPassword, STARTER } from "./pin";
import { NAME_TAKEN } from "./signup";
import { createAdminClient, createCheckClient, createUserClient } from "./supabase/server";
import { isTestMember } from "./test-members";

export const WRONG_PIN = "That PIN isn't right.";
export const NO_PICTURE = "Could not save your picture. Try again, or go on without it.";
const FAILED = "Could not create the account. Try again in a moment.";

export type LoginChoice = { id: string; name: string; avatarUrl: string | null };

/** Everyone who can log in. The login page shows this to people who are not signed in. */
export const listLoginChoices = async () =>
  (await listMembers()).filter(({ id }) => !isTestMember(id));

/** Every account, test accounts included. For the admin panel. */
export async function listMembers(): Promise<LoginChoice[]> {
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id, display_name, avatar")
    .order("display_name");
  if (error) throw new Error(`Could not load members: ${error.message}`);
  return data.map((p) => ({ id: p.id, name: p.display_name, avatarUrl: avatarUrl(p.avatar) }));
}

export function memberPassword(memberId: string, pin: string) {
  const secret = process.env.PIN_SECRET;
  if (!secret) throw new Error("PIN_SECRET is not set.");
  return pinPassword(memberId, pin, secret);
}

/** Signs the visitor in as this member if the PIN is right. Returns what went wrong, or null. */
export const signInWithPin = (memberId: string, pin: string) =>
  tryPin(memberId, pin, createUserClient);

/** Whether this member still has the starter PIN. Logs nobody in. Returns what went wrong, or null. */
export const checkStarterPin = (memberId: string) =>
  tryPin(memberId, STARTER, async () => createCheckClient());

async function tryPin(
  memberId: string,
  pin: string,
  connect: () => ReturnType<typeof createUserClient>,
): Promise<string | null> {
  if (!/^[0-9]{6}$/.test(pin)) return "Enter your 6-digit PIN.";
  const { data } = await createAdminClient().auth.admin.getUserById(memberId);
  const email = data.user?.email;
  if (!email) return "Could not find that account. Reload the page and try again.";

  const key = pinGuesses.key(memberId);
  const blocked = await guessBlocked(key, pinGuesses.max);
  if (blocked) return blocked;

  const supabase = await connect();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: memberPassword(memberId, pin),
  });
  if (error) {
    return error.code === "invalid_credentials"
      ? WRONG_PIN
      : "Could not check your PIN. Try again in a moment.";
  }
  await clearGuesses(key);
  return null;
}

/** Returns whether it was saved. Check `pinProblem()` or `ownPinProblem()` first. */
export async function setPin(memberId: string, pin: string): Promise<boolean> {
  const { error } = await createAdminClient().auth.admin.updateUserById(memberId, {
    password: memberPassword(memberId, pin),
  });
  return !error;
}

/** Makes an account and its profile, or neither. Returns what went wrong, or null. */
export async function createMember(details: {
  memberId: string;
  name: string;
  pin: string;
  picture?: unknown;
}): Promise<string | null> {
  const { memberId, name, pin, picture } = details;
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

/** Stores a picture without showing it yet. Returns its path, or null if it could not be stored. */
async function uploadPicture(memberId: string, picture: unknown): Promise<string | null> {
  if (!(picture instanceof Blob) || picture.size > AVATAR_MAX_BYTES) return null;
  const bytes = new Uint8Array(await picture.arrayBuffer());
  if (!isJpeg(bytes)) return null;
  // A new path each time, so browsers never show a stored copy of the old picture.
  const path = `${memberId}/${randomUUID()}.jpg`;
  const { error } = await createAdminClient()
    .storage.from(AVATAR_BUCKET)
    .upload(path, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
  return error ? null : path;
}

/** Deletes a stored picture that no profile ended up using. */
async function dropPicture(path: string) {
  await createAdminClient().storage.from(AVATAR_BUCKET).remove([path]);
}

/** Points the profile at a new picture, or none, and deletes the old file. */
export async function setAvatar(memberId: string, path: string | null): Promise<boolean> {
  const admin = createAdminClient();
  const { data: old, error: readError } = await admin
    .from("profiles")
    .select("avatar")
    .eq("id", memberId)
    .single();
  if (readError) return false;
  const { error } = await admin.from("profiles").update({ avatar: path }).eq("id", memberId);
  if (error) return false;
  if (old.avatar) await admin.storage.from(AVATAR_BUCKET).remove([old.avatar]);
  return true;
}

/** Stores a picture and shows it. Returns whether it worked; if not, the old one stays. */
export async function changePicture(memberId: string, picture: unknown): Promise<boolean> {
  const path = await uploadPicture(memberId, picture);
  if (!path) return false;
  if (await setAvatar(memberId, path)) return true;
  await dropPicture(path);
  return false;
}

/** Deletes the account. The database removes everything the member added along with it. */
export async function deleteAccount(memberId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data: profile, error: readError } = await admin
    .from("profiles")
    .select("avatar")
    .eq("id", memberId)
    .single();
  if (readError) return false;
  const { error } = await admin.auth.admin.deleteUser(memberId);
  if (error) return false;
  if (profile.avatar) await admin.storage.from(AVATAR_BUCKET).remove([profile.avatar]);
  return true;
}
