// The Drowned Lighthouse — dialogue.js
// One job: every line anyone says, chosen by what the keeper remembers.
// The ghost is not a hint dispenser: what he says depends on what you did
// first, what you tried, and what you left behind. The story is the puzzle.

/**
 * The line the keeper speaks when you click him (or first meet him).
 * `state` carries his memory; the line changes with it.
 */
export function keeperGreeting(state) {
  if (!state.metGhost) {
    state.metGhost = true;
    if (state.tookKeyFirst) {
      return 'KEEPER: “You took the key before you said hello. The sea keeps count, diver. So do I.”';
    }
    return 'KEEPER: “A living diver, at my drowned door. Pump the bellows in my rhythm — short, short, long — and the bell will breathe again.”';
  }
  if (state.lampLit) {
    return 'KEEPER: “The lamp burns. After a hundred years of dark, my lighthouse shines again. Thank you, diver.”';
  }
  if (state.safeOpen && !state.lampLit) {
    return 'KEEPER: “The safe is open and the lamp waits. Whale oil, diver — never kerosene. Kerosene is what sank us.”';
  }
  if (state.safeUnlocked && !state.safeOpen) {
    return 'KEEPER: “The dials clicked true. Turn the key, open the safe, and take what the tide kept for me.”';
  }
  if (state.pumps >= 3) {
    return 'KEEPER: “The bell breathes! Now the tide safe — the chart beside it reads 3, 1, 4. Turn the wheels to match.”';
  }
  if (state.pumpedWrong > 0) {
    return 'KEEPER: “No, no — short, short, LONG. My lantern flashes it. Watch the light, not your hands.”';
  }
  return 'KEEPER: “Short, short, long. That was the rhythm of my heart, and of this bell. Pump it so.”';
}

/** The keeper's answer when you ask him about the lamp's oil. */
export function keeperOnOil(state) {
  state.askedAboutOil = true;
  if (state.safeOpen) {
    return 'KEEPER: “Whale oil, thick and amber. The flask at your belt is the last of it. Pour it slow — the wick remembers every spill.”';
  }
  return 'KEEPER: “The lamp drinks whale oil and nothing else. Kerosene burned my wick black the night we went down. The oil is locked in the tide safe.”';
}

/** The keeper's rebuke when you try the escape hatch too early. */
export function keeperOnHatch(state) {
  state.triedHatchEarly = true;
  if (state.lampLit) {
    return 'KEEPER: “Go on, then. The light is lit — the sea will carry you home, and my watch is done.”';
  }
  return 'KEEPER: “Leave now and the lamp stays dark, and I stay here counting the tide forever. Finish the work first, diver.”';
}

/** What the tide chart pinned beside the safe says. */
export function tideChartText() {
  return 'TIDE CHART — “High water 3, slack 1, low water 4. The safe turns as the sea turns.”';
}

/** The line shown when the lamp is finally lit — the ending. */
export function endingLine(state) {
  const memory = state.triedHatchEarly
    ? 'He forgives the diver who almost left — the sea forgives those who come back.'
    : 'The keeper never doubted the diver who stayed to finish the work.';
  return `THE LAMP IS LIT. The beam cuts the black water for the first time in a hundred years, and the keeper's ghost bows, lantern low. ${memory}`;
}

/** The opening narration on the title screen. */
export function titleStory() {
  return 'A salvage diver drops in a brass bell to the foot of a sunken lighthouse. Inside, the keeper\u2019s ghost still tends a lamp that has not burned in a hundred years. Pump his bellows, read his tide chart, and light his lamp — but mind what you take, and what you leave behind. He remembers.';
}

/** Short objective line shown under the scene while playing. */
export function objectiveLine(state) {
  if (state.lampLit) return 'The lamp is lit. The keeper is free. Click the hatch to surface.';
  if (state.safeOpen) return 'The safe is open — pour the whale oil into the lamp.';
  if (state.safeUnlocked) return 'The dials match the chart. Turn the brass key to open the safe.';
  if (state.pumps >= 3) return 'The bell breathes. Set the tide safe to 3 – 1 – 4.';
  return 'Pump the bellows in the keeper\u2019s rhythm: short, short, long.';
}
