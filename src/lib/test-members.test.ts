import { describe, expect, it } from "vitest";
import { pinProblem } from "./pin";
import { isTestMember, TEST_MEMBERS, TEST_PIN } from "./test-members";

describe("test members", () => {
  it("are Test 1 to Test 5, each with an id of their own", () => {
    expect(TEST_MEMBERS.map(({ name }) => name)).toEqual([1, 2, 3, 4, 5].map((n) => `Test ${n}`));
    expect(new Set(TEST_MEMBERS.map(({ id }) => id)).size).toBe(5);
  });
  it("are told apart from everyone else by id", () => {
    expect(TEST_MEMBERS.every(({ id }) => isTestMember(id))).toBe(true);
    expect(isTestMember("00000000-0000-4000-8000-000000000000")).toBe(false);
  });
  it("cannot be logged in with anything the login page accepts", () => {
    expect(pinProblem(TEST_PIN)).not.toBeNull();
  });
});
