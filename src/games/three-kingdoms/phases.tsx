"use client";

import { useState } from "react";
import { AskFirst } from "@/components/ask-first";
import { Late, useNews } from "@/components/motion";
// Both games seat people the same way, and both are in Chinese.
import { SeatList } from "../avalon/seat-list";
import { findHero, MAX_PLAYERS, MIN_PLAYERS } from "./engine";
import { HeroList } from "./hero-list";
import {
  buttonClass,
  Card,
  headingClass,
  KingdomBadge,
  quietButtonClass,
  rowsClass,
  Skills,
  skillNames,
  type PhaseProps,
} from "./parts";
import type { View } from "./view";

export const nameOf = ({ players }: View, id: string | null) =>
  players.find((player) => player.id === id)?.name ?? "";

function Waiting({ children }: { children: React.ReactNode }) {
  return (
    <p className="break-words text-muted">
      <span
        aria-hidden
        className="breathe mr-2 inline-block size-2 rounded-full bg-tk-god align-middle"
      />
      {children}
    </p>
  );
}

export function Lobby({ view, pending, send }: PhaseProps) {
  const { me, players, host } = view;
  const isHost = me.id === host;
  const manages = isHost || me.admin;
  // Whoever sits down after this was opened comes in with a movement.
  const [early] = useState(() => players.map(({ id }) => id));
  const full = players.length >= MAX_PLAYERS;
  const few = players.length < MIN_PLAYERS;
  return (
    <>
      <section>
        <h2 className={headingClass}>
          {players.length} / {MAX_PLAYERS} 名玩家
        </h2>
        <p className="mt-1 text-muted">
          {manages ? "按实际座位拖动排序，距离按这个顺序计算。" : "座位由房主排序，距离按这个顺序计算。"}
        </p>
        {manages ? (
          <SeatList
            players={players}
            // Whoever this names is marked as the host, and cannot be removed.
            me={host}
            pending={pending}
            onOrder={(order) => send({ type: "seats", order })}
            onRemove={(player) => send({ type: "remove", player })}
          />
        ) : (
          <ol className={`mt-4 ${rowsClass}`}>
            {players.map(({ id, name }) => (
              <li
                key={id}
                className={`flex min-h-14 items-center py-1.5 text-lg font-semibold ${early.includes(id) ? "" : "rise"}`}
              >
                <span className="min-w-0 break-words">
                  {name}
                  {id === host && <span className="font-normal text-muted">（房主）</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
      {!me.seated && (
        <button
          disabled={pending || full}
          onClick={() => send({ type: "join" })}
          className={buttonClass}
        >
          {full ? "人数已满" : "加入这局"}
        </button>
      )}
      {me.seated && !isHost && (
        <div className="flex flex-col gap-3">
          <Waiting>等待{nameOf(view, host)}开始。</Waiting>
          <button
            disabled={pending}
            onClick={() => send({ type: "leave" })}
            className={quietButtonClass}
          >
            离开这局
          </button>
        </div>
      )}
      {manages && (
        <div className="flex flex-col gap-3">
          {few && <Waiting>等待其他玩家加入。</Waiting>}
          <button
            disabled={pending || few}
            onClick={() => send({ type: "start" })}
            className={buttonClass}
          >
            开始选将
          </button>
          <AskFirst
            question="为所有人关闭这局？"
            cancel="取消"
            disabled={pending}
            onYes={() => send({ type: "end" })}
            className={quietButtonClass}
          >
            关闭这局
          </AskFirst>
        </div>
      )}
    </>
  );
}

export function PickHero({ view, pending, send }: PhaseProps) {
  const { me, players, lord, picked } = view;
  const [again, setAgain] = useState(false);
  const [picksFor, setPicksFor] = useState<string | null>(null);
  const mine = findHero(view.heroes[me.id]);
  const lordName = useNews<HTMLParagraphElement>(lord);
  const left = players.filter(({ id }) => !picked.includes(id));
  if (picksFor) {
    return (
      <ReplaceHero
        name={nameOf(view, picksFor)}
        pending={pending}
        onBack={() => setPicksFor(null)}
        onPick={(hero) => send({ type: "hero", player: picksFor, hero })}
      />
    );
  }
  return (
    <>
      {left.length > 0 && <Waiting>还没选好：{left.map(({ name }) => name).join("、")}</Waiting>}
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
        <p ref={lordName} className="min-w-0 text-lg font-bold break-words">
          主公：{lord ? nameOf(view, lord) : <span className="text-muted">还没选</span>}
        </p>
        {me.seated && lord !== me.id && (
          <button
            disabled={pending}
            onClick={() => send({ type: "lord" })}
            className={quietButtonClass}
          >
            我是主公
          </button>
        )}
      </div>
      {me.seated && mine && !again && (
        <Late className="flex flex-col gap-3">
          <Card
            open
            badge={<KingdomBadge kingdom={mine.kingdom} />}
            title={mine.name}
            note={skillNames(mine)}
            aside={`${mine.hp} 体力`}
          >
            <Skills hero={mine} />
          </Card>
          <button onClick={() => setAgain(true)} className={`${quietButtonClass} self-start`}>
            重新选择
          </button>
        </Late>
      )}
      {me.seated && (!mine || again) && (
        <>
          <p className="text-lg">找到你手上的武将牌。所有人选好后才会公开。</p>
          <HeroList
            onPick={(hero) => {
              if (pending) return;
              setAgain(false);
              window.scrollTo(0, 0);
              send({ type: "hero", hero: hero.id });
            }}
          />
        </>
      )}
      {me.admin && (
        <section>
          <h2 className={headingClass}>代其他人选择</h2>
          <ul className={`mt-3 ${rowsClass}`}>
            {players
              .filter(({ id }) => id !== me.id)
              .map(({ id, name }) => (
                <li key={id} className="flex min-h-16 flex-wrap items-center gap-2 py-2">
                  <span className="min-w-0 flex-1 text-lg font-semibold break-words">
                    {name}
                    <span className="block text-base font-normal text-muted">
                      {picked.includes(id) ? "已选好" : "还没选"}
                    </span>
                  </span>
                  <button
                    aria-label={`设${name}为主公`}
                    disabled={pending || lord === id}
                    onClick={() => send({ type: "lord", player: id })}
                    className={quietButtonClass}
                  >
                    {lord === id ? "主公" : "设为主公"}
                  </button>
                  <button
                    aria-label={`为${name}选武将`}
                    disabled={pending}
                    onClick={() => {
                      setPicksFor(id);
                      window.scrollTo(0, 0);
                    }}
                    className={quietButtonClass}
                  >
                    选将
                  </button>
                </li>
              ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** The hero list, for changing one player's hero. */
export function ReplaceHero(props: {
  name: string;
  pending: boolean;
  onBack: () => void;
  onPick: (hero: string) => void;
}) {
  const { name, pending, onBack, onPick } = props;
  return (
    <div className="rise flex flex-col gap-6">
      <button onClick={onBack} className={`${quietButtonClass} self-start`}>
        返回
      </button>
      <h2 className={`${headingClass} break-words`}>为{name}选武将</h2>
      <HeroList
        onPick={(hero) => {
          if (pending) return;
          onBack();
          window.scrollTo(0, 0);
          onPick(hero.id);
        }}
      />
    </div>
  );
}

export function Result({ view }: { view: View }) {
  const { outcome, players, dead } = view;
  if (!outcome?.winner) return <p className="text-lg">这局没有记录结果。</p>;
  return (
    <ul className={`stagger ${rowsClass}`}>
      {players.map(({ id, name }) => {
        const hero = findHero(view.heroes[id]);
        return (
          <li key={id} className="flex min-h-16 items-center gap-3 py-2.5">
            {hero && <KingdomBadge kingdom={hero.kingdom} />}
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold break-words">{name}</span>
              <span className="text-muted">
                {hero?.name}
                {dead.includes(id) && "，阵亡"}
              </span>
            </span>
            <span className="shrink-0 text-lg font-bold">{outcome.identities[id]}</span>
          </li>
        );
      })}
    </ul>
  );
}
