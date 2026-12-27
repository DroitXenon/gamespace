import type { Role } from "./engine";

/** What each role does, for the rules page. */
export const ROLE_RULES: Record<Role, string> = {
  merlin: "Sees who is evil, except Mordred. Must hint without being found out.",
  percival: "Sees Merlin and Morgana, but not which is which.",
  servant: "Knows nothing. Works it out from votes, quests and talk.",
  assassin: "Gets one guess at Merlin if good wins three quests.",
  morgana: "Looks like Merlin to Percival.",
  mordred: "Stays hidden from Merlin.",
  oberon: "Doesn't know the other evil players, and they don't know him. Merlin sees him.",
  minion: "Has no special power, but knows the other evil players.",
};

/** On a player's own role card. */
export const ROLE_HINTS: Record<Role, string> = {
  merlin: "You know who is evil. Guide the others without giving yourself away.",
  percival: "Protect Merlin.",
  servant: "You know nothing, so watch the votes closely.",
  assassin: "If good wins three quests, you get one guess at Merlin.",
  morgana: "You look like Merlin to Percival.",
  mordred: "Merlin does not know you are evil.",
  oberon: "You are evil, but you and the others don't know each other.",
  minion: "Sink the quests without being caught.",
};

/** One character for each role, to fit on a corner. Morgana and Mordred share a first one. */
export const ROLE_LETTERS: Record<Role, string> = {
  merlin: "Merlin (one character)",
  percival: "Percival (one character)",
  servant: "Loyal servant (one character)",
  assassin: "Assassin (one character)",
  morgana: "Morgana (one character)",
  mordred: "Mordred (one character)",
  oberon: "Oberon (one character)",
  minion: "Minion (one character)",
};
