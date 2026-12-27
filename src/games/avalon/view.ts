import { knowledge, optionalOnly, ROLES, type Role, type State } from "./engine";

/**
 * What one person may see. Every field is listed by hand, so a new secret in
 * State stays on the server unless someone adds it here on purpose.
 */
export function viewFor(state: State, viewer: string) {
  const role = state.roles[viewer] as Role | undefined;
  const over = state.phase === "done";
  return {
    phase: state.phase,
    turn: state.turn,
    host: state.host,
    players: state.players,
    options: optionalOnly(state.options),
    /** Which roles were dealt, in a fixed order that says nothing about who has them. */
    inPlay: (Object.keys(ROLES) as Role[]).flatMap((one) =>
      Object.values(state.roles).filter((dealt) => dealt === one),
    ),
    leader: Object.keys(state.roles).length === 0 ? null : state.players[state.leader].id,
    rejections: state.rejections,
    team: state.team,
    talk: (state.phase === "team" && state.talk) || null,
    proposals: state.proposals,
    quests: state.quests,
    outcome: state.outcome,
    next: state.next,
    /** Who has acted in this phase, never what they chose. */
    acted:
      state.phase === "reveal" || state.phase === "report"
        ? state.ready
        : state.phase === "vote"
          ? Object.keys(state.votes)
          : state.phase === "quest"
            ? Object.keys(state.cards)
            : [],
    me: {
      id: viewer,
      seated: state.players.some((p) => p.id === viewer),
      role: role ?? null,
      knows: role ? knowledge(state, viewer) : null,
      vote: state.votes[viewer] ?? null,
    },
    /** Everyone's role, once the game is over. */
    roles: over ? state.roles : null,
  };
}

export type View = ReturnType<typeof viewFor>;
/** A view plus the row version it came from, so older replies can be ignored. */
export type Snapshot = {
  version: number;
  view: View;
  /** The server's clock, because phones' clocks differ. */
  now: number;
  /** Each player's picture, for those who have one. */
  faces: Record<string, string>;
};
