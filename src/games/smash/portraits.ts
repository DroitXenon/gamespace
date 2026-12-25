// Also loaded by scripts/warm-images.mjs, so keep this file free of imports.

const BASE = "https://www.smashbros.com/assets_v2/img/fighter";

/** Names smashbros.com uses where they differ from our ids. The Miis share one picture. */
const names: Record<string, { face: string; body: string }> = {
  hero: { face: "dq_hero", body: "dq_hero" },
  incineroar: { face: "gaogaen", body: "incineroar" },
  isabelle: { face: "shizue", body: "isabelle" },
  mii_brawler: { face: "mii_fighter", body: "mii_fighter" },
  mii_gunner: { face: "mii_fighter", body: "mii_fighter" },
  mii_swordfighter: { face: "mii_fighter", body: "mii_fighter" },
  piranha_plant: { face: "packun_flower", body: "piranha_plant" },
  pyra_mythra: { face: "homura", body: "pyra" },
};

export const faceUrl = (id: string) => `${BASE}/thumb_a/${names[id]?.face ?? id}.png`;
export const bodyUrl = (id: string) => `${BASE}/${names[id]?.body ?? id}/main.png`;

/** Black on clear, 1920x598. Nintendo's own site has no plain copy, so this one is Wikimedia Commons'. */
export const logoUrl =
  "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Super_Smash_Bros_2018_logo.svg/1920px-Super_Smash_Bros_2018_logo.svg.png";
export const tierListUrl =
  "https://cdn.prod.website-files.com/6480b362218da6dfefb3b670/67b38158a5ea0778a59a3f66_OfficialTierList.png";
