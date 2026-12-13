// Tiny WebAudio synth: bell, coin, splash, thud. No audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  card: () => tone(520, 0.12, 'triangle', 0.06, 240),
  bell: () => { tone(1180, 0.7, 'sine', 0.09); tone(1770, 0.5, 'sine', 0.04); },
  coin: () => { tone(1560, 0.09, 'square', 0.035); setTimeout(() => tone(2090, 0.14, 'square', 0.035), 70); },
  hit: () => tone(140, 0.18, 'sawtooth', 0.07, -70),
  hurt: () => tone(220, 0.25, 'sawtooth', 0.06, -120),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.08), i * 130)),
};
