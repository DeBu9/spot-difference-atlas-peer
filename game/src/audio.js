// Tiny WebAudio synth: no audio files, everything is an oscillator blip.
// Sounds: a rising chime for a find, a low buzz for a wrong mark, a soft
// ping for a hint, and a little fanfare when a plate is completed.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

/** Create/resume the context; must be called from a user gesture. */
export function wakeAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  find(streak = 0) {
    const base = 660 + Math.min(streak, 8) * 40;
    tone(base, 0, 0.18, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
  },
  wrong() {
    tone(160, 0, 0.22, 'sawtooth', 0.07);
    tone(120, 0.05, 0.24, 'sawtooth', 0.06);
  },
  hint() { tone(1180, 0, 0.3, 'triangle', 0.12); tone(1560, 0.1, 0.34, 'triangle', 0.1); },
  click() { tone(520, 0, 0.08, 'triangle', 0.08); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.15)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.45, 'triangle', 0.13)); },
};
