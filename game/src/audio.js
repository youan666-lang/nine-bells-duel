// Synthesized WebAudio: bell tones, card swishes, a low tower hum.
// No audio files, no network — every sound is built from oscillators.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function bell(base, delay = 0, gain = 0.14) {
  // A struck bell: fundamental plus two inharmonic partials.
  tone(base, 1.15, { gain, delay });
  tone(base * 2.76, 0.62, { gain: gain * 0.42, delay });
  tone(base * 5.4, 0.3, { gain: gain * 0.16, delay });
}

export const sfx = {
  draw() { tone(520, 0.09, { type: 'triangle', gain: 0.05, slide: 240 }); },
  play(suit) {
    const base = { ember: 392, tide: 330, leaf: 440, star: 587 }[suit] || 440;
    bell(base, 0, 0.1);
    tone(base * 2, 0.16, { type: 'triangle', gain: 0.05, delay: 0.03 });
  },
  hit(big = false) {
    tone(big ? 96 : 128, 0.28, { type: 'sawtooth', gain: 0.1, slide: -52 });
    bell(big ? 196 : 262, 0, 0.08);
  },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.07, delay: i * 0.07 })); },
  shield() { tone(740, 0.22, { type: 'triangle', gain: 0.07, slide: 180 }); bell(880, 0.02, 0.05); },
  resonance() { bell(784, 0, 0.12); bell(1175, 0.09, 0.1); },
  turn() { bell(440, 0, 0.07); },
  denied() { tone(180, 0.16, { type: 'square', gain: 0.045, slide: -40 }); },
  win() { [392, 523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.16, 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => bell(f, i * 0.24, 0.12)); },
};
