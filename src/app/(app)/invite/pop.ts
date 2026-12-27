/** Goes a little past the end and settles, like a bubble in Messages. */
export const SPRING = { duration: 340, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" };
export const CLOSE = { duration: 130, easing: "ease-in", fill: "forwards" } as const;

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Call before changing who is where. A page that gets shorter while someone is at its end would jump
 * under the animation, so it keeps its height and only grows.
 */
export function holdPageHeight(inside: Element | null) {
  const page = inside?.closest<HTMLElement>("[data-page]");
  if (page) page.style.minHeight = `${page.offsetHeight}px`;
}
