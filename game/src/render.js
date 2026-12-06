// The Drowned Lighthouse — render.js (part 1: the painted scene)
// One job: everything the player sees. The whole scene is painted on canvas
// with a clear focal point — the great lamp at the top of the drowned tower —
// and characters that read by silhouette: the diver in the brass bell, the
// keeper's ghost with his lantern. No images are loaded; every brushstroke
// is code, so the game needs no network at all.

import { VIEW, HOTSPOTS, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SOLVED = 'solved';

/** Deterministic pseudo-random from a seed (bubbles, fish, sway). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The bubbles rising past the scene, seeded so screenshots are stable. */
function bubbles(seed, time) {
  const rand = mulberry32(seed * 7919 + 13);
  const out = [];
  for (let i = 0; i < 26; i += 1) {
    const x = rand() * VIEW.width;
    const speed = 12 + rand() * 22;
    const y = VIEW.height - ((time * speed + rand() * VIEW.height) % (VIEW.height + 40)) + 20;
    out.push({ x: x + Math.sin(time * 0.7 + i) * 8, y, r: 2 + rand() * 5 });
  }
  return out;
}

/** Paint the deep water, god-rays, sand and the drowned lighthouse tower. */
function paintBackdrop(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#06283d');
  g.addColorStop(0.55, PALETTE.water);
  g.addColorStop(1, PALETTE.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // God-rays slanting down from the surface.
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#bfe8ff';
  for (let i = 0; i < 4; i += 1) {
    const x = 180 + i * 260 + Math.sin(state.time * 0.2 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 0);
    ctx.lineTo(x + 210, 640);
    ctx.lineTo(x + 60, 640);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // The drowned lighthouse tower: the scene's focal point, centre-right.
  ctx.save();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.moveTo(960, 660);
  ctx.lineTo(990, 180);
  ctx.lineTo(1180, 180);
  ctx.lineTo(1210, 660);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2d20';
  for (let y = 240; y < 640; y += 64) {
    ctx.fillRect(972 + (y - 240) * 0.02, y, 216 - (y - 240) * 0.04, 10);
  }
  // The lamp room at the top, glowing once lit.
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(985, 110, 190, 80);
  ctx.fillStyle = state.lampLit ? PALETTE.lampGlow : '#4a3a22';
  ctx.fillRect(1000, 122, 160, 56);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.strokeRect(1000, 122, 160, 56);
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(1080, 150, 10, 1080, 150, 320);
    glow.addColorStop(0, 'rgba(255, 217, 119, 0.55)');
    glow.addColorStop(1, 'rgba(255, 217, 119, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(700, -80, 760, 560);
    // The beam, cutting the black water.
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(1000, 150);
    ctx.lineTo(1280, 60);
    ctx.lineTo(1280, 260);
    ctx.lineTo(1000, 170);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Sand floor with shells and a wrecked rowboat rib.
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(0, 660);
  ctx.quadraticCurveTo(320, 630, 640, 658);
  ctx.quadraticCurveTo(960, 684, 1280, 650);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.sandLight;
  ctx.beginPath();
  ctx.ellipse(420, 700, 60, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(700, 730, 80, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(240, 700, 46, Math.PI, Math.PI * 1.8);
  ctx.stroke();

  // Bubbles rising past everything.
  ctx.fillStyle = 'rgba(190, 232, 255, 0.35)';
  for (const b of bubbles(state.seed, state.time)) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The brass diving bell with the diver inside, bottom-left. */
function paintBell(ctx, state) {
  const sway = Math.sin(state.time * 0.5) * 3;
  ctx.save();
  ctx.translate(120 + sway, 0);
  // Bell dome.
  const bell = ctx.createLinearGradient(120, 470, 300, 660);
  bell.addColorStop(0, PALETTE.brassLight);
  bell.addColorStop(0.5, PALETTE.brass);
  bell.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.moveTo(110, 660);
  ctx.lineTo(110, 560);
  ctx.quadraticCurveTo(110, 460, 205, 460);
  ctx.quadraticCurveTo(300, 460, 300, 560);
  ctx.lineTo(300, 660);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d4a12';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Porthole: the diver's helmet silhouette inside.
  ctx.fillStyle = '#0a2e44';
  ctx.beginPath();
  ctx.arc(205, 560, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#d8c98a';
  ctx.beginPath();
  ctx.arc(205, 556, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a2e44';
  ctx.fillRect(196, 548, 18, 8);
  ctx.fillRect(196, 562, 18, 8);
  // Hose up to the surface, and the air gauge.
  ctx.strokeStyle = '#8a6d1c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(205, 460);
  ctx.quadraticCurveTo(220, 380, 300, 300);
  ctx.stroke();
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.arc(318, 500, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c130c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.pumps}/3`, 318, 505);
  ctx.restore();
}

// The Drowned Lighthouse — render.js (part 2: ghost, hotspots, HUD)
// The keeper's ghost reads by silhouette: a tall pale figure with a swinging
// lantern. Hotspots are ringed and labelled so they look usable at a glance,
// the dialogue bar always shows a line, and the inventory strip always shows
// the two objects the diver carries.

import { DIALOGUE, INVENTORY } from './config.js';
import { toastVisible, selectedItem } from './state.js';
import { objectiveLine, titleStory, endingLine } from './dialogue.js';

/** The keeper's ghost, standing by the lamp room's base, lantern swinging. */
function paintGhost(ctx, state) {
  const sway = Math.sin(state.time * 0.8) * 6;
  const x = 905 + sway * 0.3;
  const y = 300;
  ctx.save();
  // Pale glow around him.
  const glow = ctx.createRadialGradient(x, y + 120, 10, x, y + 120, 150);
  glow.addColorStop(0, 'rgba(191, 232, 216, 0.25)');
  glow.addColorStop(1, 'rgba(191, 232, 216, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 160, y - 40, 320, 320);
  // Robe: a tall pale silhouette.
  ctx.fillStyle = PALETTE.ghost;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 240);
  ctx.quadraticCurveTo(x - 48, y + 90, x - 18, y + 30);
  ctx.quadraticCurveTo(x, y + 12, x + 18, y + 30);
  ctx.quadraticCurveTo(x + 48, y + 90, x + 42, y + 240);
  ctx.quadraticCurveTo(x, y + 258, x - 42, y + 240);
  ctx.closePath();
  ctx.fill();
  // Hood and hollow eyes.
  ctx.fillStyle = PALETTE.ghostDim;
  ctx.beginPath();
  ctx.arc(x, y + 34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a2e44';
  ctx.beginPath();
  ctx.arc(x - 8, y + 32, 4, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 32, 4, 0, Math.PI * 2);
  ctx.fill();
  // His lantern, swinging — it flashes the rhythm short, short, long.
  const lx = x + 58 + Math.sin(state.time * 0.8) * 10;
  const ly = y + 150;
  ctx.strokeStyle = PALETTE.ghostDim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 110);
  ctx.lineTo(lx, ly - 14);
  ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(lx - 12, ly - 14, 24, 30);
  const flash = state.metGhost && state.pumps < 3 && (Math.floor(state.time * 1.4) % 4) < 3;
  ctx.fillStyle = flash ? '#ffe9a8' : '#8a7a3a';
  ctx.fillRect(lx - 8, ly - 10, 16, 22);
  ctx.restore();
  // Name tag under him.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Keeper\u2019s Ghost', x, y + 278);
}

/** The brass bellows, the tide safe and its chart, the lamp, the hatch. */
function paintHotspots(ctx, state) {
  // Bellows: two brass plates with a leather middle, left of the bell.
  const b = HOTSPOTS.bellows;
  const squeeze = state.pumps >= 3 ? 0 : Math.sin(state.time * 1.2) * 3;
  ctx.save();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(b.x, b.y + 30 + squeeze, b.w, 26);
  ctx.fillRect(b.x, b.y + 96 - squeeze, b.w, 26);
  ctx.fillStyle = '#5d4023';
  ctx.beginPath();
  ctx.moveTo(b.x + 8, b.y + 56 + squeeze);
  ctx.lineTo(b.x + b.w - 8, b.y + 56 + squeeze);
  ctx.lineTo(b.x + b.w - 8, b.y + 96 - squeeze);
  ctx.lineTo(b.x + 8, b.y + 96 - squeeze);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(b.x + b.w - 10, b.y + 70);
  ctx.lineTo(b.x + b.w + 34, b.y + 62);
  ctx.lineTo(b.x + b.w + 34, b.y + 92);
  ctx.lineTo(b.x + b.w - 10, b.y + 86);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tide safe: a riveted iron box with three dial wheels and the chart.
  const s = HOTSPOTS.safe;
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.strokeStyle = '#20242a';
  ctx.lineWidth = 4;
  ctx.strokeRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 3; i += 1) {
    const wx = s.x + 22 + i * 48;
    ctx.beginPath();
    ctx.arc(wx + 12, s.y + 78, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c130c';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.dial[i]), wx + 12, s.y + 86);
    ctx.fillStyle = PALETTE.brass;
  }
  ctx.fillStyle = state.safeOpen ? '#7fb8a4' : '#d96a4f';
  ctx.beginPath();
  ctx.arc(s.x + s.w - 22, s.y + 26, 10, 0, Math.PI * 2);
  ctx.fill();
  // The tide chart, pinned above the safe.
  ctx.fillStyle = '#e8e2d0';
  ctx.fillRect(s.x, s.y - 120, 170, 88);
  ctx.strokeStyle = '#8a6d1c';
  ctx.lineWidth = 2;
  ctx.strokeRect(s.x, s.y - 120, 170, 88);
  ctx.fillStyle = '#1c130c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TIDE CHART', s.x + 10, s.y - 98);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('High water  3', s.x + 10, s.y - 78);
  ctx.fillText('Slack water  1', s.x + 10, s.y - 60);
  ctx.fillText('Low water  4', s.x + 10, s.y - 42);

  // Escape hatch, bottom-right, dogged shut until the lamp burns.
  const h = HOTSPOTS.hatch;
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(h.x + 60, h.y + 65, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.lampLit ? PALETTE.brassLight : '#5d4a12';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(h.x + 60, h.y + 20);
  ctx.lineTo(h.x + 60, h.y + 110);
  ctx.moveTo(h.x + 15, h.y + 65);
  ctx.lineTo(h.x + 105, h.y + 65);
  ctx.stroke();
}

/** Dashed gold rings and labels over every usable hotspot. */
function paintHotspotLabels(ctx, state) {
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  for (const key of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[key];
    const isHover = state.hover === key;
    const isDone = (key === 'bellows' && state.pumps >= 3)
      || (key === 'safe' && state.safeOpen)
      || (key === 'lamp' && state.lampLit);
    ctx.strokeStyle = isDone ? '#7fb8a4' : isHover ? '#ffe9a8' : 'rgba(242, 208, 107, 0.75)';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12);
    ctx.setLineDash([]);
    const label = isDone ? `✓ ${h.label}` : h.label;
    const ly = h.y - 14;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(4, 18, 31, 0.85)';
    ctx.fillRect(h.x + h.w / 2 - w / 2, ly - 15, w, 22);
    ctx.fillStyle = isDone ? '#bfe8d8' : '#f2d06b';
    ctx.fillText(label, h.x + h.w / 2, ly + 1);
  }
  ctx.restore();
}

/** The dialogue bar, the objective line and the inventory strip. */
function paintHud(ctx, state) {
  // Objective line, top-left.
  ctx.fillStyle = 'rgba(4, 18, 31, 0.8)';
  ctx.fillRect(24, 18, 640, 34);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`◆ ${objectiveLine(state)}`, 38, 40);

  // Dialogue bar across the bottom.
  ctx.fillStyle = 'rgba(4, 18, 31, 0.88)';
  ctx.fillRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  const line = state.dialogue || 'Click the keeper\u2019s ghost to speak with him.';
  wrapText(ctx, line, DIALOGUE.x + 16, DIALOGUE.y + 26, 760, 22);
  if (state.speaker === 'keeper') {
    ctx.fillStyle = PALETTE.ghost;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('— the keeper\u2019s ghost', DIALOGUE.x + 16, DIALOGUE.y + 60);
  }

  // Inventory strip: two objects, always visible.
  ctx.fillStyle = 'rgba(4, 18, 31, 0.88)';
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.strokeRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', INVENTORY.x + 12, INVENTORY.y + 22);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('click to hold', INVENTORY.x + 12, INVENTORY.y + 58);
  state.inventory.forEach((item, i) => {
    const sx = INVENTORY.x + 118 + i * 82;
    const sy = INVENTORY.y + 8;
    const selected = selectedItem(state)?.id === item.id;
    ctx.fillStyle = selected ? '#3a2d20' : '#1c2a33';
    ctx.fillRect(sx, sy, 72, 58);
    ctx.strokeStyle = selected ? '#ffe9a8' : PALETTE.brassDark;
    ctx.lineWidth = selected ? 3 : 2;
    ctx.strokeRect(sx, sy, 72, 58);
    paintItemIcon(ctx, item.id, sx + 36, sy + 22);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, sx + 36, sy + 52);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('— empty —', INVENTORY.x + 118, INVENTORY.y + 42);
  }

  // Toast: short floating feedback above the dialogue bar.
  if (toastVisible(state)) {
    ctx.fillStyle = 'rgba(242, 208, 107, 0.95)';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.width / 2, DIALOGUE.y - 16);
  }
}

/** Tiny painted icons for the two inventory objects. */
function paintItemIcon(ctx, id, cx, cy) {
  ctx.save();
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 8, cy, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx + 12, cy);
    ctx.lineTo(cx + 12, cy + 7);
    ctx.moveTo(cx + 18, cy);
    ctx.lineTo(cx + 18, cy + 7);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 12);
    ctx.quadraticCurveTo(cx - 14, cy + 10, cx, cy + 12);
    ctx.quadraticCurveTo(cx + 14, cy + 10, cx + 8, cy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillRect(cx - 3, cy - 18, 6, 8);
  }
  ctx.restore();
}

/** Word-wrap `text` into the dialogue bar, up to two lines. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, y + row * lineHeight);
      row += 1;
      line = word;
      if (row >= 2) break;
    } else {
      line = test;
    }
  }
  if (row < 2) ctx.fillText(line, x, y + row * lineHeight);
}

/** Title screen: the story, the lighthouse, and "click to dive". */
function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(4, 18, 31, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE DROWNED', VIEW.width / 2, 250);
  ctx.fillText('LIGHTHOUSE', VIEW.width / 2, 325);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('a deep-sea salvage point & click', VIEW.width / 2, 368);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  wrapCenter(ctx, titleStory(), VIEW.width / 2, 430, 820, 28);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  const pulse = 0.6 + Math.sin(state.time * 2) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillText('— click anywhere to dive —', VIEW.width / 2, 580);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Pump the bellows in the keeper\u2019s rhythm · read the tide chart · light the lamp with whale oil', VIEW.width / 2, 620);
  ctx.fillText('Mouse to play · keys 1 pump, K talk, L light · sound: synthesized, no files', VIEW.width / 2, 646);
}

/** Wrap centred text for the title screen. */
function wrapCenter(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, cx, y + row * lineHeight);
      row += 1;
      line = word;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, cx, y + row * lineHeight);
}

/** Ending overlay once the lamp is lit. */
function paintSolved(ctx, state) {
  ctx.fillStyle = 'rgba(4, 18, 31, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A solid panel behind the ending text so the scene behind never fights it.
  ctx.fillStyle = '#04121f';
  ctx.fillRect(140, 220, 1000, 290);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(140, 220, 1000, 290);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAMP IS LIT', VIEW.width / 2, 285);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  wrapCenter(ctx, endingLine(state), VIEW.width / 2, 325, 860, 28);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Click the escape hatch to surface — or stay a while with the keeper.', VIEW.width / 2, 465);
}

/** Paint one frame of the game for the current state. */
export function render(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  paintBackdrop(ctx, state);
  paintBell(ctx, state);
  paintGhost(ctx, state);
  paintHotspots(ctx, state);
  if (state.screen === 'title') {
    paintTitle(ctx, state);
    return;
  }
  paintHotspotLabels(ctx, state);
  paintHud(ctx, state);
  if (state.screen === 'solved') paintSolved(ctx, state);
}
