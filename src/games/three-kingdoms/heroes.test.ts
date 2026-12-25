import { describe, expect, it } from "vitest";
import { HEROES, PACKS, searchHeroes } from "./heroes";

const names = (query: string) => searchHeroes(query).map(({ name }) => name);

describe("heroes", () => {
  it("has every hero once", () => {
    const count = (pack: string) => HEROES.filter((hero) => hero.pack === pack).length;
    expect(PACKS.map(count)).toEqual([26, 10, 10, 10, 10]);
    expect(new Set(HEROES.map(({ id }) => id)).size).toBe(HEROES.length);
    expect(new Set(HEROES.map(({ name }) => name)).size).toBe(HEROES.length);
    expect(HEROES.filter(({ female }) => female)).toHaveLength(8);
  });
  it("spells every character of a name", () => {
    for (const { name, pinyin, id } of HEROES) {
      expect(pinyin.split(" "), name).toHaveLength(name.length);
      expect(id).toMatch(/^[a-z_]+$/);
    }
  });
  it("points only at heroes and skills that exist", () => {
    for (const { skills } of HEROES)
      for (const { text } of skills)
        for (const [, name] of text.matchAll(/见(.+?)）/g))
          expect(HEROES.map((hero) => hero.name)).toContain(name);
  });
});

describe("searching", () => {
  it("finds names in Chinese, pinyin and initials", () => {
    expect(names("诸葛")).toEqual(["诸葛亮", "卧龙诸葛", "神诸葛亮"]);
    expect(names("zgl")).toEqual(["诸葛亮", "神诸葛亮"]);
    expect(names("Zhu Ge Liang")).toEqual(["诸葛亮", "神诸葛亮"]);
    expect(names("lü bu")).toEqual(["吕布", "神吕布"]);
    expect(names("ang")).toEqual([]);
  });
  it("finds skills by name, rule and kind, with names first", () => {
    expect(names("观星")).toEqual(["诸葛亮", "姜维"]);
    expect(names("南蛮入侵")).toEqual(["孟获", "祝融"]);
    expect(names("觉醒技")).toContain("邓艾");
  });
  it("shows everyone for an empty search and nobody for nonsense", () => {
    expect(names(" ")).toHaveLength(HEROES.length);
    expect(names("xyz")).toEqual([]);
  });
});
