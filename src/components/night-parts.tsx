import type { Person } from "@/lib/nights";
import { Avatar } from "./avatar";

/** The date as a page torn from a calendar. The words beside it say the same, so it is hidden. */
export function DateTile({ day, month }: { day: string; month: string }) {
  return (
    <span
      aria-hidden
      className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-night-hot text-on-art"
    >
      <span className="text-xs leading-none font-bold uppercase">{month}</span>
      <span className="display mt-1 text-2xl leading-none">{day}</span>
    </span>
  );
}

/** Overlapping pictures of the first few people. Say how many there are next to it. */
export function Faces({ people, edge }: { people: Person[]; edge: string }) {
  return (
    <span aria-hidden className="flex shrink-0 -space-x-2">
      {people.slice(0, 5).map(({ id, name, avatarUrl }) => (
        <span key={id} className={`rounded-full border-2 ${edge}`}>
          <Avatar name={name} url={avatarUrl} className="size-7 text-xs" />
        </span>
      ))}
    </span>
  );
}
