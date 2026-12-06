// state.js — the game's state: what Mara carries, what she has done, and
// where she stands. One object, created fresh by createInitialState, reset by
// resetGameState. No drawing and no input handling live here.

import { FLOOR_Y } from './world.js';

/**
 * A fresh game: Mara by the table, nothing taken, the power out, the lamp
 * dark, no dialogue open, no message yet beyond the opening line.
 */
export function createInitialState() {
  return {
    maraX: 640,
    maraTargetX: 640,
    walking: false,
    walkPhase: 0,
    facing: 1,
    /** Inventory holds item ids, in the order Mara picked them up. */
    inventory: [],
    /** The id of the selected inventory item, or null. */
    selectedItem: null,
    /** Story flags the NPC remembers and the puzzles read. */
    flags: {
      lanternTaken: false,
      fuseTaken: false,
      fuseInstalled: false,
      powerOn: false,
      talkedToBram: false,
      won: false,
    },
    /** The id of the hotspot the mouse is over, or null. */
    hoveredHotspot: null,
    /** The one-line feedback shown after every click. */
    message: '',
    /** Whether the win overlay is showing. */
    showEnding: false,
    /** Animation clock in seconds, for the lamp beam and the sea. */
    time: 0,
  };
}

/** Put a state back to the start of the night, keeping nothing. */
export function resetGameState(state) {
  const fresh = createInitialState();
  fresh.message = state.message;
  Object.assign(state, fresh);
  state.maraX = 640;
  state.maraTargetX = 640;
}

/** Mara is standing still exactly where she was asked to go. */
export function maraHasArrived(state) {
  return !state.walking && Math.abs(state.maraX - state.maraTargetX) < 1;
}

/** Move Mara toward her target; returns true while she is still walking. */
export function stepMaraWalk(state, dt) {
  const speed = 260;
  const dx = state.maraTargetX - state.maraX;
  if (Math.abs(dx) < 2) {
    state.maraX = state.maraTargetX;
    state.walking = false;
    return false;
  }
  state.walking = true;
  state.facing = dx > 0 ? 1 : -1;
  state.walkPhase += dt * 10;
  state.maraX += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  return true;
}

/** Mara's feet, used to plant her on the floor when she is drawn. */
export function maraFeetY() {
  return FLOOR_Y;
}
