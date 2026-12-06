// The Drowned Lighthouse — main.js
// One job: boot the game and run the frame loop. It wires the canvas to the
// state, the input and the renderer, stages ?shot= scenes for screenshots,
// and answers every click at once — a point and click game must never leave
// the player waiting.

import { VIEW, seedFromQuery, shotFromQuery } from './config.js';
import { freshState } from './state.js';
import { render } from './render.js';
import { eventPoint, cursorFor, handleClick, handleKey } from './input.js';
import { hotspotAt, ghostAt, chartAt } from './world.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = freshState();
state.seed = seedFromQuery(window.location.search);
state.time = 0;

// A ?shot= parameter stages a deterministic scene for screenshots; without
// one the game opens on its title screen, ready to play.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  stageShot(shotFromQuery(window.location.search), state, state.seed);
  state.time = 6;
}

/** Size the canvas to the window while keeping the 1280x800 scene. */
function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/** One frame: advance the clock and paint the scene. */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.time += dt;
  render(ctx, state);
  if (status) status.textContent = state.dialogue || 'The Drowned Lighthouse';
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const point = eventPoint(canvas, event);
  state.hover = null;
  if (state.screen === 'play' || state.screen === 'solved') {
    if (ghostAt(point.x, point.y) || chartAt(point.x, point.y)) state.hover = 'ghost';
    else state.hover = hotspotAt(point.x, point.y);
  }
  canvas.style.cursor = cursorFor(state, point.x, point.y);
});

canvas.addEventListener('click', (event) => {
  const point = eventPoint(canvas, event);
  handleClick(state, point.x, point.y, performance.now());
});

window.addEventListener('keydown', (event) => {
  if (handleKey(state, event.key, performance.now())) event.preventDefault();
});

window.addEventListener('resize', fitCanvas);

fitCanvas();
requestAnimationFrame(frame);
