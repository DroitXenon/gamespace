// NEXT_PUBLIC_ names must be written out in full so Next.js can inline them.
// The fallbacks are the older names some Supabase integrations still set.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && key);

export function supabaseEnv() {
  if (!url || !key) {
    throw new Error("Supabase is not configured. See .env.example.");
  }
  return { url, key };
}
