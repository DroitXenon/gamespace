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
