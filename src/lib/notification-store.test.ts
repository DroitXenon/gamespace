import { afterEach, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({ connect: vi.fn() }));
vi.mock("./supabase/server", () => ({ createAdminClient: fake.connect }));

const alerts = vi.hoisted(() => ({
  key: undefined as string | undefined,
  owner: "host",
  later: [] as (() => Promise<void>)[],
  sent: vi.fn(async () => true),
}));
vi.mock("next/server", () => ({
  after: (task: () => Promise<void>) => void alerts.later.push(task),
}));
vi.mock("./phone-store", () => ({
  alertsKey: () => alerts.key,
  savedPhone: async () => ({ phone: "iphone", memberId: alerts.owner }),
  sendAlert: alerts.sent,
}));

import { countUnread, listNotifications, notifyAdmin } from "./notification-store";

const failing = (code: string) => answering({ data: null, error: { code, message: "down" } });
const answering = (reply: object) => {
  const query: object = new Proxy(() => {}, {
    get: (_, name) =>
      name === "then"
        ? (done: (reply: object) => void) => done(reply)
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

it("alerts the admin's iPhone afterwards, but not about the admin", async () => {
  answering({
    data: {
      display_name: "Sam",
      starts_at: "2027-01-03T19:00:00Z",
      time_zone: "Europe/London",
      place: "Sam's",
    },
    error: null,
  });
  const reply = { kind: "reply", memberId: "sam", nightId: "n1", answer: "yes" } as const;
  await notifyAdmin(reply);
  expect(alerts.later).toHaveLength(0); // No keys are set.

  alerts.key = "key";
  await notifyAdmin(reply);
  expect(alerts.sent).not.toHaveBeenCalled();
  await alerts.later.pop()?.();
  expect(alerts.sent).toHaveBeenCalledExactlyOnceWith("iphone", {
    title: "Sam is coming",
    body: "Sunday 3 Jan, Sam's",
    tag: "n1:sam",
  });
  await notifyAdmin({ kind: "login", memberId: "host" });
  await alerts.later.pop()?.();
  expect(alerts.sent).toHaveBeenCalledOnce();
});
