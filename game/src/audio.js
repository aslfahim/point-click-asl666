// The Drowned Lighthouse — audio.js
// One job: every sound the game makes, synthesized with WebAudio and nothing
// else. No audio files, no network: a bubble blip, a bellows wheeze, a safe
// click, a lamp flare and a low sea drone, all built from oscillators.

let ctx = null;
let droneNodes = null;

/** Lazily create (and resume) the audio context on the first user gesture. */
export function ensureAudio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** A short tone: frequency glide from `from` to `to` over `seconds`. */
function tone(from, to, seconds, type = 'sine', gain = 0.12, when = 0) {
  const audio = ensureAudio();
  if (!audio) return;
  const t0 = audio.currentTime + when;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

/** A filtered noise burst: the wheeze of bellows, the splash of the sea. */
function noiseBurst(seconds, filterFreq = 800, gain = 0.08, when = 0) {
  const audio = ensureAudio();
  if (!audio) return;
  const t0 = audio.currentTime + when;
  const length = Math.max(1, Math.floor(audio.sampleRate * seconds));
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = audio.createBufferSource();
  src.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = audio.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(amp).connect(audio.destination);
  src.start(t0);
}

/** Named sound effects, one function each, called from input handling. */
export const sfx = {
  click() { tone(660, 520, 0.07, 'triangle', 0.08); },
  bubble() { tone(300, 900, 0.18, 'sine', 0.06); },
  pump() { noiseBurst(0.35, 500, 0.12); tone(180, 90, 0.3, 'sawtooth', 0.05); },
  wrong() { tone(220, 140, 0.3, 'square', 0.05); },
  dial() { tone(980, 980, 0.05, 'square', 0.07); tone(1240, 1240, 0.05, 'square', 0.07, 0.07); },
  unlock() { tone(523, 523, 0.1, 'triangle', 0.1); tone(659, 659, 0.1, 'triangle', 0.1, 0.1); tone(784, 784, 0.18, 'triangle', 0.1, 0.2); },
  splash() { noiseBurst(0.6, 1200, 0.1); },
  lamp() {
    tone(196, 392, 0.5, 'sine', 0.1);
    tone(294, 588, 0.5, 'sine', 0.07, 0.1);
    tone(392, 784, 0.8, 'sine', 0.09, 0.2);
    noiseBurst(0.8, 2400, 0.05, 0.1);
  },
  ghost() { tone(440, 330, 0.6, 'sine', 0.05); tone(660, 495, 0.6, 'sine', 0.03, 0.08); },
};

/** Start the low sea drone under the scene (two detuned sines + slow LFO). */
export function startDrone() {
  const audio = ensureAudio();
  if (!audio || droneNodes) return;
  const master = audio.createGain();
  master.gain.value = 0.035;
  master.connect(audio.destination);
  const oscA = audio.createOscillator();
  oscA.type = 'sine';
  oscA.frequency.value = 55;
  const oscB = audio.createOscillator();
  oscB.type = 'sine';
  oscB.frequency.value = 55.7;
  const lfo = audio.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = audio.createGain();
  lfoGain.gain.value = 0.015;
  lfo.connect(lfoGain).connect(master.gain);
  oscA.connect(master);
  oscB.connect(master);
  oscA.start();
  oscB.start();
  lfo.start();
  droneNodes = { master, oscA, oscB, lfo };
}

/** Stop the drone (used when the game is left). */
export function stopDrone() {
  if (!droneNodes) return;
  try {
    droneNodes.oscA.stop();
    droneNodes.oscB.stop();
    droneNodes.lfo.stop();
  } catch { /* already stopped */ }
  droneNodes = null;
}
