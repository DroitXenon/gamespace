import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { chineseNames } from "./chinese-names";
import { combos } from "./combos";
import { facts } from "./facts";
import { SCORES } from "./matchups";
import { fighters, searchFighters } from "./roster";
import { STYLES } from "./suggestions";
import { zh } from "./zh";
import { chineseCombo, comboPieces } from "./zh-combos";
import { zhIntros } from "./zh-intros";

const data = /test|^zh|^art|^chinese|^facts|^combos|^videos|^portraits/;
const files = readdirSync(__dirname).filter((f) => /\.tsx?$/.test(f) && !data.test(f));
const pages = readFileSync("src/app/(app)/games/smash/pick/page.tsx", "utf8");
const source = files.map((f) => readFileSync(`${__dirname}/${f}`, "utf8")).join("\n") + pages;
const tables: string[] = [
  ...Object.values(facts).flatMap((f) => [f.series, ...f.stats.flatMap((s) => s.form ?? [])]),
  ...fighters.flatMap((f) => (f.frameData ?? []).map((page) => page.label)),
  ...SCORES.map((s) => s.label),
  ...STYLES,
];
/** Everything passed to t() or failed(), plus labels, errors and texts kept in tables. */
const used = [
  ...[...source.matchAll(/\b(?:t|failed)\(\s*(?:"([^"\n]*)"|'([^'\n]*)')/g)].map(
    (m) => m[1] ?? m[2],
  ),
  ...[...source.matchAll(/\b(?:label|submit|error): "([^"\n]*)"/g)].map((m) => m[1]),
  ...[...source.matchAll(/"([^"=\n]*\{\w+\}[^"=\n]*)"/g)].map((m) => m[1]),
  ...[...source.matchAll(/SECTIONS = \[([^\]]*)\]/g)].flatMap((m) => m[1].match(/\w+/g) ?? []),
  ...tables,
].filter((text) => /\w/.test(text.replace(/\{\w+\}/g, "")));
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("Smash in Chinese", () => {
  it("has a Chinese text for everything shown", () => {
    expect([...new Set(used)].filter((text) => !(text in zh))).toEqual([]);
  });
  it("has no leftovers and keeps every value", () => {
    const known = new Set(used);
    const quoted = (text: string) => source.includes(`"${text}"`) || source.includes(`'${text}'`);
    expect(Object.keys(zh).filter((text) => !known.has(text) && !quoted(text))).toEqual([]);
    for (const [en, cn] of Object.entries(zh)) expect(holes(cn), en).toEqual(holes(en));
  });
  it("names and introduces every fighter", () => {
    const ids = fighters.map((f) => f.id).sort();
    expect(Object.keys(chineseNames).sort()).toEqual(ids);
    expect(Object.keys(zhIntros).sort()).toEqual(ids);
    expect(new Set(Object.values(chineseNames)).size).toBe(ids.length);
  });
  it("translates every part of every combo", () => {
    for (const combo of Object.values(combos).flat()) {
      const { moves, when } = comboPieces(combo);
      expect([...moves, ...(when ?? [])], `${combo.moves}, ${combo.when}`).not.toContain(undefined);
    }
    expect(chineseCombo({ moves: "Hand Slap > up smash", when: "60-80%, can KO" })).toEqual({
      moves: "下B > 上猛击",
      when: "60-80%，可击坠",
    });
    expect(chineseCombo({ moves: "Pyra: down air > up smash" }).moves).toBe("焰：空下 > 上猛击");
  });
  it("finds fighters by Chinese name", () => {
    expect(searchFighters("路易").map((f) => f.id)).toEqual(["luigi"]);
    expect(searchFighters("不存在")).toEqual([]);
  });
});
