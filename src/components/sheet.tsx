"use client";

import { useEffect, useRef } from "react";
import { handleClass, useSlidingDialog } from "./swipe-down";

/**
 * A panel that slides up over the page. It opens when mounted; `onClose` should unmount it.
 * A swipe down closes it too.
 */
export function Sheet(props: {
  title: string;
  /** What the button that closes it is called; it shows a cross. */
  done: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { title, done, onClose, children } = props;
  const { dialog, close } = useSlidingDialog();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // The browser picks the close button, which then shows a focus ring nobody asked for.
    heading.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="sheet mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[1.75rem] border-t border-white/15 bg-sheet text-ink backdrop:bg-black/65 open:flex sm:mb-auto sm:rounded-[1.75rem] sm:border"
    >
      <div
        className={`gutter relative flex shrink-0 items-center justify-between gap-3 pt-6 pb-3 ${handleClass}`}
      >
        <h2
          ref={heading}
          tabIndex={-1}
          className="min-w-0 truncate text-2xl font-bold outline-none!"
        >
          {title}
        </h2>
        <button
          type="button"
          aria-label={done}
          onClick={() => close()}
          className="-mr-1 grid size-11 shrink-0 place-items-center rounded-full bg-rule active:bg-line"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-5 stroke-current"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      {/* Only this part scrolls, so the phone slides the panel without drawing all of it. */}
      <div className="gutter min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </dialog>
  );
}
