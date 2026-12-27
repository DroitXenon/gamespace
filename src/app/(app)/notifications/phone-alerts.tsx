"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { deviceOf } from "@/lib/install-steps";
import { turnOffAlerts, turnOnAlerts } from "../admin/actions";

const WORKER = "/sw.js";
const never = () => () => {};
const isIphone = () => deviceOf(navigator.userAgent, navigator.maxTouchPoints) === "iphone";
/** Only an app opened from the home screen can receive alerts on an iPhone. */
const canAlert = () => "PushManager" in window && "Notification" in window;

/** Turns system notifications on or off, on an iPhone only. */
export function PhoneAlerts(props: {
  publicKey: string;
  /** The address of the iPhone that gets alerts now. It may be another one. */
  saved: string | null;
}) {
  const { publicKey, saved } = props;
  const iphone = useSyncExternalStore(never, isIphone, () => false);
  const able = useSyncExternalStore(never, canAlert, () => false);
  const [on, setOn] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!iphone || !able) return;
    let left = false;
    void subscribed()
      .catch(() => null)
      .then((mine) => {
        if (!left) setOn(Boolean(mine) && mine?.endpoint === saved);
      });
    return () => {
      left = true;
    };
  }, [iphone, able, saved]);

  if (!iphone) return null;
  if (!able) {
    return (
      <p className="-mt-4 rounded-2xl bg-surface p-4 leading-snug">
        To get these as iPhone notifications, open Gamespace from its icon on your home screen.
      </p>
    );
  }

  async function change() {
    setBusy(true);
    setError(undefined);
    try {
      const problem = await (on ? turnOff() : turnOn(publicKey));
      if (problem) setError(problem);
      else setOn(!on);
    } catch {
      setError("That didn't work. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className="-mt-4 rounded-2xl bg-surface p-4">
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">iPhone notifications</span>
          <span className="block text-muted">{on ? "On for this iPhone" : "Off"}</span>
        </span>
        <button
          type="button"
          disabled={busy || on === undefined}
          onClick={change}
          className={`min-h-11 shrink-0 rounded-full px-5 font-semibold disabled:opacity-60 ${on ? "border border-line" : "bg-ink text-ground"}`}
        >
          {on ? "Turn off" : "Turn on"}
        </button>
      </div>
      <p role="alert" className="mt-2 text-danger empty:hidden">
        {error}
      </p>
    </div>
  );
}

async function subscribed() {
  const worker = await navigator.serviceWorker.getRegistration(WORKER);
  return worker ? worker.pushManager.getSubscription() : null;
}

/** Returns what went wrong, or nothing. */
async function turnOn(publicKey: string): Promise<string | undefined> {
  // First, because an iPhone only asks straight after a tap.
  if ((await Notification.requestPermission()) !== "granted") {
    return "Allow notifications for Gamespace in the iPhone's Settings, then try again.";
  }
  await navigator.serviceWorker.register(WORKER, { updateViaCache: "none" });
  const worker = await navigator.serviceWorker.ready;
  // One made with an older key would be refused.
  await (await worker.pushManager.getSubscription())?.unsubscribe();
  const mine = await worker.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  });
  return (await turnOnAlerts(mine.toJSON()))?.error;
}

async function turnOff(): Promise<string | undefined> {
  const reply = await turnOffAlerts();
  if (reply?.error) return reply.error;
  await (await subscribed())?.unsubscribe();
}
