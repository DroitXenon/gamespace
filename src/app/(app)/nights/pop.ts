/** Goes a little past the end and settles, like a bubble in Messages. */
export const SPRING = { duration: 340, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" };
export const CLOSE = { duration: 130, easing: "ease-in", fill: "forwards" } as const;

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
