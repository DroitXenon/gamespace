import { describe, expect, it } from "vitest";
import { pinPassword, pinProblem } from "./pin";

describe("pinProblem", () => {
  it("accepts six digits, including a leading zero", () => {
    expect(pinProblem("048213")).toBeNull();
  });
  it("accepts the starter PIN", () => {
    expect(pinProblem("000000")).toBeNull();
  });
  it.each(["", "12345", "1234567", "12a456", " 48213", "482913\n"])("rejects %j", (pin) => {
    expect(pinProblem(pin)).toMatch(/6 digits/);
  });
  it.each(["111111", "777777", "123456", "012345", "987654"])("rejects easy %s", (pin) => {
    expect(pinProblem(pin)).toMatch(/easy/);
  });
});

describe("pinPassword", () => {
  it("depends on the member, the PIN and the secret", () => {
    const base = pinPassword("a", "482915", "s");
    expect(pinPassword("a", "482915", "s")).toBe(base);
    const others = [
      pinPassword("b", "482915", "s"),
      pinPassword("a", "482916", "s"),
      pinPassword("a", "482915", "t"),
    ];
    expect(others).not.toContain(base);
    expect(base).not.toContain("482915");
  });
});
