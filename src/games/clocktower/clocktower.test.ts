import { describe, expect, it } from "vitest";
import { CHARACTERS, FIRST_NIGHT, OTHER_NIGHTS, SCRIPT_CHARACTERS } from "./characters";
import { NARROWEST, overlaps, SEAT, seatLayout } from "./circle";
import {
  MAX_SEATS,
  moveSeat,
  newSeat,
  nextSeatId,
  parseNotebook,
  phaseLabel,
  tally,
  teamCounts,
} from "./notebook";
import { baseScript, charactersOf, cleanScript, nightOrder, parseScriptFile } from "./script";
import { clocktowerText } from "./t";

const seats = (count: number) => Array.from({ length: count }, (_, i) => newSeat(`s${i + 1}`));
const book = (changes = {}) => ({
  script: baseScript("tb"),
  seats: seats(7),
  me: "s1",
  notes: "",
  log: [""],
  ...changes,
});

describe("characters", () => {
  it("has the full base scripts", () => {
    const size = (id: "tb" | "bmr" | "snv", team: string) =>
      SCRIPT_CHARACTERS[id].filter((c) => CHARACTERS.get(c)?.team === team).length;
    const teams = ["townsfolk", "outsider", "minion", "demon", "traveller"];
    expect(teams.map((team) => size("tb", team))).toEqual([13, 4, 4, 1, 5]);
    expect(teams.map((team) => size("bmr", team))).toEqual([13, 4, 4, 4, 5]);
    expect(teams.map((team) => size("snv", team))).toEqual([13, 4, 4, 4, 5]);
  });

  it("names only real characters in the night order, once each", () => {
    for (const order of [FIRST_NIGHT, OTHER_NIGHTS]) {
      expect(new Set(order).size).toBe(order.length);
      expect(order.filter((id) => !id.startsWith("*") && !CHARACTERS.has(id))).toEqual([]);
    }
  });
});

describe("scripts", () => {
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
    expect([0, 1, 2, 3].map((n) => phaseLabel(clocktowerText("en"), n))).toEqual(["Night 1", "Day 1", "Night 2", "Day 2"]);
  });

  it("counts votes from the living", () => {
    const [a, b, ...rest] = seats(7);
    const dead = [{ ...a, dead: true }, { ...b, dead: true, ghostVoteUsed: true }];
    expect(tally([...dead, ...rest])).toEqual({ alive: 5, votesNeeded: 3, ghostVotes: 1 });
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
