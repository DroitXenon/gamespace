import { createHmac } from "node:crypto";

// Also loaded by scripts/set-pin.mjs, so keep this file free of other imports.

/** What the host gives new members. It only lets them choose their own, except for the test account. */
export const STARTER = "000000";

/**
 * The Guest account, for testing. It works like any other, except that STARTER is its PIN for good:
 * it logs in with it, and nobody can change it. Found by id, because names can change.
 */
const TEST_MEMBER = "fe59afd4-0716-4b47-9973-3711264009df";
export const hasFixedPin = (memberId: string) => memberId === TEST_MEMBER;
export const FIXED_PIN = `This is the test account, so its PIN is always ${STARTER}.`;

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
