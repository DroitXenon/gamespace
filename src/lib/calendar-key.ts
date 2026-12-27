import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Proves a calendar link was made for this guest. The calendar file has to open without a login: an
 * app on an iPhone's home screen hands it to Safari, which is not logged in.
 */
function calendarKey(nightId: string, memberId: string) {
  const secret = process.env.PIN_SECRET;
  if (!secret) throw new Error("PIN_SECRET is not set.");
  return createHmac("sha256", secret).update(`calendar:${nightId}:${memberId}`).digest("base64url");
}

export const calendarPath = (nightId: string, memberId: string) =>
  `/invite/${nightId}/calendar?${new URLSearchParams({ guest: memberId, key: calendarKey(nightId, memberId) })}`;

export function keyMatches(nightId: string, memberId: string, key: string) {
  const [given, wanted] = [key, calendarKey(nightId, memberId)].map((text) => Buffer.from(text));
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
