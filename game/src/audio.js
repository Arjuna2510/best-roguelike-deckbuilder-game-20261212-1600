// audio.js — synthesized WebAudio sound effects, no audio files.
// A soft harbour bell for UI, thumps and chimes for combat. M toggles.

let ctx = null;
let muted = false;
let unlocked = false; // browsers require a user gesture before audio

function ensureCtx() {
  if (!unlocked) return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted || !ensureCtx()) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain || 0.08, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain, delay) {
  if (muted || !ensureCtx()) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const amp = ctx.createGain();
  amp.gain.value = gain || 0.06;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { unlocked = true; ensureCtx(); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
  click() { tone(660, 0.07, 'triangle', 0.05); },
  draw() { noise(0.09, 0.03); tone(440, 0.06, 'sine', 0.02, 620); },
  play() { tone(520, 0.1, 'triangle', 0.06, 780); },
  hit() { noise(0.12, 0.09); tone(150, 0.14, 'square', 0.05, 70); },
  block() { tone(300, 0.12, 'sine', 0.07, 240); tone(900, 0.05, 'triangle', 0.03); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.05, 110); noise(0.1, 0.05); },
  burn() { noise(0.25, 0.05); tone(180, 0.25, 'sawtooth', 0.03, 90); },
  heal() { tone(523, 0.18, 'sine', 0.05); tone(784, 0.24, 'sine', 0.05, null, 0.09); },
  gold() { tone(1175, 0.09, 'triangle', 0.05); tone(1568, 0.14, 'triangle', 0.05, null, 0.07); },
  relic() { [659, 880, 1319].forEach((f, i) => tone(f, 0.22, 'sine', 0.05, null, i * 0.09)); },
  death() { tone(392, 0.4, 'triangle', 0.06, 98); noise(0.3, 0.04); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.06, null, i * 0.13)); },
  bell() { tone(587, 0.7, 'sine', 0.06); tone(1175, 0.5, 'sine', 0.025); },
  error() { tone(185, 0.14, 'square', 0.04, 147); },
};
