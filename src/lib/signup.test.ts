import { describe, expect, it } from "vitest";
import { inviteMatches, parseSignup } from "./signup";

function form(over: Record<string, string> = {}) {
  const data = new FormData();
  const base = { displayName: "Sam", pin: "482915", invite: "x" };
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
  it("tidies spaces in the name", () => {
    const { values, error } = parseSignup(form({ displayName: "  Sam   Lee " }));
    expect(error).toBeNull();
    expect(values.name).toBe("Sam Lee");
  });
  it.each([
    [{ displayName: " " }, /name/],
    [{ displayName: "a".repeat(31) }, /name/],
    [{ pin: "12345" }, /6 digits/],
  ])("rejects %o", (over, message) => {
    expect(parseSignup(form(over)).error).toMatch(message);
  });
});
