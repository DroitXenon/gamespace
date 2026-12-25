import { sortFighters, TIERS, type Sort } from "./sort";
import { listDetails, STYLES, stylesOf } from "./styles";
import { combos } from "./combos";
import { describe, expect, it } from "vitest";
import { facts, rankOf } from "./facts";
import { parseCombo, parseGuide, parseMatchup, parsePicks } from "./input";
import { chart, toRow, votesFor } from "./matchups";
import { fighters, findFighter, frameDataLinks, searchFighters } from "./roster";
import { videos } from "./videos";

describe("roster", () => {
  it("covers every fighter number from 1 to 82, plus seven echoes", () => {
    const numbers = fighters.flatMap(({ number }) => {
      if (number.endsWith("e")) return [];
      const [from, to = from] = number.split("-").map(Number);
      return Array.from({ length: to - from + 1 }, (_, i) => from + i);
    });
    expect(numbers).toEqual(Array.from({ length: 82 }, (_, i) => i + 1));
    expect(fighters.filter((f) => f.number.endsWith("e"))).toHaveLength(7);
  });
  it("has unique ids the database accepts", () => {
    expect(new Set(fighters.map((f) => f.id)).size).toBe(fighters.length);
    fighters.forEach((f) => expect(f.id).toMatch(/^[a-z0-9_]{1,40}$/));
  });
  it("forgives punctuation and accents in searches", () => {
    expect(searchFighters("rob").map((f) => f.id)).toEqual(["rob", "robin"]);
    expect(searchFighters("POKEMON")[0].id).toBe("pokemon_trainer");
    expect(searchFighters("game and watch")[0].id).toBe("mr_game_and_watch");
    expect(searchFighters(" ")).toHaveLength(fighters.length);
  });
  it("links each form of a multi-character fighter", () => {
    expect(frameDataLinks(findFighter("pyra_mythra")!)).toHaveLength(2);
    expect(frameDataLinks(findFighter("fox")!)[0].url).toBe("https://ultimateframedata.com/fox");
  });
});

describe("parsePicks", () => {
  it("accepts a main with secondaries", () => {
    expect(parsePicks({ main: "fox", secondaries: ["falco"] })).toEqual({
      main: "fox",
      secondaries: ["falco"],
    });
  });
  it.each([
    [null],
    [{ main: "goku", secondaries: [] }],
    [{ main: "fox" }],
    [{ main: "fox", secondaries: ["fox"] }],
    [{ main: "fox", secondaries: ["falco", "falco"] }],
    [{ main: "fox", secondaries: [3] }],
    [{ main: "fox", secondaries: ["wolf", "falco", "mario", "luigi", "peach"] }],
  ])("rejects %o", (input) => expect(parsePicks(input)).toBeNull());
});

describe("parseGuide", () => {
  const form = (title: string, url: string) => {
    const data = new FormData();
    data.set("title", title);
    data.set("url", url);
    return data;
  };
  it("accepts an https link", () => {
    expect(parseGuide(form(" Combos ", "https://youtu.be/x")).row).toEqual({
      title: "Combos",
      url: "https://youtu.be/x",
    });
  });
  it.each([
    ["", "https://a.com"],
    ["x", "javascript:alert(1)"],
    ["x", "http://a.com"],
    ["x", "nope"],
    ["x", "https://me@a.com"],
  ])("rejects %o %o", (title, url) => expect(parseGuide(form(title, url)).error).toBeTruthy());
});

it("only lists videos for real fighters, with valid YouTube ids", () => {
  for (const [fighter, list] of Object.entries(videos)) {
    expect(findFighter(fighter), fighter).toBeDefined();
    list.forEach((video) => expect(video.id).toMatch(/^[\w-]{11}$/));
    expect(new Set(list.map((video) => video.id)).size).toBe(list.length);
  }
});

describe("facts", () => {
  it("covers exactly the roster", () => {
    expect(Object.keys(facts).sort()).toEqual(fighters.map((f) => f.id).sort());
    Object.values(facts).forEach((entry) =>
      expect(entry.tier).toMatch(/^(S|A)[+-]?$|^(B|C)[+-]$|^(D|E)$/),
    );
  });
  it("ranks known extremes first", () => {
    expect(rankOf("weight", facts.bowser.stats[0].weight).rank).toBe(1);
    expect(rankOf("run", facts.sonic.stats[0].run).rank).toBe(1);
    expect(rankOf("air", facts.yoshi.stats[0].air).rank).toBe(1);
    expect(rankOf("fall", facts.fox.stats[0].fall).rank).toBe(1);
    expect(rankOf("weight", 0).of).toBe(89);
  });
});

describe("parseCombo", () => {
  const form = (values: Record<string, string>) => {
    const data = new FormData();
    Object.entries(values).forEach(([key, value]) => data.set(key, value));
    return data;
  };
  it("stores blank optional fields as null", () => {
    expect(parseCombo(form({ inputs: " up tilt > up air ", percent: "", note: " " })).row).toEqual({
      inputs: "up tilt > up air",
      percent: null,
      note: null,
      url: null,
    });
  });
  it.each([
    [{ inputs: "" }],
    [{ inputs: "x", url: "javascript:alert(1)" }],
    [{ inputs: "x", percent: "1".repeat(21) }],
    [{ inputs: "x", note: "n".repeat(201) }],
  ])("rejects %o", (values) =>
    expect(parseCombo(form(values as Record<string, string>)).error).toBeTruthy(),
  );
});

describe("matchups", () => {
  it("rejects mirrors, unknown fighters and odd scores", () => {
    expect(parseMatchup("fox", "wolf", 2)).toEqual({ opponent: "wolf", score: 2 });
    expect(parseMatchup("fox", "wolf", null)).toEqual({ opponent: "wolf", score: null });
    for (const [opponent, score] of [
      ["fox", 1],
      ["goku", 1],
      ["wolf", 3],
      ["wolf", 0.5],
      ["wolf", "1"],
    ]) {
      expect(parseMatchup("fox", opponent, score)).toBeNull();
    }
  });
  it("shows opposite results from each side, including halves", () => {
    const rows = [toRow("a", "wolf", "fox", 1), toRow("b", "fox", "wolf", 0)];
    expect(rows[0]).toEqual({ profile_id: "a", fighter: "fox", opponent: "wolf", score: -1 });
    expect(chart(votesFor("wolf", rows))).toEqual([
      { label: "Slight advantage", opponents: [{ opponent: "fox", votes: 2, score: 1 }] },
    ]);
    expect(chart(votesFor("fox", rows))[0].label).toBe("Slight disadvantage");
  });
});

describe("combos", () => {
  it("gives every fighter at least two distinct combos", () => {
    expect(Object.keys(combos).sort()).toEqual(fighters.map((f) => f.id).sort());
    for (const list of Object.values(combos)) {
      expect(list.length).toBeGreaterThanOrEqual(2);
      expect(new Set(list.map((combo) => combo.moves)).size).toBe(list.length);
      list.forEach((combo) => expect(combo.moves).toContain(" > "));
    }
  });
});

describe("styles", () => {
  it("covers the whole roster", () => {
    expect(Object.keys(listDetails()).toSorted()).toEqual(fighters.map((f) => f.id).toSorted());
  });
  it("has a useful number of fighters in every style", () => {
    for (const style of STYLES) {
      const count = fighters.filter((f) => stylesOf(f.id).includes(style)).length;
      expect(count, style).toBeGreaterThanOrEqual(6);
    }
  });
  it("tags speed and weight from the stats, for every form", () => {
    expect(stylesOf("sonic")).toContain("Fast");
    expect(stylesOf("bowser")).toContain("Heavy");
    expect(stylesOf("little_mac")).toContain("Fighting");
    expect(stylesOf("pyra_mythra")).not.toContain("Fast");
    expect(stylesOf("pokemon_trainer")).not.toContain("Heavy");
  });
});

describe("sorting", () => {
  const sorted = (sort: Sort) => sortFighters(fighters, sort, listDetails());
  it("keeps the whole roster in every order", () => {
    for (const sort of ["order", "rank", "name", "run", "air", "fall", "weight"] as const) {
      expect(sorted(sort).flatMap((group) => group.entries), sort).toHaveLength(fighters.length);
    }
  });
  it("groups by tier, best first", () => {
    const groups = sorted("rank");
    expect(groups.map((group) => group.tier)).toEqual(TIERS);
    for (const { tier, entries } of groups) {
      entries.forEach(({ id }) => expect(facts[id].tier, id).toBe(tier));
    }
  });
  it("leaves out tiers nobody shown is in", () => {
    const groups = sortFighters(searchFighters("bowser"), "rank", listDetails());
    expect(groups.every((group) => group.entries.length > 0)).toBe(true);
  });
  it("puts the highest stat first, using a fighter's best form", () => {
    expect(sorted("weight")[0].entries[0]).toMatchObject({ id: "bowser", value: "135" });
    expect(sorted("run")[0].entries[0].id).toBe("sonic");
    const pyra = sorted("run")[0].entries.find(({ id }) => id === "pyra_mythra");
    expect(pyra?.value).toBe("2.41 Mythra");
  });
  it("sorts names alphabetically", () => {
    expect(sorted("name")[0].entries[0].name).toBe("Banjo & Kazooie");
  });
});
