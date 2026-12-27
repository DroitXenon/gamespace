import { beforeEach, expect, it, vi } from "vitest";
import type { Ticket } from "@/lib/onboard-ticket";

const MEMBER = "11111111-1111-4111-8111-111111111111";
// A stand-in for Supabase: one account, and whether a visitor was logged in.
const fake = vi.hoisted(() => ({
  password: "",
  loggedIn: false,
  saveFails: false,
  nameTaken: false,
  ticket: null as Ticket | null,
  profile: null as Record<string, unknown> | null,
  users: [] as string[],
  files: [] as string[],
  told: [] as string[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
}));
vi.mock("@/lib/settings", () => ({
  inviteCode: async () => "friends",
  signupsOpen: vi.fn(async () => true),
}));
vi.mock("@/lib/onboard", () => ({
  allowOnboarding: async (ticket: Ticket) => void (fake.ticket = ticket),
  onboardTicket: async () => fake.ticket,
  endOnboarding: async () => void (fake.ticket = null),
}));
vi.mock("@/lib/guesses", () => ({
  pinGuesses: { key: (id: string) => id, max: 5 },
  inviteGuesses: { key: "invite", max: 10 },
  guessBlocked: async () => null,
  clearGuesses: async () => {},
}));
vi.mock("@/lib/notification-store", () => ({
  notifyAdmin: async ({ kind, memberId }: { kind: string; memberId: string }) =>
    void fake.told.push(`${kind} ${memberId}`),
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
      from: () => {
        const save = (row: Record<string, unknown>) => {
          if (fake.nameTaken && row.display_name) return { error: { code: "23505" } };
          fake.profile = { ...fake.profile, ...row };
          return { error: null };
        };
        return {
          insert: async (row: Record<string, unknown>) => save(row),
          update: (row: Record<string, unknown>) => ({ eq: async () => save(row) }),
          select: () => ({
            eq: () => ({ single: async () => ({ data: fake.profile, error: null }) }),
          }),
        };
      },
      storage: {
        from: () => ({
          upload: async (path: string) => {
            fake.files.push(path);
            return { error: null };
          },
          remove: async (paths: string[]) => {
            fake.files = fake.files.filter((file) => !paths.includes(file));
          },
        }),
      },
      auth: {
        admin: {
          createUser: async ({ id, password }: { id: string; password: string }) => {
            fake.users.push(id);
            fake.password = password;
            return { error: null };
          },
          deleteUser: async (id: string) => {
            fake.users = fake.users.filter((user) => user !== id);
            return { error: null };
          },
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
import { signupsOpen } from "@/lib/settings";
import { checkInvite, finishOnboarding, logIn } from "./actions";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  Object.entries({ member: MEMBER, ...fields }).forEach(([key, value]) => data.set(key, value));
  return data;
};
const finish = (fields: Record<string, string> = {}, picture?: Blob) => {
  const newPin = fields.newPin ?? "482915";
  const data = form({ displayName: "Sam", newPin, repeatPin: newPin, ...fields });
  if (picture) data.set("picture", picture);
  return finishOnboarding(null, data);
};
const choose = (newPin: string, repeatPin = newPin) => finish({ newPin, repeatPin });
const jpeg = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0])]);

beforeEach(() => {
  vi.stubEnv("PIN_SECRET", "test");
  Object.assign(fake, {
    password: memberPassword(MEMBER, "000000"),
    loggedIn: false,
    saveFails: false,
    nameTaken: false,
    ticket: { kind: "starter", memberId: MEMBER },
    profile: { display_name: "Old", avatar: null },
    users: [],
    files: [],
    told: [],
  });
});

it("opens the onboard page after the starter PIN, and logs nobody in", async () => {
  fake.ticket = null;
  await expect(logIn(null, form({ pin: "000000", night: "n1" }))).rejects.toThrow(
    "redirect /onboard?night=n1",
  );
  expect(fake).toMatchObject({ loggedIn: false, ticket: { kind: "starter", memberId: MEMBER } });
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
  fake.ticket = { kind: "starter", memberId: member };
  expect((await choose("482915"))?.error).toMatch(/test account/);
  expect(fake).toMatchObject({ password, loggedIn: false });
  await expect(logIn(null, form({ member, pin: "000000" }))).rejects.toThrow("redirect /");
  expect(fake.loggedIn).toBe(true);
});

it("saves the name and picture of a member with the starter PIN", async () => {
  await expect(finish({ displayName: " New  name " }, jpeg)).rejects.toThrow("redirect /");
  expect(fake.files).toHaveLength(1);
  expect(fake.profile).toMatchObject({ display_name: "New name", avatar: fake.files[0] });
  expect(fake.ticket).toBeNull();
});

it("keeps the starter PIN when the name is taken, so they can try again", async () => {
  fake.nameTaken = true;
  expect((await finish())?.error).toMatch(/already uses/);
  expect(fake.password).toBe(memberPassword(MEMBER, "000000"));
});

it("opens the onboard page for the right invite code only", async () => {
  fake.ticket = null;
  expect((await checkInvite(null, form({ invite: "nope" })))?.error).toMatch(/isn't right/);
  expect(fake.ticket).toBeNull();
  await expect(checkInvite(null, form({ invite: "friends" }))).rejects.toThrow("redirect /onboard");
  expect(fake.ticket).toMatchObject({ kind: "invite" });
  expect(fake.users).toEqual([]);
});

it("creates the account of someone with the invite code, and logs in", async () => {
  Object.assign(fake, { ticket: { kind: "invite", memberId: MEMBER }, profile: null });
  await expect(finish({ night: "n1" }, jpeg)).rejects.toThrow("redirect /invite?night=n1");
  expect(fake.profile).toEqual({ id: MEMBER, display_name: "Sam", avatar: fake.files[0] });
  expect(fake).toMatchObject({ users: [MEMBER], loggedIn: true, ticket: null });
});

it("leaves nothing behind when a new account cannot be made", async () => {
  Object.assign(fake, { ticket: { kind: "invite", memberId: MEMBER }, nameTaken: true });
  expect((await finish({}, jpeg))?.error).toMatch(/already uses/);
  expect(fake).toMatchObject({ users: [], files: [], loggedIn: false });
  expect((await finish({}, new Blob(["not a picture"])))?.error).toMatch(/picture/);
  expect(fake.users).toEqual([]);
  vi.mocked(signupsOpen).mockResolvedValueOnce(false);
  expect((await finish())?.error).toMatch(/closed/);
});

it("does nothing without a ticket", async () => {
  fake.ticket = null;
  expect((await finish())?.error).toMatch(/too long/);
  expect(fake).toMatchObject({ users: [], loggedIn: false });
});

it("tells the admin who logged in or replaced the starter PIN, but not about failed tries", async () => {
  await expect(logIn(null, form({ pin: "000000" }))).rejects.toThrow("redirect /onboard");
  await logIn(null, form({ pin: "482916" }));
  fake.saveFails = true;
  await choose("482915");
  expect(fake.told).toEqual([]);
  fake.saveFails = false;
  await expect(choose("482915")).rejects.toThrow("redirect /");
  expect(fake.told).toEqual([`pin ${MEMBER}`, `login ${MEMBER}`]);
  await expect(logIn(null, form({ pin: "482915" }))).rejects.toThrow("redirect /");
  expect(fake.told).toHaveLength(3);
});
