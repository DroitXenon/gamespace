/** Where the admin's iPhone receives alerts. The keys encrypt them, so Apple cannot read them. */
export type Phone = { endpoint: string; keys: { p256dh: string; auth: string } };

const KEY = /^[\w-]{16,200}$/;

/** What an iPhone hands over when alerts are turned on, or null if it is not that. */
export function parsePhone(value: unknown): Phone | null {
  const { endpoint, keys } = (value ?? {}) as Partial<Phone>;
  if (typeof endpoint !== "string" || endpoint.length > 1000 || !URL.canParse(endpoint)) return null;
  // The server sends requests to this address, so it has to be Apple's.
  const { protocol, host } = new URL(endpoint);
  if (protocol !== "https:" || !host.endsWith(".push.apple.com")) return null;
  if (typeof keys?.p256dh !== "string" || typeof keys.auth !== "string") return null;
  if (!KEY.test(keys.p256dh) || !KEY.test(keys.auth)) return null;
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}
