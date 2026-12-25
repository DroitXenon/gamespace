import type { State } from "./engine";

/**
 * What one person may see. While heroes are being picked, that is who has picked, never whom:
 * the cards are still face down on the table. The admin plays too, so gets no early look either.
 */
export function viewFor(state: State, viewer: string, admin = false) {
  const { heroes, players } = state;
  const open = state.phase === "table" || (state.phase === "done" && Object.keys(state.outcome?.identities ?? {}).length > 0);
  const mine = Object.hasOwn(heroes, viewer) ? { [viewer]: heroes[viewer] } : {};
  return {
    phase: state.phase,
    turn: state.turn,
    host: state.host,
    players,
    lord: state.lord,
    heroes: open ? heroes : mine,
    picked: players.map(({ id }) => id).filter((id) => Object.hasOwn(heroes, id)),
    gear: state.gear,
    dead: state.dead,
    outcome: state.outcome,
    next: state.next,
    me: { id: viewer, seated: players.some(({ id }) => id === viewer), admin },
  };
}

export type View = ReturnType<typeof viewFor>;
/** A view plus the row version it came from, so older replies can be ignored. */
export type Snapshot = { version: number; view: View };
