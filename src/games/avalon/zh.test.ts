import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "./achievements";
import { ROLES } from "./engine";
import { avalonText } from "./t";
import { OPTION_HINTS, ROLE_HINTS, ROLE_RULES } from "./text";
import { zh } from "./zh";

const files = readdirSync(__dirname).filter((f) => /\.tsx?$/.test(f) && !/test|^zh/.test(f));
const source = files.map((f) => readFileSync(`${__dirname}/${f}`, "utf8")).join("\n");
const literals = [...source.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]);

/** Everything passed to t(), check() or MoveError, plus texts kept in tables. */
const used = [
  ...[...source.matchAll(/\b(?:t|MoveError)\(\s*"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]),
  ...[...source.matchAll(/\bcheck\([^;]*?"((?:[^"\\\n]|\\.)*)"(?:, \{[^}]*\})?,?\s*\);/g)].map(
    (m) => m[1],
  ),
  ...[...source.matchAll(/\b(?:text|as): ([^\n]*)/g)].flatMap((m) =>
    [...m[1].matchAll(/"([A-Z][^"]*)"/g)].map((s) => s[1]),
  ),
  ...literals.filter((s) => /^[A-Z{ ].* .*[.}]$/.test(s) || /\{\w+\}/.test(s)),
  ...Object.values(ROLES).map((r) => r.name),
  ...[ROLE_RULES, ROLE_HINTS, OPTION_HINTS].flatMap((table) => Object.values(table)),
  ...ACHIEVEMENTS.flatMap((a) => [a.name, a.how]),
];
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("Avalon in Chinese", () => {
  it("has a Chinese text for everything shown", () => {
    expect(used.length).toBeGreaterThan(150);
    expect([...new Set(used)].filter((text) => !(text in zh))).toEqual([]);
  });
  it("has no leftovers and keeps every value", () => {
    expect(Object.keys(zh).filter((text) => !source.includes(`"${text}"`))).toEqual([]);
    for (const [en, cn] of Object.entries(zh)) expect(holes(cn), en).toEqual(holes(en));
  });
  it("fills in values and leaves English alone", () => {
    expect(avalonText("zh")("Quest {n}", { n: 2 })).toBe("任务 2");
    expect(avalonText("en")("Quest {n}", { n: 2 })).toBe("Quest 2");
  });
});
