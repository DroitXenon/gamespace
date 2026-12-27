import type { Move } from "./engine";
import type { Hero, Kingdom } from "./heroes";
import type { View } from "./view";

export type PhaseProps = { view: View; pending: boolean; send: (move: Move) => void };

export const buttonClass =
  "min-h-14 w-full rounded-full bg-ink px-6 text-lg font-bold text-ground disabled:opacity-50";
export const quietButtonClass =
  "min-h-11 rounded-full border border-line px-4 font-semibold active:bg-surface disabled:opacity-50";
/** One of a row of choices. */
export const choiceClass =
  "min-h-11 rounded-xl bg-ground font-semibold aria-pressed:bg-ink aria-pressed:text-ground disabled:opacity-50";
export const rowsClass = "divide-y divide-white/10 border-y border-white/10";
export const headingClass = "text-xl font-bold";

const badge: Record<Kingdom, string> = {
  魏: "bg-tk-wei",
  蜀: "bg-tk-shu",
  吴: "bg-tk-wu",
  群: "bg-tk-qun",
  神: "bg-tk-god",
};

export function KingdomBadge({ kingdom }: { kingdom: Kingdom }) {
  return (
    <span
      className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xl font-bold text-on-art ${badge[kingdom]}`}
    >
      {kingdom}
    </span>
  );
}

export const skillNames = (hero: Hero) => hero.skills.map(({ name }) => name).join("、");

export function Skills({ hero }: { hero: Hero }) {
  return (
    <>
      {hero.skills.map(({ name, text, kinds }) => (
        <div key={name}>
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-tk-god">
            {name}
            {kinds.map((kind) => (
              <span
                key={kind}
                className="rounded-md border border-line px-1.5 text-sm font-semibold text-ink"
              >
                {kind}
              </span>
            ))}
          </h3>
          <p className="mt-0.5 leading-relaxed">{text}</p>
        </div>
      ))}
    </>
  );
}

/** A row that opens to show more. `aside` sits at its right end, before the arrow. */
export function Card(props: {
  open?: boolean;
  badge: React.ReactNode;
  title: React.ReactNode;
  note: React.ReactNode;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <details open={props.open} className="group rounded-2xl bg-surface px-4">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
        {props.badge}
        <span className="min-w-0 flex-1">
          <span className="block text-lg leading-tight font-bold break-words">{props.title}</span>
          <span className="mt-0.5 block break-words text-muted">{props.note}</span>
        </span>
        <span className="shrink-0 text-right font-semibold tabular-nums">{props.aside}</span>
        <svg
          viewBox="0 0 12 8"
          aria-hidden
          className="w-3 shrink-0 fill-none stroke-muted transition-transform duration-200 group-open:rotate-180"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </summary>
      <div className="flex flex-col gap-3 border-t border-rule py-4">{props.children}</div>
    </details>
  );
}
