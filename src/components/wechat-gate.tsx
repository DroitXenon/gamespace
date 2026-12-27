/**
 * Shown instead of every page inside WeChat's own browser. WeChat lets no page open another
 * browser by itself, so this shows the way. The address stays the one that was opened, and
 * WeChat hands that to the browser.
 */
export function WeChatGate() {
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
      <h1 className="display text-3xl">Open in Safari or Chrome</h1>
      <p className="text-lg text-muted">
        Gamespace does not work inside WeChat. You will need to log in once in your browser.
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
