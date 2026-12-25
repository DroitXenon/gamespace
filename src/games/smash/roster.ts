import { chineseNames } from "./chinese-names";

export type Fighter = {
  /** Stored in the database and used in URLs, so never rename one. */
  id: string;
  name: string;
  /** Fighter number as shown in the game; "e" marks an echo fighter. */
  number: string;
  /** Pages on ultimateframedata.com, when they differ from the id. */
  frameData?: { label: string; page: string }[];
};

export const fighters: Fighter[] = [
  { id: "mario", name: "Mario", number: "1" },
  { id: "donkey_kong", name: "Donkey Kong", number: "2" },
  { id: "link", name: "Link", number: "3" },
  { id: "samus", name: "Samus", number: "4" },
  { id: "dark_samus", name: "Dark Samus", number: "4e" },
  { id: "yoshi", name: "Yoshi", number: "5" },
  { id: "kirby", name: "Kirby", number: "6" },
  { id: "fox", name: "Fox", number: "7" },
  { id: "pikachu", name: "Pikachu", number: "8" },
  { id: "luigi", name: "Luigi", number: "9" },
  { id: "ness", name: "Ness", number: "10" },
  { id: "captain_falcon", name: "Captain Falcon", number: "11" },
  { id: "jigglypuff", name: "Jigglypuff", number: "12" },
  { id: "peach", name: "Peach", number: "13" },
  { id: "daisy", name: "Daisy", number: "13e" },
  { id: "bowser", name: "Bowser", number: "14" },
  { id: "ice_climbers", name: "Ice Climbers", number: "15" },
  { id: "sheik", name: "Sheik", number: "16" },
  { id: "zelda", name: "Zelda", number: "17" },
  { id: "dr_mario", name: "Dr. Mario", number: "18" },
  { id: "pichu", name: "Pichu", number: "19" },
  { id: "falco", name: "Falco", number: "20" },
  { id: "marth", name: "Marth", number: "21" },
  { id: "lucina", name: "Lucina", number: "21e" },
  { id: "young_link", name: "Young Link", number: "22" },
  { id: "ganondorf", name: "Ganondorf", number: "23" },
  { id: "mewtwo", name: "Mewtwo", number: "24" },
  { id: "roy", name: "Roy", number: "25" },
  { id: "chrom", name: "Chrom", number: "25e" },
  { id: "mr_game_and_watch", name: "Mr. Game & Watch", number: "26" },
  { id: "meta_knight", name: "Meta Knight", number: "27" },
  { id: "pit", name: "Pit", number: "28" },
  { id: "dark_pit", name: "Dark Pit", number: "28e" },
  { id: "zero_suit_samus", name: "Zero Suit Samus", number: "29" },
  { id: "wario", name: "Wario", number: "30" },
  { id: "snake", name: "Snake", number: "31" },
  { id: "ike", name: "Ike", number: "32" },
  {
    id: "pokemon_trainer",
    name: "Pokémon Trainer",
    number: "33-35",
    frameData: [
      { label: "Squirtle", page: "pt_squirtle" },
      { label: "Ivysaur", page: "pt_ivysaur" },
      { label: "Charizard", page: "pt_charizard" },
    ],
  },
  { id: "diddy_kong", name: "Diddy Kong", number: "36" },
  { id: "lucas", name: "Lucas", number: "37" },
  { id: "sonic", name: "Sonic", number: "38" },
  { id: "king_dedede", name: "King Dedede", number: "39" },
  { id: "olimar", name: "Olimar", number: "40" },
  { id: "lucario", name: "Lucario", number: "41" },
  { id: "rob", name: "R.O.B.", number: "42" },
  { id: "toon_link", name: "Toon Link", number: "43" },
  { id: "wolf", name: "Wolf", number: "44" },
  { id: "villager", name: "Villager", number: "45" },
  { id: "mega_man", name: "Mega Man", number: "46" },
  { id: "wii_fit_trainer", name: "Wii Fit Trainer", number: "47" },
  { id: "rosalina_and_luma", name: "Rosalina & Luma", number: "48" },
  { id: "little_mac", name: "Little Mac", number: "49" },
  { id: "greninja", name: "Greninja", number: "50" },
  { id: "mii_brawler", name: "Mii Brawler", number: "51" },
  { id: "mii_swordfighter", name: "Mii Swordfighter", number: "52" },
  { id: "mii_gunner", name: "Mii Gunner", number: "53" },
  { id: "palutena", name: "Palutena", number: "54" },
  { id: "pac_man", name: "Pac-Man", number: "55" },
  { id: "robin", name: "Robin", number: "56" },
  { id: "shulk", name: "Shulk", number: "57" },
  { id: "bowser_jr", name: "Bowser Jr.", number: "58" },
  { id: "duck_hunt", name: "Duck Hunt", number: "59" },
  { id: "ryu", name: "Ryu", number: "60" },
  { id: "ken", name: "Ken", number: "60e" },
  { id: "cloud", name: "Cloud", number: "61" },
  { id: "corrin", name: "Corrin", number: "62" },
  { id: "bayonetta", name: "Bayonetta", number: "63" },
  { id: "inkling", name: "Inkling", number: "64" },
  { id: "ridley", name: "Ridley", number: "65" },
  { id: "simon", name: "Simon", number: "66" },
  { id: "richter", name: "Richter", number: "66e" },
  { id: "king_k_rool", name: "King K. Rool", number: "67" },
  { id: "isabelle", name: "Isabelle", number: "68" },
  { id: "incineroar", name: "Incineroar", number: "69" },
  { id: "piranha_plant", name: "Piranha Plant", number: "70" },
  { id: "joker", name: "Joker", number: "71" },
  { id: "hero", name: "Hero", number: "72" },
  { id: "banjo_and_kazooie", name: "Banjo & Kazooie", number: "73" },
  { id: "terry", name: "Terry", number: "74" },
  { id: "byleth", name: "Byleth", number: "75" },
  { id: "minmin", name: "Min Min", number: "76" },
  { id: "steve", name: "Steve", number: "77" },
  { id: "sephiroth", name: "Sephiroth", number: "78" },
  {
    id: "pyra_mythra",
    name: "Pyra / Mythra",
    number: "79-80",
    frameData: [
      { label: "Pyra", page: "pyra" },
      { label: "Mythra", page: "mythra" },
    ],
  },
  { id: "kazuya", name: "Kazuya", number: "81" },
  { id: "sora", name: "Sora", number: "82" },
];

const byId = new Map(fighters.map((fighter) => [fighter.id, fighter]));

export const findFighter = (id: string) => byId.get(id);

export function frameDataLinks({ id, name, frameData }: Fighter) {
  return (frameData ?? [{ label: name, page: id }]).map(({ label, page }) => ({
    label,
    url: `https://ultimateframedata.com/${page}`,
  }));
}

const simplify = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Forgives case, accents and punctuation: "rob" finds R.O.B., "pokemon" finds Pokémon Trainer. Chinese names work too. */
export function searchFighters(query: string) {
  const wanted = simplify(query);
  return fighters.filter(({ id, name }) =>
    [name, chineseNames[id]].some((known) => simplify(known).includes(wanted)),
  );
}

/** Page names on smashmatchup.com that differ from our ids. */
const MATCHUP_PAGES: Record<string, string> = {
  banjo_and_kazooie: "banjo",
  minmin: "min-min",
  rosalina_and_luma: "rosalina",
};

/** Linked, not copied: the site's terms forbid reusing its numbers. */
export function winRatesUrl(id: string) {
  return `https://smashmatchup.com/m/${MATCHUP_PAGES[id] ?? id.replaceAll("_", "-")}`;
}
