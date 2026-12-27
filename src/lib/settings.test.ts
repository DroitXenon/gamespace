import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  rows: [] as { key: string; value: unknown }[],
  error: null as { code: string; message: string } | null,
  claims: null as { sub: string; email: string } | null,
  headers: {} as Record<string, string>,
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers(db.headers) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("./supabase/env", () => ({ isSupabaseConfigured: true }));
vi.mock("./supabase/server", () => ({
  createAdminClient: () => ({
    from: () => ({
      select: async () => ({ data: db.error ? null : db.rows, error: db.error }),
      upsert: async () => ({ error: db.error }),
    }),
  }),
  createUserClient: async () => ({
    auth: { getClaims: async () => ({ data: db.claims && { claims: db.claims } }) },
    from: () => ({
      select: () => ({
        eq: (_: string, id: string) => ({
          maybeSingle: async () => ({ data: { id, display_name: "Sam", avatar: null }, error: null }),
        }),
      }),
    }),
  }),
}));

import { requireAdmin, requireGame, requireMember } from "./auth";
import { NIGHT_HEADER } from "./night-invite";
import { inviteCode, isGameOpen, saveGameOpen, signupsOpen } from "./settings";

const NO_TABLE = { code: "PGRST205", message: "no table" };

beforeEach(() => {
  db.rows = [];
  db.error = null;
  db.claims = { sub: "sam", email: "sam@example.com" };
  vi.stubEnv("HOST_EMAIL", "host@example.com");
  vi.stubEnv("INVITE_CODE", "from-env");
});

describe("settings", () => {
  it("has defaults, also before the table exists", async () => {
    for (const error of [null, NO_TABLE]) {
      db.error = error;
      expect(await isGameOpen("smash")).toBe(true);
      expect(await signupsOpen()).toBe(true);
      expect(await inviteCode()).toBe("from-env");
    }
  });
  it("uses what was saved, for that game only", async () => {
    db.rows = [
      { key: "smash.open", value: false },
      { key: "site.invite", value: "new-code" },
    ];
    expect(await isGameOpen("smash")).toBe(false);
    expect(await isGameOpen("avalon")).toBe(true);
    expect(await inviteCode()).toBe("new-code");
  });
  it("does not hide other database problems", async () => {
    db.error = { code: "500", message: "down" };
    await expect(isGameOpen("smash")).rejects.toThrow("down");
  });
  it("says so when it cannot save", async () => {
    db.error = NO_TABLE;
    expect((await saveGameOpen("smash", false))?.error).toMatch("0007");
  });
});

describe("who gets in", () => {
  const asHost = () => (db.claims = { sub: "host", email: "host@example.com" });

  it("sends people to log in, keeping the night their link was for", async () => {
    db.claims = null;
    await expect(requireMember()).rejects.toThrow(/^redirect \/login$/);
    db.headers = { [NIGHT_HEADER]: "abc-123" };
    await expect(requireMember()).rejects.toThrow("redirect /login?night=abc-123");
    db.headers = {};
  });

  it("hides the admin panel from everyone but the host account", async () => {
    await expect(requireAdmin()).rejects.toThrow("not found");
    vi.stubEnv("HOST_EMAIL", "");
    await expect(requireAdmin()).rejects.toThrow("not found");
    vi.stubEnv("HOST_EMAIL", "host@example.com");
    asHost();
    expect((await requireAdmin()).id).toBe("host");
    db.claims = null;
    await expect(requireAdmin()).rejects.toThrow("redirect /login");
  });
  it("lets only the admin into a closed game", async () => {
    expect((await requireGame("smash")).id).toBe("sam");
    db.rows = [{ key: "smash.open", value: false }];
    await expect(requireGame("smash")).rejects.toThrow("redirect /");
    asHost();
    expect((await requireGame("smash")).id).toBe("host");
  });
});
