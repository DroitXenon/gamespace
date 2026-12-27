import { beforeEach, expect, it, vi } from "vitest";
import { readTicket, TICKET_SECONDS, writeTicket } from "./onboard-ticket";

const ticket = { kind: "invite", memberId: "11111111-1111-4111-8111-111111111111" } as const;

beforeEach(() => {
  vi.stubEnv("PIN_SECRET", "test");
});

it("reads back what it wrote, until it is too old", () => {
  const value = writeTicket(ticket, 0);
  expect(readTicket(value, 1)).toEqual(ticket);
  expect(readTicket(value, TICKET_SECONDS * 1000)).toBeNull();
});

it("rejects anything changed or made up", () => {
  const value = writeTicket(ticket);
  const forged = [
    undefined,
    "",
    "invite",
    value.replace("invite", "starter"),
    value.replace("1111-4111", "2222-4111"),
    `${value}x`,
    `${value}.x`,
  ];
  for (const bad of forged) expect(readTicket(bad), bad).toBeNull();
});

it("rejects a ticket signed with another secret", () => {
  const value = writeTicket(ticket);
  vi.stubEnv("PIN_SECRET", "other");
  expect(readTicket(value)).toBeNull();
});
