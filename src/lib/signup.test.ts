import { describe, expect, it } from "vitest";
import { inviteMatches, parseSignup } from "./signup";

function form(over: Record<string, string> = {}) {
  const data = new FormData();
  const base = { displayName: "Sam", email: " Sam@Example.com ", password: "longenough", invite: "x" };
  Object.entries({ ...base, ...over }).forEach(([k, v]) => data.set(k, v));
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

describe("parseSignup", () => {
  it("normalises the email", () => {
    const { values, error } = parseSignup(form());
    expect(error).toBeNull();
    expect(values.email).toBe("sam@example.com");
  });
  it.each([
    [{ displayName: " " }, /name/],
    [{ displayName: "a".repeat(31) }, /name/],
    [{ email: "nope" }, /email/],
    [{ password: "short" }, /password/],
  ])("rejects %o", (over, message) => {
    expect(parseSignup(form(over)).error).toMatch(message);
  });
});
