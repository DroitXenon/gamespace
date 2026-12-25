/** One rule may cover several pairs. Ids are separated by spaces, and each on the left clashes with each on the right. */
type Group = { pairs: [a: string, b: string][]; text: string };

/** Our own short wording. The Chinese edition's wiki has the full rules. */
export const JINXES: Group[] = [
  {
    pairs: [["heretic", "baron lleech pithag godfather spy widow humeiniang"], ["legion", "preacher"], ["xizi", "spy godfather eviltwin widow wraith summoner pithag"]],
    text: "Only one of the two can be in play.",
  },
  {
    pairs: [["alhadikhia", "princess"]],
    text: "If the Princess's day 1 nominee is executed, the Al-Hadikhia kills nobody that night.",
  },
  {
    pairs: [["alhadikhia", "mastermind"]],
    text: "If the Al-Hadikhia is executed with the Mastermind alive, it still picks three good players that night. Evil wins if all three choose life, otherwise good wins.",
  },
  {
    pairs: [["alchemist", "spy widow wraith"]],
    text: "The Alchemist does not get this ability; the real Minion is in play instead. After each execution the living Alchemist may publicly guess who it is, and if right, the Demon must pick that player tonight.",
  },
  {
    pairs: [["alchemist", "marionette"]],
    text: "The Alchemist does not get this ability; a Marionette is in play instead.",
  },
  {
    pairs: [["alchemist", "mastermind"]],
    text: "The Alchemist does not get this ability, and the Mastermind is not in play.",
  },
  {
    pairs: [["alchemist", "summoner"]],
    text: "The Alchemist gets no bluffs and names only the Demon; the Storyteller picks who becomes it. Evil wins if the Alchemist dies first.",
  },
  {
    pairs: [["alchemist", "organgrinder"]],
    text: "If the Alchemist has this ability, a real Organ Grinder is in play too. When both are sober, both become drunk.",
  },
  {
    pairs: [["alchemist", "boffin"]],
    text: "The Alchemist is not told which ability the Demon got.",
  },
  {
    pairs: [["bountyhunter", "kazali"]],
    text: "If the Kazali makes the Bounty Hunter a Minion, no Townsfolk turns evil.",
  },
  {
    pairs: [["bountyhunter", "philosopher"]],
    text: "If the Philosopher takes this ability, a Townsfolk may turn evil.",
  },
  {
    pairs: [["legion", "engineer hatter"]],
    text: "Creating Legion turns the whole evil team into Legion. If Legion is already in play, this good ability does nothing.",
  },
  {
    pairs: [["legion", "summoner"]],
    text: "Summoning Legion turns the whole evil team into Legion.",
  },
  {
    pairs: [["legion", "politician zealot"]],
    text: "Legion may count this player's vote as evil.",
  },
  {
    pairs: [["legion", "minstrel"]],
    text: "Executing a Legion makes no Legion drunk, but the Minstrel may learn that night that it was one.",
  },
  {
    pairs: [["legion", "magician"]],
    text: "The Magician wakes with Legion and may count as evil. Legion learns only whether a Magician is in play.",
  },
  {
    pairs: [["leviathan riot", "exorcist"]],
    text: "Good wins if the Demon nominates and executes the player the Exorcist chose.",
  },
  {
    pairs: [["leviathan riot", "innkeeper monk"]],
    text: "Good wins if the Demon nominates and executes a player protected the night before.",
  },
  {
    pairs: [["leviathan riot", "soldier"]],
    text: "Good wins if the Demon nominates and executes the Soldier.",
  },
  {
    pairs: [["leviathan riot", "heshang"]],
    text: "Good wins if the Demon nominates and executes a living neighbour of the Heshang.",
  },
  {
    pairs: [["leviathan riot", "dagengren"]],
    text: "Good wins if the Demon nominates and executes a player the Dagengren guessed the night before.",
  },
  {
    pairs: [["leviathan riot", "ravenkeeper sage farmer"]],
    text: "From night 2, the Demon picks a new living player each night. If it is this character, their ability works but they do not die.",
  },
  {
    pairs: [["leviathan riot", "banshee"]],
    text: "From night 2, the Demon picks a new living player each night. If it is the Banshee, they die and their ability works.",
  },
  {
    pairs: [["leviathan riot", "limao"]],
    text: "From night 2, the Demon picks a new living good player each night. If it is the Limao's pick, the two swap characters and nobody dies.",
  },
  {
    pairs: [["leviathan riot", "grandmother"]],
    text: "Evil wins if the grandchild is executed.",
  },
  {
    pairs: [["leviathan riot", "king"]],
    text: "The King learns a living character each night once anyone has died.",
  },
  {
    pairs: [["leviathan", "hatter pithag"]],
    text: "The Leviathan cannot enter play after day 5.",
  },
  {
    pairs: [["leviathan", "mayor"]],
    text: "Good wins if both are alive on day 5 and nobody is executed.",
  },
  {
    pairs: [["riot", "mayor"]],
    text: "The Mayor may stop the chain of nominations. Good wins if just one Riot is left alive, otherwise evil wins.",
  },
  {
    pairs: [["riot", "atheist"]],
    text: "If the Storyteller is nominated, players vote. The game ends if they would be executed; if not, they nominate someone.",
  },
  {
    pairs: [["lilmonsta", "hatter"]],
    text: "If the evil team switches to Lil' Monsta, the Demon player also picks a Minion to become.",
  },
  {
    pairs: [["lilmonsta", "poppygrower"]],
    text: "Minions wake one at a time until one agrees to mind Lil' Monsta.",
  },
  {
    pairs: [["lilmonsta", "psychopath vizier"]],
    text: "This Minion dies when executed while minding Lil' Monsta.",
  },
  {
    pairs: [["lilmonsta", "scarletwoman"]],
    text: "If the minder dies with five or more alive, the Scarlet Woman minds Lil' Monsta for the rest of the game.",
  },
  {
    pairs: [["lilmonsta", "magician"]],
    text: "While the Magician lives, the Storyteller decides who minds Lil' Monsta.",
  },
  {
    pairs: [["magician", "marionette"]],
    text: "While the Magician lives, the Demon is not told who the Marionette is.",
  },
  {
    pairs: [["magician", "vizier"]],
    text: "The Magician has no ability, but the Vizier's does not work on them.",
  },
  {
    pairs: [["magician", "wraith"]],
    text: "After each execution the living Magician may publicly guess who the Wraith is. If right, the Demon must pick that player tonight.",
  },
  {
    pairs: [["magician", "spy widow"]],
    text: "The Magician's and Demon's tokens are taken out before the Grimoire is shown.",
  },
  {
    pairs: [["marionette", "balloonist"]],
    text: "A Marionette who thinks they are the Balloonist may still add an Outsider.",
  },
  {
    pairs: [["marionette", "huntsman"]],
    text: "A Marionette who thinks they are the Huntsman still adds the Damsel.",
  },
  {
    pairs: [["marionette", "kazali lilmonsta summoner"]],
    text: "The Marionette enters play after the Demon and sits next to it.",
  },
  {
    pairs: [["mastermind", "vigormortis"]],
    text: "A Mastermind killed by the Vigormortis keeps their ability after the Vigormortis dies.",
  },
  {
    pairs: [["mathematician", "drunk marionette wudaozhe"]],
    text: "The Mathematician may count this player's false information or failed ability.",
  },
  {
    pairs: [["mathematician", "lunatic"]],
    text: "The Mathematician counts it when the Lunatic attacks someone other than the Demon's target.",
  },
  {
    pairs: [["mathematician", "chambermaid"]],
    text: "The Chambermaid learns if the Mathematician wakes tonight, even though they wake later.",
  },
  {
    pairs: [["plaguedoctor", "baron"]],
    text: "If the Storyteller gains this ability, up to two players become Outsiders.",
  },
  {
    pairs: [["plaguedoctor", "boomdandy eviltwin"]],
    text: "Instead of the Storyteller gaining this ability, a player becomes this Minion.",
  },
  {
    pairs: [["plaguedoctor", "fearmonger goblin scarletwoman spy wraith ganshiren humeiniang yangguren"]],
    text: "Instead of the Storyteller, a Minion player gains this ability and is told so.",
  },
  {
    pairs: [["plaguedoctor", "marionette"]],
    text: "Instead of the Storyteller gaining this ability, a good neighbour of the Demon becomes the Marionette.",
  },
  {
    pairs: [["recluse", "sage"]],
    text: "The Recluse may show up to the Sage as the Demon that killed them.",
  },
  {
    pairs: [["recluse", "ogre"]],
    text: "If the Recluse counts as evil to the Ogre, the Ogre is told they turned evil.",
  },
  {
    pairs: [["scarletwoman", "alhadikhia"]],
    text: "If this would leave two living Demons, the one who was the Scarlet Woman turns back.",
  },
  {
    pairs: [["scarletwoman", "fanggu"]],
    text: "The Scarlet Woman does not become the Demon if that would leave two alive.",
  },
  {
    pairs: [["poppygrower", "spy widow"]],
    text: "The Grimoire cannot be seen while the Poppy Grower's ability works.",
  },
  {
    pairs: [["damsel", "spy widow"]],
    text: "The Damsel is poisoned if this Minion is, or has been, in play.",
  },
  {
    pairs: [["ogre", "spy"]],
    text: "The Ogre always counts the Spy as evil.",
  },
  {
    pairs: [["summoner", "clockmaker"]],
    text: "The Clockmaker counts the Summoner as the Demon.",
  },
  {
    pairs: [["summoner", "courtier preacher"]],
    text: "If the living Summoner loses their ability, the Storyteller gains it.",
  },
  {
    pairs: [["summoner", "engineer"]],
    text: "If the living Summoner is removed from play, the Storyteller gains their ability.",
  },
  {
    pairs: [["summoner", "hatter kazali pithag"]],
    text: "If the Summoner makes a second living Demon, the Storyteller decides who dies that night.",
  },
  {
    pairs: [["summoner", "lordoftyphon"]],
    text: "A summoned Lord of Typhon must sit beside a Minion, and the neighbour on the other side becomes an evil Minion.",
  },
  {
    pairs: [["summoner", "poppygrower"]],
    text: "If the Poppy Grower is alive on night 3, the Summoner picks the Demon and the Storyteller picks the player.",
  },
  {
    pairs: [["summoner", "pukka"]],
    text: "The Summoner may summon a Pukka on night 2 instead of waiting for night 3.",
  },
  {
    pairs: [["summoner", "zombuul"]],
    text: "A dead player summoned as the Zombuul has already used up their fake death.",
  },
  {
    pairs: [["vizier", "alsaahir investigator"]],
    text: "The Vizier is not announced.",
  },
  {
    pairs: [["vizier", "courtier preacher"]],
    text: "A Vizier who loses their ability is told, and still cannot die by day.",
  },
  {
    pairs: [["vizier", "fearmonger"]],
    text: "The Vizier learns who the Fearmonger picked and cannot force that player's execution.",
  },
  {
    pairs: [["vizier", "politician zealot"]],
    text: "This player may count as evil for the Vizier's ability.",
  },
  {
    pairs: [["vortox", "banshee"]],
    text: "Players still get true news when the Vortox kills the Banshee.",
  },
  {
    pairs: [["yaggababble", "exorcist"]],
    text: "If the Exorcist picks the Yaggababble, it kills nobody that night.",
  },
  {
    pairs: [["cannibal", "poppygrower"]],
    text: "If the Cannibal loses the Poppy Grower's ability to a new one, the evil team learn each other.",
  },
  {
    pairs: [["cannibal", "juggler"]],
    text: "If the Juggler is executed on the day they guessed, the Cannibal learns the result that night.",
  },
  {
    pairs: [["cannibal", "butler zealot"]],
    text: "The Cannibal is told when they gain this ability.",
  },
  {
    pairs: [["cannibal", "princess"]],
    text: "If the Cannibal nominates and executes the Princess, the Demon kills nobody that night.",
  },
  {
    pairs: [["pithag", "damsel"]],
    text: "If the Pit-Hag makes a Damsel, the Storyteller picks who becomes her.",
  },
  {
    pairs: [["pithag", "politician cultleader goon ogre"]],
    text: "An evil player turned into this character cannot become good through its ability.",
  },
  {
    pairs: [["pithag", "villageidiot"]],
    text: "The Pit-Hag may add Village Idiots up to three. Which one is drunk may change.",
  },
  {
    pairs: [["cerenovus", "goblin"]],
    text: "The Cerenovus may choose the Goblin as the character to claim.",
  },
  {
    pairs: [["organgrinder", "butler"]],
    text: "With eyes closed the Butler may raise a hand freely, but it counts only if the master votes too.",
  },
  {
    pairs: [["boffin", "drunk heretic ogre politician wudaozhe"]],
    text: "The Demon cannot be given this ability.",
  },
  {
    pairs: [["boffin", "cultleader goon"]],
    text: "The Demon cannot turn good through this ability.",
  },
  {
    pairs: [["boffin", "villageidiot"]],
    text: "With fewer than three Village Idiots, the Demon may be given this ability.",
  },
  {
    pairs: [["lleech", "mastermind"]],
    text: "If the host is executed with the Mastermind alive, the Lleech lives on without an ability.",
  },
  {
    pairs: [["lleech", "slayer"]],
    text: "The host dies if the Slayer picks them.",
  },
  {
    pairs: [["lleech", "banxian shijie qianke"]],
    text: "The Lleech's host and poison cannot be moved to someone else.",
  },
  {
    pairs: [["xizi", "lordoftyphon"]],
    text: "They cannot both start in play. Anyone who would become a Xizi on night 1 does so after the Demon's neighbours learn they are evil.",
  },
  {
    pairs: [["xizi", "kazali"]],
    text: "They cannot both start in play. Anyone who would become a Xizi on night 1 does so after the Kazali has picked Minions.",
  },
  {
    pairs: [["xizi", "riot leviathan pukka yaggababble zombuul"]],
    text: "This Demon may signal to the Storyteller at any time that it wants to die, and dies that night.",
  },
  {
    pairs: [["xizi", "legion"]],
    text: "Legion may signal at any time that they want to die. All of them wake that night and are asked whether to die together.",
  },
  {
    pairs: [["xizi", "lilmonsta"]],
    text: "The minder may signal at any time that they want to die, and Lil' Monsta leaves the game that night.",
  },
  {
    pairs: [["xizi", "atheist goblin fearmonger"]],
    text: "A result caused by this character's ability is not swapped.",
  },
  {
    pairs: [["wudaozhe", "villageidiot"]],
    text: "The Wudaozhe may become an extra Village Idiot, up to three. With more than one, one is drunk.",
  },
  {
    pairs: [["taowu", "scarletwoman eviltwin mastermind"]],
    text: "The Taowu cannot use up this Minion's ability to stay alive.",
  },
  {
    pairs: [["taowu", "organgrinder"]],
    text: "If the Taowu is executed while the Organ Grinder's ability works, the Storyteller says nobody was executed.",
  },
  {
    pairs: [["taowu", "marionette"]],
    text: "The Taowu learns who the Marionette is only once that player loses their ability. The Marionette is not told.",
  },
  {
    pairs: [["taowu", "hatter pithag engineer"]],
    text: "If the Taowu changes character, Minions who lost their ability to it die at once.",
  },
  {
    pairs: [["taowu", "snakecharmer barber"]],
    text: "If the Taowu swaps characters, Minions who lost their ability to it do not get it back.",
  },
  {
    pairs: [["guhuoniao", "exorcist"]],
    text: "Even when picked by the Exorcist, a Guhuoniao with a Minion's ability can wake to use it.",
  },
  {
    pairs: [["guhuoniao", "mastermind"]],
    text: "A Guhuoniao with this ability keeps it after dying.",
  },
  {
    pairs: [["guhuoniao", "eviltwin"]],
    text: "If the Guhuoniao gains this ability, the good twin learns only that a Guhuoniao is in play.",
  },
  {
    pairs: [["guhuoniao", "goblin marionette vizier"]],
    text: "The Guhuoniao cannot gain this ability.",
  },
  {
    pairs: [["guhuoniao", "psychopath"]],
    text: "A Guhuoniao with this ability still dies when executed.",
  },
  {
    pairs: [["guhuoniao", "summoner"]],
    text: "After summoning the Guhuoniao, the Summoner becomes a Minion not in play, and the Guhuoniao can never gain a Minion's ability.",
  },
];

export type Jinx = { a: string; b: string; text: string };

/** The jinxes whose two characters are both in `ids`. */
export function jinxesFor(ids: Iterable<string>): Jinx[] {
  const present = new Set(ids);
  const here = (list: string) => list.split(" ").filter((id) => present.has(id));
  return JINXES.flatMap(({ pairs, text }) =>
    pairs.flatMap(([as, bs]) => here(as).flatMap((a) => here(bs).map((b) => ({ a, b, text })))),
  );
}
