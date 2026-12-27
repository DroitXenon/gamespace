import { beforeEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { calendarPath, keyMatches } from "./calendar-key";

beforeEach(() => void vi.stubEnv("PIN_SECRET", "test"));

it("opens one night for one guest, and nothing else", () => {
  const key = new URL(calendarPath("n1", "maya"), "https://x.test").searchParams.get("key")!;
  expect(keyMatches("n1", "maya", key)).toBe(true);
  expect(keyMatches("n2", "maya", key)).toBe(false);
  expect(keyMatches("n1", "theo", key)).toBe(false);
  expect(keyMatches("n1", "maya", "")).toBe(false);
});
