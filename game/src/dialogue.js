// dialogue.js — the dialogue box: who is speaking, which line is showing,
// and how the player moves through a conversation. One conversation at a
// time; opening a new one replaces the old.

/** The panel the dialogue box is drawn in (view coordinates). It sits high so Mara stays visible below it. */
export const DIALOGUE_PANEL = { x: 220, y: 84, width: 840, height: 180 };

/**
 * A dialogue is a speaker and a list of lines. openDialogue starts one;
 * advanceDialogue steps to the next line and returns true while there are
 * more, false when the conversation is over and the box should close.
 */
export function createDialogue() {
  return { lines: [], index: 0, open: false };
}

export function openDialogue(dialogue, lines) {
  dialogue.lines = lines;
  dialogue.index = 0;
  dialogue.open = lines.length > 0;
}

export function advanceDialogue(dialogue) {
  if (!dialogue.open) return false;
  dialogue.index += 1;
  if (dialogue.index >= dialogue.lines.length) {
    dialogue.open = false;
    return false;
  }
  return true;
}

export function closeDialogue(dialogue) {
  dialogue.open = false;
  dialogue.lines = [];
  dialogue.index = 0;
}

/** The line showing now, or null when no conversation is open. */
export function currentDialogueLine(dialogue) {
  if (!dialogue.open || dialogue.index >= dialogue.lines.length) return null;
  return dialogue.lines[dialogue.index];
}

/** Is the dialogue box open? */
export function isDialogueOpen(dialogue) {
  return dialogue.open;
}

/** Is this the last line of the conversation? */
export function isLastDialogueLine(dialogue) {
  return dialogue.open && dialogue.index >= dialogue.lines.length - 1;
}
