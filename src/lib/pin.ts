import { createHmac } from "node:crypto";

// Also loaded by scripts/set-pin.mjs, so keep this file free of other imports.

/** What the host gives new members. It never logs anyone in: it only lets them choose their own. */
export const STARTER = "000000";
const RUNS = "0123456789 9876543210";

export function pinProblem(pin: string): string | null {
  if (!/^[0-9]{6}$/.test(pin)) return "Use a PIN of exactly 6 digits.";
  if (pin === STARTER) return null;
  if (/^(.)\1*$/.test(pin) || RUNS.includes(pin)) {
    return "That PIN is too easy to guess. Avoid repeats and runs like 123456.";
  }
  return null;
}

/** For a PIN a member chooses for themselves, which cannot be the one everybody knows. */
export function ownPinProblem(pin: string): string | null {
  return pin === STARTER ? "That's the starter PIN. Choose one only you know." : pinProblem(pin);
}

/**
 * The Supabase password behind a member's PIN. Anyone can call Supabase's login directly, so the
 * PIN itself must never be the password: only a server holding PIN_SECRET can turn one into the other.
 */
export function pinPassword(memberId: string, pin: string, secret: string) {
  return createHmac("sha256", secret).update(`${memberId}:${pin}`).digest("base64url");
}
