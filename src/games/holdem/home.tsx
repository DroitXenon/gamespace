import { HandIcon } from "./hand-icon";
import { HANDS } from "./hands";

export async function HoldemHome() {
  return (
    <section className="max-w-2xl">
      <h2 className="text-2xl font-bold">Hands</h2>
      <p className="mt-1 text-muted">
        Strongest first. Make your best five from your two cards and the five on the table.
      </p>
      <ol className="mt-3 divide-y divide-rule border-y border-rule">
        {HANDS.map((hand) => (
          <li
            key={hand.id}
            className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-x-4 py-4 min-[380px]:grid-cols-[10rem_minmax(0,1fr)] sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-x-6"
          >
            <HandIcon hand={hand} className="w-full" />
            <div>
              <h3 className="text-lg leading-6 font-bold">{hand.name}</h3>
              <p className="mt-0.5 text-sm text-muted sm:text-base">{hand.about}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
