import { DangerButton } from "@/components/admin-controls";
import { NavLink } from "@/components/motion";
import { adminRows, AdminSection } from "@/components/admin-page";
import { removeAsAdmin } from "./admin-actions";
import { getEntries, getMemberRecords, type Entry } from "./data";
import { findFighter } from "./roster";

const nameOf = (id: string) => findFighter(id)?.name ?? id;

function Entries({ kind, entries }: { kind: "guide" | "combo"; entries: Entry[] }) {
  if (entries.length === 0) return <p className="mt-1 text-muted">None yet.</p>;
  return (
    <ul className={adminRows}>
      {entries.map(({ id, fighter, title, addedBy }) => (
        <li key={id} className="flex flex-col gap-2 py-4">
          <p className="break-words">
            <span className="block font-semibold">{title}</span>
            <span className="text-muted">
              {nameOf(fighter)}, added by {addedBy}
            </span>
          </p>
          <DangerButton
            question={`Remove "${title}"?`}
            label={`Remove ${title}`}
            action={removeAsAdmin.bind(null, kind, id)}
          >
            Remove
          </DangerButton>
        </li>
      ))}
    </ul>
  );
}

export async function SmashAdmin() {
  const [members, guides, combos] = await Promise.all([
    getMemberRecords(),
    getEntries("smash_guides", "title"),
    getEntries("smash_combos", "inputs"),
  ]);
  return (
    <>
      <AdminSection title="Mains and votes">
        <ul className={adminRows}>
          {members.map(({ id, name, main, votes }) => (
            <li key={id} className="flex flex-col gap-2 py-4">
              <p className="break-words">
                <span className="block font-semibold">{name}</span>
                <span className="text-muted">
                  {main ? nameOf(main) : "No main"}, {votes}{" "}
                  {votes === 1 ? "matchup vote" : "matchup votes"}
                </span>
              </p>
              <NavLink
                href={`/admin/games/smash/${id}`}
                aria-label={`${main ? "Change" : "Pick"} ${name}'s main`}
                className="inline-flex min-h-11 items-center self-start rounded-full border border-line px-4 font-semibold active:bg-surface"
              >
                {main ? "Change main" : "Pick a main"}
              </NavLink>
              {main && (
                <DangerButton
                  question={`Clear ${name}'s main and secondaries?`}
                  label={`Clear ${name}'s main`}
                  action={removeAsAdmin.bind(null, "main", id)}
                >
                  Clear main
                </DangerButton>
              )}
              {votes > 0 && (
                <DangerButton
                  question={`Clear all of ${name}'s matchup votes? You can't undo it.`}
                  label={`Clear ${name}'s votes`}
                  action={removeAsAdmin.bind(null, "votes", id)}
                >
                  Clear votes
                </DangerButton>
              )}
            </li>
          ))}
        </ul>
      </AdminSection>
      <AdminSection title="Guides">
        <Entries kind="guide" entries={guides} />
      </AdminSection>
      <AdminSection title="Combos">
        <Entries kind="combo" entries={combos} />
      </AdminSection>
    </>
  );
}
