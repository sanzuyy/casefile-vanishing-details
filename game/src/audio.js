// Casefile sound desk: every noise is synthesized with WebAudio, no audio files.
// A soft room tone of rain on glass, paper shuffles, a camera shutter for each
// clue pinned, a low thud for a false accusation, and a little music-box
// waltz that keeps the detective company.

let ctx = null;
let master = null;
let muted = false;
let rainNodes = null;
let waltzTimer = null;
let waltzStep = 0;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.2, freq = 1800, q = 0.8, delay = 0, type = 'bandpass' } = {}) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// Camera shutter + pin thunk when a clue is found; pitch climbs with the streak.
export function sfxFound(streak) {
  noiseBurst(0.05, { gain: 0.22, freq: 3200, q: 1.4 });
  noiseBurst(0.07, { gain: 0.18, freq: 1400, q: 1.1, delay: 0.055 });
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0.34, { type: 'triangle', gain: 0.14, delay: 0.03 });
  tone(base * 1.5, 0.4, { type: 'sine', gain: 0.1, delay: 0.09 });
}

// False accusation: dull stamp thud and a descending buzz.
export function sfxWrong() {
  tone(150, 0.22, { type: 'sine', gain: 0.3, slide: -70 });
  tone(196, 0.3, { type: 'sawtooth', gain: 0.05, slide: -60, delay: 0.02 });
  noiseBurst(0.12, { gain: 0.12, freq: 420, q: 0.6, type: 'lowpass' });
}

export function sfxHint() {
  tone(1175, 0.5, { type: 'sine', gain: 0.08 });
  tone(1760, 0.65, { type: 'sine', gain: 0.06, delay: 0.12 });
}

export function sfxPaper() {
  noiseBurst(0.28, { gain: 0.1, freq: 2600, q: 0.5 });
  noiseBurst(0.2, { gain: 0.07, freq: 3400, q: 0.5, delay: 0.14 });
}

export function sfxTick() {
  tone(1568, 0.06, { type: 'square', gain: 0.035 });
}

export function sfxCaseClosed() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, 0.55, { type: 'triangle', gain: 0.13, delay: i * 0.13 }));
  noiseBurst(0.09, { gain: 0.16, freq: 900, q: 0.7, type: 'lowpass', delay: 0.52 });
}

export function sfxVictory() {
  const line = [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5, 1318.5];
  line.forEach((f, i) => {
    tone(f, 0.6, { type: 'triangle', gain: 0.13, delay: i * 0.16 });
    tone(f / 2, 0.6, { type: 'sine', gain: 0.07, delay: i * 0.16 });
  });
}

export function sfxGameOver() {
  const line = [440, 415.3, 392, 329.63];
  line.forEach((f, i) => tone(f, 0.7, { type: 'triangle', gain: 0.12, delay: i * 0.24 }));
}

// Rain-on-glass room tone: filtered noise with a slow breathing LFO.
export function startRain() {
  const c = ensure();
  if (!c || rainNodes) return;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;
    data[i] = last;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1100;
  const g = c.createGain();
  g.gain.value = 0.045;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
  rainNodes = { src, lfo };
}

// Music-box waltz in A minor, three beats to the bar, very quiet.
const WALTZ = [
  [440, 659.25, 523.25], [493.88, 659.25, 587.33],
  [523.25, 659.25, 783.99], [493.88, 587.33, 659.25],
  [440, 659.25, 523.25], [392, 587.33, 493.88],
  [440, 523.25, 659.25], [329.63, 493.88, 440],
];
export function startWaltz() {
  if (waltzTimer) return;
  const step = () => {
    if (!muted && ctx) {
      const bar = WALTZ[Math.floor(waltzStep / 3) % WALTZ.length];
      const note = bar[waltzStep % 3];
      tone(note, 0.9, { type: 'sine', gain: waltzStep % 3 === 0 ? 0.055 : 0.04 });
      if (waltzStep % 3 === 0) tone(note / 2, 1.4, { type: 'triangle', gain: 0.035 });
    }
    waltzStep++;
  };
  waltzTimer = setInterval(step, 460);
}
