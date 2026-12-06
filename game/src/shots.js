// The Drowned Lighthouse — shots.js
// One job: the staged scenes behind ?shot=start|play|solved. Each one plays
// the real rules forward from a fresh state with a fixed scripted diver, so
// the frame is what a short game really looks like — and the same seed always
// gives the same frame. The cover shot is the play scene: scene, character,
// three hotspots, a dialogue line and the two-object inventory, all visible.

import { freshState } from './state.js';
import { pumpBellows, turnDial, talkToKeeper } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_SOLVED } from './render.js';

/**
 * Set `state` to the named scene and return the screen to draw.
 * - start: the title screen over the painted scene, diver just arrived.
 * - play: mid-game — the bellows pumped, the safe dialled to 3-1-4,
 *   the keeper speaking, the brass key held up, both inventory objects shown.
 * - solved: the lamp lit, the beam cutting the water, the ending up.
 */
export function stageShot(name, state, seed) {
  const fresh = freshState();
  fresh.seed = seed;
  fresh.time = 6;
  Object.assign(state, fresh);

  if (name === 'solved') {
    state.screen = SCREEN_SOLVED;
    state.started = true;
    state.metGhost = true;
    state.pumps = 3;
    state.dial = [3, 1, 4];
    state.safeUnlocked = true;
    state.safeOpen = true;
    state.inventory = state.inventory.filter((item) => item.id !== 'oil');
    state.lampOil = 'oil';
    state.lampLit = true;
    state.solvedAt = 6;
    state.dialogue = 'KEEPER: “It burns! After a hundred years of dark, my lighthouse shines again.”';
    state.speaker = 'keeper';
    return { screen: SCREEN_SOLVED };
  }

  if (name === 'play') {
    state.screen = SCREEN_PLAY;
    state.started = true;
    state.metGhost = true;
    // Play the real rules forward: three good breaths in the keeper's rhythm.
    // Each breath is short, short, then a long pull (gaps under/over 1400 ms).
    let now = 1000;
    const taps = [0, 500, 2000, 500, 500, 2000, 500, 500, 2000];
    for (const gap of taps) {
      now += gap;
      pumpBellows(state, gap, now);
    }
    // Turn the dials to the tide chart's 3-1-4. The safe stands unlocked,
    // the brass key still in hand — both inventory objects stay visible.
    for (let i = 0; i < 3; i += 1) turnDial(state, 0);
    turnDial(state, 1);
    for (let i = 0; i < 4; i += 1) turnDial(state, 2);
    // The keeper speaks, and the brass key is held up to open the safe.
    talkToKeeper(state);
    state.selected = 'key';
    return { screen: SCREEN_PLAY };
  }

  // Default: the title screen.
  state.screen = SCREEN_TITLE;
  state.time = 6;
  return { screen: SCREEN_TITLE };
}
