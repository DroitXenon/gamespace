// Sets a member's PIN when they forgot it, or have none yet: npm run set-pin -- "Name"
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";
import { FIXED_PIN, hasFixedPin, pinPassword, pinProblem } from "../src/lib/pin.ts";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const name = process.argv[2]?.trim();
if (!name) fail('Usage: npm run set-pin -- "Name"');
const { NEXT_PUBLIC_SUPABASE_URL: url, PIN_SECRET: pinSecret } = process.env;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !pinSecret) fail("Fill in .env.local first. See .env.example.");

const admin = createClient(url, key, { auth: { persistSession: false } });
const { data: profiles, error } = await admin.from("profiles").select("id, display_name");
if (error) fail(error.message);
const member = profiles.find((p) => p.display_name.toLowerCase() === name.toLowerCase());
if (!member) fail(`No member is called ${name}.`);
if (hasFixedPin(member.id)) fail(FIXED_PIN);

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const pin = (await prompt.question(`New 6-digit PIN for ${member.display_name}: `)).trim();
prompt.close();
const problem = pinProblem(pin);
if (problem) fail(problem);

const { error: updateError } = await admin.auth.admin.updateUserById(member.id, {
  password: pinPassword(member.id, pin, pinSecret),
});
if (updateError) fail(updateError.message);
await admin.from("guess_limits").delete().eq("key", `pin:${member.id}`);
console.log(`PIN set for ${member.display_name}.`);
