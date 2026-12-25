import { createHash, timingSafeEqual } from "node:crypto";
import { pinProblem } from "./pin";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** An unset invite code rejects everyone, so a misconfigured site stays closed. */
export function inviteMatches(given: string, expected: string | undefined) {
  if (!expected) return false;
  return timingSafeEqual(digest(given.trim()), digest(expected));
}

export const NAME_TAKEN = "Someone already uses that name. Choose another.";

export function parseName(form: FormData) {
  const name = String(form.get("displayName") ?? "").trim().replace(/\s+/g, " ");
  const error = !name || name.length > 30 ? "Enter a name of 1 to 30 characters." : null;
  return { name, error };
}

export function parseSignup(form: FormData) {
  const { name, error } = parseName(form);
  const pin = String(form.get("pin") ?? "");
  const invite = String(form.get("invite") ?? "");
  return { values: { name, pin, invite }, error: error ?? pinProblem(pin) };
}
