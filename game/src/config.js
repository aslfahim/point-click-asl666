// The Drowned Lighthouse — config.js
// One job: every constant that shapes the scene, the puzzles and the pacing.
// The game is a deep-sea salvage point-and-click: a diver in a brass diving
// bell at the foot of a sunken lighthouse, guided (and sometimes misled) by
// the keeper's ghost. All art is drawn on canvas; all sound is WebAudio.

export const VIEW = { width: 1280, height: 800 };

// The three usable hotspots. Each one is a real puzzle step, not decoration:
// the bellows feed air to the bell, the safe dial is set from the tide chart,
// the lamp is lit with the right oil. Their rects are the click targets.
export const HOTSPOTS = {
  bellows: { id: 'bellows', label: 'Brass Bellows', x: 60, y: 480, w: 130, h: 140,
    hint: 'Pump the bellows in the keeper\u2019s rhythm' },
  safe: { id: 'safe', label: 'Tide Safe', x: 560, y: 430, w: 170, h: 170,
    hint: 'The tide chart knows the combination' },
  lamp: { id: 'lamp', label: 'The Great Lamp', x: 985, y: 105, w: 190, h: 110,
    hint: 'Light the lamp with the right oil' },
  hatch: { id: 'hatch', label: 'Escape Hatch', x: 1120, y: 560, w: 120, h: 130,
    hint: 'Leave the lighthouse behind' },
};

// The keeper's rhythm: short, short, long. The ghost's lantern flashes it
// once when you first meet him; the bellows only take air on that rhythm.
export const KEEPER_RHYTHM = ['short', 'short', 'long'];
export const RHYTHM_WINDOW_MS = 1400;

// The tide chart's combination, read off the chart pinned beside the safe.
export const SAFE_CODE = [3, 1, 4];
export const SAFE_DIGITS = 3;

// Inventory: exactly two objects at the start, both used by the story.
export const START_INVENTORY = [
  { id: 'key', name: 'Brass Key', blurb: 'Cold. It fits the tide safe.' },
  { id: 'oil', name: 'Whale-Oil Flask', blurb: 'Thick, amber, slow-burning.' },
];

// The lamp only burns on whale oil. Kerosene is the wrong oil: the ghost
// warns you about it in dialogue if you try the hatch first.
export const LAMP_OILS = { whale: 'oil', wrong: 'kerosene' };

// Colours of the deep: the palette the whole painting is drawn from.
export const PALETTE = {
  deep: '#04121f',
  water: '#0a2e44',
  waterLight: '#14506e',
  sand: '#3d3226',
  sandLight: '#6b5a41',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  brassLight: '#f2d06b',
  ghost: '#bfe8d8',
  ghostDim: '#7fb8a4',
  lampGlow: '#ffd977',
  ink: '#e8e2d0',
  inkDim: '#a9b8a4',
  danger: '#d96a4f',
};

// Dialogue pacing: a line stays up until the player clicks elsewhere.
export const DIALOGUE = { x: 90, y: 668, w: 1100, h: 74 };

// Inventory strip geometry (drawn at the bottom of the screen).
export const INVENTORY = { x: 880, y: 668, w: 310, h: 74 };

// How many pumps of air the bell needs before the dial can be touched.
export const PUMPS_NEEDED = 3;

// Seed handling: ?seed=N makes bubbles and fish deterministic.
export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number.parseInt(params.get('seed') ?? '1', 10);
  return Number.isFinite(raw) ? raw : 1;
}

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot') ?? 'start';
  return shot === 'play' || shot === 'solved' ? shot : 'start';
}
