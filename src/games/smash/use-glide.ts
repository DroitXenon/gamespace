import { useLayoutEffect, useRef } from "react";

type Spot = { x: number; y: number };

/**
 * Moves the fighters to their new places when `news` changes: those already near the screen slide
 * over, the rest fade in. Only what can be seen is animated, so it stays smooth with all 89.
 */
export function useGlide(news: string) {
  const list = useRef<HTMLDivElement>(null);
  const last = useRef<{ news: string; spots: Map<string, Spot> }>(undefined);

  // Runs after every change, typing included, so the places it starts from are always right.
  useLayoutEffect(() => {
    const box = list.current;
    if (!box) return;
    const top = box.getBoundingClientRect();
    const height = window.innerHeight;
    const before = last.current;
    const moving = before && before.news !== news;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spots = new Map<string, Spot>();
    const items = [...box.querySelectorAll<HTMLElement>("[data-fighter]")].map((item) => {
      // Measured where it belongs, not where an earlier slide has it.
      item.getAnimations().forEach((animation) => animation.cancel());
      return { item, at: item.getBoundingClientRect() };
    });
    for (const { item, at } of items) {
      const spot = { x: at.x - top.x, y: at.y - top.y };
      spots.set(item.dataset.fighter!, spot);
      if (!moving || calm || at.bottom < 0 || at.top > height) continue;
      const old = before.spots.get(item.dataset.fighter!);
      const near = old && Math.abs(old.y - spot.y) < height;
      item.animate(
        near
          ? { transform: [`translate(${old.x - spot.x}px, ${old.y - spot.y}px)`, "none"] }
          : { opacity: [0, 1], transform: ["scale(0.9)", "none"] },
        { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
    last.current = { news, spots };
  });
  return list;
}
