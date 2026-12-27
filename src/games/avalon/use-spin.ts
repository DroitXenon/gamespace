import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

const FULL = 2 * Math.PI;
/** How far a flick carries: its speed times this many milliseconds. */
const GLIDE = 550;
/** How long the table stays where it was left before it comes home. */
const REST = 3000;

type Drag = { x: number; y: number; angle: number; at: number; speed: number; flat: boolean };

/**
 * Lets a finger turn the table: it follows, glides on after a flick, and a few seconds later comes
 * home by itself. `home` is the angle that puts the right person at the bottom. The angle lives in
 * the CSS variable `--turn`, so nothing renders while it moves. Every new `step` brings it home at
 * once, after a full spin if `twirl`.
 */
export function useSpin(home: number, step: string, twirl: boolean) {
  const table = useRef<HTMLElement>(null);
  const [start] = useState(home);
  const turn = useRef(home);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef(0);
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);

  const draw = useCallback((angle: number) => {
    turn.current = angle;
    table.current?.style.setProperty("--turn", `${angle.toFixed(4)}rad`);
  }, []);

  const goTo = useCallback(
    (to: number, ms: number) => {
      cancelAnimationFrame(frame.current);
      const node = table.current;
      if (!node) return;
      const from = turn.current;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const began = performance.now();
      node.dataset.spinning = "";
      const tick = (now: number) => {
        const part = still ? 1 : Math.min(Math.max(now - began, 0) / ms, 1);
        draw(from + (to - from) * (1 - (1 - part) ** 3));
        if (part < 1) frame.current = requestAnimationFrame(tick);
        else delete node.dataset.spinning;
      };
      frame.current = requestAnimationFrame(tick);
    },
    [draw],
  );

  /** The short way round, plus a full turn if asked. */
  const goHome = useCallback(
    (extra: number, ms: number) => {
      const near = home + Math.round((turn.current - home) / FULL) * FULL;
      if (extra || Math.abs(near - turn.current) > 0.001) goTo(near + extra, ms);
    },
    [home, goTo],
  );
  const comeBack = useRef(goHome);
  const last = useRef(step);
  useEffect(() => {
    comeBack.current = goHome;
    if (last.current === step) return;
    last.current = step;
    if (drag.current) return;
    clearTimeout(rest.current);
    goHome(twirl ? FULL : 0, twirl ? 1600 : 900);
  }, [step, twirl, goHome]);
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(rest.current);
    },
    [],
  );

  /** Where a finger is round the table, measured the way the seats are. */
  function read(event: PointerEvent) {
    // The round top, without the names that hang below it.
    const top = event.currentTarget.firstElementChild ?? event.currentTarget;
    const box = top.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) / (box.width / 2);
    const y = (event.clientY - box.top - box.height / 2) / (box.height / 2);
    return { angle: Math.atan2(-x, y), far: Math.hypot(x, y), half: box.width / 2 };
  }

  function release() {
    const held = drag.current;
    if (!held) return;
    drag.current = null;
    const speed = performance.now() - held.at < 80 ? held.speed : 0;
    // Easing out over three times GLIDE starts at exactly the finger's speed.
    if (Math.abs(speed) > 0.0002) goTo(turn.current + speed * GLIDE, GLIDE * 3);
    else delete table.current?.dataset.spinning;
    rest.current = setTimeout(() => comeBack.current(0, 1100), REST);
  }

  return {
    ref: table,
    style: { "--turn": `${start.toFixed(4)}rad` } as React.CSSProperties,
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      cancelAnimationFrame(frame.current);
      clearTimeout(rest.current);
      moved.current = false;
      const { angle, far } = read(event);
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        angle,
        at: performance.now(),
        speed: 0,
        // Close to the middle, angles jump about, so sideways movement turns it instead.
        flat: far < 0.5,
      };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const held = drag.current;
      if (!held || !event.isPrimary) return;
      const { angle, half } = read(event);
      if (!moved.current) {
        if (Math.hypot(event.clientX - held.x, event.clientY - held.y) < 8) return;
        moved.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.spinning = "";
        Object.assign(held, { x: event.clientX, y: event.clientY, angle });
        return;
      }
      const by = held.flat
        ? (held.x - event.clientX) / half
        : Math.atan2(Math.sin(angle - held.angle), Math.cos(angle - held.angle));
      const now = performance.now();
      const speed = by / Math.max(now - held.at, 1);
      Object.assign(held, {
        x: event.clientX,
        y: event.clientY,
        angle,
        at: now,
        speed: held.speed * 0.4 + speed * 0.6,
      });
      draw(turn.current + by);
    },
    onPointerUp: release,
    onPointerCancel: release,
    /** Turning the table by a person must not also pick them. */
    onClickCapture(event: React.MouseEvent) {
      if (!moved.current) return;
      moved.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    onDragStart: (event: React.DragEvent) => event.preventDefault(),
  };
}
