import { TEAMS, type Character } from "./characters";
import type { Script } from "./script";
import { characterName, nameOfId, t } from "./t";

export const selectClass =
  "h-12 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-base text-ink";

/** The phone's own picker, because a script's full list would fill the screen. */
export function CharacterSelect(props: {
  label: string;
  script: Script;
  choices: Character[];
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const { label, script, choices, value, onChange } = props;
  return (
    <select
      aria-label={label}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value || null)}
      className={selectClass}
    >
      <option value="">{t("Not set")}</option>
      {value && !choices.some((c) => c.id === value) && (
        <option value={value}>{nameOfId(script, value)}</option>
      )}
      {TEAMS.map(({ id: team, label: teamLabel }) => {
        const members = choices.filter((c) => c.team === team);
        return (
          members.length > 0 && (
            <optgroup key={team} label={t(teamLabel)}>
              {members.map((c) => (
                <option key={c.id} value={c.id}>
                  {characterName(c)}
                </option>
              ))}
            </optgroup>
          )
        );
      })}
    </select>
  );
}
