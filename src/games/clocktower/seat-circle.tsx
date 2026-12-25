import { CHARACTERS } from "./characters";
import { SEAT, seatLayout } from "./circle";
import { seatName, tally, type Notebook, type Seat } from "./notebook";

const leanColour = { good: "bg-ct-good text-on-art", evil: "bg-ct-evil text-on-art" };

function describe(book: Notebook, seat: Seat, characters: string) {
  return [
    seatName(book, seat),
    seat.id === book.me && "you",
    seat.traveller && "Traveller",
    seat.dead && (seat.ghostVoteUsed ? "dead, ghost vote used" : "dead, ghost vote left"),
    seat.lean && `probably ${seat.lean}`,
    characters && `maybe ${characters}`,
    seat.note.trim() && "has a note",
  ]
    .filter(Boolean)
    .join(", ");
}

export function SeatCircle({ book, onPick }: { book: Notebook; onPick: (id: string) => void }) {
  const { height, seats } = seatLayout(book.seats.length);
  const { alive, votesNeeded, ghostVotes } = tally(book.seats);
  const nameOf = (id: string) =>
    CHARACTERS.get(id)?.name ??
    book.script.characters.flatMap((c) => (typeof c !== "string" && c.id === id ? c.name : []))[0] ??
    id;
  return (
    <div className="relative mx-auto w-full max-w-md" style={{ height }}>
      <div className="absolute inset-0 m-auto flex h-fit w-32 flex-col text-center">
        <p>
          <span className="text-3xl font-extrabold">{alive}</span> alive
        </p>
        <p className="text-sm text-muted">
          {votesNeeded} {votesNeeded === 1 ? "vote" : "votes"} to execute
        </p>
        <p className="text-sm text-muted">
          {ghostVotes} ghost {ghostVotes === 1 ? "vote" : "votes"} left
        </p>
      </div>
      <ol>
        {book.seats.map((seat, i) => {
          const { x, y } = seats[i];
          const names = seat.characters.map(nameOf);
          return (
            <li
              key={seat.id}
              className="absolute -translate-1/2"
              style={{
                width: SEAT.width,
                height: SEAT.height,
                left: `calc(50% + ${x} * (50% - ${SEAT.width / 2}px))`,
                top: `calc(50% + ${y} * (50% - ${SEAT.height / 2}px))`,
              }}
            >
              <button
                aria-label={describe(book, seat, names.join(" or "))}
                onClick={() => onPick(seat.id)}
                className="flex size-full flex-col items-center"
              >
                <span
                  className={`relative grid size-11 shrink-0 place-items-center rounded-full border-2 text-lg font-extrabold ${
                    seat.id === book.me ? "border-ink" : "border-line"
                  } ${seat.lean ? leanColour[seat.lean] : "bg-surface"} ${seat.dead ? "opacity-60" : ""}`}
                >
                  {Array.from(seatName(book, seat).replace(/^Seat /, "")).slice(0, 2).join("")}
                  {seat.dead && (
                    <svg viewBox="0 0 44 44" className="absolute inset-0" stroke="currentColor" strokeWidth="3">
                      <path d="M7 37L37 7" />
                    </svg>
                  )}
                </span>
                <span className={`w-full truncate text-sm leading-5 font-semibold ${seat.dead ? "line-through" : ""}`}>
                  {seat.id === book.me ? "You" : seatName(book, seat)}
                </span>
                <span className="w-full truncate text-xs text-muted">
                  {names[0] ? `${names[0]}${names.length > 1 ? ` +${names.length - 1}` : ""}` : seat.traveller ? "Traveller" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
