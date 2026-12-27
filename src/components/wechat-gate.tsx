"use client";

import { useState } from "react";
import { STAY_COOKIE } from "@/lib/wechat";
import { primaryButton } from "./form";

/**
 * Asks people who open the site inside WeChat to move to their own browser. WeChat lets no page
 * do that by itself, so this shows the way. It stands in for the page rather than covering it, so
 * a login redirect waits and WeChat hands the browser the link that was opened.
 */
export function WeChatGate({ ask, children }: { ask: boolean; children: React.ReactNode }) {
  const [asking, setAsking] = useState(ask);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  if (!asking) return children;

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }

  function stay() {
    document.cookie = `${STAY_COOKIE}=1; path=/; samesite=lax`;
    setAsking(false);
  }

  return (
    <main className="gutter mx-auto flex w-full max-w-md flex-1 flex-col gap-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Points at WeChat's menu button. */}
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        className="size-16 self-end fill-none stroke-smash"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 42C8 24 20 12 40 8M28 4l13 4-7 12" />
      </svg>
      <h1 className="display text-3xl">Open in your browser</h1>
      <p className="text-lg text-muted">
        Gamespace works better outside WeChat. You will need to log in there once.
      </p>
      <ol className="space-y-4 rounded-2xl bg-surface p-4 text-lg leading-snug">
        <li className="flex gap-3">
          <Step>1</Step>
          <span>
            Tap <b>...</b> at the top right.
          </span>
        </li>
        <li className="flex gap-3">
          <Step>2</Step>
          <span>
            Choose <b>Open in Default Browser</b> <span lang="zh-Hans">(在默认浏览器打开)</span>.
          </span>
        </li>
      </ol>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={copy} className={primaryButton}>
          {copied === "yes" ? "Link copied" : "Copy link instead"}
        </button>
        <p role="status" className="text-center text-muted empty:hidden">
          {copied === "yes" && "Paste it into your browser."}
          {copied === "no" && "WeChat did not allow copying. Use the ... menu instead."}
        </p>
        <button type="button" onClick={stay} className="min-h-11 text-muted underline">
          Continue in WeChat
        </button>
      </div>
    </main>
  );
}

function Step({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-sm font-bold"
    >
      {children}
    </span>
  );
}
