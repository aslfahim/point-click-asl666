// The Drowned Lighthouse — input.js
// One job: mouse and keyboard input. Hover changes the cursor over anything
// usable, clicks answer at once, and the keyboard mirrors the mouse so the
// game is playable without waiting on anything.

import { HOTSPOTS } from './config.js';
import { hotspotAt, ghostAt, chartAt, pumpBellows, turnDial, openSafe, lightLamp, tryHatch, talkToKeeper, readChart } from './world.js';
import { setToast, selectedItem } from './state.js';
import { sfx, ensureAudio, startDrone } from './audio.js';

/** Convert a mouse event to scene coordinates (the canvas is 1280x800). */
export function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 800 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** The cursor the game shows over a point: pointer over anything usable. */
export function cursorFor(state, x, y) {
  if (state.screen !== 'play' && state.screen !== 'solved') return 'default';
  if (ghostAt(x, y) || chartAt(x, y)) return 'pointer';
  if (hotspotAt(x, y)) return 'pointer';
  if (inventoryHit(state, x, y)) return 'pointer';
  return 'default';
}

/** Which inventory slot (index) sits at (x, y), or -1. */
export function inventoryHit(state, x, y) {
  const strip = { x: 880, y: 668, w: 310, h: 74 };
  if (x < strip.x || x > strip.x + strip.w || y < strip.y || y > strip.y + strip.h) return -1;
  const slotW = 72;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = strip.x + 118 + i * (slotW + 10);
    if (x >= sx && x <= sx + slotW) return i;
  }
  return -1;
}

/**
 * Handle one click at scene point (x, y). Returns true when the click did
 * something. `nowMs` is performance.now() for the bellows rhythm timing.
 */
export function handleClick(state, x, y, nowMs) {
  ensureAudio();
  startDrone();
  if (state.screen === 'title') {
    state.screen = 'play';
    state.started = true;
    state.dialogue = 'KEEPER: “A living diver, at my drowned door. Pump the bellows in my rhythm — short, short, long.”';
    state.speaker = 'keeper';
    state.metGhost = true;
    sfx.splash();
    return true;
  }
  if (state.screen === 'solved') {
    if (hotspotAt(x, y) === 'hatch') {
      tryHatch(state);
      sfx.splash();
    }
    return true;
  }

  // Inventory first: pick an object up, or put it back down.
  const slot = inventoryHit(state, x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (item) {
      state.selected = state.selected === item.id ? null : item.id;
      setToast(state, state.selected ? `${item.name} in hand — click where it belongs.` : `${item.name} put away.`);
      sfx.click();
    }
    return true;
  }

  // The keeper's ghost: he speaks, and remembers what you did.
  if (ghostAt(x, y)) {
    talkToKeeper(state);
    sfx.ghost();
    return true;
  }

  // The tide chart: the safe's combination, in the keeper's own words.
  if (chartAt(x, y)) {
    readChart(state);
    sfx.click();
    return true;
  }

  const hit = hotspotAt(x, y);
  if (!hit) {
    // Clicking open water: a bubble, and the ghost's patience thins.
    sfx.bubble();
    return false;
  }

  if (hit === 'bellows') {
    const gap = nowMs - (handleClick.lastPumpMs ?? nowMs);
    handleClick.lastPumpMs = nowMs;
    const result = pumpBellows(state, gap, nowMs);
    if (result.ok) sfx.pump();
    else sfx.wrong();
    return true;
  }

  if (hit === 'safe') {
    // Clicking the safe's left, middle or right third turns that wheel;
    // clicking it with the key in hand opens it once the dials are true.
    const h = HOTSPOTS.safe;
    const selected = selectedItem(state);
    if (selected && selected.id === 'key') {
      const result = openSafe(state);
      if (result.ok) sfx.unlock();
      else sfx.wrong();
      return true;
    }
    if (state.safeOpen) {
      setToast(state, 'The safe stands open. The whale oil is already in your flask.');
      return true;
    }
    const third = Math.min(2, Math.floor(((x - h.x) / h.w) * 3));
    const result = turnDial(state, third);
    if (result.ok) sfx.dial();
    else if (result.reason === 'already') sfx.dial();
    else sfx.wrong();
    return true;
  }

  if (hit === 'lamp') {
    const selected = selectedItem(state);
    if (selected && selected.id === 'oil') {
      const result = lightLamp(state);
      if (result.ok) {
        sfx.lamp();
        return true;
      }
    }
    const result = lightLamp(state);
    if (result.ok) sfx.lamp();
    else sfx.wrong();
    return true;
  }

  if (hit === 'hatch') {
    const result = tryHatch(state);
    if (result.ok) sfx.splash();
    else sfx.wrong();
    return true;
  }

  return true;
}

/** Keyboard play: 1/2/3 pump, turn and light; B talks to the keeper. */
export function handleKey(state, key, nowMs) {
  if (key === 'Enter' && state.screen === 'title') {
    handleClick(state, 640, 400, nowMs);
    return true;
  }
  if (state.screen !== 'play') return false;
  if (key === '1' || key.toLowerCase() === 'b') {
    const gap = nowMs - (handleClick.lastPumpMs ?? nowMs);
    handleClick.lastPumpMs = nowMs;
    pumpBellows(state, gap, nowMs);
    sfx.pump();
    return true;
  }
  if (key.toLowerCase() === 'k') {
    talkToKeeper(state);
    sfx.ghost();
    return true;
  }
  if (key.toLowerCase() === 'l') {
    lightLamp(state);
    sfx.lamp();
    return true;
  }
  return false;
}
