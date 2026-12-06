// world.js — the scene, the hotspots and the story of The Keeper's Last Light.
//
// This file holds only data: where things sit in the cottage, what they are
// called, what Mara says about them, and the lines Bram the harbourmaster
// speaks on the radio. The game logic lives in main.js; the painting lives in
// render.js. Nothing here runs, so the story can be re-read and re-tuned
// without touching the engine.

/** The canvas is drawn at this fixed size and scaled to the window. */
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

/** Where the floor starts; Mara walks along this line. */
export const FLOOR_Y = 648;

/** The inventory strip sits at the bottom of the screen. */
export const INVENTORY_STRIP = { x: 16, y: 718, slot: 74, gap: 12 };

/**
 * One hotspot: a rectangle in view coordinates, the name the cursor shows,
 * and the verb the game uses when Mara is asked to use it.
 */
export const HOTSPOTS = [
  {
    id: 'lantern',
    name: 'Brass lantern',
    verb: 'Take the lantern',
    rect: { x: 228, y: 372, width: 96, height: 118 },
    standX: 300,
  },
  {
    id: 'toolbox',
    name: 'Toolbox',
    verb: 'Open the toolbox',
    rect: { x: 296, y: 606, width: 128, height: 72 },
    standX: 360,
  },
  {
    id: 'radio',
    name: 'Radio',
    verb: 'Talk on the radio',
    rect: { x: 566, y: 158, width: 116, height: 92 },
    standX: 624,
  },
  {
    id: 'fusebox',
    name: 'Fuse box',
    verb: 'Look at the fuse box',
    rect: { x: 738, y: 272, width: 76, height: 108 },
    standX: 776,
  },
  {
    id: 'window',
    name: 'The lighthouse lamp',
    verb: 'Light the great lamp',
    rect: { x: 884, y: 92, width: 316, height: 326 },
    standX: 1040,
  },
];

/** The two things Mara can carry. */
export const ITEMS = {
  lantern: {
    id: 'lantern',
    name: 'Brass lantern',
    blurb: 'Heavy, warm from the last time it burned.',
  },
  fuse: {
    id: 'fuse',
    name: 'Spare fuse',
    blurb: 'A spare fuse, still in its paper sleeve.',
  },
};

/** Lines Mara says when she looks at something without using it. */
export const EXAMINE_LINES = {
  lantern: 'The brass lantern. It has lit this cottage for twenty winters.',
  toolbox: 'My toolbox. Spanners, oil, and — I hope — a spare fuse.',
  radio: 'The radio to the harbour. Bram is on the other end, most nights.',
  fusebox: 'The fuse box. The storm blew the fuse clean out of it.',
  window: 'Beyond the glass: the sea, the dark, and the lamp that must burn.',
};

/** What Bram says on the radio. He remembers what Mara has already done. */
export function bramLines(flags) {
  if (flags.powerOn) {
    return [
      { speaker: 'Bram', text: 'Mara? The light — I can see it from the harbour! You did it!' },
      { speaker: 'Mara', text: 'The lamp is lit, Bram. Tell the ships the way home is open.' },
      { speaker: 'Bram', text: 'Already told them. Get some rest, keeper. The sea can wait till morning.' },
    ];
  }
  if (flags.lanternTaken && flags.fuseTaken) {
    return [
      { speaker: 'Bram', text: 'You found the lantern AND a fuse? Then it is just the fuse box, Mara.' },
      { speaker: 'Mara', text: 'One blown fuse between me and the whole coastline. I am on it.' },
      { speaker: 'Bram', text: 'Careful with the box. It bites when it is angry.' },
    ];
  }
  if (flags.lanternTaken) {
    return [
      { speaker: 'Bram', text: 'Good — you found the lantern. Now the power: the fuse box by the door blew again.' },
      { speaker: 'Mara', text: 'There should be a spare fuse in the toolbox under the table.' },
      { speaker: 'Bram', text: 'Then fit it, and light the lamp. The ships are already out there.' },
    ];
  }
  return [
    { speaker: 'Bram', text: 'Mara? The light is out — the whole harbour is asking after you.' },
    { speaker: 'Mara', text: 'The storm took the power. I need my lantern first, then the fuse box.' },
    { speaker: 'Bram', text: 'Lantern on the table, fuse in the toolbox. Quick as you can, keeper.' },
  ];
}

/** The opening line Mara speaks when the game begins. */
export const OPENING_LINE =
  'The storm knocked the power out. Light the great lamp before the ships come in.';

/** The ending, shown when the lamp burns again. */
export const ENDING_TITLE = 'The light is back on.';
export const ENDING_TEXT =
  'The beam sweeps the sea, and far below, the ships turn for home. ' +
  'Mara hangs the lantern by the door and finally sits down. The keeper’s work is done — for tonight.';
