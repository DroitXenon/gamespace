import { useCallback, useLayoutEffect, useRef } from "react";

const GLIDE = { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];

/**
 * Moves between the two steps of logging in. The page is centred, so a step of another height shifts
 * everything on it: what both steps have (`data-glide`) slides over from where it was, and what only
 * one has (`data-swap`) fades. Call what it returns just before the step changes.
 */
export function useStepGlide(step: unknown) {
  const before = useRef<{ spots: Map<string, DOMRect>; ghosts: HTMLElement[] }>(undefined);

  useLayoutEffect(() => {
    const old = before.current;
    before.current = undefined;
    if (!old) return;
    for (const ghost of old.ghosts) {
      document.body.append(ghost);
      const gone = () => ghost.remove();
      ghost
        .animate({ opacity: [1, 0] }, { duration: 140, easing: "ease-out", fill: "forwards" })
        .finished.then(gone, gone);
    }
    for (const item of all("[data-glide]")) {
      const from = old.spots.get(item.dataset.glide!);
      if (!from) continue;
      const to = item.getBoundingClientRect();
      const move = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.height / to.height})`;
      item.animate({ transform: [move, "none"], transformOrigin: ["0 0", "0 0"] }, GLIDE);
    }
    for (const item of all("[data-swap]")) {
      item.animate(
        { opacity: [0, 1] },
        { duration: 240, delay: 80, easing: "ease-out", fill: "backwards" },
      );
    }
  }, [step]);

  return useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    before.current = {
      spots: new Map(
        all("[data-glide]").map((item) => [item.dataset.glide!, item.getBoundingClientRect()]),
      ),
      ghosts: all("[data-swap]").map((item) => {
        const { left, top, width, height } = item.getBoundingClientRect();
        const ghost = item.cloneNode(true) as HTMLElement;
        ghost.inert = true;
        ghost.removeAttribute("data-swap");
        // The name slides over by itself, and nothing on the page may share an id.
        for (const part of ghost.querySelectorAll<HTMLElement>("[data-glide]")) {
          part.style.visibility = "hidden";
          part.removeAttribute("data-glide");
        }
        for (const part of [ghost, ...ghost.querySelectorAll("[id]")]) part.removeAttribute("id");
        Object.assign(ghost.style, {
          position: "fixed",
          margin: "0",
          left: `${left}px`,
          top: `${top}px`,
          width: `${width}px`,
          height: `${height}px`,
          pointerEvents: "none",
        });
        return ghost;
      }),
    };
  }, []);
}
