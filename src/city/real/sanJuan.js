// Carrer de Sant Joan under the rock of the castle, redrawn by eye after two open photos by Varondán ("Calle San Juan, Alicante" 01 and 02 on Wikimedia
// Commons, CC BY-SA 4.0; docs/report-real-look.md): the new row in yellow, lilac and white with its timber-clad end, and the old coloured houses beside it.
// Backs, the ground floors behind the parked cars and the exact colours of the last houses are guesses.
import { pairs } from '../geo.js';
import { col, Wall } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { flat, frame, rest } from './corners.js';
import { CRUZ } from './santaCruzArt.js';
import { LEAF } from './cruzParts.js';

const w = (n) => 'way/' + n, ROW = 'relation/3609183', PAIR = w(269011560);
const IRON = col('#2b2d30'), CREAM = col('#ecd9c0', 1.12), WHITE = col('#f6f4f0', 1.14), LILAC = col('#dfe4f2', 1.12), YELLOW = col('#f3d68f', 1.12), TIMBER = col('#8d7a69', 1.0), DARK = col('#3a3330'), TILE = col('#c98a68');
// front edge of the outline, colour, frames, bays, cornice
const OLD = {
  [w(269011563)]: [2, '#b06058', '#f1ece2', 2, 'red'], [w(269011562)]: [2, '#f0d078', '#f4e8cc', 2, null], [w(269011567)]: [0, '#e9c6b8', '#c98f7c', 2, null], [w(269011561)]: [0, '#e6bba6', '#f1e4d6', 2, 'red'],
  [w(269011559)]: [0, '#9c5c52', '#e9dfd2', 2, 'red'], [w(269011573)]: [6, '#d9dcec', '#8d6a5a', 3, null], [w(269011558)]: [2, '#f0dfb6', '#b98662', 2, 'red'], [w(269011569)]: [3, '#eef0f4', '#6f88b4', 2, null],
  [w(269011570)]: [3, '#efe3cf', '#a9775a', 2, null], [w(269011571)]: [3, '#d39c84', '#efe0d0', 2, 'red'],
};
const front = (b) => (b.id === ROW ? 1 : b.id === PAIR ? 2 : OLD[b.id][0]);
export const SANJUAN_IDS = [ROW, PAIR, ...Object.keys(OLD)];
const N = { [ROW]: 4, [PAIR]: 4 }, SIZE = { [w(269011573)]: 8, [w(269011569)]: 5, [w(269011570)]: 5, [w(269011571)]: 5 };
export const SANJUAN_FRONTS = Object.fromEntries(SANJUAN_IDS.map((id) => { const q = front({ id }), n = N[id] || SIZE[id] || 4; return [id, [[(q + 1) % n, q]]]; }));

// the paved strip between the houses and the street, laid on the slope
function apron(k, S, base, H, out) {
  const n = Math.max(2, Math.round(S.L / 2.5)), y = (v) => H(v[0], v[2]) + 0.3;
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const u0 = (S.L * i) / n, u1 = (S.L * (i + 1)) / n, z0 = (out * j) / 2, z1 = (out * (j + 1)) / 2, p = [[u0, z1], [u1, z1], [u1, z0], [u0, z0]].map(([u, z]) => { const v = S.P(u, 0, z); return [v[0], y(v), v[2]]; });
    k.plate('stone', p, col('#cfc4b2', 1.1), [u0 / 2.6, z1 / 2.6, u1 / 2.6, z1 / 2.6, u1 / 2.6, z0 / 2.6, u0 / 2.6, z0 / 2.6]);
    if (j === 1) S.k.plate('stone', [p[0], p[1], [p[1][0], p[1][1] - 1, p[1][2]], [p[0][0], p[0][1] - 1, p[0][2]]], CREAM);
  }
}
// an open loggia: the opening, its shaded back wall and a rail
function loggia(S, F, u, width, y0, y1, c, arched) {
  const h = F.open({ u0: u - width / 2, u1: u + width / 2, y0, y1, rise: arched ? width / 2.1 : 0, d: 0.9 }); S.rect('vertex', h.u0 - (S.k.lite ? 0 : 0.6), h.u1 + (S.k.lite ? 0 : 0.6), y0 - (S.k.lite ? 0 : 0.4), y1 + (S.k.lite ? 0 : 0.3), S.k.lite ? 0.03 : -1.6, c.clone().multiplyScalar(0.42));
  if (!S.k.lite) S.rail(h.u0 + 0.03, h.u1 - 0.03, y0, -0.12, 0.95, IRON, false);
}

// ---------- the new row: six fronts of three floors in one long body, loggias at the top, the west end behind timber slats ----------
function row(k, b, base, H) {
  const p = pairs(b.p), S = flat(k, b, base, 2, 1), L = S.L, F = new Front(S), G = 3.0, T = 9.9, f1 = 3.35, f2 = 6.55, tw = L * 0.125, o = { frame: col('#e8e4da'), shutter: col('#ddd7c8'), d: 0.16 };
  const units = [[YELLOW, 7, 'aar', 'bw'], [LILAC, 6, 'wrr', 'wb'], [WHITE, 5.2, 'rr', 'bw'], [LILAC, 5.6, 'waa', 'wb'], [YELLOW, 4.9, 'rr', 'bw'], [WHITE, 5.2, 'wrr', 'bw']], sum = units.reduce((s, q) => s + q[1], 0);
  let u0 = tw; for (const [c, share, top, mid] of units) {
    const u1 = u0 + ((L - tw) * share) / sum, m = [...top], step = (u1 - u0 - 0.8) / m.length;
    m.forEach((t, i) => loggia(S, F, u0 + 0.4 + step * (i + 0.5), t === 'w' ? Math.min(1.7, step * 0.82) : Math.min(1.15, step * 0.62), f2 + 0.55, f2 + 2.65, c, t === 'a'));
    [...mid].forEach((t, i) => { const u = u0 + (u1 - u0) * (i ? 0.72 : 0.3), h = F.window(u, 1.05, f1 + (t === 'b' ? 0.1 : 0.85), f1 + 2.3, { ...o, seed: u, leaves: (i + Math.round(u)) % 3 ? 'closed' : null }); frame(S, h, 0.14, 0.04, CREAM, t !== 'b'); if (t === 'b') { slab(S, h.u0 - 0.35, h.u1 + 0.35, f1 + 0.08, 0.55, 0.16, CREAM); S.rail(h.u0 - 0.32, h.u1 + 0.32, f1 + 0.08, 0.5, 0.95, IRON); } });
    [0.22, 0.5, 0.78].forEach((t, i) => { const u = u0 + (u1 - u0) * t, door = i === 1; F.window(u, door ? 1.1 : 0.95, door ? 0.05 : 0.95, 2.35, { ...o, shutter: door ? DARK : o.shutter, frame: DARK, seed: u + 5, leaves: 'closed' }); });
    F.lay(u0, u1, [[0, G, 'stone', CREAM], [G, T, 'plaster', c]]); S.box('trim', u0, u0 + 0.12, G, T, 0, 0.04, CREAM); u0 = u1;
  }
  S.rect('stone', 0, L, -5, 0, 0, CREAM); S.box('trim', tw, L, G - 0.1, G + 0.08, 0, 0.07, CREAM); S.box('trim', 0, L, T, T + 0.22, -0.3, 0.14, CREAM);
  const clad = (W, a, c) => { for (const [y0, y1] of [[0, 3.0], [3.35, 6.5], [6.85, T]]) { W.rect('slats', a, c, y0, y1, 0.1, TIMBER); W.rect('vertex', a, c, y0 - 0.35, y0, 0.12, CREAM); } W.rect('plaster', a, c, -5, T, 0, CREAM); };
  clad(S, 0, tw);
  // the ends: timber to the west; to the east the pale front part and the yellow gable behind it
  const west = flat(k, b, base, 3, 2), east = flat(k, b, base, 1, 0), D = 4.4; clad(west, 0, west.L); west.box('trim', 0, west.L, T, T + 0.22, -0.3, 0.14, CREAM);
  { const G2 = new Front(east); G2.open({ u0: 1.3, u1: 2.7, y0: f2 + 0.4, y1: f2 + 2.5, rise: 0, d: 0.3 }); east.rect('vertex', 1.3, 2.7, f2 + 0.4, f2 + 2.5, k.lite ? 0.02 : -0.28, col('#8fa39a')); G2.window(D + 1.3, 1.1, G + 0.3, G + 2.0, { ...o, seed: 3, leaves: 'closed' }); G2.lay(0, D, [[0, G, 'stone', CREAM], [G, T, 'plaster', col('#eceaf0', 1.12)]]); G2.lay(D, east.L, [[0, G, 'stone', CREAM], [G, T + 0.7, 'plaster', YELLOW]]); east.rect('stone', 0, east.L, -5, 0, 0, CREAM); if (!k.lite) for (const u of [D + 4.2, D + 8]) east.rect('vertex', u - 0.33, u + 0.33, T - 2.66, T - 2, 0.02, DARK); }
  const back = flat(k, b, base, 0, 3); back.rect('plaster', 0, back.L, -5, T + 0.7, 0, CREAM);
  // roofs: a terrace over the front part, a low tiled ridge over the deep one
  const lerp = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], d = D / east.L, r = (1 + d) / 2, E = (t) => lerp(p[1], p[0], t), W = (t) => lerp(p[2], p[3], t), at = (q, y) => [q[0], base + y, q[1]], e0 = T + 0.7, top = T + 3.0;
  k.polygon('stone', [E(0), E(d), W(d), W(0)], base + T + 0.05, CREAM); k.plate('plaster', [at(W(d), T), at(E(d), T), at(E(d), e0), at(W(d), e0)], YELLOW, [0, 0, 16, 0, 16, 0.4, 0, 0.4]);
  const LL = L / 3.2, SS = (east.L * (1 - d)) / 2 / 3.2; k.plate('tile', [at(W(d), e0), at(E(d), e0), at(E(r), top), at(W(r), top)], TILE, [0, 0, LL, 0, LL, SS, 0, SS]); k.plate('tile', [at(E(1), e0), at(W(1), e0), at(W(r), top), at(E(r), top)], TILE, [0, 0, LL, 0, LL, SS, 0, SS]);
  for (const [X, c, s] of [[E, YELLOW, 1], [W, col('#c9d3dc', 1.05), -1]]) { const n = [east.n[0] * s, 0, east.n[1] * s], q = [at(X(d), T), at(X(1), T), at(X(1), e0), at(X(r), top)]; k.quad('plaster', [q[0], q[1], q[2], at(X(d), e0)], [n, n, n, n], [0, 0, 5, 0, 5, 0.3, 0, 0.3], c); k.quad('plaster', [at(X(d), e0), q[2], q[3], q[3]], [n, n, n, n], [0, 0, 5, 0, 2.5, 1, 2.5, 1], c); }
  apron(k, S, base, H, 2.6);
}

// ---------- the old houses: three floors, two or three bays, balconies with washing lines, a flat roof with a room on it ----------
function facade(k, S, u0, u1, { wall, trim, bays, brick, seed, foot }) {
  const F = new Front(S), f = 3.05, T = 9.45, o = { frame: col('#6a4a34'), shutter: col('#cdbb98'), d: 0.18 }, at = spread(u0 + 0.25, u1 - 0.25, (u1 - u0 - 0.5) / bays), wd = Math.min(1.1, ((u1 - u0) / bays) * 0.55);
  at.forEach((u, i) => { const door = i === seed % bays, h = F.window(u, wd, door ? 0.05 : 0.9, 2.4, { ...o, shutter: door ? DARK : o.shutter, seed: seed + i, leaves: door || i % 2 ? 'closed' : null }); frame(S, h, 0.12, 0.05, trim, !door); });
  for (const r of [1, 2]) {
    const y = r * f + 0.15; at.forEach((u, i) => { const h = F.window(u, wd, y + 0.05, y + 2.25, { ...o, seed: seed * 3 + r * 7 + i, leaves: (seed + r + i) % 3 === 0 ? 'closed' : null }); frame(S, h, 0.13, 0.05, trim, false); });
    if ((seed + r) % 2) { const a = at[0] - wd / 2 - 0.3, c = at[at.length - 1] + wd / 2 + 0.3; slab(S, a, c, y + 0.03, 0.75, 0.2, wall); S.rail(a + 0.03, c - 0.03, y + 0.03, 0.7, 0.98, IRON); } else for (const u of at) { slab(S, u - wd / 2 - 0.3, u + wd / 2 + 0.3, y + 0.03, 0.5, 0.14, wall); S.rail(u - wd / 2 - 0.27, u + wd / 2 + 0.27, y + 0.03, 0.46, 0.98, IRON); }
  }
  F.lay(u0, u1, [[0, T + 0.8, 'plaster', wall]]); S.rect('plaster', u0, u1, -5, 0, 0, foot || wall); if (foot) S.rect('plaster', u0, u1, 0, 0.75, 0.015, foot);
  if (brick) { S.box('vertex', u0, u1, T - 0.05, T + 0.1, 0, 0.16, col('#b06a4c')); S.box('vertex', u0, u1, T + 0.1, T + 0.24, 0, 0.3, col('#a5563e')); } else S.box('trim', u0, u1, T, T + 0.16, 0, 0.16, trim);
  S.box('plaster', u0, u1, T + 0.8, T + 0.9, -0.25, 0.05, wall); return T;
}
function old(k, b, base, H) {
  const [q, wall, trim, bays, brick] = OLD[b.id], p = pairs(b.p), n = p.length, S = flat(k, b, base, (q + 1) % n, q), c = col(wall, 1.12), seed = +b.id.slice(-2), T = facade(k, S, 0, S.L, { wall: c, trim: col(trim, 1.08), bays, brick, seed, foot: seed % 2 ? col('#b9aa98') : null });
  rest(k, b, base, [q], T + 0.85, c); k.polygon('stone', p, base + T + 0.1, col('#b9654a', 1.05)); room(k, S, base, T, c, seed); apron(k, S, base, H, 4);
}
// a room for the washing on the roof
function room(k, S, base, T, c, seed) {
  const a = S.L * (seed % 2 ? 0.12 : 0.45), l = Math.min(2.8, S.L * 0.45), q = [S.P(a, 0, -2.2), S.P(a + l, 0, -2.2), S.P(a + l, 0, -5), S.P(a, 0, -5)].map((v) => [v[0], v[2]]);
  for (let i = 0; i < 4; i++) { const V = new Wall(k, { a: q[i], b: q[(i + 1) % 4] }, base); V.rect('plaster', 0, V.L, T, T + 2.5, 0, c); if (i === 0 && !k.lite) V.rect('vertex', 0.4, 1.25, T, T + 2.0, 0.02, col('#5a4434')); } k.polygon('stone', q, base + T + 2.5, col('#b9654a', 1.05));
}
// the white pair at the start of the old row, with the timber pergola and the bougainvillea in front
function pair(k, b, base, H) {
  const S = flat(k, b, base, 3, 2), L = S.L, m = L * 0.42, ORANGE = col('#d98a5e', 1.05), T = facade(k, S, 0, m, { wall: WHITE, trim: ORANGE, bays: 2, brick: true, seed: 2 }); facade(k, S, m, L, { wall: WHITE, trim: ORANGE, bays: 2, brick: true, seed: 3 });
  // the higher left part: a wall with a small window and the glazed door to a balcony
  const F = new Front(S); F.window(1.1, 0.55, T + 1.5, T + 2.2, { frame: DARK, shutter: DARK, seed: 1, leaves: null, d: 0.15 }); F.window(m - 1.1, 1.3, T + 0.95, T + 3.0, { frame: DARK, shutter: DARK, seed: 4, leaves: null, d: 0.15 }); F.lay(0, m, [[T + 0.9, T + 3.5, 'plaster', WHITE]]); S.rail(m - 1.85, m - 0.35, T + 0.95, 0.25, 0.95, IRON);
  for (const [u, s] of [[0, -1], [m, 1]]) S.side('plaster', u, T + 0.8, T + 3.5, -5, 0, s, WHITE); { const q = [S.P(0, 0, 0), S.P(m, 0, 0), S.P(m, 0, -5), S.P(0, 0, -5)].map((v) => [v[0], v[2]]); k.polygon('stone', q, base + T + 3.3, col('#b9654a', 1.05)); new Wall(k, { a: q[2], b: q[3] }, base).rect('plaster', 0, m, T, T + 3.5, 0, WHITE); }
  if (!k.lite) S.rail(m + 0.2, L - 0.1, T + 0.9, -0.12, 0.9, IRON, false);
  rest(k, b, base, [2], T + 0.85, WHITE); k.polygon('stone', pairs(b.p), base + T + 0.1, col('#b9654a', 1.05)); apron(k, S, base, H, 5.5);
  const wood = col('#5f4a3c'), z = 3.6; S.box('vertex', 0.1, L - 0.1, 2.75, 2.95, z - 0.1, z + 0.1, wood); for (let i = 0; i <= 4; i++) { const v = S.P(0.2 + ((L - 0.4) * i) / 4, 0, z); k.revolve('vertex', v[0], v[2], base, [[0.08, -1.5], [0.08, 2.75]], 4, wood); }
  if (k.lite) return; for (let u = 0.3; u < L - 0.2; u += 0.8) S.box('vertex', u, u + 0.08, 2.95, 3.05, 0.02, z + 0.35, wood);
  for (const [u, c] of [[0.4, 'bougain'], [1.5, 'bougain'], [2.4, 'bougain'], [5.4, 'vine'], [8.7, 'bougain']]) for (const [dy, dz] of [[0, 0.16], [0.6, -0.5], [-1.1, 0.12]]) S.image('cruz', u, u + 1.7, 1.75 + dy, 3.35 + dy, z + dz, CRUZ[c], LEAF);
}
export const SANJUAN_BUILD = { [ROW]: row, [PAIR]: pair, ...Object.fromEntries(Object.keys(OLD).map((id) => [id, old])) };
