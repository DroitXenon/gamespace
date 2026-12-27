import "server-only";
import { cache } from "react";
import type { FormState } from "./form-state";
import { parsePlaces } from "./nights";
import { createAdminClient } from "./supabase/server";

/** The table from migration 0007 is not there yet, so every setting keeps its default. */
const NO_TABLE = "PGRST205";

const load = cache(async (): Promise<Map<string, unknown>> => {
  const { data, error } = await createAdminClient().from("site_settings").select("key, value");
  if (error?.code === NO_TABLE) return new Map();
  if (error) throw new Error(`Could not load settings: ${error.message}`);
  return new Map(data.map(({ key, value }) => [key, value]));
});

/** An on/off setting. Anything but a saved true or false counts as `initial`. */
export async function isOn(key: string, initial: boolean): Promise<boolean> {
  const value = (await load()).get(key);
  return typeof value === "boolean" ? value : initial;
}

/** Callers must check requireAdmin() first. */
export async function saveSetting(key: string, value: boolean | string): Promise<FormState> {
  const { error } = await createAdminClient()
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  if (!error) return { saved: "Saved." };
  console.error("Could not save setting:", error.message);
  return {
    error:
      error.code === NO_TABLE
        ? "Settings can't be saved until migration 0007 is applied to the database."
        : "Could not save that. Try again.",
  };
}

const openKey = (slug: string) => `${slug}.open`;
export const isGameOpen = (slug: string) => isOn(openKey(slug), true);
export const saveGameOpen = (slug: string, open: boolean) => saveSetting(openKey(slug), open);

const SIGNUPS = "site.signups";
export const signupsOpen = () => isOn(SIGNUPS, true);
export const saveSignups = (open: boolean) => saveSetting(SIGNUPS, open);

const INVITE = "site.invite";
/** The code set in the admin panel, or INVITE_CODE until there is one. */
export async function inviteCode(): Promise<string | undefined> {
  const saved = (await load()).get(INVITE);
  return typeof saved === "string" && saved ? saved : process.env.INVITE_CODE;
}
export const saveInviteCode = (code: string) => saveSetting(INVITE, code);

/**
 * Places the host can pick for a game night, usual one first. They are real addresses and this
 * repo is public, so they live only in the database: never write one in the code or a migration.
 */
export const savedPlaces = async () => parsePlaces((await load()).get("nights.places"));
