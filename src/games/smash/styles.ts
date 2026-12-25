import { facts, type Stats } from "./facts";
import { fighters } from "./roster";
import type { Details } from "./sort";

export const STYLES = ["Fast", "Heavy", "Sword", "Fighting", "Projectiles", "Easy to learn"] as const;
export type Style = (typeof STYLES)[number];

/** Our own judgement, unlike Fast and Heavy, which come from the stats. */
const TAGGED: Record<Exclude<Style, "Fast" | "Heavy">, string[]> = {
  Sword:
    "link young_link toon_link marth lucina roy chrom ike cloud corrin robin shulk meta_knight pit dark_pit mii_swordfighter hero byleth sephiroth pyra_mythra sora".split(
      " ",
    ),
  // Mostly punches, kicks and throws.
  Fighting:
    "mario dr_mario luigi donkey_kong captain_falcon ganondorf lucario little_mac ryu ken incineroar terry kazuya mii_brawler".split(
      " ",
    ),
  Projectiles:
    "samus dark_samus link young_link toon_link mega_man simon richter snake duck_hunt villager isabelle pac_man rob olimar mii_gunner robin hero zelda banjo_and_kazooie bowser_jr wii_fit_trainer".split(
      " ",
    ),
  "Easy to learn":
    "mario dr_mario lucina kirby link bowser donkey_kong ike pit dark_pit chrom roy yoshi king_dedede king_k_rool palutena wolf sora".split(
      " ",
    ),
};

/** Fighters who switch forms count only when every form fits. */
const every = (id: string, test: (stats: Stats) => boolean) => facts[id].stats.every(test);

export function stylesOf(id: string): Style[] {
  return STYLES.filter((style) => {
    if (style === "Fast") return every(id, (stats) => stats.run >= 2);
    if (style === "Heavy") return every(id, (stats) => stats.weight >= 106);
    return TAGGED[style].includes(id);
  });
}

/** What the fighter list filters and sorts by. Sent as props, so the rest of the facts stay out of the browser. */
export const listDetails = (): Record<string, Details> =>
  Object.fromEntries(
    fighters.map(({ id }) => [
      id,
      { tier: facts[id].tier, stats: facts[id].stats, styles: stylesOf(id) },
    ]),
  );
