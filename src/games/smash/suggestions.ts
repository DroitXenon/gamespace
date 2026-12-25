import type { Lang } from "@/lib/i18n";
import { facts, type Stats } from "./facts";
import { fighters } from "./roster";
import { zhIntros } from "./zh-intros";

export const STYLES = ["Fast", "Heavy", "Sword", "Projectiles", "Easy to learn"] as const;
export type Style = (typeof STYLES)[number];

/** Our own judgement, unlike Fast and Heavy, which come from the stats. */
const TAGGED: Record<Exclude<Style, "Fast" | "Heavy">, string[]> = {
  Sword:
    "link young_link toon_link marth lucina roy chrom ike cloud corrin robin shulk meta_knight pit dark_pit mii_swordfighter hero byleth sephiroth pyra_mythra sora".split(
      " ",
    ),
  Projectiles:
    "samus dark_samus link young_link toon_link mega_man simon richter snake duck_hunt villager isabelle pac_man rob olimar mii_gunner robin hero zelda banjo_and_kazooie bowser_jr wii_fit_trainer".split(
      " ",
    ),
  "Easy to learn":
    "mario dr_mario lucina kirby link bowser donkey_kong ike pit dark_pit chrom roy yoshi cloud king_dedede king_k_rool palutena wolf sora".split(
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

export type Suggestion = {
  id: string;
  /** In both languages, so switching doesn't reshuffle the cards. */
  intro: Record<Lang, string>;
  tier: string;
  styles: Style[];
};

/** The whole roster in a random order. */
export function shuffledSuggestions(): Suggestion[] {
  return fighters
    .map(({ id }) => ({ order: Math.random(), id }))
    .sort((a, b) => a.order - b.order)
    .map(({ id }) => ({
      id,
      intro: { en: facts[id].intro, zh: zhIntros[id] },
      tier: facts[id].tier,
      styles: stylesOf(id),
    }));
}
