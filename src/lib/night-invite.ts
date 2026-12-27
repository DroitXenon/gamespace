import type { Night } from "./nights";

/** Opens the invitation itself, through the login page if need be. */
export const invitePath = (nightId: string) => `/nights?night=${encodeURIComponent(nightId)}`;
export const inviteLink = (nightId: string) => `https://game.droitxenon.com${invitePath(nightId)}`;

/** The night a link asked for, or null for anything that is not an id. It ends up in redirects. */
export const askedNight = (value: unknown): string | null =>
  typeof value === "string" && /^[\w-]{1,40}$/.test(value) ? value : null;

/** Where to go after logging in: the invitation someone came for, or the main page. */
export function afterLogin(value: unknown): string {
  const night = askedNight(value);
  return night ? invitePath(night) : "/";
}

/** Adds the night to the login or signup address, so it is not lost on the way. */
export const withNight = (path: string, night: string | null) =>
  night ? `${path}?night=${encodeURIComponent(night)}` : path;

/** "Wednesday 30 December", in the night's own time zone. */
export function longDate({ startsAt, zone }: Pick<Night, "startsAt" | "zone">) {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: zone, ...options }).format(new Date(startsAt));
  return [part({ weekday: "long" }), part({ day: "numeric" }), part({ month: "long" })].join(" ");
}

/**
 * The message for a group chat. It leaves out the street address and the host's note, because the
 * chat may have people in it who are not invited.
 */
export function inviteMessage(
  night: Pick<Night, "id" | "startsAt" | "zone" | "place">,
  time: string,
  games: string[],
) {
  return [
    `Game night: ${longDate(night)}, ${time}`,
    night.place,
    games.length > 0 && `Playing: ${games.join(", ")}`,
    `Tell me if you're coming: ${inviteLink(night.id)}`,
  ]
    .filter(Boolean)
    .join("\n");
}
