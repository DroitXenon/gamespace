import { expect, it } from "vitest";
import { afterLogin, askedNight, inviteMessage, withNight } from "./night-invite";

const ID = "3f0c1c9e-0a51-4c55-9a35-0c7f3a1f2b4d";
const night = {
  id: ID,
  startsAt: "2026-12-30T19:00:00Z",
  zone: "Europe/London",
  place: "Justin's place",
  address: "1 High St",
  note: "Door code 1234",
};

it("writes the message without the address or the note", () => {
  expect(inviteMessage(night, "19:00", ["Avalon", "Smash Ultimate"])).toBe(
    `Time: Wednesday 30 December, 19:00
Event: Game night - Avalon, Smash Ultimate
Location: Justin's place
Website: https://game.droitxenon.com/nights?night=${ID}`,
  );
  expect(inviteMessage(night, "19:00", [])).toContain("Event: Game night\nLocation:");
});

it("goes on to the invitation after logging in, and never to another site", () => {
  expect(afterLogin(ID)).toBe(`/nights?night=${ID}`);
  for (const bad of [
    null,
    undefined,
    "",
    "//evil.test",
    "https://evil.test",
    "../admin",
    "a&b=c",
    ["x"],
  ]) {
    expect(askedNight(bad)).toBeNull();
    expect(afterLogin(bad)).toBe("/");
  }
  expect(withNight("/login", ID)).toBe(`/login?night=${ID}`);
  expect(withNight("/login", null)).toBe("/login");
});
