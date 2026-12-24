// The great fig trees of Alicante (Ficus macrophylla with buttresses and hanging roots, Ficus microcarpa with a dense round crown), each one at its place
// and with its measured height and crown (OpenStreetMap, from the list of protected trees). Drawn after open photos of the Parque de Canalejas.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { sculpt } from './sculpt.js';

// [x, z, 'big' | 'round', height, crown (m), girth (m)]
export const FIGS = [
  [-72.1, 498.3, 'big', 20.8, 36, 11.6], [-87.4, 544.9, 'big', 20, 27, 7.9], [-100.2, 537.6, 'big', 20, 28, 6.3], [-110.6, 553.3, 'big', 20, 31, 7], [-75.9, 525.2, 'round', 18, 25, 3.75], [-97.8, 559.6, 'round', 20, 24, 3.1], [-104, 572.5, 'round', 21, 24, 3.1],
  [-111, 582.5, 'round', 20, 22, 2.1], [-115.9, 589.5, 'round', 21, 24, 3.1], [-131.4, 581.7, 'round', 14, 20, 2.1], [-146.1, 607.3, 'round', 18, 28, 2.3], [-138.6, 626.7, 'round', 15, 22, 2.2], [-156.5, 623, 'round', 13, 19, 1.7],   // Parque de Canalejas
  [83.8, 289.1, 'big', 24, 31, 10.3], [64.7, 244.1, 'big', 19, 32, 6.4], [98.5, 236.9, 'big', 22, 31, 7.6],   // Plaza de Gabriel Miró
  [213.5, 175.6, 'big', 13, 16, 6.4], [230.5, 166.1, 'big', 13, 16, 7], [224.8, 153.6, 'big', 14, 18, 3.9], [205.8, 162.1, 'big', 18, 21, 6.3],   // Portal de Elche
  [-768.9, 229.3, 'big', 20, 23, 6.7], [-778.4, 172.1, 'big', 26, 28, 6.9], [-772.5, 176.2, 'big', 20, 22, 6.5], [334.7, -849.8, 'round', 13, 22, 2.1], [683.8, -44.2, 'round', 16, 26, 2.8], [667, -52.6, 'round', 13, 21, 2.7],
  // behind the fence of the Provincial Palace, sizes by eye
  [-573.6, 23.7, 'round', 9.5, 11, 3.2],
  [-564.1, 19.2, 'round', 8.5, 9, 3.2],
  [-541.4, 8.7, 'round', 8.5, 9, 3.2],
  [-531.9, 4.3, 'round', 9.5, 11, 3.2],
  [848.5, -853.5, 'round', 11, 17, 2.6], [806.5, -889.5, 'round', 11, 17, 2.6], [813, -859, 'round', 10, 15, 2.4],   // the square of the MARQ (by photos, placed by eye)
];
export const nearFig = (x, z, d) => FIGS.some((t) => Math.hypot(x - t[0], z - t[1]) < d);

// a tree of 20 m with a crown of 30 m (big) or 24 m (round); level 0 close by, 1 from afar
export function figGeometry(kind, level, low) {
  const big = kind === 'big', R = big ? 15 : 12, top = 20, r = (i) => rand(i * 1.37 + (big ? 11 : 47)), P = [], N = [], U = [], C = [], I = [];
  const tube = (a, b, ra, rb, seg, bend = 0, dark = 1) => {   // a tapering limb that sags or rises in the middle
    const n = level ? 1 : Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2.2)), k0 = P.length / 3, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t = d.map((v) => v / l), s = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]], ul = Math.hypot(...u), e = u.map((v) => v / ul), f = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= seg; j++) { const q = i / n, w = j / seg * 6.2832, c = Math.cos(w), h = Math.sin(w), m = [0, 1, 2].map((o) => e[o] * c + f[o] * h), rr = ra + (rb - ra) * q; P.push(a[0] + d[0] * q + m[0] * rr, a[1] + d[1] * q + m[1] * rr + bend * 4 * q * (1 - q), a[2] + d[2] * q + m[2] * rr); N.push(...m); U.push(j / seg * Math.max(1, Math.round(ra * 4)), q * l / 2.2); const v = (0.72 + 0.28 * Math.max(0, m[1])) * dark; C.push(v, v * 0.97, v * 0.92); }
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const k = k0 + i * (seg + 1) + j; I.push(k, k + seg + 1, k + 1, k + 1, k + seg + 1, k + seg + 2); }
  };
  // ---- the trunk: melted stems with buttresses that run out over the ground
  const g0 = big ? 1.15 : 0.6, base = big ? 7.6 : 6.6, dome = (q) => base + (top - 1.2 - base) * Math.pow(Math.max(0, 1 - q * q), 0.5);
  if (!level) {
    const L = [[0, -0.4, 0, g0 * 0.85, 0, 4.4, 0, g0 * 0.8, 0.3]], n = big ? 9 : 6;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + r(i) * 0.5, o = g0 * (1.0 + 0.4 * r(i + 20)), e = g0 * (2.3 + 1.5 * r(i + 40)); L.push([Math.cos(a) * o, -0.2, Math.sin(a) * o, g0 * 0.36, Math.cos(a + 0.3) * o * 0.8, 3.4 + r(i + 60), Math.sin(a + 0.3) * o * 0.8, g0 * 0.27, 0.12], [Math.cos(a) * o, 0.75, Math.sin(a) * o, g0 * 0.3, Math.cos(a + 0.15) * e, -0.12, Math.sin(a + 0.15) * e, g0 * 0.12, 0.25]); }
    const m = sculpt(L, low ? 0.27 : 0.19), k0 = P.length / 3; P.push(...m.p); N.push(...m.n); for (let i = 0; i < m.p.length; i += 3) { U.push(Math.atan2(m.p[i + 2], m.p[i]) * g0 * 0.9, m.p[i + 1] / 2.2); const v = m.shade[i / 3] * (0.75 + 0.25 * Math.min(1, m.p[i + 1] / 2)); C.push(v, v * 0.96, v * 0.9); } for (const i of m.i) I.push(i + k0);
  } else tube([0, -0.3, 0], [0, 4.6, 0], g0 * 1.5, g0 * 0.85, 7);
  // ---- limbs, branches and what hangs from them
  const tips = [], nl = big ? 8 : 7;
  for (let i = 0; i < nl; i++) {
    const a = i / nl * 6.2832 + r(i + 80) * 0.6, out = R * (0.42 + 0.2 * r(i + 90)), y = big ? 8.2 + 4.5 * r(i + 100) : 9.5 + 4 * r(i + 100), s = [Math.cos(a) * g0 * 0.5, 3.2 + r(i + 110) * 1.3, Math.sin(a) * g0 * 0.5], e = [Math.cos(a) * out, y, Math.sin(a) * out];
    tube(s, e, g0 * 0.42, g0 * 0.2, level ? 4 : low ? 6 : 8, 0.7); if (level) continue;
    for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.55 + (r(i * 7 + j) - 0.5) * 0.3, o = out + R * (0.24 + 0.14 * r(i * 9 + j)), t = [Math.cos(b) * o, Math.min(y + (j === 1 ? 3.6 : 1.2) + r(i * 5 + j) * 1.6, dome(o / R) - 1.6), Math.sin(b) * o]; tube(e, t, g0 * 0.19, 0.05, low ? 4 : 5, 0.4); tips.push(t); }
    const hang = big ? 3 : 2; for (let j = 0; j < hang; j++) { const q = 0.35 + 0.5 * r(i * 11 + j), x = s[0] + (e[0] - s[0]) * q, z = s[2] + (e[2] - s[2]) * q, h = s[1] + (e[1] - s[1]) * q + 2.8 * q * (1 - q), down = r(i * 13 + j) < 0.45 ? -0.1 : h * (0.25 + 0.3 * r(i * 17 + j)); tube([x, down, z], [x, h, z], down < 0 ? 0.13 : 0.03, 0.05, 4, 0, 0.85); if (big) tube([x + 0.12, h * 0.45, z + 0.09], [x + 0.03, h, z], 0.02, 0.05, 3, 0, 0.8); }
  }
  if (!level) for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; tube([0, 4, 0], [Math.cos(a) * R * 0.2, 13.5, Math.sin(a) * R * 0.2], g0 * 0.42, 0.09, low ? 5 : 7, 0.3); }
  for (let i = 0; i < C.length; i += 3) { C[i] *= 0.33; C[i + 1] *= 0.245; C[i + 2] *= 0.165; }
  const wood = make(P, N, U, C, I);
  // ---- the crown: cards on a flat dome in lumps, darker inside and below
  const p = [], n = [], u = [], c = [], count = level ? (low ? 64 : 90) : low ? 270 : 520, size = level ? 3.5 : low ? 2.1 : 1.65;
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count, a = i * 2.39996, under = f > 0.8, q = Math.sqrt(under ? (f - 0.8) / 0.2 : f / 0.8), lump = 1 + 0.09 * Math.sin(a * 3 + q * 4) + 0.06 * Math.sin(q * 11 + a), rr = R * q * lump * (under ? 0.93 : 1), h = top - 1.2 - base;
    const y = under ? base + 0.6 + 2.2 * (1 - q) + r(i + 300) : base + h * Math.pow(Math.max(0, 1 - q * q), 0.5) * (0.91 + 0.09 * Math.sin(a * 2 + q * 7) + 0.05 * Math.sin(a * 5 - q * 9)) + (r(i + 300) - 0.5) * 1.1, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    const nx = x / R, nz = z / R, ny = under ? -0.2 : 0.35 + 0.9 * (y - base) / h, l = Math.hypot(nx, ny, nz) || 1, no = [nx / l, ny / l, nz / l], v = (under ? 0.42 : 0.62 + 0.42 * (y - base) / h) * (0.84 + 0.3 * r(i + 700)), s = size * (0.85 + 0.4 * r(i + 900));
    // the card leans with the dome, turned at random
    const w = r(i + 1100) * 6.28, t = [Math.cos(w), (r(i + 1300) - 0.5) * 2.4, Math.sin(w)], d = t[0] * no[0] + t[1] * no[1] + t[2] * no[2]; let e = t.map((m, k) => m - no[k] * d * 0.45); const el = Math.hypot(...e); e = e.map((m) => m / el); const b = [no[1] * e[2] - no[2] * e[1], no[2] * e[0] - no[0] * e[2], no[0] * e[1] - no[1] * e[0]], bl = Math.hypot(...b) || 1;
    const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, o]) => [0, 1, 2].map((k) => [x, y, z][k] + (e[k] * m + b[k] / bl * o) * s)), T = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...K[k]); n.push(...no); u.push(...T[k]); c.push(v * 0.82, v * 0.84, v * 0.74); }
  }
  return { wood, leaves: make(p, n, u, c) };
}
function make(p, n, u, c, i = null) { const g = new THREE.BufferGeometry(); for (const [k, l, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, s)); if (i) g.setIndex(i); return g; }
// put(layer, x, z, turn, scale, y, colour), where the scale is a list: crown, height, crown
export function plantFigs(put, H, inBed) { FIGS.forEach(([x, z, kind, h, crown], i) => { const s = crown / (kind === 'big' ? 30 : 24), S = [s, h / 20, s]; const y = H(x, z) + (inBed(x, z) ? 0.4 : 0); put(kind + 'Fig', x, z, i * 1.7, S, y); put(kind + 'FigFar', x, z, i * 1.7, S, y); }); }
export const figPrints = () => FIGS.map(([x, z, kind, , , girth]) => { const r = Math.max(0.6, girth / 6.28 * 1.25); return Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * 0.785) * r, z + Math.sin(i * 0.785) * r]).flat(); });
