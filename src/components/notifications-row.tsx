"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { NavLink } from "./motion";

/** The admin's way to the notifications, on the main page. */
export function NotificationsRow({ unread }: { unread: number }) {
  const router = useRouter();

  // The home screen app comes back showing the page as it was left.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);

  return (
    <NavLink
      href="/notifications"
      className="mt-3 flex items-center gap-3 rounded-2xl bg-surface p-3.5"
    >
      <span
        aria-hidden
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-on-art"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6 fill-none stroke-current"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 21h4" />
        </svg>
      </span>
      <span className="min-w-0">
        <span className="block text-lg font-bold">Notifications</span>
        <span className="block text-muted">
          {unread > 0 ? "See what's new" : "Replies, logins and PIN changes"}
        </span>
      </span>
      {unread > 0 && (
        <span className="ml-auto flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-smash px-2 text-sm font-bold text-on-art">
          {unread > 99 ? "99+" : unread}
          <span className="sr-only"> new</span>
        </span>
      )}
    </NavLink>
  );
}
