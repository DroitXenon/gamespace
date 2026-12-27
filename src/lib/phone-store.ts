import "server-only";
import { sendNotification, WebPushError } from "web-push";
import { parsePhone, type Phone } from "./phone";
import { createAdminClient } from "./supabase/server";

/** One row in `site_settings`: only one iPhone gets alerts, the last one that turned them on. */
const KEY = "notifications.iphone";
const DAY_SECONDS = 24 * 60 * 60;

export type Alert = {
  title: string;
  body: string;
  /** A newer alert with the same tag takes the place of the older one. */
  tag?: string;
};

/** Undefined until the keys are set, and then nothing offers or sends alerts. */
export const alertsKey = () =>
  (process.env.VAPID_PRIVATE_KEY && process.env.VAPID_PUBLIC_KEY) || undefined;

/** The admin's iPhone, and which member it belongs to. */
export async function savedPhone(): Promise<{ phone: Phone; memberId: string } | null> {
  const { data, error } = await createAdminClient()
    .from("site_settings")
    .select("value")
    .eq("key", KEY)
    .maybeSingle();
  if (error) throw new Error(`Could not load the phone: ${error.message}`);
  const phone = parsePhone(data?.value);
  const memberId = data?.value?.memberId;
  return phone && typeof memberId === "string" ? { phone, memberId } : null;
}

/** Callers must check requireAdmin() first. */
export async function savePhone(phone: Phone, memberId: string): Promise<boolean> {
  const { error } = await createAdminClient()
    .from("site_settings")
    .upsert({ key: KEY, value: { ...phone, memberId }, updated_at: new Date().toISOString() });
  return !error;
}

/** Callers must check requireAdmin() first. */
export async function forgetPhone(): Promise<boolean> {
  const { error } = await createAdminClient().from("site_settings").delete().eq("key", KEY);
  return !error;
}

/** Returns whether Apple took it. */
export async function sendAlert(phone: Phone, alert: Alert): Promise<boolean> {
  const publicKey = alertsKey();
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return false;
  try {
    await sendNotification(phone, JSON.stringify(alert), {
      // Tells Apple whose alerts these are.
      vapidDetails: { subject: "https://game.droitxenon.com", publicKey, privateKey },
      TTL: DAY_SECONDS,
      urgency: "high",
      timeout: 5000,
    });
    return true;
  } catch (error) {
    const status = error instanceof WebPushError ? error.statusCode : undefined;
    console.error("Could not send an alert:", status ?? error);
    // The phone turned alerts off or removed the app.
    if (status === 404 || status === 410) await forgetPhone();
    return false;
  }
}
