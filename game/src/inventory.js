// inventory.js — the inventory strip: what Mara carries, which item is
// selected, and how an item is used on a hotspot. The strip is drawn by
// render.js; this file owns the rules only.

import { ITEMS } from './world.js';

/** The strip holds at most these two objects; the game has no others. */
export const MAX_INVENTORY = 2;

/** Does Mara carry this item? */
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

/** Give Mara an item she does not already carry. Returns true if it was new. */
export function addItem(state, itemId) {
  if (hasItem(state, itemId)) return false;
  if (state.inventory.length >= MAX_INVENTORY) return false;
  state.inventory.push(itemId);
  return true;
}

/** The item Mara has selected to use, or null. */
export function selectedItem(state) {
  return state.selectedItem ? ITEMS[state.selectedItem] : null;
}

/** Select an item (click it again to put it back). */
export function toggleSelectItem(state, itemId) {
  if (!hasItem(state, itemId)) return;
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
}

/** Mara puts the selected item away without using it. */
export function clearSelection(state) {
  state.selectedItem = null;
}

/**
 * Try to use the selected item on a hotspot. Returns the feedback line, or
 * null when nothing sensible happens and the hotspot should answer on its own.
 */
export function useSelectedItemOn(state, hotspotId) {
  const item = state.selectedItem;
  if (!item) return null;
  if (item === 'fuse' && hotspotId === 'fusebox') {
    if (state.flags.fuseInstalled) return 'The fuse is already in. The box hums, ready.';
    state.flags.fuseInstalled = true;
    state.flags.powerOn = true;
    state.inventory = state.inventory.filter((id) => id !== 'fuse');
    state.selectedItem = null;
    return 'You fit the spare fuse. The box hums — the power is back!';
  }
  if (item === 'lantern' && hotspotId === 'window') {
    if (!state.flags.powerOn) return 'The great lamp needs power first. Fix the fuse box.';
    return null; // The lamp lights: main.js handles the win.
  }
  if (item === 'fuse') return 'The fuse only fits the fuse box.';
  if (item === 'lantern') return 'The lantern is for light, not for that.';
  return null;
}
