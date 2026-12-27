"use client";

import { useEffect, useLayoutEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { Avatar } from "@/components/avatar";
import { ANSWERS, type Night } from "@/lib/nights";
import { react } from "./actions";
import { CLOSE, holdPageHeight, SPRING, still } from "./pop";
import { ReactButton } from "./react-button";

const GLIDE = { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

/** Flies an emoji from where it was tapped to its place on a picture, where it lands with a bounce. */
function fly(emoji: HTMLElement, from: DOMRect) {
  const to = emoji.getBoundingClientRect();
  const x = from.x + from.width / 2 - (to.x + to.width / 2);
  const y = from.y + from.height / 2 - (to.y + to.height / 2);
  emoji.animate(
    [
      { transform: `translate(${x}px, ${y}px) scale(1.5)`, zIndex: 6, easing: "ease-out" },
      {
        transform: `translate(${x * 0.55}px, ${y * 0.65 - 24}px) scale(2.2)`,
        zIndex: 6,
        offset: 0.4,
        easing: "ease-in",
      },
      { transform: "scale(0.8)", zIndex: 6, offset: 0.8, easing: "ease-out" },
      { transform: "scale(1.25)", zIndex: 6, offset: 0.9 },
      { transform: "none", zIndex: 6 },
    ],
    { duration: 560 },
  );
}

/** Opens or closes the space smoothly, so what is below slides along. Returns the animation. */
function stretch(box: HTMLElement, from: number, to: number) {
  // Hides what has no room yet. Sideways, emoji still hang over the edge.
  box.style.overflowY = "clip";
  const moving = box.animate([{ height: `${from}px` }, { height: `${to}px` }], GLIDE);
  moving.onfinish = () => box.style.removeProperty("overflow-y");
  return moving;
}

/** Your emoji, and who is coming. */
export function GuestReplies({ night, memberId }: { night: Night; memberId: string }) {
  const [mine, show] = useOptimistic<string | null>(night.emoji[memberId] ?? null);
  const [error, setError] = useState<string>();
  const [, start] = useTransition();
  const root = useRef<HTMLDivElement>(null);
  const tapped = useRef<DOMRect>(null);
  const before = useRef(mine);
  const places = useRef<Map<string, { x: number; y: number }>>(null);
  const height = useRef<number>(null);
  const stretching = useRef<Animation>(null);
  const emojiOf = (id: string) => (id === memberId ? mine : night.emoji[id]);
  const myEmoji = () => [...(root.current?.querySelectorAll<HTMLElement>("[data-my-emoji]") ?? [])];

  async function choose(emoji: string, from: DOMRect) {
    const next = mine === emoji ? null : emoji;
    tapped.current = from;
    holdPageHeight(root.current);
    if (!next && !still())
      await Promise.all(
        myEmoji().map((one) =>
          one.animate([{}, { opacity: 0, transform: "scale(0)" }], CLOSE).finished.catch(() => {}),
        ),
      );
    start(async () => {
      show(next);
      setError((await react(night.id, next))?.error);
    });
  }

  // Only when it changes, so swiping back to the page never replays it.
  useEffect(() => {
    if (mine && mine !== before.current && !still())
      for (const emoji of myEmoji()) {
        if (emoji.dataset.myEmoji === "picture" && tapped.current) fly(emoji, tapped.current);
        else emoji.animate([{ transform: "scale(0)" }, { transform: "none" }], SPRING);
      }
    before.current = mine;
    tapped.current = null;
  }, [mine]);

  // When someone's answer changes, everyone slides to their new place and newcomers pop in.
  useLayoutEffect(() => {
    const box = root.current;
    if (box) {
      // Mid-stretch, carry on from the height it has now.
      const running = stretching.current?.playState === "running";
      const from = running ? box.offsetHeight : height.current;
      stretching.current?.cancel();
      box.style.removeProperty("overflow-y");
      const to = box.offsetHeight;
      if (from !== null && from !== to && !still()) stretching.current = stretch(box, from, to);
      height.current = to;
    }
    const old = places.current;
    const now = new Map<string, { x: number; y: number }>();
    for (const one of root.current?.querySelectorAll<HTMLElement>("[data-place]") ?? []) {
      const key = one.dataset.place!;
      const at = { x: one.offsetLeft, y: one.offsetTop };
      now.set(key, at);
      if (!old || still()) continue;
      const was = old.get(key);
      if (!was) one.animate([{ opacity: 0, transform: "scale(0.5)" }, {}], SPRING);
      else if (was.x !== at.x || was.y !== at.y)
        one.animate(
          [{ transform: `translate(${was.x - at.x}px, ${was.y - at.y}px)` }, { transform: "none" }],
          GLIDE,
        );
    }
    places.current = now;
  }, [night]);

  return (
    <div ref={root} className="relative flex flex-col gap-4">
      <ReactButton mine={mine} onChoose={choose} />
      <p role="alert" className="text-danger empty:hidden">
        {error}
      </p>
      {ANSWERS.map(
        ({ key, label }) =>
          night.answers[key].length > 0 && (
            <section key={key}>
              <h3 data-place={key} className="font-semibold">
                {label} <span className="text-muted">{night.answers[key].length}</span>
              </h3>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {night.answers[key].map(({ id, name, avatarUrl }) => (
                  <li
                    key={id}
                    data-place={`guest ${id}`}
                    className="flex min-w-0 origin-left items-center gap-2"
                  >
                    <span className="relative shrink-0">
                      <Avatar name={name} url={avatarUrl} className="size-8 text-sm" />
                      {emojiOf(id) && (
                        <span
                          data-my-emoji={id === memberId ? "picture" : undefined}
                          className="absolute -top-1.5 -right-2 text-base leading-none"
                        >
                          {emojiOf(id)}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 truncate">{name}</span>
                  </li>
                ))}
              </ul>
            </section>
          ),
      )}
      {night.waiting.length > 0 && (
        <p data-place="waiting" className="text-sm break-words text-muted">
          No reply yet:{" "}
          {night.waiting
            .map(({ id, name }) => [name, emojiOf(id)].filter(Boolean).join(" "))
            .join(", ")}
        </p>
      )}
    </div>
  );
}
