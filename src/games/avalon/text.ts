import type { OptionalRole, Role } from "./engine";

/** What each role does, for the rules page. */
export const ROLE_RULES: Record<Role, string> = {
  merlin: "Sees who is evil, except Mordred. Must hint without being found out.",
  percival: "Sees Merlin. If Morgana is in, sees both but not which is which.",
  servant: "Knows nothing. Works it out from votes, quests and talk.",
  assassin: "Gets one guess at Merlin if good wins three quests.",
  morgana: "Looks like Merlin to Percival.",
  mordred: "Stays hidden from Merlin.",
  oberon: "Doesn't know the other evil players, and they don't know him. Merlin sees him.",
  minion: "Has no special power, but knows the other evil players.",
};

/** For the host, when choosing which roles to add. */
export const OPTION_HINTS: Record<OptionalRole, string> = {
  percival: "Good. Knows who Merlin is.",
  morgana: "Evil. Looks like Merlin to Percival.",
  mordred: "Evil. Hidden from Merlin.",
  oberon: "Evil. He and the other evil players don't know each other.",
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
