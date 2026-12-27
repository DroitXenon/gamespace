import { beforeEach, expect, it, vi } from "vitest";

const MEMBER = "11111111-1111-4111-8111-111111111111";
// A stand-in for Supabase: one account, and whether a visitor was logged in.
const fake = vi.hoisted(() => ({ password: "", loggedIn: false, saveFails: false }));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
}));
vi.mock("@/lib/settings", () => ({ inviteCode: vi.fn(), signupsOpen: vi.fn() }));
vi.mock("@/lib/guesses", () => ({
  pinGuesses: { key: (id: string) => id, max: 5 },
  inviteGuesses: { key: "invite", max: 10 },
  guessBlocked: async () => null,
  clearGuesses: async () => {},
}));
vi.mock("@/lib/supabase/env", () => ({ isSupabaseConfigured: true }));
vi.mock("@/lib/supabase/server", () => {
  const client = (keeps: boolean) => ({
    auth: {
      signInWithPassword: async ({ password }: { password: string }) => {
        if (password !== fake.password) return { error: { code: "invalid_credentials" } };
        if (keeps) fake.loggedIn = true;
        return { error: null };
      },
    },
  });
  return {
    createUserClient: async () => client(true),
    createCheckClient: () => client(false),
    createAdminClient: () => ({
      auth: {
        admin: {
          getUserById: async () => ({ data: { user: { email: "a@b.invalid" } } }),
          updateUserById: async (_: string, { password }: { password: string }) => {
            if (fake.saveFails) return { error: { message: "no" } };
            fake.password = password;
            return { error: null };
          },
        },
      },
    }),
  };
});

import { memberPassword } from "@/lib/members";
import { chooseFirstPin, logIn } from "./actions";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  Object.entries({ member: MEMBER, ...fields }).forEach(([key, value]) => data.set(key, value));
  return data;
};
const choose = (newPin: string, repeatPin = newPin) =>
  chooseFirstPin(null, form({ newPin, repeatPin }));

beforeEach(() => {
  vi.stubEnv("PIN_SECRET", "test");
  Object.assign(fake, {
    password: memberPassword(MEMBER, "000000"),
    loggedIn: false,
    saveFails: false,
  });
});

it("asks for a new PIN after the starter one, and logs nobody in", async () => {
  expect(await logIn(null, form({ pin: "000000" }))).toEqual({ choosePin: true });
  expect(fake.loggedIn).toBe(false);
});

it("saves the new PIN and logs in, and the starter one stops working", async () => {
  await expect(choose("482915")).rejects.toThrow("redirect /");
  expect(fake).toMatchObject({ password: memberPassword(MEMBER, "482915"), loggedIn: true });
  expect(await logIn(null, form({ pin: "000000" }))).toEqual({ error: "That PIN isn't right." });
});

it("refuses the starter PIN, easy ones and two that differ", async () => {
  expect((await choose("000000"))?.error).toMatch(/starter/);
  expect((await choose("123456"))?.error).toMatch(/easy/);
  expect((await choose("482915", "482916"))?.error).toMatch(/match/);
  expect(fake).toMatchObject({ password: memberPassword(MEMBER, "000000"), loggedIn: false });
});

it("never changes the PIN of a member who already has their own", async () => {
  fake.password = memberPassword(MEMBER, "730164");
  expect((await choose("482915"))?.error).toMatch(/already changed/);
  expect(fake).toMatchObject({ password: memberPassword(MEMBER, "730164"), loggedIn: false });
});

it("logs nobody in when the new PIN could not be saved", async () => {
  fake.saveFails = true;
  expect((await choose("482915"))?.error).toMatch(/Could not save/);
  expect(fake.loggedIn).toBe(false);
});

it("logs in as before with a PIN of their own", async () => {
  fake.password = memberPassword(MEMBER, "730164");
  await expect(logIn(null, form({ pin: "730164" }))).rejects.toThrow("redirect /");
  expect(fake.loggedIn).toBe(true);
});

it("logs the test account in with 000000, and never changes its PIN", async () => {
  const member = "fe59afd4-0716-4b47-9973-3711264009df";
  const password = memberPassword(member, "000000");
  fake.password = password;
  const changed = await chooseFirstPin(
    null,
    form({ member, newPin: "482915", repeatPin: "482915" }),
  );
  expect(changed?.error).toMatch(/test account/);
  expect(fake).toMatchObject({ password, loggedIn: false });
  await expect(logIn(null, form({ member, pin: "000000" }))).rejects.toThrow("redirect /");
  expect(fake.loggedIn).toBe(true);
});
