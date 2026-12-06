// main.js — the game loop and the story logic of The Keeper's Last Light.
//
// This file wires the pieces together: it listens for clicks and keys, walks
// Mara to what was clicked, and runs the puzzle — lantern, fuse, radio, fuse
// box, great lamp — in the order the story asks for. The scene data is in
// world.js, the painting in render.js, the dialogue box in dialogue.js, the
// inventory rules in inventory.js, and the pointer maths in input.js.

import { HOTSPOTS, OPENING_LINE, VIEW_HEIGHT, VIEW_WIDTH, bramLines, EXAMINE_LINES, ENDING_TITLE } from './world.js';
import { createInitialState, resetGameState, stepMaraWalk, maraHasArrived } from './state.js';
import { paintFrame } from './render.js';
import {
  advanceDialogue,
  closeDialogue,
  createDialogue,
  isDialogueOpen,
  openDialogue,
} from './dialogue.js';
import {
  addItem,
  clearSelection,
  hasItem,
  toggleSelectItem,
  useSelectedItemOn,
} from './inventory.js';
import {
  attachKeyboard,
  cursorFor,
  dialoguePanelAt,
  hotspotAt,
  inventorySlotAt,
  pointerToView,
} from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const state = createInitialState();
const dialogue = createDialogue();
state.message = OPENING_LINE;
/** The hotspot Mara is walking to, acted on when she arrives. */
let pendingHotspot = null;
/** The hotspot Tab last put under the keyboard's focus. */
let keyboardHotspotIndex = -1;

canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
fitCanvasToWindow();
window.addEventListener('resize', fitCanvasToWindow);

/** Keep the 1280x800 view whole in the window, letterboxed, never stretched. */
function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}

/** Announce a line for screen readers and show it in the message bar. */
function say(line) {
  state.message = line;
  statusLine.textContent = line;
}

/** Mara walks to a hotspot; the deed happens when she gets there. */
function walkToHotspot(hotspot) {
  pendingHotspot = hotspot;
  state.maraTargetX = hotspot.standX;
}

/** What happens when Mara reaches the hotspot she was sent to. */
function actOnHotspot(hotspot) {
  // An item in hand is tried first: the fuse belongs in the fuse box.
  const usedLine = useSelectedItemOn(state, hotspot.id);
  if (usedLine) {
    say(usedLine);
    return;
  }
  switch (hotspot.id) {
    case 'lantern':
      addItem(state, 'lantern');
      state.flags.lanternTaken = true;
      say('You take the brass lantern. Its weight is a comfort in the dark.');
      break;
    case 'toolbox':
      if (state.flags.fuseTaken) {
        say('The toolbox is empty now — spanners and oil, nothing more.');
      } else {
        addItem(state, 'fuse');
        state.flags.fuseTaken = true;
        say('Inside the toolbox: a spare fuse, still in its paper sleeve.');
      }
      break;
    case 'radio':
      state.flags.talkedToBram = true;
      openDialogue(dialogue, bramLines(state.flags));
      break;
    case 'fusebox':
      if (state.flags.powerOn) {
        say('The new fuse sits snug. The box hums, ready for the lamp.');
      } else if (hasItem(state, 'fuse')) {
        say('The fuse is blown. Select the spare fuse, then click the box.');
      } else {
        say('The fuse is blown clean out. There must be a spare somewhere.');
      }
      break;
    case 'window':
      if (!state.flags.powerOn) {
        say('The great lamp is dark. The power is out — check the fuse box.');
      } else {
        lightTheGreatLamp();
      }
      break;
    default:
      say(EXAMINE_LINES[hotspot.id] ?? 'Nothing here answers back.');
      break;
  }
}

/** The win: the lamp burns, the ships turn home, the ending shows. */
function lightTheGreatLamp() {
  state.flags.won = true;
  state.showEnding = true;
  clearSelection(state);
  say(ENDING_TITLE);
}

/** Start the night over: a fresh state, the opening line again. */
function restartGame() {
  resetGameState(state);
  closeDialogue(dialogue);
  pendingHotspot = null;
  keyboardHotspotIndex = -1;
  state.message = OPENING_LINE;
  statusLine.textContent = OPENING_LINE;
}

/** A click on the scene: dialogue first, then inventory, then a hotspot. */
function onCanvasClick(event) {
  const { x, y } = pointerToView(canvas, event.clientX, event.clientY);
  if (state.showEnding) {
    restartGame();
    return;
  }
  if (isDialogueOpen(dialogue)) {
    if (!advanceDialogue(dialogue)) say('Bram signs off. The radio crackles back to static.');
    return;
  }
  if (dialoguePanelAt(dialogue, x, y)) return;
  const slotItem = inventorySlotAt(state, x, y);
  if (slotItem) {
    toggleSelectItem(state, slotItem);
    const selected = state.selectedItem;
    say(selected ? `You hold the ${selected === 'fuse' ? 'spare fuse' : 'brass lantern'}. Click where it belongs.` : 'You put it back.');
    return;
  }
  const hotspot = hotspotAt(x, y, state);
  if (hotspot) {
    // Keep the selected item: actOnHotspot tries it on the hotspot first,
    // so a held fuse is fitted into the fuse box instead of being dropped.
    walkToHotspot(hotspot);
    return;
  }
  // Clicking empty floor: Mara walks there, nothing more.
  state.maraTargetX = Math.max(60, Math.min(VIEW_WIDTH - 60, x));
  pendingHotspot = null;
}

/** Track the pointer: hover names, cursor, and the label's anchor. */
function onPointerMove(event) {
  const { x, y } = pointerToView(canvas, event.clientX, event.clientY);
  state.pointerX = x;
  state.pointerY = y;
  const hotspot = hotspotAt(x, y, state);
  state.hoveredHotspot = hotspot ? hotspot.id : null;
  canvas.style.cursor = cursorFor(state, dialogue, x, y);
}

canvas.addEventListener('click', onCanvasClick);
canvas.addEventListener('pointermove', onPointerMove);

attachKeyboard(window, {
  onEscape: () => {
    if (isDialogueOpen(dialogue)) closeDialogue(dialogue);
    else clearSelection(state);
  },
  onEnter: () => {
    if (state.showEnding) {
      restartGame();
      return;
    }
    if (isDialogueOpen(dialogue)) {
      advanceDialogue(dialogue);
      return;
    }
    const hotspot = HOTSPOTS.find((h) => h.id === state.hoveredHotspot);
    if (hotspot) walkToHotspot(hotspot);
  },
  onCycleHotspot: (direction) => {
    const usable = HOTSPOTS.filter((h) => h.id !== 'lantern' || !state.flags.lanternTaken);
    if (usable.length === 0) return;
    keyboardHotspotIndex = (keyboardHotspotIndex + direction + usable.length) % usable.length;
    const hotspot = usable[keyboardHotspotIndex];
    state.hoveredHotspot = hotspot.id;
    state.pointerX = hotspot.rect.x + hotspot.rect.width / 2;
    state.pointerY = hotspot.rect.y + hotspot.rect.height / 2;
    canvas.style.cursor = 'pointer';
  },
  onSelectInventory: (index) => {
    const itemId = state.inventory[index];
    if (!itemId) return;
    toggleSelectItem(state, itemId);
    say(state.selectedItem ? `You hold the ${itemId === 'fuse' ? 'spare fuse' : 'brass lantern'}.` : 'You put it back.');
  },
  onRestartKey: () => {
    if (state.showEnding) restartGame();
  },
});

/** The loop: walk Mara, run what she arrived for, paint the frame. */
let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  state.time += dt;
  stepMaraWalk(state, dt);
  if (pendingHotspot && maraHasArrived(state)) {
    const hotspot = pendingHotspot;
    pendingHotspot = null;
    actOnHotspot(hotspot);
  }
  paintFrame(ctx, state, dialogue);
  requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

// A small handle for the maker's own playtest: state, dialogue and flags.
window.__keepersLight = { state, dialogue };
