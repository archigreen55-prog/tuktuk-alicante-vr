// The waterfront between the Explanada and the Postiguet beach, redrawn by eye after open photos (La Concha: Varondán, Wikimedia Commons; the rest:
// Đuro Jiří, Panoramax; docs/report-real-look.md): the bandshell, the tourist office on its slanted struts, the old customs house, three seaside cafés.
// The south wing of the customs house, the backs and the plans of the sails are a guess.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { rest, frame, flat, ribbon } from './corners.js';
import { BentWall, roofline } from './estels.js';

const w = (n) => 'way/' + n, SHELL = w(515871894), INFO = w(1025678113), CUSTOMS = w(156841467), SAMOA = w(119312919), MEDI = w(1107971350), MIRAMAR = w(1107971351);
export const WATERFRONT_IDS = [SHELL, INFO, CUSTOMS, SAMOA, MEDI, MIRAMAR];
export const WATERFRONT_FRONTS = { [SHELL]: [[8, 4]], [INFO]: [[2, 1]], [CUSTOMS]: [[0, 3]], [SAMOA]: [[1, 0]], [MEDI]: [[3, 1]], [MIRAMAR]: [[6, 1]] };
const WHITE = col('#f3f2ee', 1.12), STEEL = col('#8d9296'), DARK = col('#2a3035'), PANE = col('#4d6168', 0.8), WOOD = col('#4a3b34', 0.9);
// pictures on the bottom left of the store's sheet (civic.js)
const SIGN = { aduana: [0.002, 0.127, 0.498, 0.248], samoa: [0.002, 0.002, 0.248, 0.123], info: [0.252, 0.002, 0.498, 0.123] };
// a thin post between two points
const post = (k, base, A, B, r, c) => { const d = [B[0] - A[0], B[2] - A[2]], l = Math.hypot(...d), t = l > 0.05 ? [-d[1] / l, d[0] / l] : [1, 0], f = [-t[1], t[0]]; for (const [m, s] of [[t, 1], [t, -1], [f, 1], [f, -1]]) { const o = m === t ? f : t, q = (P, e) => [P[0] + m[0] * r * s + o[0] * r * e, base + P[1], P[2] + m[1] * r * s + o[1] * r * e], n = [m[0] * s, 0, m[1] * s]; k.quad('vertex', [q(A, -1), q(A, 1), q(B, 1), q(B, -1)], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], c); } };

// ---------- La Concha: a back wall that rises, bends forward and opens into a wide round canopy ----------
function concha(k, b, base) {
  const C = col('#e8c179', 1.1), RIM = col('#f0d79c', 1.1), LAT = col('#8a5040'), p = pairs(b.p), A = p[13], B = p[15], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], l = Math.hypot(B[0] - A[0], B[1] - A[1]), R = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], F = [R[1], -R[0]];   // R: along the wall, F: towards the promenade
  const at = (s, y, d) => [M[0] + R[0] * s + F[0] * d, base + y, M[1] + R[1] * s + F[1] * d];
  // the profile of the shell from the ground to its tip: how far forward, how high, how wide to either side
  const ROWS = [[0.0, -0.6, 4.1, 4.1], [-0.25, 1.6, 4.0, 4.0], [-0.2, 3.2, 4.0, 4.1], [0.25, 4.7, 4.2, 4.5], [1.1, 6.0, 4.6, 5.1], [2.4, 7.0, 5.0, 5.7], [4.0, 7.65, 5.2, 6.0], [5.6, 7.95, 4.9, 5.8], [6.9, 8.0, 4.1, 5.0], [7.8, 7.95, 2.9, 3.7], [8.3, 7.85, 1.3, 1.9]], n = k.lite ? 4 : 12, T = 0.34;
  const nor = ROWS.map((_, i) => { const a = ROWS[Math.max(0, i - 1)], c = ROWS[Math.min(ROWS.length - 1, i + 1)], d = c[0] - a[0], y = c[1] - a[1], h = Math.hypot(d, y); return [y / h, -d / h]; });   // to the inside: forward and down
  const V = (i, j, out) => { const [d, y, a, c] = ROWS[i], s = -a + ((a + c) * j) / n, q = out ? T : 0, droop = i > 4 ? -0.12 * (s / 5) ** 2 : 0; return at(s, y - nor[i][1] * q + droop, d - nor[i][0] * q); }, N = (i, g) => [F[0] * nor[i][0] * g, nor[i][1] * g, F[1] * nor[i][0] * g];
  for (let i = 1; i < ROWS.length; i++) for (let j = 0; j < n; j++) for (const [out, g] of [[false, 1], [true, -1]]) k.quad('plaster', [V(i - 1, j, out), V(i - 1, j + 1, out), V(i, j + 1, out), V(i, j, out)], [N(i - 1, g), N(i - 1, g), N(i, g), N(i, g)], [j * 0.35, i * 0.6, j * 0.35 + 0.35, i * 0.6, j * 0.35 + 0.35, i * 0.6 + 0.6, j * 0.35, i * 0.6 + 0.6], C);
  for (const [j, s] of [[0, -1], [n, 1]]) for (let i = 1; i < ROWS.length; i++) { const q = [R[0] * s, 0, R[1] * s]; k.quad('plaster', [V(i - 1, j, false), V(i - 1, j, true), V(i, j, true), V(i, j, false)], [q, q, q, q], [0, i, 0.15, i, 0.15, i + 1, 0, i + 1], RIM); }
  { const i = ROWS.length - 1, q = [F[0], 0, F[1]]; for (let j = 0; j < n; j++) k.quad('plaster', [V(i, j, false), V(i, j + 1, false), V(i, j + 1, true), V(i, j, true)], [q, q, q, q], [0, 0, 0.3, 0, 0.3, 0.15, 0, 0.15], RIM); }
  // round openings and lamps in the ceiling
  if (!k.lite) {
    const on = (i, s) => { const t = i - Math.floor(i), a = ROWS[Math.floor(i)], c = ROWS[Math.floor(i) + 1], f = (q) => a[q] + (c[q] - a[q]) * t; return at(s, f(1) - 0.12 * (s / 5) ** 2 - 0.03, f(0)); };
    for (let r = 0; r < 7; r++) for (let q = 0; q < 7; q++) { const s = -3.0 + q * 1.05 + (r % 2) * 0.5, m = on(4.6 + r * 0.42, s), e = 0.13, P = (a) => [m[0] + Math.cos(a) * e, m[1], m[2] + Math.sin(a) * e], c = (r * 3 + q) % 6 ? col('#5a4a34') : col('#cfe6f5', 1.2); for (let a = 0; a < 8; a += 2) k.plate('vertex', [m, P(a * Math.PI / 4), P((a + 1) * Math.PI / 4), P((a + 2) * Math.PI / 4)], c, undefined, false); }
    for (const s of [-3.4, -1.9, -0.4, 1.2, 2.8, 4.2]) { const m = on(7.4, s), e = 0.2; k.plate('vertex', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [m[0] + (R[0] * x + F[0] * z) * e, m[1] - 0.02, m[2] + (R[1] * x + F[1] * z) * e]), col('#6d6458'), undefined, false); }
  }
  // the stage behind a flared parapet, brick lattices in its foot
  const ring = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 19, 18, 17].map((i) => p[i]), S = new BentWall(k, ring, base), L = S.L, y1 = 1.75;
  S.profile('plaster', 0, L, [[-0.12, -0.6], [-0.12, 0.62], [0.0, 0.7], [0.05, 1.3], [0.22, y1 - 0.06], [0.2, y1], [-0.12, y1]], C); S.rect('plaster', 0, L, 1.3, y1, -0.14, C); k.polygon('stone', p, base + 1.3, col('#b7a58a'));
  if (!k.lite) { for (const u of spread(0.6, L - 0.6, 2.5)) { S.rect('vertex', u - 0.8, u + 0.8, 0.06, 0.58, -0.1, LAT); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) S.rect('vertex', u - 0.74 + i * 0.25, u - 0.74 + i * 0.25 + 0.14, 0.12 + j * 0.23, 0.26 + j * 0.23, -0.09, col('#331a14')); }
    S.box('plaster', L * 0.3 - 0.6, L * 0.3 + 0.6, -0.4, 1.8, 0, 0.3, C); S.rect('vertex', L * 0.3 - 0.38, L * 0.3 + 0.38, 0.55, 1.45, 0.31, col('#4a2f26')); S.box('vertex', 0.2, L - 0.2, y1 + 0.3, y1 + 0.35, -0.08, -0.03, DARK); for (const u of spread(0.2, L - 0.2, 1.8)) S.box('vertex', u - 0.02, u + 0.02, y1, y1 + 0.3, -0.07, -0.04, DARK);
    // the coat of arms on the back wall, the lighting frame in front of it
    const W = new Wall(k, { a: [at(-4, 0, 0)[0], at(-4, 0, 0)[2]], b: [at(4, 0, 0)[0], at(4, 0, 0)[2]] }, base), z = W.n[0] * F[0] + W.n[1] * F[1] > 0 ? 1 : -1, X = z > 0 ? W : new Wall(k, { a: W.o.b, b: W.o.a }, base); X.box('trim', 3.55, 4.45, 2.4, 4.0, -0.1, 0.12, col('#a8895c')); X.art('coat', 4, 3.2, 0.75, 1.1, 0.13, col('#c9a874'));
    for (const [u, e] of [[0.9, 0.3], [2.6, 0.3], [6.0, 0.3], [7.3, 0.3]]) for (const s of [0, e]) X.box('vertex', u + s - 0.02, u + s + 0.02, 1.3, 4.6, 0.75, 0.79, STEEL); for (const y of [4.4, 4.65]) X.box('vertex', 0.8, 7.7, y, y + 0.04, 0.75, 0.79, STEEL); for (let u = 0.9; u < 7.6; u += 0.5) X.box('vertex', u, u + 0.03, 4.4, 4.65, 0.76, 0.78, STEEL); }
  b.h = base + 1.4 - (b.y || 0);
}

// ---------- the tourist office: a white folded box on slanted struts, a glazed gallery on its left ----------
function info(k, b, base) {
  const p = pairs(b.p), G = 0.9, U = 4.1, HI = 9.8, LO = 7.4, S = new BentWall(k, [p[4], p[3], p[2]], base), L = S.L, W = new Wall(k, { a: p[2], b: p[1] }, base), X = W.L, cut = 6.2, SOFT = col('#a9adb0'), c = WHITE;
  // the north side: gallery, then the tall block
  S.rect('plaster', 0, L, U, U + 1.15, 0, c); S.rect('plaster', cut, L, U + 1.15, HI, 0, c); S.rect('plaster', 0, cut, LO - 0.5, LO, 0, c); if (k.lite) S.rect('vertex', 0, cut, U + 1.15, LO - 0.5, 0, PANE);
  else { S.rect('vertex', 0, cut, U + 1.15, LO - 0.5, -0.9, PANE); S.flat('plaster', 0, cut, U + 1.15, -0.9, 0, 1, c); S.flat('plaster', 0, cut, LO - 0.5, -0.9, 0, -1, SOFT); S.side('plaster', cut, U + 1.15, LO - 0.5, -0.9, 0, -1, c); for (const u of spread(0, cut, 1.3)) S.box('vertex', u - 0.03, u + 0.03, U + 1.15, LO - 0.5, -0.9, -0.82, DARK); }
  S.side('plaster', cut, LO, HI, -7, 0, -1, c); if (!k.lite) S.image('civic', cut + 1.1, cut + 4.7, U + 1.5, U + 3.3, 0.05, SIGN.info);
  // the west side: its roof runs down in one slope
  const top = (u) => (u < 6.5 ? HI + ((LO - 0.2 - HI) * u) / 6.5 : u < 10.5 ? LO - 0.2 : 6.0), foot = 11.5, nn = W.N(0);
  for (const [a, d] of [[0, 6.5], [6.5, 10.5], [10.5, X]]) k.quad('plaster', [W.P(a, a < foot ? U : -3), W.P(d, d < foot ? U : -3), W.P(d, top(d - 0.01)), W.P(a, top(a + 0.01))], [nn, nn, nn, nn], [a / 2.4, 0, d / 2.4, 0, d / 2.4, 2, a / 2.4, 2], c);
  // the ground floor stands back under the box
  const D = 2.6, g = (A, u, d) => { const v = A.P(u, 0, -d); return [v[0], v[2]]; }, c0 = g(W, foot - 1, 0), a0 = g(W, 2.4, D), s0 = g(S, 1.0, D), w1 = new BentWall(k, [s0, a0, c0], base); w1.rect('plaster', 0, w1.L, G - 4, U, 0, c);
  { const f0 = g(W, foot - 1, D * 0.6), f1 = g(W, X, D * 0.6), B = new Wall(k, { a: f0, b: f1 }, base); B.rect('plaster', 0, B.L, -3, U, 0, SOFT); }
  if (!k.lite) { const d = w1.L; w1.rect('vertex', d - 5.6, d - 2.4, G, U - 0.5, 0.03, DARK); for (const u of [d - 5.6, d - 4.0, d - 2.45]) w1.box('vertex', u, u + 0.07, G, U - 0.5, 0.02, 0.08, STEEL); w1.rect('vertex', 2, 9, G + 0.3, U - 0.6, 0.02, PANE); for (const u of spread(2, 9, 1.4)) w1.box('vertex', u, u + 0.06, G + 0.3, U - 0.6, 0.02, 0.07, DARK); }
  k.polygon('plaster', p, base + U, SOFT); for (const [i, j, k2] of [[2, 3, 1]]) k.plate('plaster', [p[i], p[j], p[4], p[k2]].map(([x, z]) => [x, base + U - 0.02, z]), SOFT, undefined, false);
  if (!k.lite) { const strut = (A, u, d) => { for (const s of [-0.85, 0.85]) { const f = A.P(u, 0, -d), t = A.P(u + s, 0, -d); post(k, base, [f[0], G - 0.6, f[2]], [t[0], U, t[2]], 0.11, STEEL); } }; for (const u of [1.6, 5.4, 9.2, 13, L - 1.2]) strut(S, u, 0.7); for (const u of [3.6, 7.4]) strut(W, u, 0.7); }
  // the other sides and the roofs
  for (const [i, j] of [[1, 0], [0, 5], [5, 4]]) { const E = flat(k, b, base, i, j); E.rect('plaster', 0, E.L, -4, i === 1 || i === 0 ? 6.0 : LO, 0, c); if (i === 5 && !k.lite) { ribbon(E, 3, E.L - 2, 4.9, 6.4, 1.4, col('#d8d8d4'), DARK, 3); } }
  k.polygon('plaster', p, base + 6.0, col('#d5d3cc')); { const e = g(W, 10.5, 0), f = [p[5][0] + (p[4][0] - p[5][0]) * 0.56, p[5][1] + (p[4][1] - p[5][1]) * 0.56]; k.polygon('plaster', [p[2], p[3], p[4], f, e], base + LO - 0.2, col('#d5d3cc')); const E = new Wall(k, { a: e, b: f }, base); E.rect('plaster', 0, E.L, 6.0, LO - 0.2, 0, c); }
  { const m = S.P(cut, 0), back = S.P(cut, 0, -7), e = W.P(6.5, 0); k.plate('plaster', [[p[2][0], base + HI, p[2][1]], [m[0], base + HI, m[2]], [back[0], base + LO, back[2]], [e[0], base + LO - 0.2, e[2]]], c); }
  // the platform: stone steps on the west, dark timber tiers on the north
  if (!k.lite) for (let i = 0; i < 4; i++) { const z = 2.4 - i * 0.5; W.box('stone', -0.5, foot + 1, G - 0.9 + i * 0.22 - (i ? 0 : 3), G - 0.68 + i * 0.22, -3, z, col('#c9c2b4')); }
  for (const [z, y] of [[3.6, 0.55], [2.0, 1.05]]) { S.box('wood', -2, L - 0.6, -2, y, -2.5, z, WOOD); if (!k.lite) for (let u = -1.8; u < L - 0.8; u += 2.2) { S.box('vertex', u, u + 0.04, y, y + 0.95, z - 0.14, z - 0.1, STEEL); if (u + 2.2 < L - 0.8) S.box('vertex', u, u + 2.24, y + 0.92, y + 0.97, z - 0.15, z - 0.09, STEEL); } }
  b.h = base + LO - 0.2 - (b.y || 0);
}

// ---------- the old customs house: cream stone round panels of red brick, brackets, small arched pediments, a clock ----------
function customs(k, b, base) {
  const p = pairs(b.p), ST = col('#e2dcc6', 1.12), DK = col('#c9bda0'), BR = col('#a3664c', 1.0), LINE = col('#b7a67c'), o = { frame: col('#4c4a46'), shutter: col('#7a6a56') }, Y1 = 5.0, Y2 = 10.2, Y3 = 13.2;
  const side = (W, plan, clock) => {   // plan: [u0, u1, kind]; pavilions step forward, bays carry brick
    const F = new Front(W), L = W.L; W.rect('stone', 0, L, -5, 0, 0, ST); W.box('stone', 0, L, 0, 0.7, 0, 0.12, DK);
    for (const [a, d, kind] of plan) {
      const m = (a + d) / 2, pav = kind !== 'bay', mid = kind === 'clock', door = kind === 'door' || mid, h = F.window(m, door ? 1.9 : 1.2, door ? 0.05 : 1.2, door ? 4.0 : 3.4, { ...o, rise: door ? 0.95 : 0.6, seed: m, leaves: door ? 'closed' : null, shutter: col('#5a3a26') }); if (!k.lite) W.arch('trim', h, 0.34, 0.07, ST);
      const pair = pav ? (mid ? [-1.35, 0, 1.35] : [-0.75, 0.75]) : [0]; for (const s of pair) { const q = F.window(m + s, pav ? 1.0 : 1.3, 6.1, 9.0, { ...o, seed: m + s, leaves: null }); frame(W, q, 0.18, 0.08, ST); if (!k.lite) W.box('trim', q.u0 - 0.35, q.u1 + 0.35, 9.2, 9.42, 0, 0.2, ST); }
      if (kind === 'door') { for (const s of [-0.42, 0.42]) { const q = F.window(m + s, 0.55, 10.7, 13.1, { ...o, seed: s, leaves: 'closed' }); frame(W, q, 0.1, 0.05, ST); } } else { const n = pav ? 3 : 2; for (let i = 0; i < n; i++) { const q = F.window(m + (i - (n - 1) / 2) * 0.72, 0.44, 10.85, 12.25, { ...o, seed: i + m, leaves: null, d: 0.2 }); frame(W, q, 0.12, 0.07, ST); } }
      if (!pav && !k.lite) for (const [y0, y1] of [[1.0, 4.4], [5.8, 9.4], [10.7, 12.5]]) for (const [x, y] of [[a, m - 1.06], [m + 1.06, d]]) if (y - x > 0.15) W.rect('plaster', x, y, y0, y1, 0.02, BR);
      if (!pav && k.lite) W.rect('plaster', a + 0.1, m - 0.9, 1.0, 12.5, 0.02, BR);
      // the arched pediments over the cornice
      const r = pav ? 1.25 : 0.72, y0 = pav ? Y3 + 0.4 : Y3, P = (t, rr, y) => [m + Math.sin(t) * rr, y + Math.cos(t) * rr]; if (pav) { W.box('trim', m - 1.7, m + 1.7, Y3, Y3 + 0.45, -0.6, 0.3, ST); W.box('trim', m - 1.25, m + 1.25, Y3 - 1.0, Y3 + 1.5, -0.6, 0.2, ST); }
      const yc = pav ? y0 + 1.1 : y0 - 0.05, seg = k.lite ? 4 : 10, z = pav ? 0.32 : 0.2, NN = W.N(m); for (let i = 0; i < seg; i++) { const t0 = -Math.PI / 2 + (Math.PI * i) / seg, t1 = t0 + Math.PI / seg, [A, B, C, E] = [P(t0, r + 0.25, yc), P(t1, r + 0.25, yc), P(t0, 0, yc), P(t1, 0, yc)], T = W.T(m), tm = (t0 + t1) / 2, up = [T[0] * Math.sin(tm), Math.cos(tm), T[2] * Math.sin(tm)];
        k.quad('trim', [C, E, B, A].map(([u, y]) => W.P(u, y, z - 0.08)), [NN, NN, NN, NN], [0, 0, 0.3, 0, 0.3, 0.3, 0, 0.3], ST); k.quad('trim', [W.P(A[0], A[1], -0.5), W.P(B[0], B[1], -0.5), W.P(B[0], B[1], z + 0.08), W.P(A[0], A[1], z + 0.08)], [up, up, up, up], [0, 0, 0.3, 0, 0.3, 0.3, 0, 0.3], ST);
        if (!k.lite) { const D = P(t0, r + 0.02, yc), G = P(t1, r + 0.02, yc); k.quad('trim', [D, G, B, A].map(([u, y]) => W.P(u, y, z + 0.08)), [NN, NN, NN, NN], [0, 0, 0.3, 0, 0.3, 0.1, 0, 0.1], ST); } }
      if (mid && clock) { W.art('clock', m, yc + 0.05, 1.7, 1.7, z + 0.02); W.image('civic', m - 1.1, m + 1.1, Y3 + 0.03, Y3 + 0.5, 0.33, SIGN.aduana); } else if (!k.lite) W.art('medal', m, pav ? yc + 0.05 : yc + 0.32, pav ? 1.5 : 0.55, pav ? 1.5 : 0.55, z - 0.04, ST);
      if (!k.lite && pav) for (let y = 0.95; y < 9.6; y += 0.62) for (const [x, y2] of [[a, a + 0.7], [d - 0.7, d]]) if (Math.abs(y - Y1) > 0.3) W.rect('vertex', x, y2, y, y + 0.05, 0.013, LINE);
      if (mid) { W.balcony(m - 2.3, m + 2.3, 5.55, 0.8, ST, DK, { brackets: 1.5 }); if (!k.lite) for (const [s, C1, C2] of [[-1.3, '#d9a21c', '#c22a2a'], [0, '#c22a2a', '#e6b422'], [1.3, '#24418f', '#24418f']]) { const f = W.P(m + s, 6.4, 0.75), t = W.P(m + s, 9.3, 1.7); post(k, 0, f, t, 0.03, STEEL); W.rect('cloth', m + s - 0.12, m + s + 0.3, 7.0, 8.1, 1.32, col(C1)); W.rect('cloth', m + s - 0.12, m + s + 0.3, 8.1, 8.9, 1.32, col(C2)); } }
    }
    F.lay(0, L, [[0, Y3, 'stone', ST]]);
    W.profile('trim', 0, L, [[0, Y1 - 0.2], [0.14, Y1 - 0.12], [0.18, Y1 + 0.1], [0, Y1 + 0.2]], ST); W.profile('trim', 0, L, [[0, Y2 - 0.25], [0.3, Y2 - 0.12], [0.55, Y2], [0.55, Y2 + 0.18], [0, Y2 + 0.26]], ST); W.profile('trim', 0, L, [[0, Y3 - 0.55], [0.18, Y3 - 0.4], [0.42, Y3 - 0.12], [0.45, Y3 + 0.05], [0, Y3 + 0.12]], ST); W.box('trim', 0, L, Y3, Y3 + 0.5, -0.5, 0.05, ST);
    if (!k.lite) for (const u of spread(0.2, L - 0.2, 0.85)) W.box('trim', u - 0.12, u + 0.12, Y2 - 0.75, Y2 - 0.15, 0, 0.4, ST);
  };
  const line = (L0, n, pav, L, end = 'door') => { const f = (L - pav * 2 - 5) / (2 * n), r = [[L0, L0 + pav, end]]; for (let i = 0; i < n; i++) r.push([L0 + pav + i * f, L0 + pav + (i + 1) * f, 'bay']); r.push([L0 + pav + n * f, L0 + pav + n * f + 5, 'clock']); for (let i = 0; i < n; i++) r.push([L0 + pav + n * f + 5 + i * f, L0 + pav + n * f + 5 + (i + 1) * f, 'bay']); r.push([L0 + L - pav, L0 + L, end]); return r; };
  const A = new Wall(k, { a: p[0], b: p[4] }, base), B = new Wall(k, { a: p[4], b: p[3] }, base, 0), N = new Wall(k, { a: p[1], b: p[0] }, base), E = new Wall(k, { a: p[2], b: p[1] }, base), S = new Wall(k, { a: p[3], b: p[2] }, base), bays = (a, d) => spread(a, d, 3.3).map((u, _, q) => { const h = (d - a) / q.length / 2; return [u - h, u + h, 'bay']; });
  side(A, line(0, 3, 6.2, A.L), true); side(B, [...bays(0, B.L - 6), [B.L - 6, B.L, 'door']]); side(N, [[0, N.L, 'door']]); side(S, [[0, S.L, 'door']]); side(E, [[0, 6, 'door'], ...bays(6, E.L - 6), [E.L - 6, E.L, 'door']]);
  // a low metal roof behind the parapet
  const W = new Wall(k, { a: p[0], b: p[3] }, base), D = N.L, y0 = Y3 + 0.1, y1 = Y3 + 1.5, RF = col('#a9a294'); for (const [z0, z1] of [[-0.5, -D / 2], [0.5 - D, -D / 2]]) { const s = z0 > z1 ? 1 : -1; W.strip('vertex', 0.4, W.L - 0.4, y0, z0, y1, z1, 0.95, 0.3 * s, RF); if (!k.lite) for (let u = 1; u < W.L - 1; u += 0.9) W.strip('vertex', u, u + 0.05, y0 + 0.05, z0, y1 + 0.05, z1, 0.95, 0.3 * s, col('#c4bdae')); }
  for (const [u, s] of [[0.4, -1], [W.L - 0.4, 1]]) { const t = W.T(u), n = [t[0] * s, 0, t[2] * s], a = W.P(u, y0, -0.5), c = W.P(u, y0, 0.5 - D), m = W.P(u, y1, -D / 2); k.quad('vertex', [a, c, m, m], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], RF); }
  b.h = base + Y3 + 0.9 - (b.y || 0);
}

// ---------- Samoa: a low white box with its name on a grey band ----------
function samoa(k, b, base) {
  const p = pairs(b.p), T = 4.2, GREY = col('#7c8084'); rest(k, b, base, [0, 1, 2, 3], T, WHITE);
  for (let q = 0; q < 4; q++) { const W = flat(k, b, base, (q + 1) % 4, q), L = W.L; W.rect('plaster', 0, L, -4, 0.5, 0, WHITE); W.box('plaster', 0, L, T - 1.1, T, 0, 0.08, WHITE); if (k.lite) W.rect('vertex', 0, L, 0.5, T - 1.1, 0, PANE); else { ribbon(W, 0.2, L - 0.2, 0.5, T - 1.1, 1.6, col('#e8e4da'), STEEL, q); W.rect('plaster', 0, 0.2, 0.5, T - 1.1, 0, WHITE); W.rect('plaster', L - 0.2, L, 0.5, T - 1.1, 0, WHITE); } if (q !== 3) { W.box('vertex', L / 2 - 2.6, L / 2 + 2.6, T - 1.0, T + 0.7, 0.08, 0.2, GREY); W.image('civic', L / 2 - 2.5, L / 2 + 2.5, T - 0.95, T + 0.65, 0.22, SIGN.samoa); } slab(W, 0, L, T - 1.05, 1.1, 0.12, WHITE, 'plaster'); }
  roofline(k, b, base, T, col('#cfccc4'));
  // the row of steel masts with crossbars on the quay south of the tourist office
  const u = [0.322, 0.947]; for (let i = 0; i < 7; i++) { const x = 522 + u[0] * (12 + i * 9), z = 218 + u[1] * (12 + i * 9), c = col('#a8acae'); post(k, base, [x, -1, z], [x, 7.2, z], 0.13, c); if (k.lite) continue; const W = new Wall(k, { a: [x - u[1] * 3, z + u[0] * 3], b: [x + u[1] * 3, z - u[0] * 3] }, base); for (const s of [W, new Wall(k, { a: W.o.b, b: W.o.a }, base)]) s.box('vertex', 0, s.L, 7.1, 7.4, 0, 0.2, c); }
}

// ---------- the seaside cafés: white sails on masts, wind screens of glass ----------
function sail(k, base, ring, peak, y1, y0, c) {
  const n = ring.length, m = k.lite ? 2 : 6, edge = []; ring.forEach((a, i) => { const d = ring[(i + 1) % n]; edge.push([a[0], y0, a[1]]); for (const t of [0.25, 0.5, 0.75]) { const q = 0.16 * Math.sin(t * Math.PI), x = a[0] + (d[0] - a[0]) * t, z = a[1] + (d[1] - a[1]) * t; edge.push([x + (peak[0] - x) * q, y0 + 0.35 * Math.sin(t * Math.PI), z + (peak[1] - z) * q]); } });
  const V = (i, j) => { const e = edge[i % edge.length], t = 0.03 + (0.97 * j) / m; return [peak[0] + (e[0] - peak[0]) * t, base + e[1] + (y1 - e[1]) * (1 - t) ** 1.9, peak[1] + (e[2] - peak[1]) * t]; };
  for (let i = 0; i < edge.length; i++) for (let j = 0; j < m; j++) { const q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)]; k.plate('vertex', q, c); k.plate('vertex', q, c.clone().multiplyScalar(0.8), undefined, false); }
  post(k, base, [peak[0], 0, peak[1]], [peak[0], y1 + 0.5, peak[1]], 0.09, STEEL); if (!k.lite) for (const a of ring) post(k, base, [a[0], 0, a[1]], [a[0], y0 + 0.1, a[1]], 0.05, STEEL);
}
const cafe = (split, hut) => (k, b, base) => {
  const p = pairs(b.p), n = p.length, ICE = col('#a9c6c6', 1.05), HEDGE = col('#4d6b34'), c = col('#f6f3ea', 1.12);
  split.forEach((q, i) => { const r = q.map((j) => (Array.isArray(j) ? [(p[j[0]][0] + p[j[1]][0]) / 2, (p[j[0]][1] + p[j[1]][1]) / 2] : p[j])), m = [0, 1].map((a) => r.reduce((s, v) => s + v[a], 0) / r.length); sail(k, base, r, m, 6.6 + (i % 2) * 0.9, 3.1, c); });
  for (let q = 0; q < n; q++) { const W = flat(k, b, base, (q + 1) % n, q), L = W.L; W.box('plaster', 0, L, -2, 0.35, -0.16, 0, WHITE); if (q % 3 === 2) W.box('vertex', 0, L, 0.3, 1.5, -0.7, 0, HEDGE); else { W.box('vertex', 0, L, 0.5, 1.75, -0.08, -0.04, ICE); if (!k.lite) for (const u of [0.03, ...spread(0, L, 2), L - 0.03]) W.box('vertex', u - 0.03, u + 0.03, 0.3, 1.85, -0.09, 0, STEEL); } }
  // the bar in the middle, the floor, white tables
  k.polygon('stone', p, base + 0.12, col('#c4bba9')); const [h0, h1] = hut, H = new Wall(k, { a: h0, b: h1 }, base), R = new Wall(k, { a: h1, b: h0 }, base); H.box('plaster', 0, H.L, 0, 2.9, -3, 0, WHITE); R.rect('plaster', 0, R.L, 0, 2.9, 3, WHITE); if (!k.lite) { H.rect('vertex', 0.5, H.L - 0.5, 1.0, 2.5, 0.02, DARK); H.box('wood', 0.3, H.L - 0.3, 0.85, 1.0, 0, 0.4, WOOD);
    const inside = (x, z) => { let o = false; for (let i = 0, j = n - 1; i < n; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; }, xs = p.map((v) => v[0]), zs = p.map((v) => v[1]); for (let x = Math.min(...xs) + 1; x < Math.max(...xs); x += 2.6) for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += 2.6) { if (![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => inside(x + i, z + j)) || Math.hypot(x - (h0[0] + h1[0]) / 2, z - (h0[1] + h1[1]) / 2) < 3.6) continue; k.plate('vertex', [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]].map(([i, j]) => [x + i, base + 0.86, z + j]), WHITE); post(k, base, [x, 0.1, z], [x, 0.86, z], 0.04, STEEL); for (const s of [-0.75, 0.75]) { k.plate('vertex', [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]].map(([i, j]) => [x + s + i, base + 0.56, z + j]), WHITE); post(k, base, [x + s * 1.25, 0.1, z], [x + s * 1.25, 0.98, z], 0.16, WHITE); } } }
  b.h = base + 3.2 - (b.y || 0);
};

export const WATERFRONT_BUILD = { [SHELL]: concha, [INFO]: info, [CUSTOMS]: customs, [SAMOA]: samoa, [MEDI]: cafe([[1, 2, [2, 3], [6, 7], 7, 0], [[2, 3], 3, 4, 5, 6, [6, 7]]], [[600, 130], [600.5, 136]]), [MIRAMAR]: cafe([[0, 1, 2, [2, 7], 8], [2, 3, 4, [4, 7], [7, 8]], [4, 5, 6, 7, [4, 7]]], [[645, 94], [649, 90]]) };
