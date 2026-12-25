"use client";

import { useRemembered } from "@/components/motion";
import { KINGDOMS, PACKS, searchHeroes, type Hero, type Kingdom, type Pack } from "./heroes";

const badge: Record<Kingdom, string> = {
  魏: "bg-tk-wei",
  蜀: "bg-tk-shu",
  吴: "bg-tk-wu",
  群: "bg-tk-qun",
  神: "bg-tk-god",
};

/** With this few left, their skills are shown without another tap. */
const FEW = 3;

function HeroCard({ hero, open }: { hero: Hero; open: boolean }) {
  const { name, kingdom, pack, hp, female, skills } = hero;
  return (
    <details open={open} className="group rounded-2xl bg-surface px-4">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xl font-bold text-on-art ${badge[kingdom]}`}
        >
          {kingdom}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg leading-tight font-bold">{name}</span>
          <span className="mt-0.5 block text-muted">{skills.map((s) => s.name).join("、")}</span>
        </span>
        <span className="shrink-0 font-semibold tabular-nums">{hp} 体力</span>
        <svg
          viewBox="0 0 12 8"
          aria-hidden
          className="w-3 shrink-0 fill-none stroke-muted group-open:rotate-180"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M1 1.5l5 5 5-5" />
        </svg>
      </summary>
      <div className="flex flex-col gap-3 border-t border-rule py-4">
        {skills.map((skill) => (
          <div key={skill.name}>
            <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-tk-god">
              {skill.name}
              {skill.kinds.map((kind) => (
                <span
                  key={kind}
                  className="rounded-md border border-line px-1.5 text-sm font-semibold text-ink"
                >
                  {kind}
                </span>
              ))}
            </h3>
            <p className="mt-0.5 leading-relaxed">{skill.text}</p>
          </div>
        ))}
        <p className="text-sm text-muted">
          {female ? "女" : "男"} · {pack === "标准" ? "标准版" : `${pack}包`}
        </p>
      </div>
    </details>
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

export function HeroList() {
  const [query, setQuery] = useRemembered("hero-search", "");
  const [kingdom, setKingdom] = useRemembered<Kingdom | null>("hero-kingdom", null);
  const [pack, setPack] = useRemembered<Pack | null>("hero-pack", null);
  const shown = searchHeroes(query).filter(
    (hero) => (!kingdom || hero.kingdom === kingdom) && (!pack || hero.pack === pack),
  );
  const few = shown.length <= FEW;
  return (
    <section className="flex max-w-xl flex-col gap-3">
      <h2 className="text-2xl font-bold">武将</h2>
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
      <ul className="flex flex-col gap-2">
        {shown.map((hero) => (
          // The key changes with `few`, so a card opened by a search closes again after it.
          <li key={`${hero.id}-${few}`}>
            <HeroCard hero={hero} open={few} />
          </li>
        ))}
      </ul>
    </section>
  );
}
