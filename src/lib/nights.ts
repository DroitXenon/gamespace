export const ANSWERS = [
  { key: "yes", label: "Coming" },
  { key: "maybe", label: "Maybe" },
  { key: "no", label: "Can't" },
] as const;
export type Answer = (typeof ANSWERS)[number]["key"];
export const isAnswer = (value: unknown): value is Answer =>
  ANSWERS.some(({ key }) => key === value);

export type Person = { id: string; name: string; avatarUrl: string | null };
/** `place` is its nickname; `address` is what maps and calendars use. */
export type Place = { place: string; address: string | null };
export type NightDetails = Place & {
  startsAt: string;
  /** Where the night is. Everyone sees the clock time there, wherever they are. */
  zone: string;
  note: string | null;
  /** Slugs, in the order they will be played. */
  games: string[];
};
/** What a guest added beside their answer. */
export type Reaction = { person: Person; emoji: string | null; message: string | null };
export type Night = NightDetails & {
  id: string;
  answers: Record<Answer, Person[]>;
  /** Invited, but no answer yet. */
  waiting: Person[];
  /** Only guests who left an emoji or a note. */
  reactions: Reaction[];
};

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** A night stays on the page this long after it starts. */
export const NIGHT_LASTS = 8 * HOUR;

export function answerOf(night: Night, memberId: string): Answer | null {
  const mine = ANSWERS.find(({ key }) => night.answers[key].some(({ id }) => id === memberId));
  return mine?.key ?? null;
}

/** The saved places in the settings, leaving out anything that is not one. */
export function parsePlaces(value: unknown): Place[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((one) =>
    typeof one?.place === "string" && one.place && typeof one.address === "string" && one.address
      ? [{ place: one.place, address: one.address }]
      : [],
  );
}

export const guestsOf = ({ answers, waiting }: Night): Person[] => [
  ...answers.yes,
  ...answers.maybe,
  ...answers.no,
  ...waiting,
];

/** The ids to invite: the chosen members, and always the host. Null if nobody else was chosen. */
export function parseGuests(form: FormData, members: Person[], hostId: string): string[] | null {
  const chosen = new Set(form.getAll("guest"));
  const guests = members.map(({ id }) => id).filter((id) => id !== hostId && chosen.has(id));
  return guests.length > 0 ? [hostId, ...guests] : null;
}

/** The date and time a clock in `zone` shows, as "2027-01-03" and "19:00". */
export function clockIn(zone: string, at: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);
  const of = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    date: `${of("year")}-${of("month")}-${of("day")}`,
    time: `${of("hour")}:${of("minute")}`,
  };
}

/** The moment a clock in `zone` shows this date and time, or null if it never does. */
export function momentOf(date: string, time: string, zone: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const wanted = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(wanted)) return null;
  try {
    // The clock's distance from UTC depends on the moment itself, so correct the guess twice.
    let at = wanted;
    for (let i = 0; i < 2; i++) {
      const shown = clockIn(zone, new Date(at));
      at += wanted - Date.parse(`${shown.date}T${shown.time}:00Z`);
    }
    const shown = clockIn(zone, new Date(at));
    return shown.date === date && shown.time === time ? new Date(at) : null;
  } catch {
    return null; // Not a time zone.
  }
}

/** How the site writes when a night is. `soon` is "Today", "In 3 days" and so on, or null. */
export function whenOf({ startsAt, zone }: Pick<Night, "startsAt" | "zone">, now: Date) {
  const at = new Date(startsAt);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: zone, ...options }).format(at);
  const { date, time } = clockIn(zone, at);
  const days = Math.round((Date.parse(date) - Date.parse(clockIn(zone, now).date)) / DAY);
  let soon: string | null = null;
  if (at <= now) soon = "On now";
  else if (days === 0) soon = "Today";
  else if (days === 1) soon = "Tomorrow";
  else if (days < 7) soon = `In ${days} days`;
  return {
    day: part({ day: "numeric" }),
    month: part({ month: "short" }).slice(0, 3),
    weekday: part({ weekday: "long" }),
    time,
    soon,
  };
}

/** `games` are the slugs there are. Any the form makes up are dropped. */
export function parseNight(
  form: FormData,
  now: Date,
  games: string[],
): { night?: NightDetails; error?: string } {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const place = text("place");
  const address = text("address");
  const note = text("note");
  const zone = text("zone");
  const at = momentOf(text("date"), text("time"), zone);
  if (!at) return { error: "Choose a date and a time." };
  if (at.getTime() < now.getTime() - NIGHT_LASTS) return { error: "That date has already passed." };
  if (at.getTime() > now.getTime() + 366 * DAY) return { error: "Choose a date within a year." };
  if (!place || place.length > 80) return { error: "Enter a place of up to 80 characters." };
  if (address.length > 200) return { error: "Keep the address under 200 characters." };
  if (note.length > 200) return { error: "Keep the note under 200 characters." };
  const playing = [...new Set(form.getAll("game").map(String))].filter((slug) =>
    games.includes(slug),
  );
  return {
    night: {
      startsAt: at.toISOString(),
      zone,
      place,
      address: address || null,
      note: note || null,
      games: playing,
    },
  };
}
