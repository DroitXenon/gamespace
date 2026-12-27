"use client";

import { useEffect, useRef } from "react";

/** A panel that slides up over the page. It opens when mounted; `onClose` should unmount it. */
export function Sheet(props: {
  title: string;
  /** The text of the button that closes it. */
  done: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { title, done, onClose, children } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    // The browser picks the close button, which then shows a focus ring nobody asked for.
    heading.current?.focus();
  }, []);

  /** Slides away first; closing at once would make it vanish. */
  function close() {
    const sheet = dialog.current;
    if (!sheet) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timing = { duration: still ? 0 : 200, easing: "ease-in", fill: "forwards" } as const;
    sheet.animate({ opacity: 0 }, { ...timing, pseudoElement: "::backdrop" });
    const leaving = sheet.animate({ transform: "translateY(100%)" }, timing);
    leaving.onfinish = () => sheet.close();
  }

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="sheet mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-xl overscroll-contain rounded-t-3xl bg-ground text-ink outline outline-line backdrop:bg-black/70 sm:mb-auto sm:rounded-3xl"
    >
      <div className="gutter pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-ground py-3">
          <h2 ref={heading} tabIndex={-1} className="min-w-0 truncate text-2xl font-bold outline-none!">{title}</h2>
          <button
            type="button"
            onClick={close}
            className="min-h-11 shrink-0 rounded-full border border-line px-4 font-semibold active:bg-surface"
          >
            {done}
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
