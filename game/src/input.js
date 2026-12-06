// input.js — mouse and keyboard: where the pointer is, which hotspot it is
// over, which inventory slot it clicked, and what the cursor should say.
// The canvas is drawn at a fixed view size and scaled by CSS, so every
// pointer position is mapped back into view coordinates here.

import { HOTSPOTS, INVENTORY_STRIP, VIEW_HEIGHT, VIEW_WIDTH } from './world.js';
import { DIALOGUE_PANEL } from './dialogue.js';

/** Map a pointer event's client position into the game's view coordinates. */
export function pointerToView(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/** Is a point inside a rectangle? */
export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** The hotspot under a view point, or null. Hotspots later in the list win. */
export function hotspotAt(x, y, state) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const hotspot = HOTSPOTS[i];
    if (isHotspotVisible(hotspot, state) && pointInRect(x, y, hotspot.rect)) return hotspot;
  }
  return null;
}

/** A hotspot stops answering once its thing is gone: the lantern leaves the table when taken. */
export function isHotspotVisible(hotspot, state) {
  if (hotspot.id === 'lantern' && state.flags.lanternTaken) return false;
  return true;
}

/** The inventory slot under a view point: its item id, or null. */
export function inventorySlotAt(state, x, y) {
  const strip = INVENTORY_STRIP;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const slot = {
      x: strip.x + i * (strip.slot + strip.gap),
      y: strip.y,
      width: strip.slot,
      height: strip.slot,
    };
    if (pointInRect(x, y, slot)) return state.inventory[i];
  }
  return null;
}

/** Is a view point inside the open dialogue panel? */
export function dialoguePanelAt(dialogue, x, y) {
  return dialogue.open && pointInRect(x, y, DIALOGUE_PANEL);
}

/** The cursor the pointer should show: a hand over anything that answers. */
export function cursorFor(state, dialogue, x, y) {
  if (dialogue.open) return 'pointer';
  if (inventorySlotAt(state, x, y)) return 'pointer';
  if (hotspotAt(x, y, state)) return 'pointer';
  return 'default';
}

/**
 * Keyboard: Tab cycles the hotspots, Enter uses the hovered one, Escape
 * closes dialogue, 1 and 2 select inventory items, R restarts after the win.
 * The handler is given callbacks so input.js never touches game state.
 */
export function attachKeyboard(windowObject, callbacks) {
  windowObject.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') callbacks.onEscape();
    else if (event.key === 'Enter') callbacks.onEnter();
    else if (event.key === 'Tab') {
      event.preventDefault();
      callbacks.onCycleHotspot(event.shiftKey ? -1 : 1);
    } else if (event.key === '1') callbacks.onSelectInventory(0);
    else if (event.key === '2') callbacks.onSelectInventory(1);
    else if (event.key === 'r' || event.key === 'R') callbacks.onRestartKey();
  });
}
