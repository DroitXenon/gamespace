import { useCallback, useEffect, useRef } from "react";

/** Pulled a quarter of its height, or this many pixels if that is less, a panel closes when let go. */
const FAR = 120;
/** Or when flicked down at least this fast, in pixels a millisecond. */
const FAST = 0.5;

/** Whether everything that scrolls between the finger and the panel is at its top. */
function atTop(from: Element, sheet: Element) {
  for (let at: Element | null = from; at; at = at.parentElement) {
    if (at.scrollTop > 0) return false;
    if (at === sheet) return true;
  }
  return true;
}

/**
 * A `<dialog>` that lies at the bottom of the screen: it opens when mounted, and slides away when
 * closed or pulled down with a finger. A pull that starts on scrolled text scrolls it as usual.
 */
export function useSlidingDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false);

  /** Slides away first; closing at once would make it vanish. */
  const close = useCallback((pulled = false) => {
    const sheet = dialog.current;
    if (!sheet || leaving.current) return;
    leaving.current = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timing = {
      duration: still ? 0 : 260,
      // Already moving when it was pulled, so it must not start again from rest.
      easing: pulled ? "ease-out" : "cubic-bezier(0.4, 0, 1, 1)",
      fill: "forwards",
    } as const;
    sheet.animate({ opacity: 0 }, { ...timing, pseudoElement: "::backdrop" });
    const slide = sheet.animate({ transform: "translateY(100%)" }, timing);
    slide.onfinish = () => sheet.close();
  }, []);

  useEffect(() => {
    const sheet = dialog.current;
    if (!sheet) return;
    if (!sheet.open) sheet.showModal();

    let start: { x: number; y: number } | null = null;
    let pulling = false;
    let pulled = 0;
    let speed = 0;
    let last = { y: 0, at: 0 };

    const begin = (event: TouchEvent) => {
      const target = event.target as Element;
      const { clientX: x, clientY: y } = event.touches[0];
      const free =
        event.touches.length === 1 &&
        !leaving.current &&
        // The dark part around the panel, and handles that are dragged themselves.
        target !== sheet &&
        !target.closest(".touch-none") &&
        atTop(target, sheet);
      if (pulling) settle();
      start = free ? { x, y } : null;
      // Measured from the first touch: a quick flick is only two or three moves long.
      last = { y, at: event.timeStamp };
      speed = 0;
    };
    const move = (event: TouchEvent) => {
      if (!start) return;
      const { clientX: x, clientY: y } = event.touches[0];
      const down = y - start.y;
      if (!pulling) {
        const across = Math.abs(x - start.x);
        if (Math.max(Math.abs(down), across) < 4) return;
        // Upwards or sideways is for the browser, and so is a scroll it has already begun.
        if (down <= across || !event.cancelable) {
          start = null;
          return;
        }
        pulling = true;
        start.y = y;
        sheet.style.transition = "none";
      }
      event.preventDefault();
      pulled = Math.max(y - start.y, 0);
      const time = event.timeStamp - last.at;
      if (time > 0) speed = 0.4 * speed + 0.6 * ((y - last.y) / time);
      last = { y, at: event.timeStamp };
      sheet.style.translate = `0 ${pulled}px`;
    };
    /** Back to where it was. */
    const settle = () => {
      pulling = false;
      sheet.style.transition = "translate 320ms cubic-bezier(0.32, 0.72, 0, 1)";
      sheet.style.translate = "0 0";
    };
    const end = (event: TouchEvent) => {
      start = null;
      if (!pulling) return;
      // A finger that stopped before letting go is not a flick.
      const flicked = event.timeStamp - last.at < 100 && speed > FAST;
      const enough = pulled > Math.min(sheet.offsetHeight / 4, FAR) && speed > -FAST;
      if (event.type === "touchend" && (flicked || enough)) {
        pulling = false;
        close(true);
      } else settle();
    };
    sheet.addEventListener("touchstart", begin, { passive: true });
    // Not passive, so that a pull can keep the text inside from scrolling.
    sheet.addEventListener("touchmove", move, { passive: false });
    sheet.addEventListener("touchend", end);
    sheet.addEventListener("touchcancel", end);
    return () => {
      sheet.removeEventListener("touchstart", begin);
      sheet.removeEventListener("touchmove", move);
      sheet.removeEventListener("touchend", end);
      sheet.removeEventListener("touchcancel", end);
    };
  }, [close]);

  return { dialog, close };
}

/** The little bar that shows a panel can be pulled down. */
export const handleClass =
  "before:absolute before:top-2 before:left-1/2 before:h-1 before:w-9 before:-translate-x-1/2 before:rounded-full before:bg-line sm:before:hidden";
