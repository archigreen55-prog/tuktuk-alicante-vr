// Parque de Canalejas: sandy ground between lawns and hedges, brick beds round the giant figs, benches, globe lamps, the café kiosk, the old carousel
// and, at Christmas, the tree that is a ride. Places from OpenStreetMap, the look by eye after open photos (docs/report-real-look.md).
// The spot and the look of the Christmas ride are a guess: newspapers only say that it stands in this park, is 13 m high and carries ball-shaped cabins.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, col } from './kit.js';
import { Spot } from './monuments.js';
import { FIGS, nearFig } from './ficus.js';

const O = [-38.1, 425.5], E = [-0.5486, 0.8361], N = [0.8361, 0.5486], AX = Math.atan2(E[1], E[0]), TURN = Math.atan2(-E[1], E[0]), LEN = 305;
const at = (s, t) => [O[0] + E[0] * s + N[0] * t, O[1] + E[1] * s + N[1] * t], back = (x, z) => [(x - O[0]) * E[0] + (z - O[1]) * E[1], (x - O[0]) * N[0] + (z - O[1]) * N[1]];   // s along Carrer del Doctor Ramón y Cajal, t from it to the sea
export const KIOSK = 'way/825140859';
const GATES = [[49, 57], [115, 124], [167, 175], [208, 218]], gate = (s) => GATES.some(([a, b]) => s > a && s < b);
const RIDE = at(47, 13), CAROUSEL = [-42, 533];
const SAND = new THREE.Color(1.75, 1.95, 2.15), LITTER = new THREE.Color(1.15, 0.85, 0.6), GRASS = new THREE.Color(1.35, 3.0, 1.5), BRICK = col('#c98363', 1.0), CAP = col('#d9a184', 1), WOOD = col('#6b2d1c'), IRON = col('#23282a'), WHITE = col('#ece6da'), KERB = col('#cfc3ad');
let ring = null;

// before the city is built: the plain lawn of the map goes, this module draws the ground
export function claimCanalejas(city) { const p = city.parks.find((q) => pairs(q).some(([x, z]) => Math.hypot(x - O[0], z - O[1]) < 1)); if (p) { p.own = true; ring = pairs(p); } }
export const inCanalejas = (x, z, d = 0) => { const [s, t] = back(x, z); return s > -d && s < LEN + d && t > -d && t < depth(s) + d; };
// the pavement across the street: leafy trees on the photos, not palms
export const acrossCanalejas = (x, z) => { const [s, t] = back(x, z); return s > -12 && s < LEN && t > -20 && t < -3; };
function depth(s) { if (!ring) return 34; let m = 0; for (let i = 0; i < ring.length; i++) { const a = back(...ring[i]), b = back(...ring[(i + 1) % ring.length]); if ((a[0] - s) * (b[0] - s) > 0 || Math.abs(a[0] - b[0]) < 1e-6) continue; m = Math.max(m, a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0])); } return m; }

export function plantCanalejas({ put, H, seats, lampAt }) {
  if (!ring) return;
  for (let s = 2; s < LEN - 2; s += 1.62) {
    const d = depth(s); if (gate(s)) continue; const [x, z] = at(s, 0.8); put('hedge', x, z, TURN, 0.8);
    if (Math.round(s / 1.62) % 2 === 0) { const [u, v] = at(s, d - 1.2 - rand(s) * 1.5); if (!nearFig(u, v, 4)) put('shrub', u, v, TURN + rand(s + 3), 1 + rand(s + 5) * 0.6); }
    if (s > 100 && s < 165 && Math.round(s / 1.62) % 3 === 0) for (const t of [5.4, 6.8]) { const [u, v] = at(s + rand(s + t), t); if (!nearFig(u, v, 5)) put('bush', u, v, rand(s + t) * 6, 1.1 + rand(s) * 0.5); }
  }
  for (let i = 0; i < 20; i++) { const s = 10 + i * 15, w = depth(s), L = (i % 2 ? [0.25, 0.5, 0.75] : [0.75, 0.5, 0.25]).map((e) => at(s, w * e)).find(([x, z]) => !nearFig(x, z, 6) && Math.hypot(x - RIDE[0], z - RIDE[1]) > 9 && Math.hypot(x + 59.7, z - 487.7) > 5); if (L) { put('ironLamp', ...L, TURN, 1); lampAt(...L); } }
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832, x = -15.2 + Math.cos(a) * 5.4, z = 418.2 + Math.sin(a) * 5.4; put('bush', x, z, i, 1.15, H(-15.2, 418.2) + 0.2, null); }   // the flower bed round the monument
  for (const [x, z] of [[-35.6, 441.3], [-25.7, 446.6]]) put('tree', x, z, x, 1.75);   // silk oaks beside the dogs
  for (let i = 0; i < 6; i++) { const [x, z] = at(8 + (i % 3) * 5.2, 29 + Math.floor(i / 3) * 3.4), t = TURN + (i % 2) * 0.3; if (Math.hypot(x + 21.4, z - 443.3) < 2.2) continue; put('table', x, z, t, 1); put('canopy', x, z, TURN, 0.55); seats.push({ x, z, y: H(x, z) + 0.05, r: t }); }   // the terrace of the kiosk
}

function ground(k, mat, s0, s1, t0, t1, up, c, H, step = 5) {   // t1 may be a function of s
  const n = Math.max(1, Math.round((s1 - s0) / step)), T = (f, s) => (typeof f === 'function' ? f(s) : f);
  for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n, m = Math.max(1, Math.round((T(t1, a) - T(t0, a)) / step)); for (let j = 0; j < m; j++) { const P = (s, q) => { const [x, z] = at(s, T(t0, s) + (T(t1, s) - T(t0, s)) * q); return [x, H(x, z) + up, z]; }, p = [P(a, j / m), P(b, j / m), P(b, (j + 1) / m), P(a, (j + 1) / m)]; k.quad(mat, p, Array(4).fill([0, 1, 0]), p.flatMap((v) => [v[0] / 4, v[2] / 4]), c); } }
}
function hip(q, x0, x1, s0, s1, y0, y1, c, over = 0) {   // a tiled roof with four slopes
  const w = (s1 - s0) / 2, m = (s0 + s1) / 2, l = Math.min(w, (x1 - x0) / 2), A = [[x0, s0], [x1, s0], [x1, s1], [x0, s1]], R = [[x0 + l, m], [x1 - l, m]], h = y1 - y0, F = (a, b, d, e, nx, ns) => { const v = Math.hypot(h, l), n = [(q.c * nx - q.s * ns) * h / v, l / v, (q.s * nx + q.c * ns) * h / v]; q.k.quad('slats', [q.P(a[0], y0, a[1]), q.P(b[0], y0, b[1]), q.P(d[0], y1, d[1]), q.P(e[0], y1, e[1])], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], c); };
  F(A[0], A[1], R[1], R[0], 0, -1); F(A[1], A[2], R[1], R[1], 1, 0); F(A[2], A[3], R[0], R[1], 0, 1); F(A[3], A[0], R[0], R[0], -1, 0); q.box('vertex', x0, x1, s0, s1, y0 - 0.12, y0, WHITE);
}
function kiosk(k, H) {
  const x = -16.65, z = 447.3, q = new Spot(k, x, z, AX, H(x, z), 0.1), G = col('#2f5a4c', 1), D = col('#1d2224');
  q.box('trim', -6, 6, -3.2, 3.2, -0.3, 3.1, WHITE); for (const s of [-1, 1]) { for (let i = -2; i <= 2; i++) { q.box('vertex', i * 2.3 - 0.95, i * 2.3 + 0.95, s * 3.2 - 0.03, s * 3.2 + 0.03, i % 2 ? 0.05 : 1.05, 2.5, D); if (!k.lite) { q.box('vertex', i * 2.3 - 1.02, i * 2.3 + 1.02, s * 3.3 - 0.12, s * 3.3 + 0.12, 0.96, 1.05, col('#b9a98c')); q.box('vertex', i * 2.3 - 0.03, i * 2.3 + 0.03, s * 3.24 - 0.02, s * 3.24 + 0.02, 1.05, 2.5, WHITE); } } q.box('glow', -5.2, 5.2, s * 3.26 - 0.02, s * 3.26 + 0.02, 2.6, 2.72, WHITE); }
  hip(q, -7.3, 7.3, -4.5, 4.5, 3.1, 4.5, G); q.box('trim', -2.6, 2.6, -1.9, 1.9, 3.6, 6.7, WHITE); hip(q, -3.5, 3.5, -2.8, 2.8, 6.7, 8.1, G);
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { q.box('vertex', i * 1.5 - 0.45, i * 1.5 + 0.45, s * 1.92 - 0.02, s * 1.92 + 0.02, 4.8, 6.2, col('#6f9b86')); q.box('vertex', s * 2.62 - 0.02, s * 2.62 + 0.02, i * 1.1 - 0.35, i * 1.1 + 0.35, 4.8, 6.2, col('#6f9b86')); }
}
function bench(k, x, z, turn, y) { const q = new Spot(k, x, z, turn, y, 0.1); if (k.lite) { q.box('vertex', -0.25, 0.25, -0.9, 0.9, 0.38, 0.48, WOOD); return; } for (const d of [-0.2, -0.07, 0.06, 0.19]) q.box('vertex', d - 0.05, d + 0.05, -0.9, 0.9, 0.42, 0.46, WOOD); for (const y0 of [0.58, 0.72, 0.86]) q.box('vertex', -0.3, -0.26, -0.9, 0.9, y0, y0 + 0.1, WOOD); for (const s of [-0.75, 0.75]) { q.box('iron', -0.28, 0.22, s - 0.03, s + 0.03, 0, 0.42, IRON); q.box('iron', -0.32, -0.27, s - 0.03, s + 0.03, 0.4, 0.98, IRON); } }
function beds(k, H) {
  FIGS.forEach(([x, z, kind], i) => {
    if (!inCanalejas(x, z)) return; const r = kind === 'big' ? 5.6 : 3.3, y = H(x, z), o = { a0: Math.PI / 8 + AX };
    k.revolve('brick', x, z, y, [[r, -0.3], [r, 0.42]], 8, BRICK, o); k.revolve('vertex', x, z, y, [[r + 0.05, 0.42], [r + 0.05, 0.5], [r - 0.32, 0.5], [r - 0.32, 0.3]], 8, CAP, o); k.revolve('fortEarth', x, z, y, [[r - 0.3, 0.34], [0, 0.42]], 8, LITTER, o);
    for (let j = 0; j < (kind === 'big' ? 4 : 2); j++) { const a = AX + (j + 0.5) * (kind === 'big' ? Math.PI / 2 : Math.PI) + (i % 2) * 0.785, d = r * Math.cos(Math.PI / 8) + 0.55, u = x + Math.cos(a) * d, v = z + Math.sin(a) * d; if (inCanalejas(u, v, -1)) bench(k, u, v, a, H(u, v) + 0.08); }
  });
}
function carousel(k, H) {
  const [x, z] = CAROUSEL, y = H(x, z), q = new Spot(k, x, z, AX, y, 0.1), red = col('#b3362c'), cream = col('#f2e6c8'), gold = col('#d7a640');
  k.revolve('vertex', x, z, y, [[5.4, -0.2], [5.4, 0.35], [0, 0.36]], 24, col('#8c5a3a')); k.revolve('vertex', x, z, y, [[1.1, 0.35], [1.1, 4.3]], 12, cream); k.revolve('vertex', x, z, y, [[5.3, 3.7], [5.4, 4.4], [5.1, 4.5]], 24, gold);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, b = (i + 1) / 16 * 6.2832, n = [Math.cos((a + b) / 2) * 0.4, 0.9, Math.sin((a + b) / 2) * 0.4]; k.quad('cloth2', [[x + Math.cos(a) * 5.5, y + 4.35, z + Math.sin(a) * 5.5], [x + Math.cos(b) * 5.5, y + 4.35, z + Math.sin(b) * 5.5], [x, y + 6.6, z], [x, y + 6.6, z]], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], i % 2 ? red : cream); }
  k.revolve('vertex', x, z, y + 6.5, [[0.12, 0], [0.22, 0.25], [0, 0.6]], 8, gold); const m = k.lite ? 8 : 16;
  for (let i = 0; i < m; i++) { const a = i / m * 6.2832, r = i % 2 ? 4.4 : 3.0, u = Math.cos(a) * r, v = Math.sin(a) * r, h = 0.95 + 0.35 * Math.sin(i * 2.4), c = [cream, col('#6b4a32'), col('#d9d4cc'), col('#2f2a28')][i % 4]; q.turn3('vertex', u, v, 0, [[0.03, 0.35], [0.03, 3.9]], 4, gold); const p = new Spot(k, x + q.c * u - q.s * v, z + q.s * u + q.c * v, AX + a + Math.PI / 2, y + h, 0.1); p.box('vertex', -0.45, 0.4, -0.14, 0.14, 0, 0.36, c, 0.04); p.box('vertex', 0.25, 0.48, -0.09, 0.09, 0.25, 0.78, c, 0.03); p.box('vertex', 0.3, 0.72, -0.08, 0.08, 0.7, 0.9, c, 0.03); p.box('vertex', -0.12, 0.15, -0.16, 0.16, 0.34, 0.42, red); for (const e of [-0.36, 0.3]) for (const w of [-0.09, 0.09]) p.box('vertex', e - 0.04, e + 0.04, w - 0.04, w + 0.04, -0.4, 0.05, c); }
}
// the cycle path between the hedge and the lawn: pale paving, white dots down the middle, bicycles and arrows, a rusty steel edge; striped paving at the gates
const P0 = 1.5, P1 = 4.0, PAVE = col('#c3b29a', 0.92), RUST = col('#8a4a2c', 1.05), STRIPE = [col('#d6d3cb', 1.05), col('#77787a')], PAINT = col('#f4f3ee', 1.1);
function cyclePath(floor, near, cuts, H) {
  for (let i = 0; i < cuts.length; i += 2) {
    const [a, b] = [cuts[i], cuts[i + 1]]; ground(floor, 'vertex', a, b, P0, P1, 0.13, PAVE, H, 1.6);
    for (let s = a + 0.4; s < b - 0.4; s += 2.6) { const e = Math.min(b - 0.4, s + 2.6), p = [s, e].flatMap((q) => [at(q, P1), at(q, P1 + 0.06)]).map(([x, z]) => [x, H(x, z), z]), up = (v, h) => [v[0], v[1] + h, v[2]], n = (q) => Array(4).fill([N[0] * q, 0, N[1] * q]), uv = [0, 0, 1, 0, 1, 1, 0, 1]; near.quad('vertex', [p[0], p[2], up(p[2], 0.36), up(p[0], 0.36)], n(-1), uv, RUST); near.quad('vertex', [p[1], p[3], up(p[3], 0.36), up(p[1], 0.36)], n(1), uv, RUST); near.quad('vertex', [up(p[0], 0.36), up(p[2], 0.36), up(p[3], 0.36), up(p[1], 0.36)], Array(4).fill([0, 1, 0]), uv, RUST); }
    const dab = (s0, t0, s1, t1, w = 0.05) => { const l = Math.hypot(s1 - s0, t1 - t0) || 1, u = [-(t1 - t0) / l * w, (s1 - s0) / l * w]; near.quad('vertex', [[s0 - u[0], t0 - u[1]], [s1 - u[0], t1 - u[1]], [s1 + u[0], t1 + u[1]], [s0 + u[0], t0 + u[1]]].map(([s, t]) => { const [x, z] = at(s, t); return [x, H(x, z) + 0.155, z]; }), Array(4).fill([0, 1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], PAINT); }, mid = (P0 + P1) / 2;
    for (let s = a + 1; s < b - 0.5; s += 1.5) dab(s - 0.16, mid, s + 0.16, mid, 0.11);
    for (let s = a + 5; s < b - 3; s += 26) for (const d of [-1, 1]) { const t = mid + d * 0.62, f = (u, v, x, y, w) => dab(s + d * v, t + d * u, s + d * y, t + d * x, w); for (const w of [-0.3, 0.3]) for (let j = 0; j < 8; j++) { const A = j / 8 * 6.2832, B = (j + 1) / 8 * 6.2832; f(w + Math.cos(A) * 0.2, Math.sin(A) * 0.36, w + Math.cos(B) * 0.2, Math.sin(B) * 0.36, 0.03); } f(-0.3, 0, -0.1, 0.5, 0.03); f(-0.1, 0.5, 0.2, 0.5, 0.03); f(0.2, 0.62, 0.3, 0, 0.03); f(-0.1, 0.5, 0, 0, 0.03); f(0, 0, 0.2, 0.5, 0.03); f(-0.3, 0, 0, 0, 0.03); f(0, 1.6, 0, 3, 0.05); f(-0.22, 2.4, 0, 3.05, 0.05); f(0.22, 2.4, 0, 3.05, 0.05); }
  }
  for (const [a, b] of GATES) { const n = Math.round((b - a) / 0.75); for (let i = 0; i < n; i++) ground(floor, 'vertex', a + (b - a) * i / n, a + (b - a) * (i + 1) / n, 0.3, P1 + 0.1, 0.13, STRIPE[i % 2], H, 4); }
}
// the ride: a fir of lights 13 m high, ball cabins on arms go round and rise among its branches
function ride(H, mats, low) {
  const [x, z] = RIDE, y = H(x, z) + 0.06, k = new Kit(false), group = new THREE.Group(), green = col('#2f8a44', 1.5), dark = col('#1f6a34', 1.4), red = col('#c4252a'), gold = col('#e9b645'), seg = low ? 16 : 24;
  k.revolve('vertex', x, z, y, [[6.6, -0.2], [6.6, 0.45], [6.3, 0.5], [0, 0.5]], seg, col('#d8d3c8')); k.revolve('vertex', x, z, y, [[6.62, 0.1], [6.66, 0.1], [6.66, 0.35], [6.62, 0.35]], seg, red); k.revolve('vertex', x, z, y, [[1.6, 0.5], [1.3, 2.6]], 12, red);
  const zig = (a) => 1 + 0.045 * Math.cos(a * 12); for (let i = 0; i < 7; i++) { const r = 3.7 * (1 - i / 7.6), h = 2.4 + i * 1.42; k.revolve('vertex', x, z, y, [[r * 0.45, h + 0.35], [r, h - 0.25], [r * 0.93, h + 0.05], [r * 0.5, h + 1.55]], seg, i % 2 ? green : dark, { twist: zig, smooth: true }); }
  const lit = new THREE.MeshBasicMaterial({ vertexColors: true }), L = new Kit(false), bulb = (a, r, h, w, c) => L.revolve('lit', x + Math.cos(a) * r, z + Math.sin(a) * r, y + h, [[0, -w], [w, 0], [0, w]], 4, c), hot = [col('#ffd58a', 1.9), col('#ff5a48', 1.7), col('#7fd0ff', 1.6), col('#8dff9c', 1.4)];
  const n = low ? 150 : 260; for (let i = 0; i < n; i++) { const t = i / n, a = t * 6.2832 * 9; bulb(a, 3.9 * (1 - t * 0.9), 2.3 + t * 9.6, 0.1, hot[[0, 1, 0, 2, 0, 3][i % 6]]); }
  for (let i = 0; i < 36; i++) bulb(i / 36 * 6.2832, 6.5, 0.6, 0.06, hot[0]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + 0.31, P = (b, r) => [x + Math.cos(AX) * Math.cos(b) * r, y + 12.55 + Math.sin(b) * r, z + Math.sin(AX) * Math.cos(b) * r], nn = [-Math.sin(AX), 0, Math.cos(AX)]; for (const s of [-1, 1]) L.quad('lit', [[x, y + 12.55, z], P(a - 0.63, 0.3), P(a, 0.85), P(a + 0.63, 0.3)], Array(4).fill(nn.map((v) => v * s)), [0, 0, 1, 0, 1, 1, 0, 1], hot[0]); }
  group.add(k.build(mats, 'real ride tree'), L.build({ lit }, 'real ride lights'));
  const spin = new THREE.Group(); spin.position.set(x, y, z); const c = new Kit(false), M = 8, balls = [red, gold, col('#2b6fb5'), col('#d9d9df')];
  for (let i = 0; i < M; i++) { const a = i / M * 6.2832, u = Math.cos(a), v = Math.sin(a), R = 5.1, w = 0.07; for (const [nx, ny, nz] of [[-v, 0, u], [v, 0, -u]]) c.quad('vertex', [[u * 1.2, 2.2, v * 1.2], [u * R, 2.75, v * R], [u * R, 2.95, v * R], [u * 1.2, 2.5, v * 1.2]].map(([p, q, r]) => [p + nx * w, q, r + nz * w]), Array(4).fill([nx, ny, nz]), [0, 0, 1, 0, 1, 1, 0, 1], gold); c.revolve('vertex', u * R, v * R, 0, [[0.03, 2.1], [0.03, 2.85]], 4, gold); const B = balls[i % 4]; c.revolve('vertex', u * R, v * R, 0.05, [[0.25, 0.1], [0.72, 0.4], [0.86, 0.85]], 12, B, { smooth: true }); c.revolve('vertex', u * R, v * R, 0.05, [[0.86, 1.5], [0.7, 1.85], [0.3, 2.08], [0.12, 2.1]], 12, B, { smooth: true }); for (let j = 0; j < 4; j++) c.revolve('vertex', u * R + Math.cos(j * 1.571) * 0.83, v * R + Math.sin(j * 1.571) * 0.83, 0, [[0.03, 0.85], [0.03, 1.6]], 4, gold); c.revolve('vertex', u * R, v * R, 0, [[0.8, 0.9], [0, 0.6]], 8, col('#3a2620')); }
  const C = new Kit(false); for (let i = 0; i < M; i++) { const a = i / M * 6.2832, u = Math.cos(a) * 5.1, v = Math.sin(a) * 5.1; for (let j = 0; j < 10; j++) { const b = j / 10 * 6.2832; C.revolve('lit', u + Math.cos(b) * 0.88, v + Math.sin(b) * 0.88, 0.95, [[0, -0.05], [0.05, 0], [0, 0.05]], 3, hot[0]); } C.revolve('lit', u, v, 1.95, [[0.28, -0.14], [0.12, -0.2], [0, -0.2]], 6, hot[0]); }
  const cab = c.build(mats, 'real ride cabins'); cab.add(...C.build({ lit }, 'real ride cabin lights').children); spin.add(cab); for (const m of cab.children) { m.castShadow = false; m.matrixAutoUpdate = false; } group.add(spin); let t = 0;
  return { group, spin, x, z, tick(dt) { t += dt; const u = t % 60, up = Math.max(0, Math.min(1, (u - 6) / 10, (54 - u) / 10)), e = up * up * (3 - 2 * up); spin.rotation.y += dt * 0.42 * Math.max(0.12, Math.min(1, u / 5, (60 - u) / 5)); spin.position.y = y + 0.35 + e * (2.6 + 0.5 * Math.sin(t * 0.5)); } };
}

export function buildCanalejas({ H, mats, low, grass, earth, festive }) {
  const group = new THREE.Group(); group.name = 'real canalejas'; if (!ring) return { group, update() {}, tick() {}, footprints: [], tris: 0 };
  mats.fortEarth ||= new THREE.MeshLambertMaterial({ map: earth, vertexColors: true }); mats.lawn ||= new THREE.MeshLambertMaterial({ map: grass, vertexColors: true });
  const floor = new Kit(false), near = new Kit(false), far = new Kit(true), D = (s) => Math.max(0.2, depth(s) - 0.15); ground(floor, 'fortEarth', 0.2, LEN, 0.1, 1.5, 0.05, SAND, H, 4.5); ground(floor, 'fortEarth', 0.2, LEN, P1, D, 0.05, SAND, H, 4.5);
  const cuts = [2, ...GATES.flat(), LEN - 3]; for (let i = 0; i < cuts.length; i += 2) { const [a, b] = [cuts[i] + 0.4, cuts[i + 1] - 0.4]; ground(floor, 'lawn', a, b, 0.3, 1.45, 0.11, GRASS, H, 4.5); ground(floor, 'lawn', a, b, 4.15, 7.2, 0.11, GRASS, H, 4.5); ground(floor, 'lawn', a, b, (s) => depth(s) - 5, (s) => depth(s) - 0.3, 0.11, GRASS, H, 4.5); for (const f of [() => 7.2, (s) => depth(s) - 5.2]) ground(floor, 'vertex', a, b, f, (s) => f(s) + 0.2, 0.16, KERB, H, 4.5); }
  for (const k of [near, far]) { beds(k, H); kiosk(k, H); carousel(k, H); for (const [a, b] of GATES) for (const s of [a, b]) for (const [t0, t1] of [[4.2, 6.6]]) { const [x, z] = at(s, (t0 + t1) / 2), q = new Spot(k, x, z, AX, H(x, z), 0.1); q.box('trim', -0.18, 0.18, -(t1 - t0) / 2, (t1 - t0) / 2, -0.2, 0.55, WHITE); q.box('trim', -0.24, 0.24, -0.24 + (t1 - t0) / 2, 0.24 + (t1 - t0) / 2, -0.2, 0.95, WHITE, 0.03); } }
  cyclePath(floor, near, cuts, H);
  const F = floor.build(mats, 'real canalejas floor'), A = near.build(mats, 'real canalejas'), B = far.build(mats, 'real canalejas far', true); for (const m of F.children) m.castShadow = false; group.add(F, A, B); const R = festive ? ride(H, mats, low) : null; if (R) group.add(R.group); group.updateMatrixWorld(true);
  const foot = (x, z, r, n = 8) => Array.from({ length: n }, (_, i) => [x + Math.cos(AX + (i + 0.5) / n * 6.2832) * r, z + Math.sin(AX + (i + 0.5) / n * 6.2832) * r]).flat(), footprints = [foot(...CAROUSEL, 5.4, 12), ...FIGS.filter(([x, z]) => inCanalejas(x, z)).map(([x, z, kind]) => foot(x, z, kind === 'big' ? 5.6 : 3.3))]; if (R) footprints.push(foot(R.x, R.z, 6.6, 12));
  const LIM = low ? 90 : 160; let on = true;
  return { group, footprints, tris: F.userData.tris + A.userData.tris, ride: !!R, moving: R && R.spin,
    update(eye) { const [s, t] = back(eye.x, eye.z), d = Math.hypot(Math.max(0, -s, s - LEN), Math.max(0, -t, t - 60)); on = d < LIM + (on ? 6 : 0); A.visible = on; B.visible = !on && d < 420; F.visible = d < 700; if (R) R.group.visible = Math.hypot(eye.x - R.x, eye.z - R.z) < (low ? 260 : 420); },
    tick(dt) { if (R && R.group.visible) { R.tick(dt); R.spin.updateMatrix(); R.spin.matrixWorld.copy(R.spin.matrix); for (const o of R.spin.children) { o.matrixWorld.copy(R.spin.matrix); for (const m of o.children) m.matrixWorld.copy(R.spin.matrix); } } } };
}
