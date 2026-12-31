/**
 * Generates three original, gentle instrumental pieces for the birthday site.
 * Everything is synthesized from scratch in this file — no samples, no
 * copyrighted recordings, no external services.
 *
 *   npm run assets:music
 *
 * Requires: @ffmpeg-installer/ffmpeg (devDependency) to encode MP3.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const SR = 44100;
const OUT = path.resolve('public/music');
fs.mkdirSync(OUT, { recursive: true });

const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ------------------------------------------------------------------ */
/*  Voices                                                             */
/* ------------------------------------------------------------------ */

function addPiano(L, R, start, midi, duration, amp, { pan = 0, decay = 2.2, brightness = 1 } = {}) {
  const f = midiHz(midi);
  const n0 = Math.max(0, Math.floor(start * SR));
  const n = Math.min(L.length - n0, Math.floor(duration * SR));
  if (n <= 0) return;
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  const partials = [
    [1, 1, 1],
    [2.001, 0.3 * brightness, 1.7],
    [3.004, 0.13 * brightness, 2.5],
    [4.009, 0.06 * brightness, 3.4],
    [5.016, 0.028 * brightness, 4.5],
    [6.025, 0.014 * brightness, 5.6],
  ].filter(([mult]) => f * mult < SR * 0.42);
  const attack = 0.006;
  const release = 0.08;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const atk = 1 - Math.exp(-t / attack);
    const rel = t > duration - release ? Math.max(0, (duration - t) / release) : 1;
    const baseEnv = atk * rel;
    let s = 0;
    for (let p = 0; p < partials.length; p++) {
      const [mult, a, dscale] = partials[p];
      s += a * Math.sin(2 * Math.PI * f * mult * t + p * 0.7) * Math.exp((-t * dscale) / decay);
    }
    // gentle low body warmth
    s += 0.3 * Math.sin(2 * Math.PI * f * 0.5 * t) * Math.exp(-t / (decay * 1.4));
    const v = s * baseEnv * amp;
    L[n0 + i] += v * gl;
    R[n0 + i] += v * gr;
  }
}

function addPad(L, R, start, midi, duration, amp, { pan = 0 } = {}) {
  const f = midiHz(midi);
  const n0 = Math.max(0, Math.floor(start * SR));
  const n = Math.min(L.length - n0, Math.floor(duration * SR));
  if (n <= 0) return;
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  const attack = Math.min(1.4, duration * 0.35);
  const release = Math.min(1.8, duration * 0.4);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = clamp(t / attack, 0, 1) * clamp((duration - t) / release, 0, 1);
    const swell = 0.82 + 0.18 * Math.sin(2 * Math.PI * 0.11 * t + midi);
    const s =
      Math.sin(2 * Math.PI * f * 0.9985 * t) +
      Math.sin(2 * Math.PI * f * 1.0015 * t + 1.1) +
      0.22 * Math.sin(2 * Math.PI * f * 2 * t + 0.4) +
      0.08 * Math.sin(2 * Math.PI * f * 3 * t + 0.9);
    const v = s * env * swell * amp * 0.25;
    L[n0 + i] += v * gl;
    R[n0 + i] += v * gr;
  }
}

function addBass(L, R, start, midi, duration, amp) {
  const f = midiHz(midi);
  const n0 = Math.max(0, Math.floor(start * SR));
  const n = Math.min(L.length - n0, Math.floor(duration * SR));
  if (n <= 0) return;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = (1 - Math.exp(-t / 0.03)) * Math.exp(-t / 3.6) * clamp((duration - t) / 0.25, 0, 1);
    const s = (Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(2 * Math.PI * f * 2 * t)) * env * amp;
    L[n0 + i] += s * 0.7;
    R[n0 + i] += s * 0.7;
  }
}

function addMusicBox(L, R, start, midi, amp, { pan = 0, decay = 1.35 } = {}) {
  const f = midiHz(midi);
  const dur = Math.min(4.2, decay * 4);
  const n0 = Math.max(0, Math.floor(start * SR));
  const n = Math.min(L.length - n0, Math.floor(dur * SR));
  if (n <= 0) return;
  const gl = Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = Math.sin(((pan + 1) * Math.PI) / 4);
  const partials = [
    [1, 1, 1],
    [2.756, 0.34, 2.2],
    [5.404, 0.13, 3.6],
    [8.933, 0.05, 5.2],
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = (1 - Math.exp(-t / 0.002)) * Math.exp(-t / decay) * clamp((dur - t) / 0.06, 0, 1);
    let s = 0;
    for (let p = 0; p < partials.length; p++) {
      const [mult, a, d] = partials[p];
      if (f * mult < SR * 0.45) s += a * Math.sin(2 * Math.PI * f * mult * t) * Math.exp((-t * (d - 1)) / decay);
    }
    const v = s * env * amp;
    L[n0 + i] += v * gl;
    R[n0 + i] += v * gr;
  }
}

/* ------------------------------------------------------------------ */
/*  Reverb (Schroeder comb + allpass network)                          */
/* ------------------------------------------------------------------ */

function reverbMono(input, delays, { feedback = 0.82, damp = 0.28, mix = 0.3 } = {}) {
  const N = input.length;
  let wet = new Float32Array(N);

  for (const dSec of delays) {
    const d = Math.floor(dSec * SR);
    const line = new Float32Array(d);
    let idx = 0;
    let store = 0;
    for (let n = 0; n < N; n++) {
      const x = input[n];
      const y = line[idx];
      store = y * (1 - damp) + store * damp;
      line[idx] = x + store * feedback;
      wet[n] += y;
      idx++;
      if (idx >= d) idx = 0;
    }
  }
  for (let n = 0; n < N; n++) wet[n] *= 0.25;

  // two allpass filters for diffusion
  for (const [dSec, g] of [
    [0.005, 0.7],
    [0.0017, 0.7],
  ]) {
    const d = Math.floor(dSec * SR);
    const line = new Float32Array(d);
    let idx = 0;
    const out = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      const bufOut = line[idx];
      const x = wet[n];
      const y = -g * x + bufOut;
      line[idx] = x + g * y;
      out[n] = y;
      idx++;
      if (idx >= d) idx = 0;
    }
    wet = out;
  }

  const out = new Float32Array(N);
  for (let n = 0; n < N; n++) out[n] = input[n] * (1 - mix) + wet[n] * mix * 2.2;
  return out;
}

/* ------------------------------------------------------------------ */
/*  Utilities                                                          */
/* ------------------------------------------------------------------ */

function makeRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finishTrack(L, R, targetDuration, { peak = 0.86 } = {}) {
  const N = Math.floor(targetDuration * SR);
  const l = L.subarray(0, N);
  const r = R.subarray(0, N);

  // gentle fade in / out
  const fadeIn = Math.floor(0.08 * SR);
  const fadeOut = Math.floor(3.2 * SR);
  for (let i = 0; i < fadeIn; i++) {
    const g = i / fadeIn;
    l[i] *= g;
    r[i] *= g;
  }
  for (let i = 0; i < fadeOut; i++) {
    const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / fadeOut);
    l[N - 1 - i] *= g;
    r[N - 1 - i] *= g;
  }

  // soft limiter + normalize
  let max = 0;
  for (let i = 0; i < N; i++) max = Math.max(max, Math.abs(l[i]), Math.abs(r[i]));
  const gain = peak / (max || 1);
  for (let i = 0; i < N; i++) {
    l[i] = Math.tanh(l[i] * gain * 1.15) * 0.94;
    r[i] = Math.tanh(r[i] * gain * 1.15) * 0.94;
  }
  return { L: l, R: r, seconds: N / SR };
}

function writeWav(file, L, R) {
  const N = L.length;
  const buffer = Buffer.alloc(44 + N * 4);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + N * 4, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buffer.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), 44 + i * 4);
    buffer.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buffer);
}

function encodeMp3(wavFile, mp3File, meta) {
  const args = ['-y', '-loglevel', 'error', '-i', wavFile];
  for (const [k, v] of Object.entries(meta)) args.push('-metadata', `${k}=${v}`);
  args.push('-codec:a', 'libmp3lame', '-b:a', '160k', '-ar', '44100', mp3File);
  execFileSync(ffmpegPath, args, { stdio: 'inherit' });
}

function barSeconds(bpm) {
  return (60 / bpm) * 4;
}

/* ------------------------------------------------------------------ */
/*  Track 1 — Slow Orbit (D major, 84 bpm, 16 bars)                    */
/* ------------------------------------------------------------------ */

function slowOrbit() {
  const bpm = 84;
  const bar = barSeconds(bpm);
  const beat = 60 / bpm;
  const bars = 16;
  const tail = 4.2;
  const total = bar * bars + tail;
  const L = new Float32Array(Math.ceil(total * SR));
  const R = new Float32Array(Math.ceil(total * SR));
  const rng = makeRng(1101);

  const chords = [
    { bass: 38, pad: [50, 57, 61, 64, 66], arp: [62, 66, 69, 73, 76, 73, 69, 66], top: [78, 76, 73] },
    { bass: 35, pad: [47, 54, 57, 61, 62, 64], arp: [59, 62, 66, 69, 73, 76, 73, 69], top: [78, 76, 74] },
    { bass: 31, pad: [43, 50, 54, 57, 59, 62], arp: [55, 59, 62, 66, 69, 74, 71, 66], top: [74, 71, 69] },
    { bass: 33, pad: [45, 52, 55, 59, 61, 66], arp: [57, 61, 64, 66, 69, 71, 69, 66], top: [73, 71, 69] },
  ];

  for (let b = 0; b < bars; b++) {
    const t0 = b * bar;
    const ch = chords[b % 4];
    // pad bed
    for (let p = 0; p < ch.pad.length; p++) {
      const pan = ((p / (ch.pad.length - 1)) * 2 - 1) * 0.65;
      addPad(L, R, t0, ch.pad[p], bar * 1.12, 0.11, { pan });
    }
    // bass
    addBass(L, R, t0, ch.bass, bar * 0.92, 0.13);
    addBass(L, R, t0 + bar * 0.62, ch.bass, bar * 0.35, 0.06);

    // arpeggio (eighth notes), sparse first bars, richer later
    const density = b < 4 ? 0.82 : 1;
    for (let e = 0; e < 8; e++) {
      if (e % 2 === 1 && rng() > density) continue;
      const midi = ch.arp[e];
      const vel = 0.14 + rng() * 0.055 + (e % 4 === 0 ? 0.035 : 0);
      const swing = (e % 2 === 1 ? 0.018 : 0) + (rng() - 0.5) * 0.012;
      addPiano(L, R, t0 + e * (beat / 2) + swing, midi, 2.9, vel, {
        pan: (rng() - 0.5) * 0.7,
        decay: 2.1 + rng() * 0.8,
        brightness: 0.85,
      });
    }

    // high melody enters second half
    if (b >= 8) {
      const notes = ch.top;
      const melodyPattern = [
        [0, notes[0], 1.6, 0.115],
        [2.0, notes[1], 1.4, 0.1],
        [3.0, notes[2], 2.2, 0.12],
      ];
      for (const [offset, midi, beats, vel] of melodyPattern) {
        addPiano(L, R, t0 + offset * beat + 0.01, midi, beats * beat + 1.4, vel, {
          pan: 0.15,
          decay: 2.4,
          brightness: 1.15,
        });
      }
    }

    // tiny chime sparkle near phrase ends
    if (b % 4 === 3) {
      addMusicBox(L, R, t0 + 3.5 * beat, ch.arp[4] + 12, 0.028, { pan: -0.3, decay: 1.4 });
      addMusicBox(L, R, t0 + 3.5 * beat + 0.18, ch.arp[5] + 12, 0.022, { pan: 0.3, decay: 1.3 });
    }
  }

  const wl = reverbMono(L, [0.0297, 0.0371, 0.0411, 0.0437], { mix: 0.32, feedback: 0.83 });
  const wr = reverbMono(R, [0.0308, 0.0383, 0.0423, 0.0451], { mix: 0.32, feedback: 0.83 });
  return finishTrack(wl, wr, total);
}

/* ------------------------------------------------------------------ */
/*  Track 2 — Velvet Moon (F major, 66 bpm, 12 bars)                   */
/* ------------------------------------------------------------------ */

function velvetMoon() {
  const bpm = 66;
  const bar = barSeconds(bpm);
  const beat = 60 / bpm;
  const bars = 12;
  const tail = 4.8;
  const total = bar * bars + tail;
  const L = new Float32Array(Math.ceil(total * SR));
  const R = new Float32Array(Math.ceil(total * SR));
  const rng = makeRng(2207);

  const chords = [
    { bass: 29, pad: [41, 48, 52, 55, 57, 60], arp: [53, 57, 60, 64, 67, 69, 72, 69], mel: [72, 76, 74] },
    { bass: 38, pad: [50, 57, 60, 64, 65], arp: [50, 57, 60, 62, 65, 69, 72, 76], mel: [77, 74, 72] },
    { bass: 34, pad: [46, 53, 57, 60, 62, 65], arp: [46, 53, 58, 62, 65, 69, 72, 69], mel: [74, 72, 69] },
    { bass: 36, pad: [48, 55, 62, 64, 67], arp: [48, 55, 60, 62, 64, 67, 72, 67], mel: [67, 69, 71] },
  ];

  for (let b = 0; b < bars; b++) {
    const t0 = b * bar;
    const ch = chords[b % 4];
    for (let p = 0; p < ch.pad.length; p++) {
      const pan = ((p / (ch.pad.length - 1)) * 2 - 1) * 0.7;
      addPad(L, R, t0, ch.pad[p], bar * 1.14, 0.12, { pan });
    }
    addBass(L, R, t0, ch.bass, bar * 0.95, 0.135);

    // slow broken chord — quarter + dotted rhythms
    const offsets = [0, 1, 1.5, 2.5, 3, 3.5];
    const picks = [0, 1, 2, 3, 4, 5, 6, 7];
    for (let i = 0; i < offsets.length; i++) {
      if (i === 2 && b < 4) continue;
      const midi = ch.arp[picks[(i + (b % 2)) % picks.length]];
      const vel = 0.145 + rng() * 0.045 + (i === 0 ? 0.03 : 0);
      addPiano(L, R, t0 + offsets[i] * beat + (rng() - 0.5) * 0.016, midi, 3.8, vel, {
        pan: (rng() - 0.5) * 0.8,
        decay: 2.6 + rng() * 0.8,
        brightness: 0.8,
      });
    }

    // tender top melody
    const mel = ch.mel;
    const base = [[0.5, mel[0], 2.6, 0.112], [2.75, mel[1], 1.6, 0.092], [3.35, mel[2], 2.6, 0.1]];
    if (b >= 2) {
      for (const [off, midi, beats, vel] of base) {
        addPiano(L, R, t0 + off * beat, midi, beats * beat + 1.5, vel, {
          pan: 0.2,
          decay: 2.6,
          brightness: 1.1,
        });
      }
    }

    if (b % 4 === 1 || b % 4 === 3) {
      addMusicBox(L, R, t0 + 3.0 * beat, ch.arp[5] + 12, 0.022, { pan: 0.4, decay: 1.7 });
    }
  }

  const wl = reverbMono(L, [0.0341, 0.0397, 0.0463, 0.0509], { mix: 0.36, feedback: 0.85 });
  const wr = reverbMono(R, [0.0353, 0.0411, 0.0479, 0.0527], { mix: 0.36, feedback: 0.85 });
  return finishTrack(wl, wr, total);
}

/* ------------------------------------------------------------------ */
/*  Track 3 — Paper Hearts (C major, 90 bpm, 16 bars)                  */
/* ------------------------------------------------------------------ */

function paperHearts() {
  const bpm = 90;
  const bar = barSeconds(bpm);
  const beat = 60 / bpm;
  const bars = 16;
  const tail = 3.8;
  const total = bar * bars + tail;
  const L = new Float32Array(Math.ceil(total * SR));
  const R = new Float32Array(Math.ceil(total * SR));
  const rng = makeRng(3301);

  const chords = [
    { bass: 36, pad: [48, 55, 59, 62, 64, 67], box: [72, 76, 79, 83], arp: [60, 64, 67, 71, 74, 76, 71, 67] },
    { bass: 33, pad: [45, 52, 55, 60, 64], box: [72, 76, 79, 84], arp: [57, 60, 64, 67, 72, 76, 72, 67] },
    { bass: 29, pad: [41, 53, 57, 60, 64, 67], box: [72, 77, 81, 84], arp: [53, 57, 60, 64, 67, 72, 69, 64] },
    { bass: 31, pad: [43, 50, 55, 59, 62, 64], box: [74, 79, 83, 86], arp: [55, 59, 62, 64, 69, 71, 74, 79] },
  ];

  for (let b = 0; b < bars; b++) {
    const t0 = b * bar;
    const ch = chords[b % 4];
    for (let p = 0; p < ch.pad.length; p++) {
      const pan = ((p / (ch.pad.length - 1)) * 2 - 1) * 0.6;
      addPad(L, R, t0, ch.pad[p], bar * 1.1, 0.095, { pan });
    }
    addBass(L, R, t0, ch.bass, bar * 0.85, 0.125);
    addBass(L, R, t0 + bar * 0.5, ch.bass, bar * 0.35, 0.065);

    // felt-piano skipping arpeggio
    for (let e = 0; e < 8; e++) {
      if (e === 3 && b % 2 === 1) continue;
      const vel = 0.125 + rng() * 0.045 + (e % 4 === 0 ? 0.03 : 0);
      addPiano(L, R, t0 + e * (beat / 2) + (rng() - 0.5) * 0.014, ch.arp[e], 2.5, vel, {
        pan: (rng() - 0.5) * 0.65,
        decay: 1.9 + rng() * 0.6,
        brightness: 0.95,
      });
    }

    // music box melody — simple, sweet motif
    const motif = [0, 1, 2, 1, 3, 2, 1, 2];
    for (let s = 0; s < 8; s++) {
      if (b < 4 && s % 2 === 1) continue;
      if (b >= 12 && s > 5) continue;
      const midi = ch.box[motif[(s + b) % motif.length]];
      const vel = 0.036 + rng() * 0.016 + (s === 0 ? 0.016 : 0);
      addMusicBox(L, R, t0 + s * (beat / 2) + (rng() - 0.5) * 0.01, midi, vel, {
        pan: (rng() - 0.5) * 1.1,
        decay: 1.2 + rng() * 0.7,
      });
    }

    // soft low chord accent at phrase starts
    if (b % 4 === 0) {
      addPiano(L, R, t0, ch.pad[0] + 12, 4.2, 0.09, { decay: 2.8, brightness: 0.7, pan: -0.1 });
      addPiano(L, R, t0 + 0.02, ch.pad[1] + 12, 4.2, 0.075, { decay: 2.8, brightness: 0.7, pan: 0.1 });
    }
  }

  const wl = reverbMono(L, [0.0293, 0.0349, 0.0407, 0.0449], { mix: 0.3, feedback: 0.82 });
  const wr = reverbMono(R, [0.0301, 0.0361, 0.0419, 0.0467], { mix: 0.3, feedback: 0.82 });
  return finishTrack(wl, wr, total);
}

/* ------------------------------------------------------------------ */
/*  Build                                                              */
/* ------------------------------------------------------------------ */

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alu-music-'));
const tracks = [
  {
    file: 'slow-orbit.mp3',
    title: 'Slow Orbit',
    render: slowOrbit,
  },
  {
    file: 'velvet-moon.mp3',
    title: 'Velvet Moon',
    render: velvetMoon,
  },
  {
    file: 'paper-hearts.mp3',
    title: 'Paper Hearts',
    render: paperHearts,
  },
];

console.log('Synthesizing original instrumentals…');
for (const track of tracks) {
  const started = Date.now();
  const { L, R, seconds } = track.render();
  const wav = path.join(tmp, track.file.replace('.mp3', '.wav'));
  writeWav(wav, L, R);
  encodeMp3(wav, path.join(OUT, track.file), {
    title: track.title,
    artist: 'For You',
    album: 'A Little Universe Called You',
    comment: 'Original instrumental synthesized for this birthday gift.',
  });
  console.log(`  ✓ ${track.file} — ${seconds.toFixed(1)}s (${((Date.now() - started) / 1000).toFixed(1)}s to synthesize)`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('Done. Music lives in /public/music.');
