import type { Night } from "./nights";

const SITE = "https://game.droitxenon.com";
/** The host only sets a start, and calendars want an end. */
const LENGTH = 4 * 3_600_000;

type Event = Pick<Night, "id" | "startsAt" | "place" | "address" | "note">;

/** "20270103T190000Z" */
const stamp = (at: Date) => at.toISOString().replace(/[-:]|\.\d{3}/g, "");
/** Only the address, so that calendars can find it on a map. The nickname goes in the notes. */
const whereOf = ({ place, address }: Event) => address ?? place;
const aboutOf = (event: Event, games: string[]) =>
  [
    event.address && `Where: ${event.place}`,
    games.length > 0 && `Playing: ${games.join(", ")}`,
    event.note,
  ]
    .filter(Boolean)
    .join("\n");
const timesOf = ({ startsAt }: Event) => {
  const start = new Date(startsAt);
  return [stamp(start), stamp(new Date(start.getTime() + LENGTH))];
};

const escaped = (text: string) =>
  text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r\n|\r|\n/g, "\\n");

/** Calendar files allow 75 bytes to a line; longer ones carry on after a space. */
function folded(line: string) {
  const lines = [""];
  let bytes = 0;
  for (const char of line) {
    const size = new TextEncoder().encode(char).length;
    if (bytes + size > 74) {
      lines.push(" ");
      bytes = 1;
    }
    lines[lines.length - 1] += char;
    bytes += size;
  }
  return lines.join("\r\n");
}

/** A calendar file with one event and one alert, an hour before. Adding it again replaces the earlier copy. */
export function calendarFile(event: Event, games: string[], now: Date): string {
  const [start, end] = timesOf(event);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gamespace//Game nights//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@game.droitxenon.com`,
    `DTSTAMP:${stamp(now)}`,
    // Goes up over time, so a calendar takes the newer copy.
    `SEQUENCE:${Math.floor(now.getTime() / 60_000)}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    "SUMMARY:Game night",
    `LOCATION:${escaped(whereOf(event))}`,
    `DESCRIPTION:${escaped(aboutOf(event, games))}`,
    `URL:${SITE}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Game night",
    "TRIGGER:-PT1H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(folded)
    .join("\r\n");
}

export function googleCalendarLink(event: Event, games: string[]) {
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: "Game night",
    dates: timesOf(event).join("/"),
    location: whereOf(event),
    // Google's link has no field for a website, so it goes at the end of the notes.
    details: [aboutOf(event, games), SITE].filter(Boolean).join("\n"),
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}

export const mapLinks = (address: string) => ({
  apple: `https://maps.apple.com/?q=${encodeURIComponent(address)}`,
  google: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
});
