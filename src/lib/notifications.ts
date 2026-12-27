import { NIGHT_LASTS, whenOf, type Answer, type Person } from "./nights";

/** Something a member did that the admin is told about. Never put the PIN itself in one. */
export type Happening =
  | { kind: "login" | "pin"; memberId: string }
  | { kind: "reply"; memberId: string; nightId: string; answer: Answer | null };

export type Notification = {
  id: number;
  person: Person;
  at: string;
  unread: boolean;
} & (
  | { kind: "login" | "pin" }
  | {
      kind: "reply";
      answer: Answer | null;
      night: { id: string; startsAt: string; zone: string; place: string };
    }
);

/** A notification as the page shows it. */
export type Notice = {
  id: number;
  person: Person;
  unread: boolean;
  /** Follows the member's name. */
  did: string;
  detail: string;
  href: string;
};

const REPLIES = { yes: "is coming", maybe: "might come", no: "can't come" };

/** Follows the member's name. */
export function didOf(
  one: { kind: "login" | "pin" } | { kind: "reply"; answer: Answer | null },
): string {
  if (one.kind === "reply") return one.answer ? REPLIES[one.answer] : "took back their answer";
  return one.kind === "login" ? "logged in" : "changed their PIN";
}

/** Which night an answer is for. */
export function nightLine(night: { startsAt: string; zone: string; place: string }, now: Date) {
  const { weekday, day, month } = whenOf(night, now);
  return `${weekday} ${day} ${month}, ${night.place}`;
}

export function noticeOf(one: Notification, now: Date): Notice {
  const { id, person, unread } = one;
  const ago = agoOf(one.at, now);
  const did = didOf(one);
  const member = `/admin/members/${person.id}`;
  if (one.kind !== "reply") {
    return { id, person, unread, did, detail: ago, href: member };
  }
  const { night } = one;
  const over = Date.parse(night.startsAt) + NIGHT_LASTS < now.getTime();
  return {
    id,
    person,
    unread,
    did,
    detail: `${nightLine(night, now)} · ${ago}`,
    // A night that is over has left the page.
    href: over ? member : `/invite?night=${night.id}`,
  };
}

/** How long ago, not a clock time: the server does not know the reader's time zone. */
export function agoOf(at: string, now: Date): string {
  const minutes = Math.floor((now.getTime() - Date.parse(at)) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}
