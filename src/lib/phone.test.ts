import { expect, it } from "vitest";
import { parsePhone } from "./phone";

const keys = { p256dh: "B".repeat(87), auth: "a".repeat(22) };
const endpoint = "https://web.push.apple.com/abc";

it("keeps only what is needed to reach an iPhone", () => {
  expect(parsePhone({ endpoint, keys, expirationTime: null })).toEqual({ endpoint, keys });
});
it.each([
  null,
  "x",
  { endpoint },
  { endpoint, keys: { ...keys, auth: "" } },
  { endpoint: "nonsense", keys },
  { endpoint: "http://web.push.apple.com/abc", keys },
  { endpoint: "https://example.com/web.push.apple.com", keys },
  { endpoint: "https://push.apple.com.example.com/", keys },
  { endpoint: "https://localhost/", keys },
])("refuses %j", (value) => expect(parsePhone(value)).toBeNull());
