// audio.js — every sound is synthesized with WebAudio. No audio files.
// Weighted clicks, keypad beeps, dial ticks, a lock clunk, a door creak.

let ctx = null, master = null, humOsc = null;

export function ensureAudio(muted) {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    // Safelight hum: a barely-there mains buzz under everything.
    humOsc = ctx.createOscillator();
    const humGain = ctx.createGain();
    humOsc.type = 'sawtooth'; humOsc.frequency.value = 120;
    humGain.gain.value = 0.006;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400;
    humOsc.connect(lp).connect(humGain).connect(master);
    humOsc.start();
  } catch { ctx = null; }
}

export function setMuted(muted) { if (master) master.gain.value = muted ? 0 : 0.5; }

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.15, freq = 1200, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click()    { noise(0.05, 0.12, 2400); tone(660, 0.05, 'triangle', 0.06); },
  hover()    { tone(1180, 0.03, 'sine', 0.02); },
  pickup()   { tone(523, 0.12, 'triangle', 0.16); tone(784, 0.16, 'triangle', 0.16, null, 0.08); tone(1046, 0.22, 'sine', 0.12, null, 0.16); },
  beep(n)    { tone(700 + n * 60, 0.09, 'square', 0.05); },
  buzz()     { tone(140, 0.32, 'sawtooth', 0.16, 110); tone(147, 0.32, 'sawtooth', 0.1, 116); },
  clunk()    { noise(0.14, 0.3, 300); tone(90, 0.25, 'sine', 0.3, 55); tone(1320, 0.1, 'triangle', 0.08, null, 0.05); },
  tick()     { noise(0.03, 0.1, 3200); },
  ratchet()  { for (let i = 0; i < 5; i++) noise(0.03, 0.12, 2800, i * 0.06); },
  screw()    { for (let i = 0; i < 6; i++) tone(900 - i * 70, 0.05, 'square', 0.04, null, i * 0.07); },
  chain()    { for (let i = 0; i < 7; i++) noise(0.06, 0.14, 4200 + Math.random() * 1500, i * 0.07); },
  creak()    { tone(180, 0.9, 'sawtooth', 0.07, 420); tone(90, 0.9, 'triangle', 0.1, 60); noise(0.7, 0.05, 700); },
  alarm()    { for (let i = 0; i < 3; i++) { tone(880, 0.14, 'square', 0.08, null, i * 0.3); tone(660, 0.14, 'square', 0.08, null, i * 0.3 + 0.15); } },
  uv()       { tone(1560, 0.25, 'sine', 0.08, 2100); noise(0.2, 0.04, 6000); },
  win()      { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, null, i * 0.13)); },
  lose()     { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.45, 'triangle', 0.14, null, i * 0.2)); },
};
