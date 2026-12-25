import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** An unset invite code rejects everyone, so a misconfigured site stays closed. */
export function inviteMatches(given: string, expected: string | undefined) {
  if (!expected) return false;
  return timingSafeEqual(digest(given.trim()), digest(expected));
}

export function parseCredentials(form: FormData) {
  return {
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: String(form.get("password") ?? ""),
  };
}

export function parseSignup(form: FormData) {
  const values = {
    ...parseCredentials(form),
    displayName: String(form.get("displayName") ?? "").trim(),
    invite: String(form.get("invite") ?? ""),
  };
  let error: string | null = null;
  if (!values.displayName || values.displayName.length > 30) {
    error = "Enter a name of 1 to 30 characters.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    error = "Enter a valid email address.";
  } else if (values.password.length < 8) {
    error = "Use a password of at least 8 characters.";
  }
  return { values, error };
}
