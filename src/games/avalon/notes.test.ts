import { describe, expect, it } from "vitest";
import { EMPTY_NOTE, isEmpty, parseNotes, writeNotes, type Notes } from "./notes";

describe("personal notes", () => {
  const notes: Notes = { b: { lean: "evil", roles: ["morgana"], text: "Voted no twice" } };
  it("come back as they were saved", () => {
    expect(parseNotes(writeNotes("g1", notes), "g1")).toEqual(notes);
  });
  it("belong to one game", () => {
    expect(parseNotes(writeNotes("g1", notes), "g2")).toEqual({});
  });
  it("survive damaged or missing data", () => {
    for (const bad of [null, "", "{", "3", '{"game":"g1"}']) expect(parseNotes(bad, "g1")).toEqual({});
    const odd = JSON.stringify({ game: "g1", notes: { b: { lean: "?", roles: ["x", "merlin"] }, c: null } });
    expect(parseNotes(odd, "g1")).toEqual({
      b: { lean: null, roles: ["merlin"], text: "" },
      c: EMPTY_NOTE,
    });
  });
  it("count as empty when nothing is written", () => {
    expect(isEmpty({ ...EMPTY_NOTE, text: "  " })).toBe(true);
    expect(isEmpty({ ...EMPTY_NOTE, lean: "good" })).toBe(false);
  });
});
