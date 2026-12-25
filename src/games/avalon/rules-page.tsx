import {
  evilCount,
  MAX_PLAYERS,
  MAX_REJECTIONS,
  MIN_PLAYERS,
  ROLES,
  teamSizes,
  type Role,
} from "./engine";
import { headingClass, rowsClass, SubPage } from "./parts";

const ROLE_RULES: Record<Role, string> = {
  merlin: "Sees who is evil, except Mordred. Must hint without being found out.",
  percival: "Sees Merlin. If Morgana is in, sees both but not which is which.",
  servant: "Knows nothing. Works it out from votes, quests and talk.",
  assassin: "Gets one guess at Merlin if good wins three quests.",
  morgana: "Looks like Merlin to Percival.",
  mordred: "Stays hidden from Merlin.",
  oberon: "Doesn't know the other evil players, and they don't know him. Merlin sees him.",
  minion: "Has no special power, but knows the other evil players.",
};

const COUNTS = Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => MIN_PLAYERS + i);

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={headingClass}>{title}</h2>
      {children}
    </section>
  );
}

function Roles({ evil }: { evil: boolean }) {
  return (
    <dl className={rowsClass}>
      {(Object.keys(ROLES) as Role[])
        .filter((role) => ROLES[role].evil === evil)
        .map((role) => (
          <div key={role} className="py-3">
            <dt className={`text-lg font-semibold ${evil ? "text-evil" : "text-avalon"}`}>{ROLES[role].name}</dt>
            <dd>{ROLE_RULES[role]}</dd>
          </div>
        ))}
    </dl>
  );
}

export function RulesPage() {
  return (
    <SubPage title="How to play">
      <p className="text-lg">
        Everyone is secretly good or evil. Good tries to complete three of five quests. Evil hides
        among them and tries to make three fail. Lying is allowed.
      </p>

      <Section title="Each round">
        <ol className="flex list-decimal flex-col gap-4 pl-7 marker:font-bold marker:text-avalon">
          <li>
            <strong>Pick a team.</strong> The leader chooses who goes on the quest. Talk it over out
            loud first.
          </li>
          <li>
            <strong>Vote.</strong> Everyone approves or rejects the team, and all votes are then
            shown. It needs more than half to approve, so a tie is a rejection.
          </li>
          <li>
            <strong>If it&apos;s rejected,</strong> the next player leads and picks a new team.{" "}
            {MAX_REJECTIONS} rejections in a row and evil wins the game.
          </li>
          <li>
            <strong>If it&apos;s approved,</strong> each person on the team secretly plays Success or
            Fail. Good players can only play Success. Evil players may play either.
          </li>
          <li>
            <strong>See the result.</strong> One Fail sinks the quest. You see how many Fails there
            were, never who played them. Then the next player leads.
          </li>
        </ol>
      </Section>

      <Section title="Who wins">
        <p>
          <strong>Evil wins</strong> if three quests fail, or if {MAX_REJECTIONS} teams in a row are
          rejected.
        </p>
        <p>
          <strong>If three quests succeed,</strong> the Assassin names who they think is Merlin. If
          they are right, evil wins after all. If not, good wins.
        </p>
      </Section>

      <Section title="Roles">
        <p>
          Merlin and the Assassin are in every game. The host can add Percival, Morgana, Mordred and
          Oberon. Everyone else is a Loyal servant or a Minion. Evil players know each other, apart
          from Oberon.
        </p>
        <h3 className="mt-2 text-muted">Good</h3>
        <Roles evil={false} />
        <h3 className="mt-2 text-muted">Evil</h3>
        <Roles evil />
      </Section>

      <Section title="Team sizes">
        <table className="w-full text-center tabular-nums">
          <caption className="pb-3 text-left text-muted">
            How many are evil, and how many go on each quest.
          </caption>
          <thead>
            <tr className="text-sm">
              <th scope="col" className="py-2 text-left">Players</th>
              <th scope="col">Evil</th>
              {[1, 2, 3, 4, 5].map((quest) => (
                <th key={quest} scope="col">
                  <span aria-hidden>Q{quest}</span>
                  <span className="sr-only">Quest {quest}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COUNTS.map((count) => (
              <tr key={count} className="border-t border-white/10">
                <th scope="row" className="py-2.5 text-left">{count}</th>
                <td className="font-bold text-evil">{evilCount(count)}</td>
                {teamSizes(count).map((size, quest) => (
                  <td key={quest}>{size}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>With 7 or more players, quest 4 only fails if there are two Fails.</p>
      </Section>

      <Section title="On your phones">
        <p>
          Your phone deals your role, collects votes and cards, and counts them. Talking, bluffing
          and accusing happen around the table. Keep your role to yourself until the game is over.
        </p>
      </Section>
    </SubPage>
  );
}
