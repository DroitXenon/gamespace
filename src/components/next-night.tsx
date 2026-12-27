import { ANSWERS, answerOf, whenOf, type Night } from "@/lib/nights";
import { NavLink } from "./motion";
import { DateTile, Faces } from "./night-parts";

/** The next game night on the main page. With none planned, only the admin sees a way to add one. */
export function NextNight(props: { night?: Night; memberId: string; isAdmin: boolean }) {
  const { night, memberId, isAdmin } = props;
  if (!night) {
    if (!isAdmin) return null;
    return (
      <NavLink
        href="/nights/new"
        className="mt-5 flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-surface px-4 font-semibold"
      >
        Plan a game night
        <span aria-hidden className="text-2xl leading-none font-normal text-night-hot">
          +
        </span>
      </NavLink>
    );
  }
  const when = whenOf(night, new Date());
  const coming = night.answers.yes;
  const mine = answerOf(night, memberId);
  return (
    <NavLink href="/nights" className="mt-5 block rounded-2xl bg-surface p-3.5">
      <span className="flex items-center gap-3">
        <DateTile {...when} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-night-hot">
            {when.soon ?? "Next game night"}
          </span>
          <span className="block truncate text-lg leading-snug font-bold">
            {when.weekday}, {when.time}
          </span>
          <span className="block truncate text-muted">{night.place}</span>
        </span>
      </span>
      <span className="mt-3 flex min-h-8 items-center gap-2 border-t border-rule pt-3">
        {coming.length > 0 && <Faces people={coming} edge="border-surface" />}
        <span className="text-muted">
          {coming.length > 0 ? `${coming.length} coming` : "No one yet"}
        </span>
        <span
          className={`ml-auto shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${mine ? "border border-line" : "bg-ink text-ground"}`}
        >
          {mine ? `You: ${ANSWERS.find(({ key }) => key === mine)?.label}` : "Reply"}
        </span>
      </span>
    </NavLink>
  );
}
