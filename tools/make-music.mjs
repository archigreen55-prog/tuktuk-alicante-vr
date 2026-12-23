// The music of the game, made by this program alone: no recordings, no samples, no service, so nobody else has a right to it and it may play in a business.
// Plucked strings are Karplus-Strong loops (six strings of a guitar that stop each other), the rest is sines and noise; the notes are written below.
//   node tools/make-music.mjs [track]      -> assets/audio/music/<track>.m4a (needs ffmpeg); the same bytes of sound every time
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { SCORES } from './lib/scores.mjs';

const SR = 44100, TAU = Math.PI * 2, OUT = process.env.MUSIC_OUT || 'assets/audio/music', RATE = '80k', LUFS = -16;
let seed = 1; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, spread = (v) => (rnd() * 2 - 1) * v;
const hz = (n) => 440 * 2 ** ((n - 69) / 12), t60 = (s) => 10 ** (-3 / (s * SR));   // t60: the factor per sample that leaves a thousandth after s seconds
const NAMES = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const midi = (name) => { const m = /^([a-g])(#|b)?(\d)$/.exec(name); if (!m) throw new Error(`note ${name}`); return 12 * (+m[3] + 1) + NAMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };

// ---- filters -------------------------------------------------------------------------------------------------------------------------------------------------
function biquad(x, type, f, q = 0.707, db = 0) {
  const w = TAU * Math.min(f, SR * 0.49) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (db / 40), r = 2 * Math.sqrt(A) * al; let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') [b0, b1, b2, a0, a1, a2] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al];
  else if (type === 'hp') [b0, b1, b2, a0, a1, a2] = [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + al, -2 * c, 1 - al];
  else if (type === 'bp') [b0, b1, b2, a0, a1, a2] = [al, 0, -al, 1 + al, -2 * c, 1 - al];
  else if (type === 'peak') [b0, b1, b2, a0, a1, a2] = [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A];
  else [b0, b1, b2, a0, a1, a2] = [A * (A + 1 + (A - 1) * c + r), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - r), A + 1 - (A - 1) * c + r, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - r];   // a high shelf
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const noise = (n) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = rnd() * 2 - 1; return x; };
// how loud a sound is to the ear (ITU BS.1770: the weighting and the two gates), LUFS
function loudness(...ch) {
  const w = ch.map((x) => biquad(biquad(x, 'shelf', 1500, 0.707, 4), 'hp', 38, 0.5)), B = Math.round(0.1 * SR), n = Math.floor(w[0].length / B), p = new Float64Array(n);
  for (const x of w) for (let i = 0; i < n; i++) { let s = 0; for (let j = i * B; j < (i + 1) * B; j++) s += x[j] * x[j]; p[i] += s / B; }
  const four = []; for (let i = 0; i + 4 <= n; i++) four.push((p[i] + p[i + 1] + p[i + 2] + p[i + 3]) / 4); const lufs = (v) => -0.691 + 10 * Math.log10(v), mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
  const heard = four.filter((v) => v > 0 && lufs(v) > -70), gate = lufs(mean(heard)) - 10; return lufs(mean(heard.filter((v) => lufs(v) > gate)) || 1e-9);
}

// ---- strings -------------------------------------------------------------------------------------------------------------------------------------------------
// One string: hits = [{ t, n, v, ring, soft }] in time order (n: the note, or null = a hand stops it). A new hit stops what the string was sounding, as a finger does.
function string(out, hits, { dull = 0.3, ring = 2.6, at = 0.18, hard = 0.5, nail = 0.5 }) {
  const L = 4096, buf = new Float32Array(L), ex = new Float32Array(L); let w = 0, N = 100, C = 0, ax = 0, ay = 0, lp = 0, g = 0, s = dull, left = 0, k = 0;
  for (let h = 0; h < hits.length; h++) {
    const H = hits[h], i0 = Math.round(H.t * SR), i1 = Math.min(out.length, h + 1 < hits.length ? Math.round(hits[h + 1].t * SR) : out.length); if (i0 >= out.length) break;
    if (H.n == null) g *= t60(H.ring || 0.07) ** N;
    else {
      const f = hz(H.n), P = SR / f, T = (H.ring || ring) * (110 / f) ** 0.22; s = Math.min(0.5, dull + (H.soft || 0)); const D = P - s; N = Math.floor(D - 0.3); C = (1 - (D - N)) / (1 + (D - N)); g = t60(T) ** P;
      for (let i = 0; i < L; i++) buf[i] *= 0.12; ax *= 0.12; ay *= 0.12; lp *= 0.12;
      // the finger: a rounded push and a little noise, softer when played quietly; the place where the string is plucked takes some overtones away
      const m = Math.min(L - 1, Math.round(P)), b = Math.min(0.92, 0.2 + hard * (0.35 + 0.65 * H.v)), c = Math.max(1, Math.round(m * at)), raw = new Float32Array(m); let y = 0, y2 = 0, e = 0;
      for (let i = 0; i < m; i++) { const u = (i < c ? i / c : (m - i) / (m - c)) - 0.5; y += b * ((nail * (rnd() * 2 - 1) + (i < c ? 1 : -c / (m - c)) * 0.6 + 0.25 * u) - y); y2 += b * (y - y2); raw[i] = y2; }
      ex.fill(0); for (let i = 0; i < m; i++) { ex[i] = raw[i] - 0.72 * raw[(i - c + m) % m]; e += ex[i] * ex[i]; } const q = H.v * (m / 160) ** 0.12 * Math.sqrt(m / (e || 1)) * 0.09; for (let i = 0; i < m; i++) ex[i] *= q; left = m; k = 0;
    }
    for (let i = i0; i < i1; i++) {
      const r = buf[(w - N) & (L - 1)], a = C * r + ax - C * ay; ax = r; ay = a; const v = g * ((1 - s) * a + s * lp) + (k < left ? ex[k++] : 0); lp = a; buf[w & (L - 1)] = v; w++; out[i] += v;
    }
  }
}
const BODY = [[101, 9, 0.9], [204, 12, 0.75], [268, 9, 0.35], [415, 10, 0.32], [690, 7, 0.22], [1180, 5, 0.16]];   // the air and the top of a guitar's body: Hz, sharpness, share
function body(x, dry = 0.72) { const y = new Float32Array(x.length); for (const [f, q, a] of BODY) { const b = biquad(x, 'bp', f, q); for (let i = 0; i < y.length; i++) y[i] += a * b[i]; } for (let i = 0; i < y.length; i++) y[i] += dry * x[i]; return biquad(biquad(biquad(y, 'hp', 78), 'peak', 330, 0.7, 3.5), 'peak', 1900, 0.8, -2.5); }

// a guitar: notes = [{ t, str, n, v, ring, soft }] on any of six strings, taps = [{ t, v }] the hand on the strings and the wood
function guitar(len, notes, taps = [], o = {}) {
  const x = new Float32Array(len); for (let k = 0; k < 6; k++) string(x, notes.filter((h) => h.str === k).sort((a, b) => a.t - b.t), o); const y = body(x);
  for (const h of taps) { const n = Math.round(0.07 * SR), z = biquad(noise(n), 'bp', 2300 + spread(300), 0.9), i0 = Math.round(h.t * SR); for (let i = 0; i < n && i0 + i < len; i++) y[i0 + i] += h.v * (z[i] * 0.5 * Math.exp(-i / (0.011 * SR)) + 0.22 * Math.sin(TAU * 118 * i / SR) * Math.exp(-i / (0.022 * SR))); }
  return y;
}

// ---- the other players ----------------------------------------------------------------------------------------------------------------------------------------
const put = (x, s, t, v) => { const i0 = Math.round(t * SR); for (let i = 0; i < s.length && i0 + i < x.length; i++) x[i0 + i] += s[i] * v; };
const shape = (n, f) => { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = f(i / SR, i); return x; };
// cajon: hits = [{ t, v, k: 'low' | 'slap' }]
function cajon(len, hits) {
  const x = new Float32Array(len);
  for (const h of hits) {
    if (h.k === 'low') { const n = Math.round(0.3 * SR), z = biquad(noise(n), 'lp', 520), f0 = 74 + spread(2); let ph = 0; put(x, shape(n, (t, i) => { ph += TAU * (f0 + 62 * Math.exp(-t * 55)) / SR; return Math.sin(ph) * Math.exp(-t * 17) + z[i] * 0.9 * Math.exp(-t * 60); }), h.t, h.v); }
    else { const n = Math.round(0.16 * SR), a = biquad(noise(n), 'bp', 1900 + spread(200), 0.8), b = biquad(noise(n), 'hp', 5200); put(x, shape(n, (t, i) => a[i] * 1.1 * Math.exp(-t * 62) + b[i] * 0.42 * Math.exp(-t * 38) + 0.35 * Math.sin(TAU * 228 * t) * Math.exp(-t * 50)), h.t, h.v * 0.8); }
  }
  return x;
}
// clapping hands: three people who never clap at the same instant; v above 0.6 = open hands, below = cupped
function palmas(len, hits) {
  const L = new Float32Array(len), R = new Float32Array(len), who = [[1250, -0.6, 0], [1620, 0.15, 0.004], [1040, 0.7, -0.003]];
  for (const h of hits) for (const [f, pan, late] of who) {
    const n = Math.round(0.09 * SR), open = h.v > 0.6, a = biquad(noise(n), 'bp', f * (open ? 1.25 : 0.8) * (1 + spread(0.05)), open ? 1.3 : 1.8), b = biquad(noise(n), 'hp', 3800), d = 0.0035 + rnd() * 0.004;
    const s = shape(n, (t, i) => (a[i] * 1.5 + b[i] * (open ? 0.3 : 0.08)) * (Math.exp(-t * 150) + (t > d ? 0.8 * Math.exp(-(t - d) * 85) : 0))), t = h.t + late + spread(0.006); put(L, s, t, h.v * Math.sqrt((1 - pan) / 2)); put(R, s, t, h.v * Math.sqrt((1 + pan) / 2));
  }
  return [L, R];
}
const castanets = (len, hits) => { const x = new Float32Array(len); for (const h of hits) { const f = (h.k ? 1 : 0.86) * (1 + spread(0.015)); put(x, shape(Math.round(0.06 * SR), (t) => Math.sin(TAU * 2350 * f * t) * Math.exp(-t * 130) + 0.7 * Math.sin(TAU * 3620 * f * t + 1) * Math.exp(-t * 170) + 0.35 * Math.sin(TAU * 5400 * f * t) * Math.exp(-t * 260)), h.t, h.v); } return x; };
const shaker = (len, hits) => { const x = new Float32Array(len), z = biquad(biquad(noise(SR), 'hp', 5200), 'lp', 11000); for (const h of hits) { const o = Math.floor(rnd() * SR * 0.8), n = Math.round(0.085 * SR); put(x, shape(n, (t, i) => z[o + i] * (t < 0.018 ? (t / 0.018) ** 2 : Math.exp(-(t - 0.018) * 58))), h.t, h.v); } return x; };
// a bass whose overtones are heard even on a phone's loudspeaker
function bass(len, notes) { const x = new Float32Array(len); string(x, notes.map((h) => ({ ...h, str: 0 })), { dull: 0.42, ring: 1.5, at: 0.3, hard: 0.35 }); const y = biquad(x, 'lp', 1500), z = new Float32Array(len); for (let i = 0; i < len; i++) z[i] = Math.tanh(y[i] * 2.6); return biquad(biquad(z, 'lp', 1700), 'hp', 58, 0.6); }
// a tune blown or whistled: notes = [{ t, d, n, v }]
function whistle(len, notes) {
  const x = new Float32Array(len), z = noise(len); let ph = 0, from = null, y1 = 0, y2 = 0;
  for (const h of notes) {
    const i0 = Math.round(h.t * SR), n = Math.round((h.d + 0.05) * SR), f1 = hz(h.n), f0 = from && h.t - from.end < 0.06 ? hz(from.n) : f1 * 0.97;
    for (let i = 0; i < n && i0 + i < len; i++) {
      const t = i / SR, vib = 1 + 0.0045 * Math.sin(TAU * 5.3 * t) * Math.min(1, Math.max(0, (t - 0.22) / 0.3)), f = (f1 + (f0 - f1) * Math.exp(-t * 45)) * vib, e = Math.min(1, t / 0.035) * Math.min(1, Math.max(0, (h.d + 0.05 - t) / 0.06)) * (0.86 + 0.14 * Math.exp(-t * 4)); ph += TAU * f / SR;
      const w = TAU * f / SR, r = 0.985, b = (1 - r) * z[i0 + i] + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = b;   // breath around the note
      x[i0 + i] += h.v * e * (Math.sin(ph) + 0.05 * Math.sin(2 * ph) + 0.012 * Math.sin(3 * ph) + b * 0.42 + z[i0 + i] * 0.006);
    }
    from = { n: h.n, end: h.t + h.d };
  }
  return x;
}
// brass by frequency modulation: the louder, the brighter
function brass(len, notes, cents = 0) {
  const x = new Float32Array(len);
  for (const h of notes) {
    const i0 = Math.round((h.t + spread(0.004)) * SR), d = h.d * 0.94, n = Math.round((d + 0.09) * SR), f = hz(h.n + cents / 100); let ph = 0;
    for (let i = 0; i < n && i0 + i < len; i++) {
      const t = i / SR, a = Math.min(1, t / 0.032) * (0.74 + 0.26 * Math.exp(-t * 7)) * (t > d ? Math.max(0, 1 - (t - d) / 0.09) : 1), vib = 1 + 0.005 * Math.sin(TAU * 5.4 * t) * Math.min(1, Math.max(0, (t - 0.25) / 0.25));
      ph += TAU * f * vib * (1 - 0.018 * Math.exp(-t * 60)) / SR; x[i0 + i] += h.v * a * Math.sin(ph + (0.5 + 2.5 * a * a * (0.55 + 0.45 * h.v)) * Math.sin(ph));
    }
  }
  return biquad(biquad(x, 'lp', 4200), 'peak', 650, 0.8, 2);
}
// a quiet bed of strings: chords = [{ t, d, notes }]
function bed(len, chords, side) {
  const x = new Float32Array(len);
  for (const c of chords) for (const n of c.notes) for (const det of [-0.07, 0.02, 0.08]) {
    const f = hz(n + det * side), i0 = Math.round(c.t * SR), m = Math.round((c.d + 0.5) * SR); let p = rnd();
    for (let i = 0; i < m && i0 + i < len; i++) { const t = i / SR; p += f / SR; p -= Math.floor(p); x[i0 + i] += (2 * p - 1) * Math.min(1, t / 0.35) * (t > c.d ? Math.max(0, 1 - (t - c.d) / 0.5) : 1); }
  }
  return biquad(biquad(x, 'lp', 1150), 'lp', 1700);
}

// ---- the room and the desk ------------------------------------------------------------------------------------------------------------------------------------
function room(x, seconds = 1.1) {   // eight delay lines that feed each other
  const D = [1423, 1601, 1867, 2053, 2251, 2399, 2617, 2797], B = D.map(() => new Float32Array(4096)), lo = new Float64Array(8), g = D.map((d) => t60(seconds) ** d), L = new Float32Array(x.length), R = new Float32Array(x.length), pre = Math.round(0.014 * SR), v = new Float64Array(8);
  for (let i = 0; i < x.length; i++) {
    let sum = 0; for (let k = 0; k < 8; k++) { const r = B[k][(i - D[k]) & 4095]; lo[k] += 0.42 * (r - lo[k]); v[k] = lo[k] * g[k]; sum += v[k]; }
    const inp = i >= pre ? x[i - pre] : 0; sum *= 0.25; for (let k = 0; k < 8; k++) B[k][i & 4095] = v[k] - sum + inp * (k & 1 ? -1 : 1);
    L[i] = v[0] - v[2] + v[4] - v[6]; R[i] = v[1] - v[3] + v[5] - v[7];
  }
  return [biquad(L, 'hp', 220), biquad(R, 'hp', 220)];
}
class Desk {
  constructor(len) { this.len = len; this.L = new Float32Array(len); this.R = new Float32Array(len); this.send = new Float32Array(len); }
  // level: how loud this player is in the mix (LUFS), whatever the sound came out like; pan -1 … 1; wet: the share that goes into the room
  add(s, level, pan = 0, wet = 0.15) {
    const [a, b] = Array.isArray(s) ? s : [s, s], one = !Array.isArray(s), top = 10 ** ((level + 13) / 20), k = 10 ** ((level - loudness(...(one ? [a] : [a, b]))) / 20), l = one ? Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2 : 1, r = one ? Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2 : 1;
    for (let i = 0; i < this.len; i++) { const x = top * Math.tanh(a[i] * k / top), y = one ? x : top * Math.tanh(b[i] * k / top); this.L[i] += x * l; this.R[i] += y * r; this.send[i] += (x + y) * 0.5 * wet; }   // nobody jumps out of the mix
  }
  master() {
    const [a, b] = room(this.send), L = biquad(this.L, 'hp', 50), R = biquad(this.R, 'hp', 50); for (let i = 0; i < this.len; i++) { L[i] += a[i] * 0.5; R[i] += b[i] * 0.5; }
    const k = 10 ** ((LUFS - loudness(L, R)) / 20), top = 0.8, ahead = Math.round(0.004 * SR); let g = 1; const need = new Float32Array(this.len + ahead).fill(1);
    for (let i = 0; i < this.len; i++) { L[i] *= k; R[i] *= k; const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (p > top) need[i] = top / p; }
    // the peaks are turned down a moment before they come and let go slowly
    const out = [new Float32Array(this.len), new Float32Array(this.len)]; let hold = 0;
    for (let i = 0; i < this.len; i++) { const m = need[i + ahead]; if (m < g) { hold = m; } if (hold && g > hold) g = Math.max(hold, g - (1 - hold) / ahead * 1.6); else { hold = 0; g += (1 - g) * 0.00025; } const c = Math.min(g, need[i]); out[0][i] = L[i] * c; out[1][i] = R[i] * c; }
    return out;
  }
}

const TOOLS = { SR, midi, rnd, spread, guitar, bass, cajon, palmas, castanets, shaker, whistle, brass, bed, Desk };
function save([L, R], file) {
  const b = Buffer.alloc(L.length * 4); for (let i = 0; i < L.length; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), i * 4 + 2); }
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(SR), '-ac', '2', '-i', 'pipe:0', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-c:a', 'aac', '-b:a', RATE, '-movflags', '+faststart', file], { input: b, maxBuffer: 1e8 }); if (r.status !== 0) throw new Error(String(r.stderr));
  if (process.env.WAV) spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(SR), '-ac', '2', '-i', 'pipe:0', file.replace(/m4a$/, 'wav')], { input: b, maxBuffer: 1e8 });
}
if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  for (const [name, play] of Object.entries(SCORES)) if (!process.argv[2] || process.argv[2] === name) { seed = 20261223; const t = Date.now(), desk = play(TOOLS), out = desk.master(); save(out, `${OUT}/${name}.m4a`); console.log(name, (out[0].length / SR).toFixed(1), 's of music,', loudness(...out).toFixed(1), 'LUFS,', Date.now() - t, 'ms'); }
}
