import { beforeEach, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  admin: true,
  problem: null as string | null,
  pictureSaved: true,
  made: [] as Record<string, unknown>[],
  pictures: [] as string[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("@/games/registry", () => ({ findGame: () => undefined }));
vi.mock("@/lib/auth", () => ({
  requireAdmin: async () => {
    if (!fake.admin) throw new Error("not found");
    return { id: "host" };
  },
}));
vi.mock("@/lib/members", () => ({
  createMember: async (details: Record<string, unknown>) => {
    if (!fake.problem) fake.made.push(details);
    return fake.problem;
  },
  changePicture: async (id: string) => {
    if (fake.pictureSaved) fake.pictures.push(id);
    return fake.pictureSaved;
  },
}));
vi.mock("@/lib/guesses", () => ({}));
vi.mock("@/lib/notification-store", () => ({}));
vi.mock("@/lib/phone-store", () => ({}));
vi.mock("@/lib/settings", () => ({}));
vi.mock("@/lib/supabase/server", () => ({}));

import { addMember, saveMemberPicture } from "./actions";

const named = (displayName: string) => {
  const form = new FormData();
  form.set("displayName", displayName);
  return form;
};

beforeEach(() => {
  Object.assign(fake, { admin: true, problem: null, pictureSaved: true, made: [], pictures: [] });
});

it("creates an account with the starter PIN", async () => {
  expect(await addMember(null, named("  Maya  Li "))).toEqual({
    saved: "Maya Li can now log in with 000000.",
  });
  expect(fake.made).toEqual([
    { memberId: expect.stringMatching(/^[0-9a-f-]{36}$/), name: "Maya Li", pin: "000000" },
  ]);
});

it("creates nothing without a name, or when the name is taken", async () => {
  expect((await addMember(null, named(" ")))?.error).toMatch(/1 to 30/);
  fake.problem = "Someone already uses that name.";
  expect(await addMember(null, named("Maya"))).toEqual({ error: fake.problem });
  expect(fake.made).toEqual([]);
});

it("changes another member's picture, and says when it could not", async () => {
  expect(await saveMemberPicture("maya", new Blob())).toEqual({ saved: "Picture saved." });
  expect(fake.pictures).toEqual(["maya"]);
  fake.pictureSaved = false;
  expect((await saveMemberPicture("maya", new Blob()))?.error).toMatch(/Could not save/);
});

it("does neither for anyone but the admin", async () => {
  fake.admin = false;
  await expect(addMember(null, named("Maya"))).rejects.toThrow("not found");
  await expect(saveMemberPicture("maya", new Blob())).rejects.toThrow("not found");
  expect([fake.made, fake.pictures]).toEqual([[], []]);
});
