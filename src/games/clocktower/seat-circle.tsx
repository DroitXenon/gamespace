"use client";

import { Late, useNews } from "@/components/motion";
import { SEAT, seatLayout } from "./circle";
import { claimOf, MARKS, seatName, tally, type Notebook, type Seat } from "./notebook";
import { nameOfId, t } from "./t";

const leanColour = { good: "bg-ct-good text-on-art", evil: "bg-ct-evil text-on-art" };

function describe(book: Notebook, seat: Seat, characters: string) {
  return [
    seatName(book, seat),
    seat.id === book.me && t("you"),
    seat.traveller && t("Traveller"),
    seat.dead && (seat.ghostVoteUsed ? t("dead, ghost vote used") : t("dead, ghost vote left")),
    seat.lean && (seat.lean === "good" ? t("probably good") : t("probably evil")),
    characters && t("maybe {names}", { names: characters }),
    claimOf(seat) && t("says {name}", { name: nameOfId(book.script, claimOf(seat)!) }),
    ...MARKS.map(({ id, label }) => seat.marks.includes(id) && t(label)),
    seat.note.trim() && t("has a note"),
  ]
    .filter(Boolean)
    .join(t(", "));
}

export function SeatCircle({ book, onPick }: { book: Notebook; onPick: (id: string) => void }) {
  const { height, seats } = seatLayout(book.seats.length);
  const { alive, votesNeeded, ghostVotes } = tally(book.seats);
  const living = useNews<HTMLSpanElement>(alive, "pop");
  return (
    <div className="relative mx-auto w-full max-w-md" style={{ height }}>
      <div className="absolute inset-0 m-auto flex h-fit w-32 flex-col text-center">
        <p>
          <span ref={living} className="inline-block text-3xl font-extrabold">{alive}</span>
          {t(" alive")}
        </p>
        <p className="text-sm text-muted">
          {t(votesNeeded === 1 ? "{n} vote to execute" : "{n} votes to execute", {
            n: votesNeeded,
          })}
        </p>
        <p className="text-sm text-muted">
          {t(ghostVotes === 1 ? "{n} ghost vote left" : "{n} ghost votes left", { n: ghostVotes })}
        </p>
      </div>
      <ol>
        {book.seats.map((seat, i) => {
          const { x, y } = seats[i];
          const names = seat.characters.map((id) => nameOfId(book.script, id));
          const claim = claimOf(seat);
          return (
            <Late
              as="li"
              how="pop"
              key={seat.id}
              className="absolute -translate-1/2 transition-[left,top] duration-300"
              style={{
                width: SEAT.width,
                height: SEAT.height,
                left: `calc(50% + ${x} * (50% - ${SEAT.width / 2}px))`,
                top: `calc(50% + ${y} * (50% - ${SEAT.height / 2}px))`,
              }}
            >
              <button
                aria-label={describe(book, seat, names.join(t(" or ")))}
                onClick={() => onPick(seat.id)}
                className="flex size-full flex-col items-center"
              >
                <span
                  className={`relative grid size-11 shrink-0 place-items-center rounded-full border-2 text-lg font-extrabold transition duration-300 ${
                    seat.id === book.me ? "border-ink" : "border-line"
                  } ${seat.lean ? leanColour[seat.lean] : "bg-surface"} ${seat.dead ? "opacity-60" : ""}`}
                >
                  {Array.from(seat.name.trim() || String(i + 1))
                    .slice(0, 2)
                    .join("")}
                  {seat.dead && (
                    <Late as="span" how="stroke" className="absolute inset-0">
                      <svg viewBox="0 0 44 44" stroke="currentColor" strokeWidth="3">
                        <path pathLength={1} d="M7 37L37 7" />
                      </svg>
                    </Late>
                  )}
                  {seat.marks.length > 0 && (
                    <Late
                      as="span"
                      how="pop"
                      key={seat.marks.join()}
                      className="absolute -right-3 -bottom-1 rounded-full bg-ink px-1.5 text-xs leading-5 text-ground"
                    >
                      {MARKS.filter(({ id }) => seat.marks.includes(id))
                        .map(({ badge }) => t(badge))
                        .join("")}
                    </Late>
                  )}
                </span>
                <span
                  className={`w-full truncate text-sm leading-5 font-semibold ${seat.dead ? "line-through" : ""}`}
                >
                  {seat.id === book.me ? t("You") : seatName(book, seat)}
                </span>
                <span className="w-full truncate text-xs text-muted">
                  {names[0]
                    ? `${names[0]}${names.length > 1 ? ` +${names.length - 1}` : ""}`
                    : claim
                      ? t("says {name}", { name: nameOfId(book.script, claim) })
                      : seat.traveller
                        ? t("Traveller")
                        : ""}
                </span>
              </button>
            </Late>
          );
        })}
      </ol>
    </div>
  );
}
