import { describe, expect, it } from "vitest";
import { inviteMatches, parseName } from "./signup";

function form(displayName: string) {
  const data = new FormData();
  data.set("displayName", displayName);
  return data;
}

describe("inviteMatches", () => {
  it("accepts only the exact code", () => {
    expect(inviteMatches(" secret ", "secret")).toBe(true);
    expect(inviteMatches("Secret", "secret")).toBe(false);
  });
  it("rejects everyone when no code is configured", () => {
    expect(inviteMatches("", undefined)).toBe(false);
    expect(inviteMatches("", "")).toBe(false);
  });
});

describe("parseName", () => {
  it("tidies spaces in the name", () => {
    expect(parseName(form("  Sam   Lee "))).toEqual({ name: "Sam Lee", error: null });
  });
  it.each([" ", "a".repeat(31)])("rejects %j", (name) => {
    expect(parseName(form(name)).error).toMatch(/name/);
  });
});
