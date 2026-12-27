"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { NavLink } from "@/components/motion";
import type { Notice } from "@/lib/notifications";
import { markNotificationsRead } from "../admin/actions";

/** Opening the page marks them as read, but the dots stay until the admin leaves it. */
export function NoticeList({ notices }: { notices: Notice[] }) {
  const [fresh] = useState(() => new Set(notices.filter((one) => one.unread).map(({ id }) => id)));
  const newestUnread = notices.find((one) => one.unread)?.id;

  // Here and not on the server, so that loading the page ahead of a tap marks nothing.
  useEffect(() => {
    if (newestUnread !== undefined) void markNotificationsRead(newestUnread);
  }, [newestUnread]);

  return (
    <ul className="-mt-4 divide-y divide-rule border-y border-rule">
      {notices.map(({ id, person, unread, did, detail, href }) => (
        <li key={id}>
          <NavLink href={href} className="flex min-h-16 items-center gap-3 py-3 active:bg-surface">
            <Avatar name={person.name} url={person.avatarUrl} className="size-11 text-lg" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-snug break-words">
                <span className="font-bold">{person.name}</span> {did}
              </span>
              <span className="block break-words text-muted">{detail}</span>
            </span>
            {(unread || fresh.has(id)) && (
              <span className="size-2.5 shrink-0 rounded-full bg-smash">
                <span className="sr-only">New</span>
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
