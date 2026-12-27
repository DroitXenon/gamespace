"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Opens the page a tapped iPhone notification is about, when the app was already open. */
export function AlertOpener() {
  const router = useRouter();
  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) return;
    const open = ({ data }: MessageEvent) => {
      if (data?.open !== "/notifications") return;
      router.push(data.open);
      router.refresh();
    };
    worker.addEventListener("message", open);
    return () => worker.removeEventListener("message", open);
  }, [router]);
  return null;
}
