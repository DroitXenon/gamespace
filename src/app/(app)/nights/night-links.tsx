"use client";

import { useSyncExternalStore } from "react";
import { deviceOf } from "@/lib/install-steps";

const never = () => () => {};
type Phone = "iphone" | "iphone-app" | "android" | "other";

function phone(): Phone {
  const { userAgent, maxTouchPoints } = navigator;
  if (/Android/.test(userAgent)) return "android";
  // Browsers inside chat apps count too: the phone is what matters here.
  const apple = deviceOf(userAgent, maxTouchPoints) === "iphone" || /iPhone|iPad/.test(userAgent);
  if (!apple) return "other";
  return "standalone" in navigator && navigator.standalone === true ? "iphone-app" : "iphone";
}

const button =
  "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line px-3 text-center text-sm leading-tight font-semibold active:bg-rule";

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5 shrink-0 fill-none stroke-secondary"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Opens the phone's own calendar and maps: Apple's on an iPhone, Google's on Android. */
export function NightLinks(props: {
  calendar: string;
  googleCalendar: string;
  maps: { apple: string; google: string } | null;
}) {
  const { calendar, googleCalendar, maps } = props;
  const on = useSyncExternalStore(never, phone, () => "other" as const);
  // An app on the home screen cannot open a calendar file, but Safari can.
  const file = on === "iphone-app" ? `x-safari-${window.location.origin}${calendar}` : calendar;
  const away = { target: "_blank", rel: "noreferrer" };
  return (
    <div className="flex gap-2">
      <a
        className={button}
        {...(on === "android" ? { href: googleCalendar, ...away } : { href: file })}
      >
        <Icon>
          <path d="M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM8 3v4M16 3v4M12 11v6M9 14h6" />
        </Icon>
        Add to calendar
      </a>
      {maps && (
        <a
          className={button}
          href={on === "iphone" || on === "iphone-app" ? maps.apple : maps.google}
          {...away}
        >
          <Icon>
            <path d="M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21z" />
            <circle cx="12" cy="9.5" r="2.25" />
          </Icon>
          Open in Maps
        </a>
      )}
    </div>
  );
}
