/**
 * Shown instead of every page inside WeChat's own browser. WeChat lets no page open another
 * browser by itself, so this shows the way. The address stays the one that was opened, and
 * WeChat hands that to the browser.
 */
export function WeChatGate() {
  return (
    <main className="gutter mx-auto flex w-full max-w-md flex-1 flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      {/* One line from the title up to WeChat's menu button. */}
      <svg
        aria-hidden
        viewBox="0 0 320 250"
        className="w-full fill-none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id="way-out" gradientUnits="userSpaceOnUse" x1="8" y1="246" x2="250" y2="40">
            <stop stopColor="var(--color-smash)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--color-smash)" />
          </linearGradient>
        </defs>
        <path d="M8 246C14 130 120 44 304 12" stroke="url(#way-out)" />
        <path d="M290 5l14 7-9 13" className="stroke-smash" />
      </svg>
      <h1 className="display mt-8 text-4xl">
        Open in
        <br />
        Browser
      </h1>
      <ol className="mt-8 divide-y divide-rule border-y border-rule text-lg leading-snug">
        <li className="flex items-center gap-4 py-4">
          <Icon>
            <circle cx="5" cy="12" r="1.75" className="fill-current stroke-none" />
            <circle cx="12" cy="12" r="2.5" className="fill-current stroke-none" />
            <circle cx="19" cy="12" r="1.75" className="fill-current stroke-none" />
          </Icon>
          <span>Tap the menu at the top right</span>
        </li>
        <li className="flex items-center gap-4 py-4">
          <Icon>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
          </Icon>
          <span>
            Choose Open in Default Browser
            <span lang="zh-Hans" className="mt-0.5 block text-base text-muted">
              在默认浏览器打开
            </span>
          </span>
        </li>
      </ol>
    </main>
  );
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6 shrink-0 fill-none stroke-current text-smash"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {children}
    </svg>
  );
}
