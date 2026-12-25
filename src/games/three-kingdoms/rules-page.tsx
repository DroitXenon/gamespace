import { headingClass, rowsClass } from "./parts";
import { SubPage } from "./sub-page";

/** 主公 is always one. */
const COUNTS = [
  { players: 4, 忠臣: 1, 反贼: 1, 内奸: 1 },
  { players: 5, 忠臣: 1, 反贼: 2, 内奸: 1 },
  { players: 6, 忠臣: 1, 反贼: 3, 内奸: 1 },
  { players: 7, 忠臣: 2, 反贼: 3, 内奸: 1 },
  { players: 8, 忠臣: 2, 反贼: 4, 内奸: 1 },
  { players: 9, 忠臣: 3, 反贼: 4, 内奸: 1 },
  { players: 10, 忠臣: 3, 反贼: 4, 内奸: 2 },
];

const GOALS = [
  ["主公", "消灭所有反贼和内奸。身份公开。"],
  ["忠臣", "保护主公，与主公一起获胜。"],
  ["反贼", "杀死主公。"],
  ["内奸", "先消灭其他所有人，最后杀死主公，成为唯一的幸存者。"],
];

const TURN = [
  ["准备阶段", "处理“回合开始时”的技能。"],
  ["判定阶段", "从最后放置的开始，依次判定面前的延时锦囊。"],
  ["摸牌阶段", "摸两张牌。"],
  ["出牌阶段", "可以使用任意张牌，但【杀】只能用一次。"],
  ["弃牌阶段", "手牌多于当前体力值时，弃到相等。"],
  ["结束阶段", "处理“回合结束阶段”的技能。"],
];

const WEAPONS = [
  [1, "诸葛连弩"],
  [2, "青釭剑、雌雄双股剑、寒冰剑、古锭刀"],
  [3, "青龙偃月刀、丈八蛇矛、贯石斧"],
  [4, "方天画戟、朱雀羽扇"],
  [5, "麒麟弓"],
] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className={headingClass}>{title}</h2>
      {children}
    </section>
  );
}

function Terms({ items }: { items: string[][] }) {
  return (
    <dl className={rowsClass}>
      {items.map(([term, text]) => (
        <div key={term} className="py-3">
          <dt className="text-lg font-semibold text-tk-god">{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RulesPage() {
  return (
    <SubPage title="规则">
      <Section title="身份与胜利">
        <Terms items={GOALS} />
        <table className="w-full text-center tabular-nums">
          <caption className="pb-2 text-left text-muted">常用的身份分配，主公总是一名。</caption>
          <thead>
            <tr className="text-sm">
              {["人数", "忠臣", "反贼", "内奸"].map((label) => (
                <th key={label} scope="col" className="py-2">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COUNTS.map(({ players, 忠臣, 反贼, 内奸 }) => (
              <tr key={players} className="border-t border-white/10">
                <th scope="row" className="py-2.5">
                  {players}
                </th>
                <td>{忠臣}</td>
                <td>{反贼}</td>
                <td>{内奸}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section title="开局">
        <p>主公先选武将，其他人再选，然后一起亮出。每人摸四张手牌，从主公开始行动。</p>
        <p>五人或以上时，主公的体力上限+1。</p>
      </Section>
      <Section title="一个回合">
        <Terms items={TURN} />
      </Section>
      <Section title="距离">
        <p>两人之间的距离，是沿座位顺时针或逆时针数，较近的那个数。阵亡的人不算。</p>
        <p>自己的-1马让你到别人的距离-1，对方的+1马让你到对方的距离+1。距离最少是1。</p>
        <p>【杀】要求对方在你的攻击范围内，没有武器时是1。【顺手牵羊】和【兵粮寸断】要求距离为1。</p>
        <dl className={rowsClass}>
          {WEAPONS.map(([range, names]) => (
            <div key={range} className="flex items-baseline gap-4 py-2.5">
              <dt className="w-16 shrink-0 font-semibold text-tk-god">范围 {range}</dt>
              <dd>{names}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="濒死与阵亡">
        <p>体力降到0时进入濒死。从当前回合的角色开始，依次询问是否使用【桃】，直到体力回到1。</p>
        <p>没有救回则阵亡，亮出身份，弃掉所有牌。</p>
        <p>杀死反贼的人摸三张牌。主公杀死忠臣，要弃掉自己所有的手牌和装备。</p>
      </Section>
      <Section title="判定">
        <p>翻开牌堆顶的一张牌作为结果。生效之前，“鬼才”和“鬼道”等技能可以改判。</p>
      </Section>
    </SubPage>
  );
}
