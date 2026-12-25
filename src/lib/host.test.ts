import { expect, it } from "vitest";
import { isHostEmail } from "./host";

it("accepts only the configured email", () => {
  expect(isHostEmail("Host@Example.com", " host@example.com ")).toBe(true);
  expect(isHostEmail("other@example.com", "host@example.com")).toBe(false);
  expect(isHostEmail(undefined, "host@example.com")).toBe(false);
});

it("lets nobody in when no email is configured", () => {
  expect(isHostEmail(undefined, undefined)).toBe(false);
  expect(isHostEmail("", "")).toBe(false);
});
