// WebAudio synth SFX — no audio files, no network.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  draw: () => tone(620, 0.07, 'triangle', 0.05, 240),
  play: () => { tone(440, 0.09, 'triangle', 0.1, 180); tone(880, 0.12, 'sine', 0.06, 0, 0.04); },
  hit: () => tone(160, 0.16, 'sawtooth', 0.12, -90),
  guard: () => tone(300, 0.14, 'square', 0.05, 120),
  heal: () => { tone(523, 0.14, 'sine', 0.08); tone(784, 0.2, 'sine', 0.08, 0, 0.09); },
  fate: () => [660, 880, 1100].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, 0, i * 0.07)),
  hurt: () => tone(110, 0.22, 'sawtooth', 0.14, -50),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, 0, i * 0.16)),
  click: () => tone(700, 0.05, 'triangle', 0.05),
};
