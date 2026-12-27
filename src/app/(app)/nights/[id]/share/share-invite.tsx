"use client";

import { useEffect, useRef, useState } from "react";
import { primaryButton } from "@/components/form";
import { still } from "../../pop";

const WAYS = [
  { key: "poster", label: "Poster" },
  { key: "message", label: "Message" },
] as const;
type Way = (typeof WAYS)[number]["key"];

/** False if this browser cannot share it. Closing the share menu is not a failure. */
async function share(data: ShareData) {
  if (!navigator.canShare?.(data)) return false;
  try {
    await navigator.share(data);
    return true;
  } catch (error) {
    return error instanceof Error && error.name === "AbortError";
  }
}

/** Two ways to send an invitation: a picture with a code to scan, or words with a link. */
export function ShareInvite({ poster, message }: { poster: string; message: string }) {
  const [way, setWay] = useState<Way>("poster");
  const [status, setStatus] = useState("");
  const [picture, setPicture] = useState<{ file: File; url: string } | "failed">();
  const panel = useRef<HTMLDivElement>(null);
  const before = useRef(way);

  // Fetched ahead of the tap: phones only open the share menu straight after one.
  useEffect(() => {
    let url: string | undefined;
    const stop = new AbortController();
    fetch(poster, { signal: stop.signal })
      .then(async (response) => {
        if (!response.ok || response.headers.get("Content-Type") !== "image/png") throw response;
        const file = new File([await response.blob()], "game-night.png", { type: "image/png" });
        if (stop.signal.aborted) return;
        url = URL.createObjectURL(file);
        setPicture({ file, url });
      })
      .catch(() => {
        if (!stop.signal.aborted) setPicture("failed");
      });
    return () => {
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [poster]);

  useEffect(() => {
    if (way !== before.current && !still())
      panel.current?.animate(
        [{ opacity: 0, transform: `translateX(${way === "message" ? 24 : -24}px)` }, {}],
        { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    before.current = way;
  }, [way]);

  async function sendMessage() {
    setStatus("");
    if (await share({ text: message })) return;
    try {
      await navigator.clipboard.writeText(message);
      setStatus("Copied. Paste it into your chat.");
    } catch {
      setStatus("Press and hold the message to copy it.");
    }
  }

  async function sendPoster() {
    if (!picture || picture === "failed") return;
    setStatus("");
    if (await share({ files: [picture.file] })) return;
    const link = document.createElement("a");
    link.href = picture.url;
    link.download = picture.file.name;
    link.click();
    setStatus("Saved the poster. You can also press and hold it to share.");
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label="How to share"
        className="relative grid grid-cols-2 rounded-full bg-surface p-1"
      >
        <span
          aria-hidden
          className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-rule transition-transform duration-300 ease-(--ease-out) ${way === "message" ? "translate-x-full" : ""}`}
        />
        {WAYS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={way === key}
            onClick={() => {
              setWay(key);
              setStatus("");
            }}
            className="relative min-h-11 rounded-full font-semibold text-muted aria-pressed:text-ink"
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={panel} className="flex flex-col gap-5">
        {way === "message" ? (
          <>
            <p className="rounded-2xl rounded-br-sm bg-smash px-4 py-3 leading-snug break-words whitespace-pre-line text-on-art select-text">
              {message}
            </p>
            <button type="button" onClick={sendMessage} className={primaryButton}>
              Send message
            </button>
          </>
        ) : (
          <>
            {picture === "failed" ? (
              <p role="alert" className="text-danger">
                Could not make the poster. Go back and try again.
              </p>
            ) : picture ? (
              // A picture made for this page alone, so there is nothing for next/image to resize.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={picture.url}
                alt="The invitation as a poster, with a code to scan"
                className="mx-auto max-h-[60dvh] w-auto rounded-2xl ring-1 ring-rule"
              />
            ) : (
              <p role="status" className="grid h-[60dvh] place-items-center text-muted">
                Making the poster...
              </p>
            )}
            <button
              type="button"
              disabled={!picture || picture === "failed"}
              onClick={sendPoster}
              className={primaryButton}
            >
              Send poster
            </button>
          </>
        )}
      </div>
      <p role="status" className="text-center empty:hidden">
        {status}
      </p>
      <p className="text-sm text-muted">
        Only people you invited can open it. The street address and your note are left out.
      </p>
    </div>
  );
}
