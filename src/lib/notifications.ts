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

export function noticeOf(one: Notification, now: Date): Notice {
  const { id, person, unread } = one;
  const ago = agoOf(one.at, now);
  const member = `/admin/members/${person.id}`;
  if (one.kind !== "reply") {
    const did = one.kind === "login" ? "logged in" : "changed their PIN";
    return { id, person, unread, did, detail: ago, href: member };
  }
  const { night, answer } = one;
  const { weekday, day, month } = whenOf(night, now);
  const over = Date.parse(night.startsAt) + NIGHT_LASTS < now.getTime();
  return {
    id,
    person,
    unread,
    did: answer ? REPLIES[answer] : "took back their answer",
    detail: `${weekday} ${day} ${month}, ${night.place} · ${ago}`,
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
