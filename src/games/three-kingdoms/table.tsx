"use client";

import { useState } from "react";
import { useNews } from "@/components/motion";
import { distance, maxHp, reaches } from "./distance";
import {
  findHero,
  gearOf,
  IDENTITIES,
  MAX_FIELDS,
  MAX_RANGE,
  WINNERS,
  type Gear,
  type Identity,
  type Winner,
} from "./engine";
import {
  buttonClass,
  Card,
  choiceClass,
  headingClass,
  KingdomBadge,
  quietButtonClass,
  Skills,
  type PhaseProps,
} from "./parts";
import { nameOf, ReplaceHero } from "./phases";
import type { View } from "./view";

const RANGES = Array.from({ length: MAX_RANGE }, (_, i) => i + 1);

const gearText = ({ range, plus, minus }: Gear) =>
  [`攻击范围 ${range}`, plus && "+1马", minus && "-1马"].filter(Boolean).join("，");

/** One player's hero, and how far away they are from whoever is being looked from. */
function Seat(props: { view: View; id: string; from: string; children?: React.ReactNode }) {
  const { view, id, from, children } = props;
  const hero = findHero(view.heroes[id]);
  const dead = view.dead.includes(id);
  const far = distance(view, from, id);
  const back = distance(view, id, from);
  const near = reaches(view, from, id);
  if (!hero) return null;
  return (
    <div className={`transition-opacity duration-300 ${dead ? "opacity-60" : ""}`}>
      <Card
        badge={<KingdomBadge kingdom={hero.kingdom} />}
        title={
          <>
            {nameOf(view, id)}
            {id === view.lord && <span className="text-tk-god"> 主公</span>}
          </>
        }
        note={`${hero.name}，${maxHp(view, id)} 体力`}
        aside={
          dead ? (
            "阵亡"
          ) : far === null || id === from ? null : (
            <>
              <span className="block text-lg leading-tight font-bold">距离 {far}</span>
              <span className={near ? "text-tk-wu" : "font-normal text-muted"}>
                {near ? "范围内" : "够不到"}
              </span>
            </>
          )
        }
      >
        {!dead && back !== null && id !== from && (
          <p className="rounded-xl bg-ground px-3 py-2">
            {nameOf(view, id)}到{from === view.me.id ? "你" : nameOf(view, from)}：距离 {back}，
            {reaches(view, id, from) ? "范围内" : "够不到"}
            <span className="block text-muted">{gearText(gearOf(view, id))}</span>
          </p>
        )}
        <Skills hero={hero} />
        {children}
      </Card>
    </div>
  );
}

/**
 * What changes a player's distances: open to them, and to the host and the admin for anyone.
 * The admin can also make someone the 主公.
 */
function GearPanel(props: PhaseProps & { id: string; onHero?: () => void; className: string }) {
  const { id, view, pending, send, onHero, className } = props;
  const gear = gearOf(view, id);
  const dead = view.dead.includes(id);
  const change = (over: Partial<Gear>) =>
    send({ type: "gear", player: id, gear: { ...gear, ...over } });
  const farmer = findHero(view.heroes[id])?.skills.some(({ name }) => name === "屯田");
  return (
    <section className={`flex flex-col gap-3 ${className}`}>
      <h2 className="font-bold break-words">
        {id === view.me.id ? "我" : nameOf(view, id)}的状态
      </h2>
      <div role="group" aria-label="武器攻击范围" className="flex flex-col gap-1.5">
        <p className="text-sm text-muted">武器攻击范围（没有武器是 1）</p>
        <div className="grid grid-cols-5 gap-1.5">
          {RANGES.map((range) => (
            <button
              key={range}
              aria-pressed={gear.range === range}
              disabled={pending}
              onClick={() => change({ range })}
              className={choiceClass}
            >
              {range}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <button
          aria-pressed={gear.plus}
          disabled={pending}
          onClick={() => change({ plus: !gear.plus })}
          className={choiceClass}
        >
          +1马
        </button>
        <button
          aria-pressed={gear.minus}
          disabled={pending}
          onClick={() => change({ minus: !gear.minus })}
          className={choiceClass}
        >
          -1马
        </button>
        <button
          aria-pressed={dead}
          disabled={pending}
          onClick={() => send({ type: "dead", player: id, dead: !dead })}
          className={choiceClass}
        >
          阵亡
        </button>
      </div>
      {farmer && (
        <div className="grid grid-cols-3 items-center gap-1.5 text-center">
          <button
            aria-label="减少一张田"
            disabled={pending || gear.fields === 0}
            onClick={() => change({ fields: gear.fields - 1 })}
            className={choiceClass}
          >
            −
          </button>
          <span className="font-semibold">田 {gear.fields}</span>
          <button
            aria-label="增加一张田"
            disabled={pending || gear.fields >= MAX_FIELDS}
            onClick={() => change({ fields: gear.fields + 1 })}
            className={choiceClass}
          >
            +
          </button>
        </div>
      )}
      {(onHero || view.me.admin) && (
        <div className="grid grid-cols-2 gap-1.5">
          {onHero && (
            <button disabled={pending} onClick={onHero} className={choiceClass}>
              更换武将
            </button>
          )}
          {view.me.admin && (
            <button
              aria-pressed={view.lord === id}
              disabled={pending || view.lord === id}
              onClick={() => send({ type: "lord", player: id })}
              className={choiceClass}
            >
              主公
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function FinishForm({ view, pending, send, onClose }: PhaseProps & { onClose: () => void }) {
  const [winner, setWinner] = useState<Winner | null>(null);
  const [identities, setIdentities] = useState<Record<string, Identity>>(
    view.lord ? { [view.lord]: "主公" } : {},
  );
  const missing = view.players.filter(({ id }) => !identities[id]).length;
  return (
    <section className="rise flex flex-col gap-5 rounded-2xl bg-surface p-4">
      <h2 className={headingClass}>游戏结果</h2>
      <div role="group" aria-label="获胜方" className="flex flex-col gap-1.5">
        <p className="text-muted">谁赢了？</p>
        <div className="grid grid-cols-3 gap-1.5">
          {WINNERS.map((option) => (
            <button
              key={option}
              aria-pressed={winner === option}
              onClick={() => setWinner(option)}
              className={choiceClass}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      {view.players.map(({ id, name }) => (
        <div key={id} role="group" aria-label={`${name}的身份`} className="flex flex-col gap-1.5">
          <p className="break-words text-muted">{name}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {IDENTITIES.map((identity) => (
              <button
                key={identity}
                aria-pressed={identities[id] === identity}
                onClick={() => setIdentities({ ...identities, [id]: identity })}
                className={choiceClass}
              >
                {identity}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        disabled={pending || !winner || missing > 0}
        onClick={() => winner && send({ type: "finish", winner, identities })}
        className={buttonClass}
      >
        {!winner ? "先选获胜方" : missing > 0 ? `还差 ${missing} 人的身份` : "保存结果"}
      </button>
      <button onClick={onClose} className={quietButtonClass}>
        返回对局
      </button>
    </section>
  );
}

export function Table({ view, pending, send }: PhaseProps) {
  const { me, players, host } = view;
  const [from, setFrom] = useState(me.seated ? me.id : players[0].id);
  const [finishing, setFinishing] = useState(false);
  const [replacing, setReplacing] = useState<string | null>(null);
  const seats = useNews<HTMLUListElement>(from);
  const start = players.findIndex(({ id }) => id === from);
  // Starts at whoever is being looked from, then goes round the table.
  const round = [...players.slice(start), ...players.slice(0, start)];
  const manages = me.id === host || me.admin;
  const replace = (id: string) => {
    setReplacing(id);
    window.scrollTo(0, 0);
  };

  if (replacing) {
    return (
      <ReplaceHero
        name={nameOf(view, replacing)}
        pending={pending}
        onBack={() => setReplacing(null)}
        onPick={(hero) => send({ type: "hero", player: replacing, hero })}
      />
    );
  }
  return (
    <>
      <label className="flex items-center gap-3">
        <span className="shrink-0 font-semibold">从谁计算距离</span>
        <select
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-lg font-semibold"
        >
          {players.map(({ id, name }) => (
            <option key={id} value={id}>
              {id === me.id ? `${name}（我）` : name}
            </option>
          ))}
        </select>
      </label>
      <ul ref={seats} className="flex flex-col gap-2">
        {round.map(({ id }) => (
          <li key={id}>
            <Seat view={view} id={id} from={from}>
              {manages && id !== me.id && (
                <GearPanel
                  id={id}
                  view={view}
                  pending={pending}
                  send={send}
                  onHero={me.admin ? () => replace(id) : undefined}
                  className="border-t border-rule pt-4"
                />
              )}
            </Seat>
          </li>
        ))}
      </ul>
      {me.seated && (
        <GearPanel
          id={me.id}
          view={view}
          pending={pending}
          send={send}
          onHero={() => replace(me.id)}
          className="rounded-2xl bg-surface p-4"
        />
      )}
      <p className="text-sm text-muted">
        已计入座位、马、马术、屯田和飞影。阵亡的人不算座位。其他技能请自己判断。
      </p>
      {manages &&
        (finishing ? (
          <FinishForm view={view} pending={pending} send={send} onClose={() => setFinishing(false)} />
        ) : (
          <button onClick={() => setFinishing(true)} className={buttonClass}>
            结束并记录结果
          </button>
        ))}
    </>
  );
}
