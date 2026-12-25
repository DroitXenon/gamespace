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

export const coverUrl =
  "https://assets.nintendo.com/image/upload/c_fill,w_1600/q_auto/f_jpg/store/software/switch/70010000012332/ac4d1fc9824876ce756406f0525d50c57ded4b2a666f6dfe40a6ac5c3563fad9";
export const tierListUrl =
  "https://cdn.prod.website-files.com/6480b362218da6dfefb3b670/67b38158a5ea0778a59a3f66_OfficialTierList.png";
