/**
 * The summaries are our own short wording, not the official ability text, and
 * no official art is used: The Pandemonium Institute owns both. Each character
 * links to the official wiki for the exact rules.
 */
export type Team = "townsfolk" | "outsider" | "minion" | "demon" | "traveller" | "other";
export type BaseScript = "tb" | "bmr" | "snv";
export type Character = {
  id: string;
  name: string;
  team: Team;
  summary?: string;
  /** Setup change to the usual team numbers. */
  setup?: string;
  /** Written by a script's author rather than published with the game. */
  homebrew?: boolean;
};

export const TEAMS: { id: Team; label: string }[] = [
  { id: "townsfolk", label: "Townsfolk" },
  { id: "outsider", label: "Outsiders" },
  { id: "minion", label: "Minions" },
  { id: "demon", label: "Demons" },
  { id: "traveller", label: "Travellers" },
  { id: "other", label: "Other" },
];

export const BASE_SCRIPTS: { id: BaseScript; name: string }[] = [
  { id: "tb", name: "Trouble Brewing" },
  { id: "bmr", name: "Bad Moon Rising" },
  { id: "snv", name: "Sects & Violets" },
];

type Row = [name: string, summary: string, setup?: string];

const base: Record<BaseScript, Partial<Record<Team, Row[]>>> = {
  tb: {
    townsfolk: [
      ["Washerwoman", "Starts with two players, one of whom is a named Townsfolk."],
      ["Librarian", "Starts with two players, one of whom is a named Outsider, or learns there are none."],
      ["Investigator", "Starts with two players, one of whom is a named Minion."],
      ["Chef", "Starts knowing how many pairs of evil players sit side by side."],
      ["Empath", "Learns each night how many of their two closest living neighbours are evil."],
      ["Fortune Teller", "Picks two players a night and hears whether a Demon is among them. One good player always gives a false yes."],
      ["Undertaker", "Learns at night which character was executed that day."],
      ["Monk", "From night 2, shields one other player from the Demon each night."],
      ["Ravenkeeper", "When killed at night, picks a player and learns their character."],
      ["Virgin", "On their first nomination, a Townsfolk nominator is executed on the spot."],
      ["Slayer", "Once, in public during the day, picks a player. If it is the Demon, it dies."],
      ["Soldier", "The Demon cannot harm them."],
      ["Mayor", "Good wins if three are alive and nobody is executed. A night attack on them may hit someone else."],
    ],
    outsider: [
      ["Butler", "Picks a master each night, and can vote the next day only when the master votes."],
      ["Drunk", "Believes they are a Townsfolk, but has no working ability."],
      ["Recluse", "May show up as evil, or as a Minion or Demon, even when dead."],
      ["Saint", "Their team loses if they are executed."],
    ],
    minion: [
      ["Poisoner", "Poisons one player each night, lasting through the next day."],
      ["Spy", "Sees the Grimoire every night. May show up as good, or as a Townsfolk or Outsider."],
      ["Scarlet Woman", "Takes over as the Demon if it dies while five or more players are alive."],
      ["Baron", "Brings extra Outsiders into the game.", "+2 Outsiders"],
    ],
    demon: [["Imp", "Kills one player each night from night 2. Killing themself passes the role to a Minion."]],
    traveller: [
      ["Bureaucrat", "Picks another player each night, whose vote counts three times the next day."],
      ["Thief", "Picks another player each night, whose vote counts against the total the next day."],
      ["Gunslinger", "After each day's first vote count, may kill one of the voters."],
      ["Scapegoat", "May be executed in place of someone on their own side."],
      ["Beggar", "Can vote only with vote tokens given by dead players, and learns the giver's side."],
    ],
  },
  bmr: {
    townsfolk: [
      ["Grandmother", "Starts knowing one good player and their character. Dies too if the Demon kills them."],
      ["Sailor", "Cannot die. Picks a living player each night, and one of the two is drunk until dusk."],
      ["Chambermaid", "Picks two other living players each night and learns how many woke for their ability."],
      ["Exorcist", "From night 2, picks a new player each night. A picked Demon does not wake, but learns who they are."],
      ["Innkeeper", "From night 2, keeps two players from dying each night. One of them is drunk until dusk."],
      ["Gambler", "From night 2, guesses a player's character each night, and dies if wrong."],
      ["Gossip", "May make one public statement a day. If it is true, someone dies that night."],
      ["Courtier", "Once, at night, names a character, who is drunk for three nights and days."],
      ["Professor", "Once, from night 2, picks a dead player, who comes back to life if they are a Townsfolk."],
      ["Minstrel", "When a Minion is executed, everyone else is drunk until the next day's dusk."],
      ["Tea Lady", "While both closest living neighbours are good, those neighbours cannot die."],
      ["Pacifist", "Good players who are executed may survive."],
      ["Fool", "Survives the first time they would die."],
    ],
    outsider: [
      ["Tinker", "Can die at any moment, for no reason."],
      ["Moonchild", "On learning of their death, publicly picks a living player, who dies that night if good."],
      ["Goon", "Each night, the first player to target them becomes drunk, and they join that player's side."],
      ["Lunatic", "Believes they are the Demon. The real Demon knows who they are and whom they pick."],
    ],
    minion: [
      ["Godfather", "Starts knowing the Outsiders in play. Kills at night if an Outsider died that day.", "1 more or 1 fewer Outsider"],
      ["Devil's Advocate", "Picks a different living player each night, who survives execution the next day."],
      ["Assassin", "Once, from night 2, kills a player through any protection."],
      ["Mastermind", "If the Demon is executed, the game lasts one more day. An execution then loses it for that player's team."],
    ],
    demon: [
      ["Zombuul", "From night 2, kills only if nobody died that day. Its first death is fake: it lives on, looking dead."],
      ["Pukka", "Poisons one player each night. The player poisoned before that then dies."],
      ["Shabaloth", "Kills two players each night from night 2. One of the previous night's picks may come back."],
      ["Po", "From night 2, may kill one player a night. After choosing nobody, it kills three."],
    ],
    traveller: [
      ["Apprentice", "Gains a Townsfolk ability if good, or a Minion ability if evil, on their first night."],
      ["Matron", "May swap up to three pairs of seats a day. Players cannot leave their seats for private talks."],
      ["Judge", "Once, may decide whether another player's nomination ends in execution."],
      ["Bishop", "Only the Storyteller nominates, including at least one player from the other side each day."],
      ["Voudon", "Only they and the dead vote, with no tokens and no majority needed."],
    ],
  },
  snv: {
    townsfolk: [
      ["Clockmaker", "Starts knowing how many seats separate the Demon from its nearest Minion."],
      ["Dreamer", "Picks a player each night and hears one good and one evil character, one of them correct."],
      ["Snake Charmer", "Picks a living player each night. If it is the Demon, they swap characters and sides, and the old Demon is poisoned."],
      ["Mathematician", "Learns each night how many abilities went wrong because of other characters."],
      ["Flowergirl", "From night 2, learns whether a Demon voted that day."],
      ["Town Crier", "From night 2, learns whether a Minion nominated that day."],
      ["Oracle", "From night 2, learns how many of the dead are evil."],
      ["Savant", "May ask the Storyteller for two private statements a day: one true, one false."],
      ["Seamstress", "Once, at night, picks two other players and learns whether they are on the same side."],
      ["Philosopher", "Once, at night, takes a good character's ability. The real one, if in play, is drunk."],
      ["Artist", "Once, during the day, privately asks the Storyteller one yes or no question."],
      ["Juggler", "On day 1, publicly guesses up to five players' characters, and learns that night how many were right."],
      ["Sage", "If the Demon kills them, learns two players, one of whom is the Demon."],
    ],
    outsider: [
      ["Mutant", "May be executed for trying to convince people they are an Outsider."],
      ["Sweetheart", "Their death leaves one player drunk for the rest of the game."],
      ["Barber", "On the night after their death, the Demon may swap two players' characters."],
      ["Klutz", "On learning of their death, publicly picks a living player. Their team loses if that player is evil."],
    ],
    minion: [
      ["Evil Twin", "Paired with a good player, each knowing the other. Evil wins if the good twin is executed. Good cannot win while both live."],
      ["Witch", "Curses a player each night, who dies if they nominate the next day. Stops working with three alive."],
      ["Cerenovus", "Each night, makes a player claim to be a chosen good character the next day, or risk execution."],
      ["Pit-Hag", "From night 2, turns a player into a character not in play. Making a Demon leaves that night's deaths to the Storyteller."],
    ],
    demon: [
      ["Fang Gu", "Kills each night from night 2. The first Outsider it hits becomes the Fang Gu, and the old one dies.", "+1 Outsider"],
      ["Vigormortis", "Kills each night from night 2. Minions it kills keep their ability and poison a Townsfolk neighbour.", "-1 Outsider"],
      ["No Dashii", "Kills each night from night 2. Its nearest Townsfolk on each side is poisoned."],
      ["Vortox", "Kills each night from night 2. Townsfolk get only false information. Evil wins on a day without an execution."],
    ],
    traveller: [
      ["Barista", "Each night, a player either becomes sober and healthy with true information, or has their ability work twice."],
      ["Harlot", "From night 2, asks a living player to reveal their character. If they agree, both may die."],
      ["Butcher", "May nominate again after each day's first execution."],
      ["Bone Collector", "Once, at night, gives a dead player their ability back until dusk."],
      ["Deviant", "Cannot die by exile on a day they were funny."],
    ],
  },
};

/** Published outside the three base scripts. Known by name and team only. */
const extra: Partial<Record<Team, string>> = {
  townsfolk:
    "Alchemist|Alsaahir|Amnesiac|Atheist|Balloonist|Banshee|Bounty Hunter|Cannibal|Choirboy|Cult Leader|Engineer|Farmer|Fisherman|General|High Priestess|Huntsman|King|Knight|Lycanthrope|Magician|Nightwatchman|Noble|Pixie|Poppy Grower|Preacher|Princess|Shugenja|Steward|Village Idiot",
  outsider:
    "Acrobat|Damsel|Golem|Hatter|Heretic|Hermit|Ogre|Plague Doctor|Politician|Puzzlemaster|Snitch|Zealot",
  minion:
    "Boffin|Boomdandy|Fearmonger|Goblin|Harpy|Marionette|Mezepheles|Organ Grinder|Psychopath|Summoner|Vizier|Widow|Wizard|Wraith|Xaan",
  demon:
    "Al-Hadikhia|Kazali|Legion|Leviathan|Lil' Monsta|Lleech|Lord of Typhon|Ojo|Riot|Yaggababble",
  traveller: "Cacklejack|Gangster|Gnome",
};

/** Script files write ids as "fortuneteller", "fortune_teller" or "Fortune Teller". */
export const toId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

const scripts = {} as Record<BaseScript, string[]>;
const all = new Map<string, Character>();

for (const { id: script } of BASE_SCRIPTS) {
  scripts[script] = [];
  for (const { id: team } of TEAMS) {
    for (const [name, summary, setup] of base[script][team] ?? []) {
      const id = toId(name);
      all.set(id, { id, name, team, summary, setup });
      scripts[script].push(id);
    }
  }
}
for (const { id: team } of TEAMS) {
  for (const name of extra[team]?.split("|") ?? []) all.set(toId(name), { id: toId(name), name, team });
}

export const CHARACTERS: ReadonlyMap<string, Character> = all;
/** Character ids on each base script, its Travellers included. */
export const SCRIPT_CHARACTERS: Readonly<Record<BaseScript, readonly string[]>> = scripts;

export const wikiUrl = ({ name }: Character) =>
  `https://wiki.bloodontheclocktower.com/${encodeURIComponent(name.replaceAll(" ", "_"))}`;
/** The Chinese edition's wiki, by Chinese name. */
export const chineseWikiUrl = (name: string) =>
  `https://clocktower-wiki.gstonegames.com/index.php?title=${encodeURIComponent(name)}`;

export const isEvil = (team: Team) => team === "minion" || team === "demon";

/** What the Storyteller does for the evil team on the first night, with 7 or more players. */
export const MINION_INFO = "*minions";
export const DEMON_INFO = "*demon";

const order = (text: string) => text.trim().split(/\s+/);

export const FIRST_NIGHT = order(`
  bureaucrat thief apprentice barista philosopher ${MINION_INFO} lunatic ${DEMON_INFO} sailor
  poisoner courtier snakecharmer godfather devilsadvocate eviltwin witch cerenovus pukka
  washerwoman librarian investigator chef empath fortuneteller butler grandmother clockmaker
  dreamer seamstress spy chambermaid mathematician`);

export const OTHER_NIGHTS = order(`
  bureaucrat thief barista harlot bonecollector philosopher sailor poisoner courtier innkeeper
  gambler snakecharmer monk devilsadvocate witch cerenovus pithag scarletwoman lunatic exorcist
  imp zombuul pukka shabaloth po fanggu nodashii vortox vigormortis assassin godfather gossip
  barber sweetheart sage professor tinker moonchild grandmother ravenkeeper empath fortuneteller
  undertaker dreamer flowergirl towncrier oracle seamstress juggler butler spy chambermaid
  mathematician`);
