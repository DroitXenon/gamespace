import { describe, expect, it } from "vitest";
import { CHARACTER_SETS, CHARACTERS, FIRST_NIGHT, OTHER_NIGHTS, SCRIPT_CHARACTERS } from "./characters";
import { NARROWEST, overlaps, SEAT, seatLayout } from "./circle";
import { exampleNotebook } from "./example";
import { ICONS } from "./icons";
import { JINXES, jinxesFor } from "./jinxes";
import {
  dayNow,
  MAX_SEATS,
  moveSeat,
  newSeat,
  nextSeatId,
  parseNotebook,
  phaseLabel,
  removeSeat,
  tally,
  teamCounts,
  timeline,
  withClaim,
  withVotes,
  type Notebook,
  type Vote,
} from "./notebook";
import { baseScript, charactersOf, cleanScript, nightOrder, parseScriptFile } from "./script";

const seats = (count: number) => Array.from({ length: count }, (_, i) => newSeat(`s${i + 1}`));
const book = (changes: Partial<Record<keyof Notebook, unknown>> = {}) => ({
  script: baseScript("tb"),
  seats: seats(7),
  me: "s1",
  notes: "",
  log: [""],
  votes: [],
  bluffs: [],
  ...changes,
});

const vote = (changes: Partial<Record<keyof Vote, unknown>> = {}) =>
  ({ id: "v1", phase: 1, by: null, on: null, voters: [], executed: false, ...changes }) as Vote;

describe("characters", () => {
  it("has the full base scripts", () => {
    const size = (id: "tb" | "bmr" | "snv" | "hdcs", team: string) =>
      SCRIPT_CHARACTERS[id].filter((c) => CHARACTERS.get(c)?.team === team).length;
    const teams = ["townsfolk", "outsider", "minion", "demon", "traveller"];
    expect(teams.map((team) => size("tb", team))).toEqual([13, 4, 4, 1, 5]);
    expect(teams.map((team) => size("bmr", team))).toEqual([13, 4, 4, 4, 5]);
    expect(teams.map((team) => size("snv", team))).toEqual([13, 4, 4, 4, 5]);
    expect(teams.map((team) => size("hdcs", team))).toEqual([13, 4, 4, 4, 1]);
    expect(CHARACTERS.size).toBe(242);
    expect([...CHARACTERS.values()].filter((c) => !c.summary)).toEqual([]);
    expect([...ICONS.keys()].sort()).toEqual([...CHARACTERS.keys()].sort());
    expect(CHARACTER_SETS.flatMap((set) => [...set.characters]).sort()).toEqual(
      [...CHARACTERS.keys()].sort(),
    );
  });

  it("names only real characters in the night order, once each", () => {
    for (const order of [FIRST_NIGHT, OTHER_NIGHTS]) {
      expect(new Set(order).size).toBe(order.length);
      expect(order.filter((id) => !id.startsWith("*") && !CHARACTERS.has(id))).toEqual([]);
    }
  });
});

describe("jinxes", () => {
  it("names only real characters, each pair once", () => {
    const pairs = JINXES.flatMap(({ pairs }) =>
      pairs.flatMap(([as, bs]) =>
        as.split(" ").flatMap((a) => bs.split(" ").map((b) => [a, b].sort().join(" "))),
      ),
    );
    expect(new Set(pairs).size).toBe(pairs.length);
    expect(pairs.flatMap((p) => p.split(" ")).filter((id) => !CHARACTERS.has(id))).toEqual([]);
  });

  it("applies only when both are on the script", () => {
    expect(jinxesFor(["spy", "damsel", "imp"])).toHaveLength(1);
    expect(jinxesFor(["spy", "imp"])).toEqual([]);
  });
});

describe("scripts", () => {
  it("places homemade characters by the script's own numbers", () => {
    const { script } = parseScriptFile(
      JSON.stringify([
        { id: "poisoner", firstNight: 17, otherNight: 7 },
        { id: "chef", firstNight: 36, otherNight: 0 },
        { id: "imp", firstNight: 0, otherNight: 24 },
        { id: "late", team: "townsfolk", firstNight: 40, otherNight: 25 },
        { id: "mid2", team: "townsfolk", firstNight: 21, otherNight: 0 },
        { id: "mid1", team: "townsfolk", firstNight: 20, otherNight: 0 },
        { id: "early", team: "townsfolk", firstNight: 1, otherNight: 0 },
        { id: "vague", team: "townsfolk" },
      ]),
    );
    const { first, other, unplaced } = nightOrder(script!);
    const ids = (steps: { id: string }[]) =>
      steps.flatMap(({ id }) => (id.startsWith("*") ? [] : id)).join(" ");
    expect(ids(first)).toBe("early poisoner mid1 mid2 chef late");
    expect(ids(other)).toBe("poisoner imp late");
    expect(unplaced.map((c) => c.id)).toEqual(["vague"]);
    expect(cleanScript(script!.name, script!.characters, script!.night)).toEqual(script);
  });

  it("does not guess from numbers with nothing to compare them to", () => {
    const { script } = parseScriptFile('["chef",{"id":"x","firstNight":5,"otherNight":0}]');
    expect(nightOrder(script!).unplaced.map((c) => c.id)).toEqual(["x"]);
  });

  it("follows an order listed in the file", () => {
    const { script } = parseScriptFile(
      '[{"id":"_meta","firstNight":["dusk","chef","minioninfo","x_1","fortune_teller","dawn"],"otherNight":[]},"chef","fortune_teller",{"id":"x_1"}]',
    );
    const { first, other, unplaced } = nightOrder(script!);
    expect(first.map((s) => s.id)).toEqual(["chef", "*minions", "x_1", "fortuneteller"]);
    expect([other, unplaced]).toEqual([[], []]);
  });

  it("reads an exported script, in either id style", () => {
    const { script } = parseScriptFile(
      '[{"id":"_meta","name":"Mine"},"fortune_teller",{"id":"Imp"},"imp",{"id":"x_1","name":"Baker","team":"townsfolk","ability":"Bakes."}]',
    );
    expect(script?.name).toBe("Mine");
    expect(charactersOf(script!).map((c) => c.name)).toEqual(["Fortune Teller", "Imp", "Baker"]);
    expect(nightOrder(script!).unplaced.map((c) => c.name)).toEqual(["Baker"]);
  });

  it("keeps ids that have no Latin letters", () => {
    const { script } = parseScriptFile('[{"id":"面包师"},{"id":"厨师长"}]');
    expect(script?.characters).toHaveLength(2);
  });

  it("explains files it cannot use", () => {
    for (const text of ["{", "{}", "[]", '[{"id":"_meta"}]', "[null, 3]"]) {
      expect(parseScriptFile(text).error, text).toBeTruthy();
    }
  });

  it("does not change a script that is already clean", () => {
    const once = cleanScript("A", ["imp", { id: "b", name: "B", team: "traveler", ability: "C" }]);
    expect(cleanScript(once!.name, once!.characters)).toEqual(once);
  });

  it("puts the evil team's first night in the order", () => {
    const labels = nightOrder(baseScript("tb")).first.map((step) => step.label);
    expect(labels.indexOf("Poisoner")).toBeGreaterThan(labels.findIndex((l) => l.startsWith("Demon")));
    expect(nightOrder(baseScript("snv")).unplaced).toEqual([]);
  });
});

describe("notebook", () => {
  it("knows the team sizes", () => {
    const at = (n: number) => Object.values(teamCounts(n) ?? {});
    expect(at(5)).toEqual([3, 0, 1, 1]);
    expect(at(6)).toEqual([3, 1, 1, 1]);
    expect(at(9)).toEqual([5, 2, 1, 1]);
    expect(at(10)).toEqual([7, 0, 2, 1]);
    expect(at(15)).toEqual([9, 2, 3, 1]);
    expect(teamCounts(4)).toBeNull();
    expect(teamCounts(16)).toBeNull();
  });

  it("labels nights and days in turn", () => {
    expect([0, 1, 2, 3].map(phaseLabel)).toEqual(["第 1 夜", "第 1 天", "第 2 夜", "第 2 天"]);
  });

  it("counts votes from the living", () => {
    const [a, b, ...rest] = seats(7);
    const dead = [{ ...a, dead: true }, { ...b, dead: true, ghostVoteUsed: true }];
    expect(tally([...dead, ...rest])).toEqual({ alive: 5, votesNeeded: 3, exileNeeded: 4, ghostVotes: 1 });
  });

  it("moves seats round the circle and reuses free ids", () => {
    const ids = (list: { id: string }[]) => list.map((seat) => seat.id).join(" ");
    expect(ids(moveSeat(seats(3), "s1", 1))).toBe("s2 s1 s3");
    expect(ids(moveSeat(seats(3), "s1", -1))).toBe("s2 s3 s1");
    expect(ids(moveSeat(seats(3), "s3", 1))).toBe("s3 s1 s2");
    expect(nextSeatId(seats(3).slice(1))).toBe("s1");
  });

  it("round-trips a valid notebook", () => {
    expect(parseNotebook(book())).toEqual(book());
    const [a, b, ...rest] = seats(7);
    const full = book({
      seats: [
        { ...a, dead: true, diedAt: 1, marks: ["drunk", "mad"] },
        { ...b, claims: [{ phase: 0, character: "chef" }] },
        ...rest,
      ],
      votes: [vote({ voters: ["s2"], executed: true })],
      bluffs: ["chef", "monk"],
    });
    expect(parseNotebook(full)).toEqual(full);
  });

  it("has an example that could really happen", () => {
    const example = exampleNotebook();
    expect(parseNotebook(example)).toEqual(example);
    // Adding the votes again agrees with the ghost votes written on the seats.
    const unspent = example.seats.map((seat) => ({ ...seat, ghostVoteUsed: false }));
    expect(withVotes({ ...example, votes: [], seats: unspent }, example.votes)).toEqual(example);
    const onScript = new Set(SCRIPT_CHARACTERS.tb);
    const named = example.seats.flatMap((s) => [...s.characters, ...s.claims.map((c) => c.character)]);
    expect(named.filter((id) => !onScript.has(id))).toEqual([]);
  });

  it("opens notebooks saved before votes, claims and marks existed", () => {
    const now = book() as Notebook;
    const added = ["votes", "bluffs", "marks", "claims", "diedAt"];
    const old = JSON.parse(JSON.stringify(now, (key, value) => (added.includes(key) ? undefined : value)));
    expect(Object.keys(old)).not.toContain("votes");
    expect(parseNotebook(old)).toEqual(now);
  });

  it("drops votes and claims it cannot use", () => {
    const parsed = parseNotebook(
      book({
        votes: [vote({ phase: 2 }), vote({ phase: 99 }), 7, vote({ by: "s99", voters: ["s1", "s1", 4] })],
        bluffs: ["a", "a", 3, "b", "c", "d"],
      }),
    );
    expect(parsed?.votes).toEqual([vote({ by: null, voters: ["s1"] })]);
    expect(parsed?.bluffs).toEqual(["a", "b", "c"]);
  });

  it("spends ghost votes only on votes cast after death", () => {
    const [a, b, ...rest] = seats(7);
    const start = book({
      seats: [{ ...a, dead: true, diedAt: 1 }, { ...b, traveller: true }, ...rest],
    }) as Notebook;
    const used = (votes: Vote[], from = start) => withVotes(from, votes).seats[0].ghostVoteUsed;
    expect(used([vote({ phase: 1, voters: ["s1"] })])).toBe(false);
    expect(used([vote({ phase: 3, voters: ["s1"] })])).toBe(true);
    // Exiles are free.
    expect(used([vote({ phase: 3, on: "s2", voters: ["s1"] })])).toBe(false);
    const spent = withVotes(start, [vote({ phase: 3, voters: ["s1"] })]);
    expect(spent.log).toHaveLength(4);
    expect(used([], spent)).toBe(false);
    // One marked by hand survives unrelated changes.
    const byHand = { ...start, seats: [{ ...start.seats[0], ghostVoteUsed: true }, ...rest] };
    expect(used([vote({ voters: ["s3"] })], byHand)).toBe(true);
  });

  it("keeps one claim for each night or day", () => {
    const [seat] = seats(1);
    const claims = withClaim(seat, 1, "chef");
    expect(withClaim({ ...seat, claims }, 1, "monk")).toEqual([{ phase: 1, character: "monk" }]);
    expect(withClaim({ ...seat, claims }, 3, "chef")).toEqual(claims);
    expect(withClaim({ ...seat, claims }, 3, "monk")).toHaveLength(2);
    expect(withClaim({ ...seat, claims }, 1, null)).toEqual([]);
  });

  it("puts a player's history in order and forgets removed players", () => {
    const [a, b, ...rest] = seats(7);
    const full = book({
      seats: [{ ...a, dead: true, diedAt: 3, claims: [{ phase: 2, character: "chef" }] }, b, ...rest],
      votes: [vote({ phase: 3, on: "s1", voters: ["s1"] }), vote({ id: "v2", phase: 1, by: "s1" })],
    }) as Notebook;
    const kinds = timeline(full, full.seats[0]).map((m) => m.kind);
    expect(kinds).toEqual(["nominated", "claim", "nominee", "voted", "died"]);
    expect(removeSeat(full, "s1").votes[0]).toMatchObject({ on: null, voters: [] });
  });

  it("files a nomination made at night under the next day", () => {
    expect([1, 2, 3, 4].map((n) => dayNow({ log: Array(n).fill("") }))).toEqual([1, 1, 3, 3]);
  });

  it("refuses bad shapes and trims long text", () => {
    const bad = [null, [], {}, book({ seats: [] }), book({ seats: seats(MAX_SEATS + 1) }), book({ log: "x" }),
      book({ seats: [newSeat("s1"), newSeat("s1")] }), book({ seats: [newSeat("<b>")] }), book({ script: null })];
    bad.forEach((input) => expect(parseNotebook(input)).toBeNull());
    const parsed = parseNotebook(book({ notes: "a\0\ud800" + "b".repeat(9999), me: "s99" }));
    expect(parsed?.notes).toHaveLength(4000);
    expect(parsed?.notes.startsWith("abb")).toBe(true);
    expect(parsed?.me).toBeNull();
  });
});

it("never overlaps seats on the narrowest phone", () => {
  for (let count = 1; count <= MAX_SEATS; count++) {
    const layout = seatLayout(count);
    expect(layout.seats).toHaveLength(count);
    expect(
      overlaps(layout.seats, (NARROWEST - SEAT.width) / 2, (layout.height - SEAT.height) / 2),
    ).toBe(false);
    expect(layout.height).toBeLessThan(1100);
  }
});
