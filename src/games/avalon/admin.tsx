import { DangerButton, SettingSwitch } from "@/components/admin-controls";
import { adminRows, AdminSection } from "@/components/admin-page";
import { deleteGame, endOpenGame, setAnyoneStarts, setStartingRole } from "./admin-actions";
import { OPTIONAL_ROLES, ROLES } from "./engine";
import { anyoneStarts, startingRoles } from "./settings";
import { getOpenTable, getPastTables } from "./store";

const PAST_LIMIT = 50;
const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Europe/London" });
const winners = { good: "Good won", evil: "Evil won" };

/** In English, like the rest of the admin panel. */
export async function AvalonAdmin() {
  const [anyone, roles, table, past] = await Promise.all([
    anyoneStarts(),
    startingRoles(),
    getOpenTable(),
    getPastTables(PAST_LIMIT),
  ]);
  return (
    <>
      <AdminSection title="Open game">
        {table ? (
          <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-surface p-4">
            <p className="break-words">
              <span className="block text-lg font-bold">
                {table.started ? "In progress" : "Waiting to start"}, hosted by {table.host}
              </span>
              <span className="text-muted">{table.players.join(", ")}</span>
            </p>
            <DangerButton
              question="End the game for everyone and show all roles?"
              action={endOpenGame.bind(null, table.id)}
            >
              End game
            </DangerButton>
          </div>
        ) : (
          <p className="mt-1 text-muted">No game is open.</p>
        )}
      </AdminSection>
      <AdminSection title="New games">
        <div className={adminRows}>
          <SettingSwitch
            label="Anyone can start a game"
            hint="Whoever starts it is its host. Otherwise only you can."
            on={anyone}
            action={setAnyoneStarts}
          />
        </div>
      </AdminSection>
      <AdminSection
        title="Starting roles"
        note="Already picked when a game opens. The host can still change them."
      >
        <div className={adminRows}>
          {OPTIONAL_ROLES.map((role) => (
            <SettingSwitch
              key={role}
              label={ROLES[role].name}
              on={roles.includes(role)}
              action={setStartingRole.bind(null, role)}
            />
          ))}
        </div>
      </AdminSection>
      <AdminSection
        title="Past games"
        note={
          past.length === 0
            ? "None yet."
            : `Deleting one also takes it out of everyone's stats and achievements.${
                past.length === PAST_LIMIT ? ` These are the latest ${PAST_LIMIT}.` : ""
              }`
        }
      >
        {past.length > 0 && (
          <ul className={adminRows}>
            {past.map(({ id, playedAt, players, winner }) => {
              const date = day.format(new Date(playedAt));
              return (
                <li key={id} className="flex flex-col gap-2 py-4">
                  <p className="break-words">
                    <span className="block font-semibold">
                      {date}, {winner ? winners[winner] : "ended early"}
                    </span>
                    <span className="text-muted">{players.map((p) => p.name).join(", ")}</span>
                  </p>
                  <DangerButton
                    question={`Delete the game from ${date}? You can't undo it.`}
                    label={`Delete the game from ${date}`}
                    action={deleteGame.bind(null, id)}
                  >
                    Delete
                  </DangerButton>
                </li>
              );
            })}
          </ul>
        )}
      </AdminSection>
    </>
  );
}
