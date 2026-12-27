import { afterEach, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ connect: vi.fn() }));
vi.mock("./supabase/server", () => ({ createAdminClient: fake.connect }));

import { countUnread, listNotifications, notifyAdmin } from "./notification-store";

/** Every query ends in this error. */
const failing = (code: string) => {
  const query: object = new Proxy(() => {}, {
    get: (_, name) =>
      name === "then"
        ? (done: (reply: object) => void) => done({ data: null, error: { code, message: "down" } })
        : () => query,
  });
  fake.connect.mockReturnValue(query);
};

afterEach(() => vi.restoreAllMocks());

it("never stops a member when the admin cannot be told", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  failing("500");
  await notifyAdmin({ kind: "login", memberId: "sam" });
  fake.connect.mockImplementation(() => {
    throw new Error("no key");
  });
  await notifyAdmin({ kind: "reply", memberId: "sam", nightId: "n1", answer: "yes" });
  expect(log).toHaveBeenCalledTimes(2);
});

it("is simply empty until migration 0012 is applied, but hides no other problem", async () => {
  failing("PGRST205");
  expect(await countUnread("host")).toBe(0);
  expect(await listNotifications("host")).toEqual([]);
  failing("500");
  await expect(countUnread("host")).rejects.toThrow("down");
});
