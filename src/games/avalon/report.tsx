import { useChanged } from "@/components/motion";
import { Action, Ballot, buttonClass, Numbers, panelClass, type PhaseProps } from "./parts";
import { t } from "./t";

/** One card from the quest, turned over in its turn. Fails come last: nobody learns who played what. */
const Card = ({ success, order }: { success: boolean; order: number }) => (
  <li
    className={`turn-over grid aspect-[5/7] w-14 place-items-center rounded-xl border-2 text-sm font-bold ${
      success ? "border-quest-won text-quest-won" : "border-quest-lost bg-quest-lost text-on-art"
    }`}
    style={{ animationDelay: `${250 + order * 220}ms` }}
  >
    {success ? t("Success") : t("Fail")}
  </li>
);

/** How the last quest went. The game goes on once everyone has confirmed. */
export function Report({ view, pending, send }: PhaseProps) {
  const { quests, proposals, players, acted, me } = view;
  const result = quests[quests.length - 1];
  const sent = proposals.find((p) => p.quest === quests.length - 1 && p.approved);
  const waiting = players.map((p) => p.id).filter((id) => !acted.includes(id));
  const confirmed = useChanged(acted.length);
  if (!result) return null;
  const colour = result.success ? "border-quest-won" : "border-quest-lost";
  return (
    <>
      <div className="grid justify-items-center gap-6 py-2">
        <span
          className={`stamp relative grid size-28 place-items-center rounded-full text-on-art ${
            result.success ? "bg-quest-won" : "bg-quest-lost"
          }`}
        >
          <span aria-hidden className={`ripple absolute inset-0 rounded-full border-4 ${colour}`} />
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className="size-16 fill-none stroke-current"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={result.success ? "M5 13l4.5 4.5L19 7" : "M6 6l12 12M18 6L6 18"} />
          </svg>
        </span>
        <ul aria-label={t("Cards played")} className="flex flex-wrap justify-center gap-2">
          {result.team.map((_, i) => (
            <Card key={i} order={i} success={i < result.team.length - result.fails} />
          ))}
        </ul>
      </div>
      {sent && (
        <div className={panelClass}>
          <Ballot view={view} proposal={sent} />
        </div>
      )}
      <div aria-live="polite">
        <p className="font-semibold">
          <span key={acted.length} className={`inline-block ${confirmed ? "pop" : ""}`}>
            {acted.length} / {players.length}
          </span>{" "}
          {t("ready")}
        </p>
        <div className="mt-2 flex items-start gap-2">
          <span className="shrink-0 leading-7 text-muted">
            {t("Still to confirm")}
            {t(": ")}
          </span>
          <Numbers view={view} ids={waiting} />
        </div>
      </div>
      {me.seated && (
        <Action>
          <button
            type="button"
            disabled={pending || acted.includes(me.id)}
            onClick={() => send({ type: "ready" })}
            className={buttonClass}
          >
            {acted.includes(me.id) ? t("Waiting for the others.") : t("Confirm")}
          </button>
        </Action>
      )}
    </>
  );
}
