import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Lets someone open the onboard page: they gave the starter PIN of `memberId`, or the invite code,
 * in which case `memberId` is the id their new account will get.
 */
export type Ticket = { kind: "starter" | "invite"; memberId: string };

export const TICKET_SECONDS = 60 * 60;

function sign(body: string) {
  const secret = process.env.PIN_SECRET;
  if (!secret) throw new Error("PIN_SECRET is not set.");
  return createHmac("sha256", secret).update(`onboard:${body}`).digest("base64url");
}

export function writeTicket({ kind, memberId }: Ticket, now = Date.now()) {
  const body = `${kind}.${memberId}.${now + TICKET_SECONDS * 1000}`;
  return `${body}.${sign(body)}`;
}

/** The ticket, or null if it is missing, too old or not written by this site. */
export function readTicket(value: string | undefined, now = Date.now()): Ticket | null {
  const [kind, memberId, expires, signature, ...rest] = value?.split(".") ?? [];
  if (!signature || rest.length > 0) return null;
  const given = Buffer.from(signature);
  const wanted = Buffer.from(sign(`${kind}.${memberId}.${expires}`));
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  if (!(Number(expires) > now) || (kind !== "starter" && kind !== "invite")) return null;
  return { kind, memberId };
}
