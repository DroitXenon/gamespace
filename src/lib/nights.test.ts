import { describe, expect, it } from "vitest";
import {
  answerOf,
  clockIn,
  momentOf,
  parseGuests,
  parseNight,
  parsePlaces,
  whenOf,
  type Night,
} from "./nights";

const NOW = new Date("2026-12-27T12:00:00Z");

describe("momentOf", () => {
  it("reads the clock of the place, in winter and in summer", () => {
    expect(momentOf("2027-01-03", "19:00", "Europe/London")?.toISOString()).toBe(
      "2027-01-03T19:00:00.000Z",
    );
    expect(momentOf("2027-07-03", "19:00", "Europe/London")?.toISOString()).toBe(
      "2027-07-03T18:00:00.000Z",
    );
    expect(momentOf("2027-01-03", "19:00", "Asia/Shanghai")?.toISOString()).toBe(
      "2027-01-03T11:00:00.000Z",
    );
  });
  it("undoes clockIn, midnight and clock changes included", () => {
    for (const [date, time] of [
      ["2027-03-28", "03:30"],
      ["2027-10-31", "00:15"],
      ["2027-01-01", "00:00"],
    ]) {
      expect(clockIn("Europe/London", momentOf(date, time, "Europe/London")!)).toEqual({
        date,
        time,
      });
    }
  });
  it("rejects what no clock shows", () => {
    expect(momentOf("2027-03-28", "01:30", "Europe/London")).toBeNull(); // The clocks skip it.
    expect(momentOf("2027-02-30", "19:00", "Europe/London")).toBeNull();
    expect(momentOf("2027-01-03", "19:00", "Nowhere/Land")).toBeNull();
    expect(momentOf("", "", "Europe/London")).toBeNull();
  });
});

describe("whenOf", () => {
  const soon = (startsAt: string, zone = "Europe/London", now = NOW) =>
    whenOf({ startsAt, zone }, now).soon;
  it("writes the date and time of the place", () => {
    expect(whenOf({ startsAt: "2027-01-03T19:00:00Z", zone: "Europe/London" }, NOW)).toEqual({
      day: "3",
      month: "Jan",
      weekday: "Sunday",
      time: "19:00",
      soon: null,
    });
  });
  it("counts days by the calendar, not in blocks of 24 hours", () => {
    expect(soon("2026-12-27T19:00:00Z")).toBe("Today");
    expect(soon("2026-12-28T00:30:00Z")).toBe("Tomorrow");
    expect(soon("2026-12-30T19:00:00Z")).toBe("In 3 days");
    expect(soon("2026-12-27T17:00:00Z", "Asia/Shanghai")).toBe("Tomorrow");
    expect(soon("2026-12-27T11:00:00Z")).toBe("On now");
  });
});

describe("parseNight", () => {
  const parse = (changes: Record<string, string> = {}, games: string[] = []) => {
    const form = new FormData();
    const fields = {
      date: "2027-01-03",
      time: "19:00",
      zone: "Europe/London",
      place: " Justin's ",
      note: "",
      ...changes,
    };
    Object.entries(fields).forEach(([key, value]) => form.set(key, value));
    games.forEach((slug) => form.append("game", slug));
    return parseNight(form, NOW, ["smash", "avalon"]);
  };
  it("accepts a night and tidies it", () => {
    expect(parse().night).toEqual({
      startsAt: "2027-01-03T19:00:00.000Z",
      zone: "Europe/London",
      place: "Justin's",
      address: null,
      note: null,
      games: [],
    });
  });
  it("keeps the games in the order they were tapped, once each, and drops unknown ones", () => {
    expect(parse({}, ["avalon", "chess", "smash", "avalon"]).night?.games).toEqual([
      "avalon",
      "smash",
    ]);
  });
  it.each([
    [{ date: "" }, /date and a time/],
    [{ zone: "nope" }, /date and a time/],
    [{ date: "2026-12-20" }, /passed/],
    [{ date: "2028-06-01" }, /within a year/],
    [{ place: " " }, /place/],
    [{ place: "x".repeat(81) }, /place/],
    [{ address: "x".repeat(201) }, /address/],
    [{ note: "x".repeat(201) }, /note/],
  ])("rejects %j", (changes, problem) => {
    expect(parse(changes as Record<string, string>).error).toMatch(problem);
  });
});

it("invites the chosen members and the host, and nobody unknown", () => {
  const members = ["host", "a", "b"].map((id) => ({ id, name: id, avatarUrl: null }));
  const form = new FormData();
  expect(parseGuests(form, members, "host")).toBeNull();
  form.append("guest", "stranger");
  form.append("guest", "host");
  expect(parseGuests(form, members, "host")).toBeNull();
  form.append("guest", "b");
  expect(parseGuests(form, members, "host")).toEqual(["host", "b"]);
});

it("reads saved places and skips anything else", () => {
  const home = { place: "Home", address: "1 High St" };
  expect(parsePlaces([home, null, { place: "No address" }, "x"])).toEqual([home]);
  expect(parsePlaces(undefined)).toEqual([]);
});

it("finds a member's own answer", () => {
  const maya = { id: "m", name: "Maya", avatarUrl: null };
  const night = { answers: { yes: [], maybe: [maya], no: [] } } as unknown as Night;
  expect(answerOf(night, "m")).toBe("maybe");
  expect(answerOf(night, "x")).toBeNull();
});
