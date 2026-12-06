// render.js — painting: the cottage, the dusk outside the window, Mara, the
// hotspots, the inventory strip, the dialogue box and the ending. Every pixel
// of the game is drawn here, from shapes and gradients, no images. The
// painter reads the state and never changes it.

import { FLOOR_Y, HOTSPOTS, INVENTORY_STRIP, ITEMS, VIEW_HEIGHT, VIEW_WIDTH } from './world.js';
import { DIALOGUE_PANEL, currentDialogueLine, isLastDialogueLine } from './dialogue.js';
import { isHotspotVisible } from './input.js';
import { ENDING_TEXT, ENDING_TITLE } from './world.js';

/** Paint one whole frame: the scene, then the interface on top of it. */
export function paintFrame(ctx, state, dialogue) {
  paintCottage(ctx, state);
  if (!state.showEnding) {
    paintHotspotGlints(ctx, state);
    paintHoverLabel(ctx, state);
    paintMessageLine(ctx, state);
  }
  paintMara(ctx, state);
  paintInventoryStrip(ctx, state);
  if (dialogue.open) paintDialogueBox(ctx, dialogue);
  if (state.showEnding) paintEndingOverlay(ctx, state);
}

/** The cottage: wooden walls, plank floor, rug, door, table, shelf and window. */
export function paintCottage(ctx, state) {
  // Walls: warm wood planks.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);
  ctx.fillStyle = '#5d3f28';
  for (let y = 0; y < FLOOR_Y; y += 56) ctx.fillRect(0, y, VIEW_WIDTH, 3);
  ctx.fillStyle = '#7a5638';
  for (let x = 0; x < VIEW_WIDTH; x += 128) ctx.fillRect(x, 0, 2, FLOOR_Y);

  // Floor: darker planks.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.fillStyle = '#3d2918';
  for (let y = FLOOR_Y + 34; y < VIEW_HEIGHT; y += 34) ctx.fillRect(0, y, VIEW_WIDTH, 2);

  // Rug under the table.
  ctx.fillStyle = '#8c2f2f';
  roundRect(ctx, 120, 620, 420, 90, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  roundRect(ctx, 132, 632, 396, 66, 8);
  ctx.stroke();

  paintDoor(ctx);
  paintWindow(ctx, state);
  paintTable(ctx, state);
  paintShelfAndRadio(ctx, state);
  paintFuseBox(ctx, state);
  paintToolbox(ctx, state);
  paintTitle(ctx, state);
}

/** The front door, shut against the storm. */
function paintDoor(ctx) {
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(48, 300, 132, 348);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(60, 312, 108, 336);
  ctx.fillStyle = '#6b4a2f';
  for (let y = 330; y < 630; y += 52) ctx.fillRect(60, y, 108, 3);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(152, 490, 9, 0, Math.PI * 2);
  ctx.fill();
}

/** The window: dusk sky, sea, the lighthouse, and its beam when lit. */
function paintWindow(ctx, state) {
  const wx = 884;
  const wy = 92;
  const ww = 316;
  const wh = 326;
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, '#2c2a55');
  sky.addColorStop(0.55, '#b45a4a');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);
  // Low sun.
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.arc(wx + 70, wy + 210, 26, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#24344f';
  ctx.fillRect(wx, wy + 240, ww, wh - 240);
  ctx.strokeStyle = '#4a648f';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const waveY = wy + 258 + i * 18;
    ctx.beginPath();
    ctx.moveTo(wx + 12, waveY);
    ctx.quadraticCurveTo(wx + 90, waveY - 7 + Math.sin(state.time * 1.4 + i) * 3, wx + 170, waveY);
    ctx.quadraticCurveTo(wx + 250, waveY + 7, wx + 304, waveY);
    ctx.stroke();
  }
  // The lighthouse on its rock.
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.moveTo(wx + 200, wy + 244);
  ctx.lineTo(wx + 296, wy + 244);
  ctx.lineTo(wx + 282, wy + 210);
  ctx.lineTo(wx + 214, wy + 210);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(wx + 226, wy + 118, 44, 94);
  ctx.fillStyle = '#8c2f2f';
  ctx.fillRect(wx + 226, wy + 150, 44, 18);
  ctx.fillRect(wx + 226, wy + 186, 44, 18);
  ctx.fillStyle = '#1c1c26';
  ctx.fillRect(wx + 220, wy + 96, 56, 24);
  // The lamp room: dark until the lamp is lit.
  const lit = state.flags.powerOn && state.flags.won;
  ctx.fillStyle = lit ? '#ffe9a3' : '#20202e';
  ctx.fillRect(wx + 228, wy + 100, 40, 16);
  if (lit) {
    const beamSweep = Math.sin(state.time * 0.7) * 0.9;
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.moveTo(wx + 248, wy + 108);
    const bx = wx + 248 + Math.cos(beamSweep) * 260;
    const by = wy + 108 + Math.sin(beamSweep) * 60 - 30;
    ctx.lineTo(bx, by - 26);
    ctx.lineTo(bx, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.arc(wx + 248, wy + 108, 10 + Math.sin(state.time * 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window frame and crossbars.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 12;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  // Sill.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(wx - 12, wy + wh, ww + 24, 16);
}

/** The table with the brass lantern on it. */
function paintTable(ctx, state) {
  // Table top and legs.
  ctx.fillStyle = '#54371f';
  ctx.fillRect(120, 480, 300, 18);
  ctx.fillRect(140, 498, 16, 120);
  ctx.fillRect(384, 498, 16, 120);
  // A book and a mug, for a lived-in table.
  ctx.fillStyle = '#31456b';
  ctx.fillRect(330, 452, 56, 28);
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(330, 448, 56, 6);
  ctx.fillStyle = '#7a2f2f';
  ctx.fillRect(150, 448, 30, 32);
  if (!state.flags.lanternTaken) paintLantern(ctx, 276, 428, 1);
}

/** A brass lantern, drawn at (x, y) as its centre-bottom, at a scale. */
function paintLantern(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Warm glow.
  const glow = ctx.createRadialGradient(0, -28, 4, 0, -28, 64);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
  glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -28, 64, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-22, -52, 44, 52);
  ctx.fillStyle = '#ffe9a3';
  ctx.fillRect(-15, -46, 30, 40);
  ctx.fillStyle = '#8a6a24';
  ctx.fillRect(-24, -56, 48, 8);
  ctx.fillRect(-24, 0, 48, 6);
  // Handle.
  ctx.strokeStyle = '#8a6a24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -56, 18, Math.PI, 0);
  ctx.stroke();
  // Flame.
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(0, -28, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The shelf with the radio to the harbour. */
function paintShelfAndRadio(ctx, state) {
  ctx.fillStyle = '#54371f';
  ctx.fillRect(540, 248, 170, 12);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(548, 260, 10, 26);
  ctx.fillRect(692, 260, 10, 26);
  // Radio body.
  ctx.fillStyle = '#5b3a24';
  roundRect(ctx, 566, 168, 116, 80, 8);
  ctx.fill();
  // Speaker grille and dial.
  ctx.fillStyle = '#2e2012';
  ctx.beginPath();
  ctx.arc(596, 208, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.fillRect(628, 178, 40, 18);
  ctx.fillStyle = '#8c2f2f';
  ctx.fillRect(628, 178, 14, 18);
  // Antenna.
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(668, 168);
  ctx.lineTo(700, 116);
  ctx.stroke();
  // A blinking light: the harbour is listening.
  if (Math.floor(state.time * 2) % 2 === 0) {
    ctx.fillStyle = '#7ddb7d';
    ctx.beginPath();
    ctx.arc(676, 232, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The fuse box by the door, its door hanging open after the storm. */
function paintFuseBox(ctx, state) {
  ctx.fillStyle = '#3d3d46';
  ctx.fillRect(738, 272, 76, 108);
  ctx.fillStyle = state.flags.powerOn ? '#2f6b3a' : '#6b2f2f';
  ctx.fillRect(746, 280, 60, 92);
  ctx.fillStyle = '#e8e0d0';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FUSE', 776, 300);
  if (state.flags.powerOn) {
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(776, 330, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // The blown fuse: a dark gap where it should sit.
    ctx.fillStyle = '#1c1c26';
    ctx.fillRect(760, 316, 32, 22);
    ctx.strokeStyle = '#e8e0d0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(762, 318);
    ctx.lineTo(790, 336);
    ctx.moveTo(790, 318);
    ctx.lineTo(762, 336);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(738, 300, 8, 40);
}

/** The toolbox under the table, lid open once the fuse is taken. */
function paintToolbox(ctx, state) {
  ctx.fillStyle = '#7a2f2f';
  ctx.fillRect(296, 622, 128, 56);
  ctx.fillStyle = '#5d2323';
  ctx.fillRect(296, 622, 128, 10);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(348, 644, 24, 10);
  if (!state.flags.fuseTaken) {
    // The spare fuse peeks out of the open box.
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(330, 606, 12, 20);
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(328, 602, 16, 6);
    ctx.fillRect(328, 624, 16, 6);
  }
}

/** The title, painted small at the top so the scene owns the screen. */
function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(232, 224, 208, 0.9)';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Keeper’s Last Light', 24, 40);
  ctx.fillStyle = 'rgba(232, 224, 208, 0.55)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click what answers back. Hover to see its name.', 24, 62);
}

/** Pulsing markers over the hotspots that can still be used. */
function paintHotspotGlints(ctx, state) {
  const pulse = 0.45 + Math.sin(state.time * 2.4) * 0.25;
  for (const hotspot of HOTSPOTS) {
    if (!isHotspotVisible(hotspot, state)) continue;
    const isHovered = state.hoveredHotspot === hotspot.id;
    const cx = hotspot.rect.x + hotspot.rect.width / 2;
    const cy = hotspot.rect.y - 14;
    ctx.save();
    ctx.globalAlpha = isHovered ? 1 : pulse;
    ctx.fillStyle = isHovered ? '#ffe9a3' : '#f7c873';
    ctx.beginPath();
    ctx.arc(cx, cy, isHovered ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe9a3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, isHovered ? 15 : 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (isHovered) {
      ctx.strokeStyle = '#ffe9a3';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(hotspot.rect.x - 4, hotspot.rect.y - 4, hotspot.rect.width + 8, hotspot.rect.height + 8);
      ctx.setLineDash([]);
    }
  }
}

/** Mara, the keeper: red coat, yellow scarf, hair in a bun, readable by silhouette. */
function paintMara(ctx, state) {
  const x = state.maraX;
  const feetY = 648;
  const bob = state.walking ? Math.abs(Math.sin(state.walkPhase)) * 5 : Math.sin(state.time * 1.6) * 1.5;
  const y = feetY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(state.facing, 1);
  // Boots.
  ctx.fillStyle = '#2e2012';
  ctx.fillRect(-14, -16, 12, 16);
  ctx.fillRect(2, -16, 12, 16);
  // Red coat.
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(-16, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(22, -14);
  ctx.closePath();
  ctx.fill();
  // Coat hem and buttons.
  ctx.fillStyle = '#7a241b';
  ctx.fillRect(-22, -18, 44, 6);
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.arc(0, -58, 3, 0, Math.PI * 2);
  ctx.arc(0, -44, 3, 0, Math.PI * 2);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#a33327';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = state.walking ? Math.sin(state.walkPhase) * 7 : 0;
  ctx.beginPath();
  ctx.moveTo(-14, -70);
  ctx.lineTo(-24, -34 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -70);
  ctx.lineTo(24, -34 - swing);
  ctx.stroke();
  // Yellow scarf.
  ctx.fillStyle = '#f7c873';
  ctx.fillRect(-13, -84, 26, 9);
  ctx.fillRect(6, -78, 8, 22);
  // Head and bun.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -98, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(0, -102, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, -116, 7, 0, Math.PI * 2);
  ctx.fill();
  // If Mara carries the lantern, it hangs from her hand.
  if (state.inventory.includes('lantern')) {
    ctx.save();
    ctx.translate(26, -30);
    ctx.scale(0.55, 0.55);
    paintLantern(ctx, 0, 0, 1);
    ctx.restore();
  }
  ctx.restore();
}

/** The name and verb of the hotspot under the pointer, by the cursor. */
function paintHoverLabel(ctx, state) {
  if (!state.hoveredHotspot) return;
  const hotspot = HOTSPOTS.find((h) => h.id === state.hoveredHotspot);
  if (!hotspot) return;
  const label = `${hotspot.name} — ${hotspot.verb}`;
  ctx.font = 'bold 15px Georgia, serif';
  const width = ctx.measureText(label).width + 24;
  const x = Math.min(Math.max(state.pointerX - width / 2, 12), VIEW_WIDTH - width - 12);
  const y = Math.max(state.pointerY - 44, 8);
  ctx.fillStyle = 'rgba(20, 16, 12, 0.88)';
  roundRect(ctx, x, y, width, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 12, y + 20);
}

/** The one-line feedback bar above the inventory strip. */
function paintMessageLine(ctx, state) {
  if (!state.message) return;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
  ctx.fillRect(0, 664, VIEW_WIDTH, 40);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, VIEW_WIDTH / 2, 690);
}

/** The inventory strip: two slots, the objects Mara carries, the selected one lit. */
function paintInventoryStrip(ctx, state) {
  const strip = INVENTORY_STRIP;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.82)';
  ctx.fillRect(0, 704, VIEW_WIDTH, 96);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', strip.x, strip.y - 8);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
  ctx.fillText('Click an object to pick it up, then click where it belongs. Keys 1–2 select.', 150, strip.y - 8);
  for (let i = 0; i < 2; i += 1) {
    const sx = strip.x + i * (strip.slot + strip.gap);
    const sy = strip.y;
    const itemId = state.inventory[i];
    ctx.fillStyle = '#2e2012';
    ctx.fillRect(sx, sy, strip.slot, strip.slot);
    ctx.strokeStyle = state.selectedItem === itemId ? '#ffe9a3' : '#6b5638';
    ctx.lineWidth = state.selectedItem === itemId ? 4 : 2;
    ctx.strokeRect(sx, sy, strip.slot, strip.slot);
    if (itemId === 'lantern') paintLantern(ctx, sx + strip.slot / 2, sy + strip.slot - 16, 0.5);
    if (itemId === 'fuse') paintFuseIcon(ctx, sx + strip.slot / 2, sy + strip.slot / 2 - 4);
    if (itemId) {
      ctx.fillStyle = '#f2e8d5';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, sx + strip.slot / 2, sy + strip.slot - 2);
    }
  }
}

/** The spare fuse, as it sits in the inventory slot. */
function paintFuseIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(-8, -26, 16, 52);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-10, -30, 20, 8);
  ctx.fillRect(-10, 22, 20, 8);
  ctx.restore();
}

/** The dialogue box: speaker, line, and click to continue. */
function paintDialogueBox(ctx, dialogue) {
  const panel = DIALOGUE_PANEL;
  const line = currentDialogueLine(dialogue);
  if (!line) return;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.94)';
  roundRect(ctx, panel.x, panel.y, panel.width, panel.height, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  roundRect(ctx, panel.x, panel.y, panel.width, panel.height, 14);
  ctx.stroke();
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker, panel.x + 28, panel.y + 38);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = '20px Georgia, serif';
  wrapText(ctx, line.text, panel.x + 28, panel.y + 76, panel.width - 56, 30);
  ctx.fillStyle = 'rgba(242, 232, 213, 0.65)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(isLastDialogueLine(dialogue) ? 'Click to close' : 'Click to continue ▸', panel.x + panel.width - 24, panel.y + panel.height - 18);
}

/** The ending: the beam, the words, and the way back in. */
function paintEndingOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(10, 10, 22, 0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const glow = ctx.createRadialGradient(VIEW_WIDTH / 2, 240, 10, VIEW_WIDTH / 2, 240, 320);
  glow.addColorStop(0, 'rgba(255, 233, 163, 0.5)');
  glow.addColorStop(1, 'rgba(255, 233, 163, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLE, VIEW_WIDTH / 2, 250);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = '21px Georgia, serif';
  wrapText(ctx, ENDING_TEXT, VIEW_WIDTH / 2 - 340, 300, 680, 32, true);
  ctx.fillStyle = '#c9973f';
  roundRect(ctx, VIEW_WIDTH / 2 - 130, 520, 260, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play again (R)', VIEW_WIDTH / 2, 556);
  ctx.fillStyle = 'rgba(242, 232, 213, 0.6)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('A complete point and click game — The Keeper’s Last Light', VIEW_WIDTH / 2, 640);
}

/** A rounded rectangle path, for panels and buttons. */
export function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arcTo(x + width, y, x + width, y + radius, radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  ctx.lineTo(x + radius, y + height);
  ctx.arcTo(x, y + height, x, y + height - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

/** Word-wrap a line of text; centred when `center` is set. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight, center = false) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  ctx.textAlign = center ? 'center' : 'left';
  const drawX = center ? x + maxWidth / 2 : x;
  lines.forEach((line, i) => ctx.fillText(line, drawX, y + i * lineHeight));
  ctx.textAlign = 'left';
}
