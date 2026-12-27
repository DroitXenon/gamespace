"use client";

import { useNews, useRemembered } from "@/components/motion";
import { KINGDOMS, PACKS, searchHeroes, type Hero, type Kingdom, type Pack } from "./heroes";
import { buttonClass, Card, KingdomBadge, Skills, skillNames } from "./parts";

/** With `onPick`, each hero's card also has a button to choose them. */
type Props = { onPick?: (hero: Hero) => void };

/** With this few left, their skills are shown without another tap. */
const FEW = 3;

function HeroCard({ hero, open, onPick }: { hero: Hero; open: boolean } & Pick<Props, "onPick">) {
  return (
    <Card
      open={open}
      badge={<KingdomBadge kingdom={hero.kingdom} />}
      title={hero.name}
      note={skillNames(hero)}
      aside={`${hero.hp} 体力`}
    >
      <Skills hero={hero} />
      <p className="text-sm text-muted">
        {hero.female ? "女" : "男"} · {hero.pack === "标准" ? "标准版" : `${hero.pack}包`}
      </p>
      {onPick && (
        <button type="button" onClick={() => onPick(hero)} className={buttonClass}>
          选择{hero.name}
        </button>
      )}
    </Card>
  );
}

function Filter<Option extends string>(props: {
  label: string;
  options: readonly Option[];
  value: Option | null;
  onChange: (value: Option | null) => void;
}) {
  const { label, options, value, onChange } = props;
  return (
    <div role="group" aria-label={label} className="grid grid-cols-6 gap-1.5">
      {[null, ...options].map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className="min-h-11 rounded-xl bg-surface font-semibold aria-pressed:bg-ink aria-pressed:text-ground"
        >
          {option ?? "全部"}
        </button>
      ))}
    </div>
  );
}

export function HeroList({ onPick }: Props) {
  const [query, setQuery] = useRemembered("hero-search", "");
  const [kingdom, setKingdom] = useRemembered<Kingdom | null>("hero-kingdom", null);
  const [pack, setPack] = useRemembered<Pack | null>("hero-pack", null);
  const shown = searchHeroes(query).filter(
    (hero) => (!kingdom || hero.kingdom === kingdom) && (!pack || hero.pack === pack),
  );
  const list = useNews<HTMLUListElement>(`${kingdom} ${pack}`);
  const few = shown.length <= FEW;
  return (
    <section className="flex flex-col gap-3">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="武将、技能或拼音"
        aria-label="搜索武将、技能或拼音"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="h-14 w-full rounded-xl border border-line bg-surface px-4 text-lg placeholder:text-muted"
      />
      <Filter label="势力" options={KINGDOMS} value={kingdom} onChange={setKingdom} />
      <Filter label="扩展包" options={PACKS} value={pack} onChange={setPack} />
      <p role="status" className="text-sm text-muted">
        {shown.length > 0 ? `${shown.length} 名武将` : "没有符合的武将"}
      </p>
      <ul ref={list} className="flex flex-col gap-2">
        {shown.map((hero) => (
          // The key changes with `few`, so a card opened by a search closes again after it.
          <li key={`${hero.id}-${few}`}>
            <HeroCard hero={hero} open={few} onPick={onPick} />
          </li>
        ))}
      </ul>
    </section>
  );
}
