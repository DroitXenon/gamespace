import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_SCRIPTS, CHARACTER_SETS, CHARACTERS, TEAMS } from "./characters";
import { JINXES } from "./jinxes";
import { MARKS } from "./notebook";
import { RULES } from "./rules";
import { baseScript, nightOrder } from "./script";
import { characterName, t, scriptName } from "./t";
import { zh } from "./zh";

// The admin panel is in English.
const files = readdirSync(__dirname).filter((f) => /\.tsx?$/.test(f) && !/test|^zh|^art|^admin/.test(f));
const source = files.map((f) => readFileSync(`${__dirname}/${f}`, "utf8")).join("\n");
const pages = readFileSync("src/app/(app)/games/clocktower/new/page.tsx", "utf8");
const tables = [
  ...[...CHARACTERS.values()].flatMap((c) => [c.name, c.summary, c.setup]),
  ...TEAMS.map((team) => team.label),
  ...CHARACTER_SETS.map((set) => set.label),
  ...BASE_SCRIPTS.map((script) => script.name),
  ...JINXES.map((jinx) => jinx.text),
  ...RULES.flatMap((rule) => [rule.title, rule.text]),
  ...MARKS.flatMap((mark) => [mark.label, mark.badge]),
  ...nightOrder(baseScript("tb")).first.map((step) => step.label),
].filter((text) => text !== undefined);
/** Everything passed to t() or failed(), plus texts kept in tables. */
const used = [
  ...[...source.matchAll(/\b(?:t|failed)\(\s*"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1]),
  ...[...source.matchAll(/"([^"=\n]*\{\w+\}[^"=\n]*)"/g)].map((m) => m[1]),
  ...[...source.matchAll(/\btext: "([^"\n]*)"/g)].map((m) => m[1]),
  ...tables,
];
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe("Clocktower in Chinese", () => {
  it("has a Chinese text for everything shown", () => {
    expect(used.length).toBeGreaterThan(350);
    expect([...new Set(used)].filter((text) => !(text in zh))).toEqual([]);
  });
  it("has no leftovers and keeps every value", () => {
    const known = new Set(tables);
    expect(
      Object.keys(zh).filter((text) => !known.has(text) && !(source + pages).includes(`"${text}"`)),
    ).toEqual([]);
    for (const [en, cn] of Object.entries(zh)) expect(holes(cn), en).toEqual(holes(en));
  });
  it("gives every character a different name", () => {
    const names = [...CHARACTERS.values()].map((c) => zh[c.name]);
    expect(new Set(names).size).toBe(names.length);
  });
  it("leaves names people wrote alone", () => {
    expect(characterName({ id: "x", name: "Chef", team: "other", homebrew: true })).toBe("Chef");
    expect(scriptName("Players")).toBe("Players");
    expect(t("constructor")).toBe("constructor");
  });
});
