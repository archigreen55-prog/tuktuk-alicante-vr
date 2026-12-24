// The soft sounds of the ride (0.87.0; the owner on 24.12.2026 about the console beeps of 0.19.1: "such primitive poking, I would take them away and put something more
// fun there"): a Spanish guitar and castanets, made by code. Plucked strings (Karplus-Strong with the body of a guitar), a small street echo; no recordings, no licences (CC0).
//   node tools/make-guitar-sounds.mjs          writes assets/audio/sfx/*.m4a, the slots of assets/audio/manifest.json and the lines of CREDITS.md; needs ffmpeg
//   node tools/make-guitar-sounds.mjs <dir>    only the .wav files, into a folder of its own (to listen to them)
// coin: a row of coins on the road is one strum, and the next row the next chord of the Andalusian cadence (Am G F E): src/audio/coinTune.js. tap: a thing is chosen.
// gate.ok, gate.good, gate.exact, combo: small, good, very good, a whole group. fare.no: the passengers walk away.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { makeSfx } from './lib/audio-ff.mjs';

const SR = 44100, OUT = 'assets/audio', NAME = 'Гітара й кастаньєти';
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const secs = (s) => Math.round(s * SR), hz = (n) => 440 * 2 ** ((n - 69) / 12);   // a MIDI note -> Hz

// a string: the plucked shape runs round a delay line and loses its high tones first. vel 0..1 (how hard: also how bright), ring: s until it is silent, at: where it is plucked, damp: a hand lies on it
function pluck(note, { vel = 0.7, ring = 1.6, at = 0.16, len = 1.2, damp = false } = {}) {
  const f = hz(note), out = new Float32Array(secs(len)), N = Math.max(4, Math.floor(SR / f - 0.5)), frac = SR / f - 0.5 - N, line = new Float32Array(N); let a = 0, dc = 0;
  const soft = 1 - Math.exp(-2 * Math.PI * (900 + 3600 * vel) / SR); let lp = 0, lp2 = 0;
  for (let i = 0; i < N * 3; i++) { const k = i % N; lp += soft * ((k < N * at ? 1 / at : -1 / (1 - at)) * 0.16 + (rnd() * 2 - 1) * 0.5 - lp); lp2 += soft * (lp - lp2); if (i >= N * 2) line[k] = lp2; }   // the corner of the string and a little of the nail
  for (const v of line) dc += v / N; for (let i = 0; i < N; i++) line[i] -= dc;
  const loss = 10 ** (-3 / (f * (damp ? 0.09 : ring))), g = (1 - frac) / (1 + frac); let last = 0, x1 = 0, y1 = 0;
  for (let i = 0; i < out.length; i++) {
    const v = line[a], s = 0.5 * (v + last) * loss; last = v; const y = g * s + x1 - g * y1; x1 = s; y1 = y; line[a] = y; a = (a + 1) % N; out[i] = v * vel * Math.min(1, i / 130);   // the average of two is half a sample, the all-pass the rest of the pitch; the finger leaves the string in 3 ms
  }
  return out;
}
// a ringing filter: the wood of the body, the hollow of a castanet
function ringing(x, f, q, amp) { const w = 2 * Math.PI * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, out = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const y = b * (x[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; out[i] = y * amp; } return out; }
const put = (to, x, s = 0, amp = 1) => { const o = secs(s); for (let i = 0; i < x.length && i + o < to.length; i++) to[i + o] += x[i] * amp; return to; };
const body = (x) => { const out = x.slice(); for (const [f, q, a] of [[204, 5, 0.9], [396, 6, 0.7], [745, 5, 0.45], [1350, 4, 0.25]]) put(out, ringing(x, f, q, a)); return out; };
// a castanet: two shells of hard wood
function clack(vel = 1, pitch = 1) { const n = secs(0.09), hit = new Float32Array(n); for (let i = 0; i < 40; i++) hit[i] = (rnd() * 2 - 1) * (1 - i / 40); const out = new Float32Array(n); for (const [f, q, a] of [[1180, 14, 1], [1890, 16, 0.9], [2740, 18, 0.55], [3900, 14, 0.25]]) put(out, ringing(hit, f * pitch, q, a * vel * 60)); return out; }
// a small echo between the houses (four combs and two all-passes)
function street(x, { wet = 0.16, tail = 0.5 } = {}) {
  const n = x.length, sum = new Float32Array(n); for (const d of [0.0297, 0.0371, 0.0411, 0.0437]) { const N = secs(d), b = new Float32Array(N), g = 10 ** (-3 * d / tail); let k = 0, lp = 0; for (let i = 0; i < n; i++) { const v = b[k]; lp += 0.45 * (v - lp); b[k] = x[i] + lp * g; k = (k + 1) % N; sum[i] += v / 4; } }
  for (const [d, g] of [[0.005, 0.7], [0.0017, 0.7]]) { const N = secs(d), b = new Float32Array(N); let k = 0; for (let i = 0; i < n; i++) { const v = b[k], y = v - g * sum[i]; b[k] = sum[i] + g * y; k = (k + 1) % N; sum[i] = y; } }
  return x.map((v, i) => v * (1 - wet * 0.5) + sum[i] * wet * 2);
}
// the strings one after another; up: from the thin one
function strum(notes, { len = 1.3, step = 0.017, vel = 0.62, ring = 1.5, up = false } = {}) { const out = new Float32Array(secs(len)); (up ? [...notes].reverse() : notes).forEach((n, i) => put(out, pluck(n, { vel: vel * (0.88 + rnd() * 0.2), ring, len, at: 0.13 + rnd() * 0.05 }), i * step * (0.85 + rnd() * 0.3))); return out; }
const mix = (len, ...parts) => { const out = new Float32Array(secs(len)); for (const [x, s = 0, amp = 1] of parts) put(out, x, s, amp); return out; };
const cut = (x, s) => { const n = secs(s), f = secs(0.12), out = x.slice(0, n); for (let i = 0; i < f; i++) out[n - 1 - i] *= i / f; return out; };
function level(x, peak) { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return x.map((v) => v * peak / (m || 1)); }

// Am G F E, high on the neck, where the small speaker of a phone can sing it
const CHORDS = { am: [60, 64, 69, 72], g: [59, 62, 67, 71], f: [57, 60, 65, 69], e: [56, 59, 64, 68] };
const guitar = (x, wet) => street(body(x), { wet });
const S = {
  'coin-1': () => cut(guitar(strum(CHORDS.am)), 1.1), 'coin-2': () => cut(guitar(strum(CHORDS.g, { up: true })), 1.1), 'coin-3': () => cut(guitar(strum(CHORDS.f)), 1.1), 'coin-4': () => cut(guitar(strum(CHORDS.e, { ring: 1.9 })), 1.2),
  // a finger on a damped string
  tap: () => cut(guitar(mix(0.3, [pluck(64, { vel: 0.55, damp: true, len: 0.25 })], [clack(0.12, 0.8)]), 0.08), 0.22),
  'gate-ok': () => cut(guitar(mix(0.7, [pluck(69, { vel: 0.7, ring: 0.9, len: 0.7 })], [clack(0.3)])), 0.5),
  'gate-good': () => cut(guitar(mix(0.9, [pluck(69, { vel: 0.7, ring: 0.9, len: 0.8 })], [pluck(76, { vel: 0.8, ring: 1.1, len: 0.75 }), 0.1], [clack(0.32)], [clack(0.42, 1.06), 0.1])), 0.75),
  // A major, and the castanets run into it
  'gate-exact': () => cut(guitar(mix(1.4, ...[0, 0.052, 0.104, 0.156].map((s, i) => [clack(0.22 + i * 0.07, i % 2 ? 1.07 : 1), s]), [strum([61, 64, 69, 73, 76], { vel: 0.8, ring: 1.4, len: 1.2, step: 0.012 }), 0.2])), 1.25),
  combo: () => cut(guitar(mix(1.6, ...[57, 61, 64, 69].map((n, i) => [pluck(n, { vel: 0.72, ring: 1, len: 0.9 }), i * 0.075]), [strum([61, 64, 69, 73, 76], { vel: 0.85, ring: 1.6, len: 1.25, step: 0.011 }), 0.3], [clack(0.4), 0.3], [clack(0.3, 1.07), 0.42], [clack(0.42), 0.54])), 1.5),
  'fare-no': () => cut(guitar(mix(1, [pluck(65, { vel: 0.6, ring: 0.8, len: 0.7 })], [pluck(62, { vel: 0.5, ring: 0.9, len: 0.7 }), 0.17])), 0.8),
};
const PEAK = 0.8, FILES = { coin: ['coin-1', 'coin-2', 'coin-3', 'coin-4'], tap: ['tap'], 'gate.ok': ['gate-ok'], 'gate.good': ['gate-good'], 'gate.exact': ['gate-exact'], combo: ['combo'], 'fare.no': ['fare-no'] };
const GAIN = { coin: 0.32, tap: 0.55, 'gate.ok': 0.8, 'gate.good': 0.9, 'gate.exact': 1, combo: 0.9, 'fare.no': 0.6 };   // the level of a slot in the game (manifest.gain): a strum of coins stands 11 dB over the engine at 35 km/h, the beep it replaces stood 16 to 25 dB over it

function wav(x) { const n = x.length, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); return b; }

const only = process.argv[2], dir = only || path.join(OUT, '_guitar'); await mkdir(dir, { recursive: true });
for (const [name, make] of Object.entries(S)) { seed = 7 + name.length * 104729 + name.charCodeAt(name.length - 1); const x = level(make(), PEAK); await writeFile(`${dir}/${name}.wav`, wav(x)); console.log(name.padEnd(12), (x.length / SR).toFixed(2), 's'); }
if (!only) {
  const file = `${OUT}/manifest.json`, m = JSON.parse(await readFile(file, 'utf8'));
  for (const [slot, names] of Object.entries(FILES)) { m.sfx[slot] = []; m.gain[slot] = GAIN[slot]; for (const n of names) { const rel = `sfx/${n}${/\d$/.test(n) ? '' : '-1'}.m4a`; await makeSfx(`${dir}/${n}.wav`, `${OUT}/${rel}`, { norm: false }); m.sfx[slot].push(rel); } }
  const line = `«${NAME}»: згенеровано кодом (tools/make-guitar-sounds.mjs), CC0`; if (!m.credits.includes(line)) m.credits.push(line); await writeFile(file, JSON.stringify(m, null, 2) + '\n');
  const cf = `${OUT}/CREDITS.md`, md = await readFile(cf, 'utf8'); if (!md.includes(line)) await writeFile(cf, md.replace(/\s*$/, `\n- ${line}\n`)); await rm(dir, { recursive: true }); console.log('manifest.json, CREDITS.md');
}
