// The Drowned Lighthouse — state.js
// One job: the whole mutable game state, and nothing else. Every puzzle step,
// every memory the keeper's ghost holds, and the inventory live here so the
// world, the renderer and the dialogue all read the same truth.

import { START_INVENTORY, SAFE_CODE } from './config.js';

/** A fresh game: the diver has just dropped in the bell, nothing solved. */
export function freshState() {
  return {
    screen: 'title', // title | play | solved
    started: false,
    seed: 1,
    time: 0, // seconds since the scene loaded (drives bubbles, sway)
    // --- the keeper's memory: he remembers what you did, and reacts ---
    metGhost: false, // you have spoken to the keeper at least once
    tookKeyFirst: false, // you grabbed the brass key before greeting him
    askedAboutOil: false, // you asked him which oil the lamp takes
    triedHatchEarly: false, // you tried to leave before lighting the lamp
    pumpedWrong: 0, // bellows pumps outside the keeper's rhythm
    dialPeeks: 0, // times you opened the safe before pumping the air
    // --- puzzle progress ---
    pumps: 0, // air pumped into the bell (needs 3, in rhythm)
    rhythmIndex: 0, // where you are in short-short-long
    rhythmLog: [], // the taps you made, for the ghost to comment on
    dial: [0, 0, 0], // the three wheels of the tide safe
    safeOpen: false,
    safeUnlocked: false,
    lampLit: false,
    lampOil: null, // 'oil' once the whale oil is poured in
    keroseneOffered: false,
    // --- inventory: two objects, both matter ---
    inventory: START_INVENTORY.map((item) => ({ ...item })),
    selected: null, // inventory id currently held up to use
    // --- dialogue and feedback ---
    dialogue: '',
    speaker: '',
    toast: '', // short floating feedback ("The bellows wheeze…")
    toastUntil: 0,
    hover: null, // hotspot id under the mouse, or null
    // --- ending ---
    ending: '',
    solvedAt: 0,
  };
}

/** The tide safe's combination, as the chart shows it. */
export function safeCode() {
  return [...SAFE_CODE];
}

/** True once the three dial wheels match the tide chart. */
export function dialMatches(state) {
  return state.dial.every((digit, i) => digit === SAFE_CODE[i]);
}

/** The bell has enough air to work the safe. */
export function hasAir(state) {
  return state.pumps >= 3;
}

/** Everything the story needs before the lamp can be lit. */
export function canLightLamp(state) {
  return state.safeOpen && state.lampOil === 'oil';
}

/** The player is holding an inventory object up to use. */
export function selectedItem(state) {
  if (!state.selected) return null;
  return state.inventory.find((item) => item.id === state.selected) ?? null;
}

/** Take an item out of the inventory (it has been used up). */
export function consumeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selected === id) state.selected = null;
}

/** Put a short-lived feedback line on screen for `seconds`. */
export function setToast(state, text, seconds = 2.5) {
  state.toast = text;
  state.toastUntil = state.time + seconds;
}

/** Is the toast still showing? */
export function toastVisible(state) {
  return state.toast !== '' && state.time < state.toastUntil;
}

/** A one-line summary of where the story stands, for the ending screen. */
export function storySummary(state) {
  const parts = [];
  if (state.tookKeyFirst) parts.push('took the key before greeting the keeper');
  if (state.triedHatchEarly) parts.push('tried to leave before the work was done');
  if (state.pumpedWrong > 0) parts.push(`pumped out of rhythm ${state.pumpedWrong} time${state.pumpedWrong === 1 ? '' : 's'}`);
  if (state.dialPeeks > 0) parts.push('peeked at the safe before the air was ready');
  return parts.length > 0 ? parts.join('; ') : 'did everything the keeper asked, in order';
}
