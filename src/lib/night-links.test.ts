import { expect, it } from "vitest";
import { calendarFile, googleCalendarLink, mapLinks } from "./night-links";

const NOW = new Date("2026-12-27T12:00:00Z");
const night = {
  id: "n1",
  startsAt: "2027-01-03T19:00:00.000Z",
  place: "Justin's place",
  address: "1 High St, London",
  note: "Bring snacks; and 饮料.\nRing twice",
};
const unfold = (file: string) => file.replaceAll("\r\n ", "").split("\r\n");

it("writes the event with the right times, place and reminder", () => {
  const lines = unfold(calendarFile(night, ["Avalon", "Smash Ultimate"], NOW));
  expect(lines).toEqual(
    expect.arrayContaining([
      "UID:n1@game.droitxenon.com",
      "DTSTART:20270103T190000Z",
      "DTEND:20270103T230000Z",
      "LOCATION:1 High St\\, London",
      "DESCRIPTION:Where: Justin's place\\nPlaying: Avalon\\, Smash Ultimate\\nBring snacks\\; and 饮料.\\nRing twice",
      "URL:https://game.droitxenon.com",
      "TRIGGER:-PT1H",
    ]),
  );
  expect(lines.filter((line) => line === "BEGIN:VALARM")).toHaveLength(1);
  expect(lines.at(-2)).toBe("END:VCALENDAR");
});

it("keeps every line within 75 bytes without breaking a character", () => {
  const note = "饮料🎲".repeat(40);
  const file = calendarFile({ ...night, note }, [], NOW);
  for (const line of file.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  expect(unfold(file).join("\n")).toContain(note);
});

it("cannot be given extra calendar lines through a note", () => {
  const file = calendarFile({ ...night, note: "x\r\nEND:VEVENT\rBEGIN:VEVENT" }, [], NOW);
  expect(unfold(file).filter((line) => line === "BEGIN:VEVENT")).toHaveLength(1);
});

it("fills in Google Calendar and both maps", () => {
  const google = new URL(googleCalendarLink({ ...night, address: null, note: null }, []));
  expect(google.searchParams.get("dates")).toBe("20270103T190000Z/20270103T230000Z");
  expect(google.searchParams.get("location")).toBe("Justin's place");
  expect(google.searchParams.get("details")).toBe("https://game.droitxenon.com");
  const full = new URL(googleCalendarLink(night, ["Avalon"])).searchParams;
  expect(full.get("location")).toBe("1 High St, London");
  expect(full.get("details")).toBe(
    "Where: Justin's place\nPlaying: Avalon\nBring snacks; and 饮料.\nRing twice\nhttps://game.droitxenon.com",
  );
  expect(new URL(mapLinks("1 High St & Co").apple).searchParams.get("q")).toBe("1 High St & Co");
  expect(new URL(mapLinks("1 High St & Co").google).searchParams.get("query")).toBe(
    "1 High St & Co",
  );
});
