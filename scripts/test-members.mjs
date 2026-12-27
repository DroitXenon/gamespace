// Creates the accounts Test 1 to Test 5, or repairs their login: npm run test-members
// Run it only once the live site has the code that hides them, because they share its database.
import { createClient } from "@supabase/supabase-js";
import { pinPassword } from "../src/lib/pin.ts";
import { TEST_MEMBERS, TEST_PIN } from "../src/lib/test-members.ts";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const { NEXT_PUBLIC_SUPABASE_URL: url, PIN_SECRET: pinSecret } = process.env;
const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !pinSecret) fail("Fill in .env.local first. See .env.example.");
const admin = createClient(url, key, { auth: { persistSession: false } });

for (const { id, name } of TEST_MEMBERS) {
  const password = pinPassword(id, TEST_PIN, pinSecret);
  const { data: found, error: findError } = await admin.auth.admin.getUserById(id);
  if (findError && findError.code !== "user_not_found") fail(`${name}: ${findError.message}`);
  const { error } = found?.user
    ? await admin.auth.admin.updateUserById(id, { password })
    : await admin.auth.admin.createUser({
        id,
        email: `${id}@members.gamespace.invalid`,
        password,
        email_confirm: true,
      });
  if (error) fail(`${name}: ${error.message}`);
  // Leaves the profile alone if there is one, so a changed name or picture stays.
  const { error: profileError } = await admin
    .from("profiles")
    .upsert({ id, display_name: name }, { onConflict: "id", ignoreDuplicates: true });
  if (profileError) fail(`${name}: ${profileError.message}`);
  console.log(`${name} ${found?.user ? "was already there" : "created"}.`);
}
