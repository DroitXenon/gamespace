import { newSeat, type Notebook, type Seat } from "./notebook";
import { baseScript } from "./script";
import { t } from "./t";

/** Stands in for a notebook id. Nothing done to the example is ever saved. */
export const EXAMPLE_ID = "example";

/** Everyone's worked example: a game half way through Day 2, as seen by the Empath. */
export function exampleNotebook(): Notebook {
  const seat = (n: number, name: string, changes: Partial<Seat>): Seat => ({
    ...newSeat(`s${n}`, name),
    ...changes,
  });
  return {
    script: baseScript("tb"),
    me: "s1",
    seats: [
      seat(1, "Alpha", { characters: ["empath"], lean: "good" }),
      seat(2, "Beta", {
        characters: ["monk"],
        lean: "good",
        dead: true,
        diedAt: 2,
        ghostVoteUsed: true,
        claims: [{ phase: 1, character: "monk" }],
      }),
      seat(3, "Gamma", {
        characters: ["imp"],
        lean: "evil",
        claims: [
          { phase: 1, character: "soldier" },
          { phase: 3, character: "mayor" },
        ],
        note: t("Changed their story on Day 2."),
      }),
      seat(4, "Delta", {
        characters: ["poisoner"],
        lean: "evil",
        dead: true,
        diedAt: 1,
        claims: [{ phase: 1, character: "chef" }],
      }),
      seat(5, "Epsilon", {
        characters: ["undertaker"],
        lean: "good",
        claims: [{ phase: 3, character: "undertaker" }],
      }),
      seat(6, "Zeta", {
        characters: ["washerwoman"],
        lean: "good",
        claims: [{ phase: 1, character: "washerwoman" }],
      }),
      seat(7, "Eta", {
        characters: ["librarian", "drunk"],
        marks: ["drunk"],
        claims: [{ phase: 1, character: "librarian" }],
        note: t("Says there are no Outsiders, but there should be one. Perhaps they are the Drunk."),
      }),
      seat(8, "Theta", {
        characters: ["slayer"],
        lean: "good",
        claims: [{ phase: 1, character: "slayer" }],
      }),
    ],
    log: [
      t("Empath: 0. Beta and Theta both look good."),
      t("Zeta learned that Theta or Delta is the Slayer. Delta was executed."),
      t("Beta died. Empath: 1. My neighbours are now Gamma and Theta, so Gamma looks evil."),
      t("Epsilon learned that Delta was the Poisoner."),
    ],
    votes: [
      { id: "v1", phase: 1, by: "s4", on: "s8", voters: ["s3", "s4"], executed: false },
      { id: "v2", phase: 1, by: "s5", on: "s4", voters: ["s1", "s2", "s5", "s6"], executed: true },
      { id: "v3", phase: 3, by: "s3", on: "s7", voters: ["s2", "s3"], executed: false },
    ],
    bluffs: [],
    notes: t("Nominate Gamma next. Three votes are enough with six alive."),
  };
}
