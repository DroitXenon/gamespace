"use client";

import { useEffect, useRef, useState } from "react";
import type { Player } from "./engine";
import { quietButtonClass } from "./parts";
import { t } from "./t";

type Drag = {
  players: Player[];
  from: number;
  startY: number;
  dy: number;
  tops: number[];
  step: number;
};

function moved(players: Player[], from: number, to: number) {
  const order = [...players];
  order.splice(to, 0, ...order.splice(from, 1));
  return order;
}

/** Where the dragged row would land: the slot whose top is closest to its own. */
function landing({ tops, from, dy }: Drag) {
  const top = tops[from] + dy;
  return tops.reduce(
    (best, t, i) => (Math.abs(t - top) < Math.abs(tops[best] - top) ? i : best),
    from,
  );
}

/** The host's player list. Drag a handle, or focus it and press the arrow keys. */
export function SeatList({
  players,
  me,
  pending,
  onOrder,
  onRemove,
}: {
  players: Player[];
  me: string;
  pending: boolean;
  onOrder: (order: string[]) => void;
  onRemove: (id: string) => void;
}) {
  const [early] = useState(() => players.map((p) => p.id));
  const list = useRef<HTMLOListElement>(null);
  const refocus = useRef<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  // Shows the new order while it is being saved, until fresh data replaces it.
  const [saving, setSaving] = useState<{ was: Player[]; now: Player[] } | null>(null);
  const settled = pending && saving?.was === players ? saving.now : players;
  // The list holds still during a drag, even if someone joins.
  const shown = drag?.players ?? settled;
  const to = drag ? landing(drag) : -1;

  // Moving a row in the page can drop keyboard focus from its handle.
  useEffect(() => {
    if (!refocus.current) return;
    list.current?.querySelector<HTMLElement>(`[data-handle="${refocus.current}"]`)?.focus();
  }, [shown]);

  function save(order: Player[]) {
    setSaving({ was: players, now: order });
    onOrder(order.map((p) => p.id));
  }

  function shift(i: number) {
    if (!drag) return 0;
    if (i === drag.from) return drag.dy;
    if (i > drag.from && i <= to) return -drag.step;
    if (i < drag.from && i >= to) return drag.step;
    return 0;
  }

  return (
    <ol ref={list} className="mt-3 flex flex-col gap-2">
      {shown.map((player, i) => {
        const dragging = drag?.from === i;
        return (
          <li
            key={player.id}
            style={drag ? { transform: `translateY(${shift(i)}px)` } : undefined}
            className={`flex min-h-14 items-center gap-2 rounded-2xl border border-white/10 bg-[#0e0e11] py-1.5 pr-3 pl-1.5 ${
              dragging
                ? "relative z-10 outline-2 outline-ink"
                : drag
                  ? "transition-transform motion-reduce:transition-none"
                  : early.includes(player.id)
                    ? ""
                    : "rise"
            }`}
          >
            <button
              data-handle={player.id}
              aria-label={t("Move {name}, seat {n} of {total}. Use the up and down arrow keys.", {
                name: player.name,
                n: i + 1,
                total: shown.length,
              })}
              onBlur={() => {
                if (refocus.current === player.id && !pending) refocus.current = null;
              }}
              onKeyDown={(event) => {
                const next = i + (event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0);
                if (next === i) return;
                event.preventDefault();
                if (pending || next < 0 || next >= shown.length) return;
                refocus.current = player.id;
                save(moved(shown, i, next));
              }}
              onPointerDown={(event) => {
                if (pending || drag || event.button !== 0 || !list.current) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                refocus.current = null;
                const rows = [...list.current.children].map((row) => row.getBoundingClientRect());
                setDrag({
                  players: shown,
                  from: i,
                  startY: event.pageY,
                  dy: 0,
                  tops: tops(rows, i),
                  step: rows[i].height + 8,
                });
              }}
              onPointerMove={(event) => {
                if (dragging) setDrag({ ...drag, dy: event.pageY - drag.startY });
              }}
              onPointerUp={() => {
                if (!dragging) return;
                setDrag(null);
                if (to !== i) save(moved(shown, i, to));
              }}
              onPointerCancel={() => setDrag(null)}
              className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-xl text-muted active:cursor-grabbing"
            >
              <svg
                viewBox="0 0 20 20"
                aria-hidden
                className="size-5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M3 5h14M3 10h14M3 15h14" />
              </svg>
            </button>
            <span className="min-w-0 flex-1 text-lg font-semibold break-words select-none">
              {t("No. {n} {name}", { n: i + 1, name: player.name })}
              {player.id === me && <span className="font-normal text-muted">{t(" (host)")}</span>}
            </span>
            {player.id !== me && (
              <button
                disabled={pending}
                aria-label={t("Remove {name}", { name: player.name })}
                onClick={() => onRemove(player.id)}
                className={`${quietButtonClass} shrink-0`}
              >
                {t("Remove")}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** The top edge the dragged row would have in each slot; rows can differ in height. */
function tops(rows: DOMRect[], from: number) {
  return rows.map((row, i) => (i > from ? row.bottom - rows[from].height : row.top));
}
