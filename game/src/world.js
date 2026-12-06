// The Drowned Lighthouse — world.js
// One job: the rules. Clicking a hotspot does one thing, at once, and the
// story decides whether it works: the bellows only take air in the keeper's
// rhythm, the safe only opens on the tide chart's numbers, the lamp only
// burns on whale oil. Nothing is solved by combining everything with
// everything — each puzzle is solved from the story.

import { HOTSPOTS, KEEPER_RHYTHM, PUMPS_NEEDED, RHYTHM_WINDOW_MS } from './config.js';
import { dialMatches, hasAir, setToast, consumeItem } from './state.js';
import { keeperGreeting, keeperOnOil, keeperOnHatch, tideChartText } from './dialogue.js';

/** Which hotspot (if any) contains point (x, y) in scene coordinates. */
export function hotspotAt(x, y) {
  for (const key of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[key];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

/** Is (x, y) over the keeper's ghost? He stands by the lamp, left of it. */
export function ghostAt(x, y) {
  return x >= 830 && x <= 990 && y >= 250 && y <= 560;
}

/** Is (x, y) over the tide chart pinned beside the safe? */
export function chartAt(x, y) {
  return x >= 560 && x <= 730 && y >= 310 && y <= 400;
}

/**
 * Pump the bellows once. `gapMs` is the time since the last pump. A pump
 * only counts when it lands in the keeper's rhythm: the first two taps must
 * come quick (short), the third after a longer pause (long). A tap outside
 * the rhythm is remembered — the keeper comments on it.
 */
export function pumpBellows(state, gapMs, nowMs) {
  const expected = KEEPER_RHYTHM[state.rhythmIndex];
  const isLong = gapMs > RHYTHM_WINDOW_MS;
  const fits = expected === 'long' ? isLong : !isLong;
  state.rhythmLog.push({ tap: state.rhythmIndex, gapMs, fits });
  if (!fits) {
    state.pumpedWrong += 1;
    state.rhythmIndex = 0;
    state.dialogue = keeperGreeting(state);
    state.speaker = 'keeper';
    setToast(state, 'The bellows wheeze — wrong rhythm. Short, short, long.');
    return { ok: false, reason: 'rhythm' };
  }
  state.rhythmIndex += 1;
  if (state.rhythmIndex >= KEEPER_RHYTHM.length) {
    state.rhythmIndex = 0;
    state.pumps += 1;
    if (state.pumps >= PUMPS_NEEDED) {
      state.dialogue = 'KEEPER: “There — the bell breathes! Three good breaths. Now the tide safe, diver.”';
      state.speaker = 'keeper';
      setToast(state, 'The diving bell fills with air. The safe\u2019s wheels turn freely now.');
    } else {
      setToast(state, `Good rhythm. The bell takes a breath (${state.pumps}/${PUMPS_NEEDED}).`);
    }
    return { ok: true, pumped: state.pumps };
  }
  setToast(state, expected === 'short' ? 'Short… now another short, then a long one.' : 'Short, short… now the LONG pull.');
  return { ok: true, partial: true };
}

/** Turn one wheel of the tide safe. `wheel` is 0, 1 or 2. */
export function turnDial(state, wheel) {
  if (!hasAir(state)) {
    state.dialPeeks += 1;
    state.dialogue = 'KEEPER: “The wheels are seized without air in the bell. Pump the bellows first — short, short, long.”';
    state.speaker = 'keeper';
    setToast(state, 'The dial wheels will not budge. The bell needs air first.');
    return { ok: false, reason: 'no-air' };
  }
  if (state.safeUnlocked) {
    setToast(state, 'The dials already stand true. Turn the key to open the safe.');
    return { ok: false, reason: 'already' };
  }
  state.dial[wheel] = (state.dial[wheel] + 1) % 10;
  if (dialMatches(state)) {
    state.safeUnlocked = true;
    state.dialogue = 'KEEPER: “Click — 3, 1, 4, as the tide chart promised. The key, diver. Turn it.”';
    state.speaker = 'keeper';
    setToast(state, 'The safe clicks open-ready: 3 – 1 – 4.');
    return { ok: true, unlocked: true };
  }
  setToast(state, `The wheels read ${state.dial.join(' – ')}. The chart says 3 – 1 – 4.`);
  return { ok: true, dial: [...state.dial] };
}

/** Open the tide safe with the brass key from the inventory. */
export function openSafe(state) {
  if (!state.safeUnlocked) {
    setToast(state, 'The safe is locked. Set the dials to the tide chart first.');
    return { ok: false, reason: 'locked' };
  }
  if (state.safeOpen) return { ok: false, reason: 'already' };
  const key = state.inventory.find((item) => item.id === 'key');
  if (!key) {
    setToast(state, 'No key in hand. The brass key was in your inventory.');
    return { ok: false, reason: 'no-key' };
  }
  state.safeOpen = true;
  consumeItem(state, 'key');
  state.dialogue = 'KEEPER: “Inside: a flask of whale oil, the last in the world, and my logbook. The oil is for the lamp. The logbook is yours to keep.”';
  state.speaker = 'keeper';
  setToast(state, 'The safe swings open. Whale oil — and the keeper\u2019s logbook.');
  return { ok: true };
}

/** Pour the whale-oil flask into the great lamp and light it. */
export function lightLamp(state) {
  if (!state.safeOpen) {
    state.dialogue = keeperOnOil(state);
    state.speaker = 'keeper';
    setToast(state, 'The lamp is dry. Its oil is locked in the tide safe.');
    return { ok: false, reason: 'dry' };
  }
  if (state.lampLit) return { ok: false, reason: 'already' };
  const oil = state.inventory.find((item) => item.id === 'oil');
  if (!oil) {
    setToast(state, 'The flask is empty. The lamp needs whale oil.');
    return { ok: false, reason: 'no-oil' };
  }
  state.lampOil = 'oil';
  consumeItem(state, 'oil');
  state.lampLit = true;
  state.screen = 'solved';
  state.solvedAt = state.time;
  state.dialogue = 'KEEPER: “It burns! After a hundred years of dark, my lighthouse shines again.”';
  state.speaker = 'keeper';
  return { ok: true };
}

/** Click the escape hatch: leave, or be talked out of leaving early. */
export function tryHatch(state) {
  if (state.lampLit) {
    state.ending = 'surfaced';
    state.dialogue = 'KEEPER: “Go on, then. The light is lit — the sea will carry you home.”';
    state.speaker = 'keeper';
    setToast(state, 'You surface under a sky full of stars, the lighthouse beam behind you.');
    return { ok: true, left: true };
  }
  state.dialogue = keeperOnHatch(state);
  state.speaker = 'keeper';
  setToast(state, 'The hatch is dogged shut — the keeper is watching you.');
  return { ok: false, reason: 'too-early' };
}

/** Click the keeper himself: he speaks, remembering everything. */
export function talkToKeeper(state) {
  state.dialogue = keeperGreeting(state);
  state.speaker = 'keeper';
  return { ok: true };
}

/** Click the tide chart: read the combination aloud. */
export function readChart(state) {
  state.dialogue = tideChartText();
  state.speaker = 'chart';
  return { ok: true };
}
