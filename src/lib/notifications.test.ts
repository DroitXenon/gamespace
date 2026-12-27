import { describe, expect, it } from "vitest";
import { agoOf, noticeOf, type Notification } from "./notifications";

const now = new Date("2027-01-02T12:00:00Z");
const base = {
  id: 1,
  person: { id: "sam", name: "Sam", avatarUrl: null },
  at: "2027-01-02T11:55:00Z",
  unread: true,
};
const reply = (answer: "yes" | "maybe" | "no" | null, startsAt = "2027-01-03T19:00:00Z") =>
  noticeOf(
    {
      ...base,
      kind: "reply",
      answer,
      night: { id: "n1", startsAt, zone: "Europe/London", place: "Sam's" },
    } satisfies Notification,
    now,
  );

describe("noticeOf", () => {
  it("says who logged in or changed their PIN, and leads to them", () => {
    expect(noticeOf({ ...base, kind: "login" }, now)).toMatchObject({
      did: "logged in",
      detail: "5 min ago",
      href: "/admin/members/sam",
    });
    expect(noticeOf({ ...base, kind: "pin" }, now).did).toBe("changed their PIN");
  });
  it("says what someone answered, and for which night", () => {
    expect(reply("yes")).toMatchObject({
      did: "is coming",
      detail: "Sunday 3 Jan, Sam's · 5 min ago",
      href: "/invite?night=n1",
    });
    expect(reply("maybe").did).toBe("might come");
    expect(reply("no").did).toBe("can't come");
    expect(reply(null).did).toBe("took back their answer");
  });
  it("does not lead to a night that is over", () => {
    expect(reply("yes", "2027-01-01T19:00:00Z").href).toBe("/admin/members/sam");
  });
});

it.each([
  ["2027-01-02T11:59:30Z", "Just now"],
  ["2027-01-02T12:00:05Z", "Just now"],
  ["2027-01-02T11:00:00Z", "1 h ago"],
  ["2027-01-01T12:00:00Z", "1 day ago"],
  ["2026-12-30T11:00:00Z", "3 days ago"],
])("writes %s as %s", (at, words) => expect(agoOf(at, now)).toBe(words));
