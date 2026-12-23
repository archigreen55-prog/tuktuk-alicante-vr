// Eight houses of the centre redrawn from open photos (docs/report-real-look.md): Alberola, the old Telephone Exchange, Banco Central
// and Gobierno Militar on Avenida de la Constitución, La Unión y el Fénix, Baena, Mora-Otero and Codesa.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { CornerWall, Front, shop, closeEnds, slab, hole, spread, crossing } from './rambla.js';

const ALBEROLA = 'way/265997340', TELEFONICA = 'way/265997346', BANCO = 'way/265997616', GOBIERNO = 'way/265997615', FENIX = 'way/266302624', BAENA = 'way/266831636', MORA = 'way/266831642', CODESA = 'way/268677423';
const IRON = col('#1f2123'), DARK = col('#191a1b'), BROWN = col('#4b3227'), WHITE = col('#f2f2ee');
const shade = (c, k) => c.clone().multiplyScalar(k);

// the street walls of each house, left to right as seen from outside: [from, to] for a flat one, [A, B of the first street, two points
// of the second street, radius] for one that turns a corner. `on`: edges of the outline that these walls cover
const PLAN = {
  [ALBEROLA]: { walls: [[3, 2]], on: [2] }, [TELEFONICA]: { walls: [[5, 4]], on: [4] }, [BANCO]: { walls: [[6, 5]], on: [5] },
  [GOBIERNO]: { walls: [[5, 4], [6, 5]], on: [4, 5] }, [MORA]: { walls: [[4, 3]], on: [3] }, [CODESA]: { walls: [[3, 2, 2, 1, 0.05]], on: [1, 2] },
  [BAENA]: { walls: [[13, 9, 4, 2, 5]], on: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, [FENIX]: { walls: [[5, 4, 0, 13, 3.6], [0, 13, 8, 7, 4.2]], on: [0, 1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13], split: 0.74 },
};
export const CENTRE_IDS = Object.keys(PLAN);
export const CENTRE_FRONTS = Object.fromEntries(CENTRE_IDS.map((id) => [id, PLAN[id].walls.map((w) => [w[0], w[1]])]));

function walls(k, b, base) {
  const p = pairs(b.p), { walls: list, split } = PLAN[b.id];
  return list.map((w, i) => {
    if (w.length === 2) return new Wall(k, { a: p[w[0]], b: p[w[1]], seed: w[0] * 0.37 }, base);
    const [a, c, d, e, R] = w, C = c === d ? p[c] : crossing(p[a], p[c], p[d], p[e]); let A = p[a], B = p[e];
    if (split) { const q = i ? [p[a], p[c]] : [p[d], p[e]], m = [0, 1].map((j) => q[0][j] + (q[1][j] - q[0][j]) * split); if (i) A = m; else B = m; }   // two corners share one street wall
    return new CornerWall(k, A, C, B, R, base);
  });
}
// the walls away from the street: party walls stay plain, free ones get plain windows
function rest(k, b, base, top, mat, c, o, B = 4.6, f = 3.2) {
  const p = pairs(b.p), n = p.length, on = new Set(PLAN[b.id].on);
  for (let q = 0; q < n; q++) {
    if (on.has(q)) continue; const W = new Wall(k, { a: p[(q + 1) % n], b: p[q], seed: q * 0.31 }, base), F = new Front(W);
    if (!((b.e.charCodeAt(q) - 48) & 1) && W.L > 4) for (let y = B; y + 2.8 < top; y += f) spread(0.6, W.L - 0.6, 3.6).forEach((u, i) => F.window(u, 1.2, y + 0.9, y + 2.4, { ...o, seed: i + y, leaves: (i + Math.round(y)) % 3 ? null : 'closed' }));
    F.lay(0, W.L, [[-4, top, mat, c]]);
  }
}
const roof = (k, b, y, c = '#b9ab98') => k.polygon('stone', pairs(b.p), y, col(c));
// a flat frame round an opening
const frame = (W, h, w, z, c) => { if (W.k.lite) return; for (const [a, b, y0, y1] of [[h.u0 - w, h.u0, h.y0, h.y1 + w], [h.u1, h.u1 + w, h.y0, h.y1 + w], [h.u0, h.u1, h.y1, h.y1 + w]]) W.box('trim', a, b, y0, y1, 0, z, c); };
const gable = (W, u, w, y, z, c) => { if (W.k.lite) return; W.box('trim', u - w / 2, u + w / 2, y, y + 0.12, 0, z, c); const N = W.N(u), a = [u - w / 2, y + 0.12], b = [u + w / 2, y + 0.12], t = [u, y + 0.12 + w * 0.24]; for (const [p, q] of [[a, t], [t, b]]) { W.k.quad('trim', [W.P(p[0], y + 0.12, z * 0.6), W.P(q[0], y + 0.12, z * 0.6), W.P(...q, z * 0.6), W.P(...p, z * 0.6)], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], c); const l = Math.hypot(q[0] - p[0], q[1] - p[1]), T = W.T(u), s = (q[1] - p[1]) / l, n = [T[0] * -s, (q[0] - p[0]) / l, T[2] * -s]; W.k.quad('trim', [W.P(p[0], p[1] + 0.1, z), W.P(q[0], q[1] + 0.1, z), W.P(q[0], q[1] + 0.1, 0), W.P(p[0], p[1] + 0.1, 0)], [n, n, n, n], [0, 0, 1, 0, 1, 0.2, 0, 0.2], c); W.k.quad('trim', [W.P(p[0], p[1] - 0.04, z), W.P(q[0], q[1] - 0.04, z), W.P(q[0], q[1] + 0.1, z), W.P(p[0], p[1] + 0.1, z)], [N, N, N, N], [0, 0, 1, 0, 1, 0.1, 0, 0.1], c); } };
const post = (W, u, z, y0, y1, r, c) => { const q = W.P(u, 0, z); W.k.revolve('trim', q[0], q[2], W.base, [[r * 1.5, y0], [r * 1.5, y0 + 0.12], [r, y0 + 0.2], [r * 0.88, y1 - 0.24], [r * 1.5, y1 - 0.1], [r * 1.5, y1]], 8, c); };
const door = (W, F, u, w, y1, c, rise = 0) => { const h = F.open(hole(u, w, 0, y1, rise, 0.35)); if (W.k.lite) { W.rect('vertex', h.u0, h.u1, 0, y1 - rise * 0.4, 0.03, shade(c, 0.6)); return h; } W.rect('wood', h.u0, h.u1, 0, y1, -0.34, c); for (const s of [0.06, 0.53]) { W.image('room', h.u0 + w * s, h.u0 + w * (s + 0.41), 1.3, y1 * 0.7, -0.32, [0.004, 0.004, 0.246, 0.496]); W.box('wood', h.u0 + w * s, h.u0 + w * (s + 0.41), 0.25, 1.15, -0.34, -0.28, shade(c, 1.25)); } return h; };
// a glazed bay in front of a wall: a box with ribbons of windows; `parts` windows to a floor
export function bay(k, W, u0, u1, z, y0, y1, floors, h0, h1, parts, wall, o, rail) {
  const V = Object.assign(Object.create(Object.getPrototypeOf(W)), W); if (W.shift) V.off = W.off + z; else V.o = { ...W.o, a: W.P(0, 0, z).filter((_, i) => i !== 1) };
  const G = new Front(V), us = spread(u0 + 0.22, u1 - 0.22, (u1 - u0 - 0.44) / parts), w = (u1 - u0 - 0.44) / parts - 0.12;
  floors.forEach((y, i) => us.forEach((u, j) => { const h = G.window(u, w, y + h0, y + h1, { ...o, d: 0.16, seed: i * 5 + j, leaves: o.leaves === undefined ? ((i * 3 + j * 5 + Math.round(u0)) % 4 === 1 ? 'closed' : null) : o.leaves }); if (rail) V.rail(h.u0, h.u1, h.y0, 0.06, 0.5, rail, false); }));
  G.lay(u0, u1, [[y0, y1, 'plaster', wall]]);
  for (const [u, s] of [[u0, -1], [u1, 1]]) { V.side('plaster', u, y0, y1, -z, 0, s, wall); if (!k.lite && z > 0.7) for (const y of floors) V.side('vertex', u + s * 0.01, y + h0, y + h1, -z + 0.15, -0.15, s, col('#30383d')); }
  V.flat('plaster', u0, u1, y1, -z, 0, 1, wall); V.flat('plaster', u0, u1, y0, -z, 0, -1, shade(wall, 0.7)); return V;
}

function alberola(k, b, base) {
  const [W] = walls(k, b, base), L = W.L, F = new Front(W), wall = col('#f0a878', 1.08), trim = col('#f6dcba', 1.1), wood = col('#3b2a22'), o = { frame: BROWN, shutter: col('#5a4a44') }, B = 4.9, f = 3.35, T = B + 5 * f, t = 4.0, us = spread(t + 0.2, L - t - 0.2, (L - 2 * t - 0.4) / 5), C = L / 2;
  for (const s of [0, 1]) spread(s ? C + 1.8 : 0.4, s ? L - 0.4 : C - 1.8, 4).forEach((u, i) => { shop(k, F, u, 3.3, 3.5, i + s); }); door(W, F, C, 2.3, 3.7, BROWN);
  us.forEach((u, i) => { const mid = i === 2; F.window(u, 1.25, B + (i === 0 || i === 4 ? 0.9 : 0.1), B + 2.65, { ...o, seed: i, leaves: i === 1 ? 'closed' : null }); F.window(u, 1.2, B + f + 0.1, B + f + 2.5, { ...o, seed: i + 3 }); F.window(u, 1.15, B + 2 * f + (mid ? 0.95 : 0.1), B + 2 * f + 2.45, { ...o, seed: i + 5, leaves: i > 2 ? 'closed' : null }); F.window(u, i % 4 ? 2.1 : 1.1, B + 3 * f + 0.8, B + 3 * f + 2.45, { ...o, seed: i + 8 }); F.window(u, 1.05, B + 4 * f + 0.9, B + 4 * f + 2.3, { ...o, seed: i, leaves: i % 2 ? 'closed' : null }); });
  F.lay(0, C - 1.7, [[0, B, 'stone', col('#d3b486', 1.05)]]); F.lay(C - 1.7, C + 1.7, [[0, B, 'plaster', wall]]); F.lay(C + 1.7, L, [[0, B, 'stone', col('#c9c0b2', 1.05)]]); F.lay(0, L, [[B, T + 0.4, 'plaster', wall]]); W.rect('stone', 0, L, -5, 0, 0, col('#c9c0b2')); slab(W, 0, L, B, 0.35, 0.25, trim);
  for (const h of F.hs.filter((h) => h.y0 > B - 0.1 && h.y0 < B + 3 * f)) frame(W, h, 0.2, 0.07, trim);
  const bal = (u0, u1, y) => { slab(W, u0, u1, y, 0.75, 0.12, wood); W.rail(u0 + 0.03, u1 - 0.03, y, 0.7, 0.95, IRON); }; bal(us[1] - 1.1, us[3] + 1.1, B + 0.06); bal(us[0] - 1.1, us[1] + 0.95, B + f + 0.02); bal(us[3] - 0.95, us[4] + 1.1, B + f + 0.02); for (const i of [0, 1, 3, 4]) { bal(us[i] - 0.9, us[i] + 0.9, B + 2 * f + 0.02); if (!k.lite) W.profile('trim', us[i] - 0.95, us[i] + 0.95, [[0, B + 2 * f - 0.6], [0.15, B + 2 * f - 0.5], [0.35, B + 2 * f - 0.22], [0.35, B + 2 * f - 0.14], [0, B + 2 * f - 0.1]], trim); }
  slab(W, C - 1.35, C + 1.35, B + f + 0.05, 0.85, 0.35, trim); W.balustrade(C - 1.3, C + 1.3, B + f + 0.05, 0.8, 0.95, trim, { piers: 1 }); gable(W, C, 2.1, B + f + 2.75, 0.25, trim); if (!k.lite) for (const s of [-1, 1]) post(W, C + s * 1.3, 0.35, B, B + f - 0.3, 0.13, trim);
  // twisted columns of the fourth floor, the gallery of the fifth, the wooden eaves
  const y4 = B + 3 * f, y5 = B + 4 * f; W.profile('trim', us[1] - 1.5, us[3] + 1.5, [[0, y4 + 0.35], [0.22, y4 + 0.45], [0.22, y4 + 0.7], [0, y4 + 0.75]], trim); W.profile('trim', t, L - t, [[0, y5 - 0.35], [0.15, y5 - 0.3], [0.3, y5 - 0.05], [0.3, y5 + 0.1], [0, y5 + 0.15]], trim);
  if (!k.lite) { const cs = [us[1] - 1.35, (us[1] + us[2]) / 2, (us[2] + us[3]) / 2, us[3] + 1.35]; for (const u of cs) { const q = W.P(u, 0, 0.16); k.revolve('trim', q[0], q[2], base, [[0.17, y4 + 0.75], [0.12, y4 + 0.95], [0.12, y5 - 0.6], [0.18, y5 - 0.38]], 8, trim, { twist: (a, y) => 1 + 0.16 * Math.sin(a * 2 + y * 9) }); } for (const u of [cs[0], cs[1] - 0.17, cs[1] + 0.17, cs[2] - 0.17, cs[2] + 0.17, cs[3]]) post(W, u, 0.18, y5 + 0.2, T + 0.15, 0.11, trim); for (let i = 0; i < 3; i++) W.balustrade(cs[i] + 0.3, cs[i + 1] - 0.3, y5 + 0.12, 0.22, 0.75, trim, { piers: 0 }); }
  const eaves = (u0, u1, y, z) => { W.profile('vertex', u0, u1, [[0, y - 0.35], [0.12, y - 0.3], [0.2, y - 0.05], [z, y + 0.12], [z, y + 0.24], [0, y + 0.55]], wood); if (!k.lite) for (let u = u0 + 0.15; u < u1; u += 0.5) W.box('vertex', u, u + 0.12, y - 0.22, y + 0.06, 0.1, z - 0.1, shade(wood, 1.35)); W.k.plate('stone', [W.P(u0, y + 0.26, z), W.P(u1, y + 0.26, z), W.P(u1, y + 0.75, -1.5), W.P(u0, y + 0.75, -1.5)], col('#a8674a')); };
  eaves(t, L - t, T + 0.4, 1.0); const floors = [0, 1, 2, 3, 4].map((i) => B + i * f);
  for (const [a, c] of [[0.05, t], [L - t, L - 0.05]]) { const V = bay(k, W, a, c, 1.1, B - 0.1, T + 1.2, floors, 0.75, 2.75, 3, wall, { ...o, leaves: null }, IRON); if (!k.lite) { for (const y of floors.slice(1)) V.profile('trim', a - 0.08, c + 0.08, [[0, y + 0.02], [0.1, y + 0.08], [0.1, y + 0.28], [0, y + 0.34]], trim); for (const u of [a + 0.12, c - 0.12]) for (const y of floors) post(V, u, 0.06, y + 0.35, y + f, 0.12, trim); } W.box('plaster', a, c, T + 1.1, T + 1.5, -2.5, 1.1, wall); eaves(a - 0.5, c + 0.5, T + 1.5, 1.9); }
  rest(k, b, base, T + 0.4, 'plaster', col('#e2b491'), o, B, f); roof(k, b, base + T + 0.42, '#b07a5c');
}

function telefonica(k, b, base) {
  const [W] = walls(k, b, base), L = W.L, F = new Front(W), wall = col('#f3e9d6', 1.14), white = col('#fbf8f0', 1.16), o = { frame: col('#94603a'), shutter: col('#d8d4c8') }, xs = [[2.3, 1.7], [6.5, 3.7], [11.0, 2.0]], T = 13.6, t = 4.3;
  door(W, F, xs[0][0], 1.8, 4.9, col('#8a5733')); shop(k, F, xs[1][0], 3.9, 4.9, 1, col('#94603a')); { const h = F.open(hole(xs[2][0], 2.0, 1.8, 4.9, 0, 0.35)); W.rect('vertex', h.u0, h.u1, 1.8, 4.9, k.lite ? 0.03 : -0.34, DARK); if (!k.lite) W.rect('vertex', h.u0, h.u1, 4.0, 4.9, -0.2, col('#23282e')); }
  for (const [u, w] of xs) { F.window(u, w, 7.1, 9.2, { ...o, lit: 0.3 }); F.window(u, w, 10.9, 12.7, o); }
  F.lay(0, L, [[0, 10.4, 'stone', wall], [10.4, T, 'plaster', white]]); W.rect('stone', 0, L, -5, 0, 0, wall); W.box('stone', 0, L, 0, 1.2, 0, 0.1, shade(wall, 0.92));
  for (const [u, w] of xs) { slab(W, u - w / 2 - 0.25, u + w / 2 + 0.25, 7.1, 0.3, 0.28, wall); if (!k.lite) { W.box('trim', u - w * 0.36, u + w * 0.36, 5.7, 6.4, 0, 0.05, wall); W.rect('trim', u - w * 0.36 + 0.12, u + w * 0.36 - 0.12, 5.8, 6.3, 0.055, shade(wall, 0.88)); for (const s of [-1, 1]) W.box('trim', u + s * (w / 2 + 0.35) - 0.05, u + s * (w / 2 + 0.35) + 0.05, 5, 9.9, 0, 0.06, wall); for (let i = -2; i <= 2; i++) W.box('trim', u + i * 0.14 - 0.06, u + i * 0.14 + 0.06, 9.4 + Math.abs(i) * 0.08, 10.1, 0, 0.2 - Math.abs(i) * 0.03, wall); } W.balustrade(u - w / 2, u + w / 2, 10.4, 0.2, 0.85, white, { piers: 0 }); }
  slab(W, 0, L, 10.4, 0.28, 0.25, white); if (!k.lite) for (const u of [0.7, 4.0, 9.2, 12.5]) for (const [w, y] of [[1.2, 11.2], [0.8, 10.0], [0.45, 9.65]]) W.box('trim', u - w / 2, u + w / 2, y - 0.35, y, 0, 0.14, white);
  W.profile('trim', 0, L, [[0, T - 0.5], [0.15, T - 0.4], [0.2, T - 0.15], [0.45, T], [0.45, T + 0.15], [0, T + 0.2]], white);
  // the set-back top floor and the low tower on the left
  const V = bay(k, W, t, L - 0.6, -0.9, T, T + 3.1, [T], 0.1, 2.0, 3, white, { ...o, leaves: null }); V.profile('trim', t, L - 0.6, [[0, T + 2.7], [0.25, T + 2.85], [0.25, T + 3.05], [0, T + 3.1]], white); W.rail(t, L - 0.7, T + 0.15, 0.1, 0.9, col('#e8e8e4'), false); V.rail(t + 0.2, L - 1, T + 3.1, -0.4, 0.9, col('#8b8a82'), false);
  const G = new Front(W), h = G.window(t / 2, 0.95, T + 0.8, T + 2.7, { ...o, rise: 0.45 }); G.lay(0, t, [[T, T + 4.7, 'plaster', white]]); W.arch('trim', h, 0.14, 0.07, white); W.side('plaster', t, T, T + 4.7, -4, 0, 1, white); W.side('plaster', 0, T, T + 4.7, -4, 0, -1, white); W.flat('plaster', 0, t, T + 4.7, -4, 0, 1, white); W.profile('trim', -0.1, t + 0.1, [[0, T + 4.4], [0.25, T + 4.55], [0.28, T + 4.75], [0, T + 4.8]], white); for (const [u, w, y] of [[0.3, 0.5, 1.2], [t - 0.3, 0.5, 1.2], [t / 2, 1.9, 0.8], [t / 2, 1.0, 1.3]]) W.box('trim', u - w / 2, u + w / 2, T + 4.7, T + 4.75 + y, -0.35, 0.1, white);
  rest(k, b, base, T, 'plaster', white, o, 4.4, 3.1); roof(k, b, base + T + 0.05, '#c9c1b2');
}

function bancoCentral(k, b, base) {
  const [W] = walls(k, b, base), L = W.L, F = new Front(W), wall = col('#e2d0b4', 1.1), grey = col('#b9ab98', 1.04), o = { frame: col('#3b3330'), shutter: col('#8d5f47') }, e = 4.3, ms = spread(e, L - e, (L - 2 * e) / 3), ends = [e / 2, L - e / 2], B = 6.4, f = 3.25, A = B + 3 * f, T = 23.0;
  ends.forEach((u, i) => { door(W, F, u, 1.8, 3.6, col('#2d2825')); const h = F.window(u, 1.3, 4.3, 5.6, { ...o, frame: DARK }); if (!k.lite) { frame(W, h, 0.22, 0.08, grey); W.box('trim', u - 1.4, u + 1.4, 3.75, 4.0, 0, 0.2, grey); for (const s of [-1, 1]) W.box('trim', u + s * 1.25 - 0.16, u + s * 1.25 + 0.16, 0, 3.75, 0, 0.14, grey); W.art('swag', u, B - 0.05, 2.4, 0.7, 0.12, wall); } for (let j = 0; j < 3; j++) { const q = F.window(u, 1.5, B + j * f + 0.9, B + j * f + 2.75, { ...o, seed: i + j * 3, leaves: j ? 'closed' : null }); frame(W, q, 0.18, 0.07, wall); } gable(W, u, 2.5, B + f + 2.95, 0.35, wall); });
  ms.forEach((u, i) => { const h = F.window(u, 1.9, 1.9, 5.4, { ...o, frame: DARK, lit: 0 }); if (!k.lite) { W.rail(h.u0, h.u1, 1.9, 0.08, 3.4, IRON, false); W.box('vertex', h.u0, h.u1, 3.6, 3.68, 0.05, 0.1, IRON); } for (let j = 0; j < 3; j++) F.window(u, 1.3, B + j * f + (j ? 0.9 : 0.2), B + j * f + 2.7, { ...o, seed: i * 3 + j, leaves: (i + j) % 2 && j ? 'closed' : null }); gable(W, u, 1.9, B + f + 2.85, 0.32, wall); });
  const arcs = [...ms.map((u) => [u, 1.75]), ...ends.map((u) => [u, 1.75])].map(([u, w], i) => F.window(u, w, A + 0.5, A + 3.0, { ...o, rise: w / 2 - 0.02, d: 0.45, seed: i }));
  F.lay(0, L, [[0, 1.5, 'stone', grey], [1.5, B, 'stone', wall], [B, T, 'plaster', wall]].map((v, i) => (i === 0 ? [0, 0.001, 'stone', grey] : i === 1 ? [0.001, B, 'stone', wall] : v))); W.rect('stone', 0, L, -5, 0.001, 0, grey);
  for (const [a, c] of [[0, ends[0] - 1.45], [ends[0] + 1.45, ends[1] - 1.45], [ends[1] + 1.45, L]]) W.box('stone', a, c, 0, 1.5, 0, 0.12, grey);
  for (const h of arcs) { W.arch('trim', h, 0.3, 0.16, wall); if (!k.lite) W.console((h.u0 + h.u1) / 2, 0.35, h.y1 - 0.05, h.y1 + 0.6, 0.35, wall); }
  // the long balcony, the giant order of the middle, the open attic behind it
  slab(W, e - 0.2, L - e + 0.2, B, 1.0, 0.3, wall); W.balustrade(e - 0.15, L - e + 0.15, B, 0.95, 0.95, wall, { piers: 3 }); if (!k.lite) for (const u of [e + 0.2, ms[0] + 1.9, ms[1] + 1.9, L - e - 0.2]) W.console(u, 0.4, B - 1.3, B - 0.25, 0.9, wall);
  const cs = [e + 0.15, (ms[0] + ms[1]) / 2, (ms[1] + ms[2]) / 2, L - e - 0.15]; for (const u of cs) { if (k.lite) W.box('trim', u - 0.3, u + 0.3, B + 0.9, A + 0.2, 0, 0.35, wall); else { const q = W.P(u, 0, 0.16); k.revolve('trim', q[0], q[2], base, [[0.42, B + 0.1], [0.42, B + 0.9], [0.34, B + 1.05], [0.3, A - 0.35], [0.36, A - 0.25], [0.44, A - 0.1], [0.44, A + 0.05]], 12, wall); for (const s of [-1, 1]) { const v = W.P(u + s * 0.33, 0, 0.42); k.revolve('trim', v[0], v[2], base, [[0.02, A - 0.32], [0.14, A - 0.28], [0.14, A - 0.08], [0.02, A - 0.04]], 8, wall); } W.box('trim', u - 0.42, u + 0.42, A + 0.05, A + 0.5, 0, 0.5, wall); } }
  for (const [a, c] of [[0, e - 0.4], [L - e + 0.4, L]]) W.profile('trim', a, c, [[0, A - 0.1], [0.15, A], [0.35, A + 0.2], [0.35, A + 0.32], [0, A + 0.4]], wall);
  W.profile('trim', 0, L, [[0, A + 4.0], [0.12, A + 4.05], [0.2, A + 4.25], [0, A + 4.3]], wall); if (!k.lite) { const y0 = A + 4.5, y1 = T - 0.75; for (const u of ms) { W.rect('vertex', u - 1.6, u + 1.6, y0, y1, 0.012, col('#5b5149')); for (let i = 0; i < 4; i++) W.box('trim', u - 1.65 + i * 1.03, u - 1.45 + i * 1.03, y0, y1, 0, 0.16, wall); } for (const u of ends) W.art('medal', u, (y0 + y1) / 2, 1.5, 1.5, 0.08, wall); }
  W.profile('trim', 0, L, [[0, T - 0.35], [0.2, T - 0.25], [0.3, T - 0.05], [0.3, T + 0.08], [0, T + 0.12]], wall); rest(k, b, base, T, 'plaster', col('#d8ccb8'), o, B, f); roof(k, b, base + T - 0.3);
}

function gobierno(k, b, base) {
  const [W, S] = walls(k, b, base), wall = col('#f3cfa4', 1.1), tile = col('#e8d2b2', 1.16), grey = col('#8f918b'), o = { frame: col('#5f7f86'), shutter: col('#e8dcc4') }, B = 5.0, f = 3.45, M = B + 2 * f, g = 3.0, T = M + 3 * g, L = W.L;
  const block = (V, us, side) => {   // us: [middle, kind]; kinds: 'b' a balcony bay, 'n' a narrow window, 'c' the middle of the front
    const F = new Front(V), n = V.L, h3 = (u, w, y0, y1) => { F.window(u, w, y0, y1, { ...o, rise: w * 0.16, seed: Math.round(u + y0) }); };
    us.forEach(([u, t], i) => { if (t === 'c') { const h = door(V, F, u, 2.3, 4.2, col('#8b5a32'), 0.9); V.arch('trim', h, 0.2, 0.08, wall); } else if (t === 'b') shop(k, F, u, 1.9, 3.9, i); else if (!side) shop(k, F, u, 1.2, 3.8, i + 2); if (t === 'n') { F.window(u, 1.1, B + 0.9, B + 2.7, { ...o, seed: i }); F.window(u, 1.1, B + f + 0.9, B + f + 2.6, { ...o, seed: i + 3 }); for (let j = 0; j < 2; j++) F.window(u, 1.1, M + j * g + 0.7, M + j * g + 2.3, { ...o, seed: j }); } else { h3(u, 2.5, B + 0.1, B + 2.6); h3(u, 2.5, B + f + 0.1, B + f + 2.6); for (let j = 0; j < 3; j++) if (t === 'b' || j === 2) F.window(u, 2.6, M + j * g + 0.1, M + j * g + 2.3, { ...o, rise: 0.45, leaves: 'closed', shutter: col('#5a5550'), d: 0.4 }); } });
    F.lay(0, n, [[0, M, 'plaster', wall], [M, T, 'stone', tile]]); V.rect('stone', 0, n, -5, 0, 0, grey); { let a = 0; for (const h of F.hs.filter((h) => h.y0 < 0.1).sort((p, q) => p.u0 - q.u0)) { V.rect('stone', a, h.u0, 0, 1.5, 0.05, grey); a = h.u1; } V.rect('stone', a, n, 0, 1.5, 0.05, grey); }
    V.profile('trim', 0, n, [[0, M - 0.55], [0.12, M - 0.5], [0.35, M - 0.2], [0.4, M], [0, M + 0.05]], wall);
    us.forEach(([u, t]) => { const w = t === 'n' ? 0.85 : 2.3; for (let j = 0; j < 2; j++) { const y = B + j * f; if (t === 'n') { V.balustrade(u - 0.7, u + 0.7, y, 0.12, 0.75, wall, { piers: 0 }); if (!k.lite) V.art('swag', u, y + 3.05, 1.2, 0.4, 0.06, wall); continue; } slab(V, u - w, u + w, y, 1.05, 0.3, wall); V.balustrade(u - w + 0.05, u + w - 0.05, y, 1.0, 0.9, wall, { piers: 1 }); if (!k.lite) { for (const s of [-1, 1]) V.console(u + s * (w - 0.45), 0.4, y - 1.2, y - 0.28, 0.85, wall); V.art('crest', u, y + 3.0, 0.7, 0.5, 0.08, wall); } } if (t !== 'n') for (let j = 0; j < (t === 'c' ? 0 : 3); j++) { const y = M + j * g; if (j === 2) continue; slab(V, u - w, u + w, y + 0.05, 1.3, 0.25, tile, 'stone'); V.box('stone', u - w, u + w, y + 0.05, y + 1.05, 1.15, 1.3, tile); closeEnds(V, u - w, u + w, y + 0.05, y + 1.05, 1.3, 'stone', tile); } });
    { const y = M + 2 * g, u0 = us[0][0] - 2.3, u1 = us[us.length - 1][0] + 2.3; slab(V, u0, u1, y + 0.05, 1.3, 0.25, tile, 'stone'); V.box('stone', u0, u1, y + 0.05, y + 1.05, 1.15, 1.3, tile); }
    slab(V, 0, n, T, 0.15, 0.2, tile, 'stone');
  };
  const c = L / 2, us = [[2.9, 'b'], [c - 3.8, 'n'], [c, 'c'], [c + 3.8, 'n'], [L - 2.9, 'b']]; block(W, us); const sn = S.L; block(S, [[sn * 0.12, 'b'], [sn * 0.27, 'n'], [sn * 0.42, 'b'], [sn * 0.57, 'n'], [sn * 0.72, 'n'], [sn - 2.9, 'b']], true);
  // the stone bay over the door and the glass box above it
  if (!k.lite) for (const s of [-1.9, -1.15, 1.15, 1.9]) W.pilaster(c + s, 0.26, B + 0.9, B + f - 0.3, 1.02, wall); bay(k, W, c - 2.5, c + 2.5, 1.35, M - 0.1, M + 2 * g + 0.2, [M, M + g], 0.15, 2.85, 4, col('#cfd6d8'), { frame: col('#dfe6e8'), shutter: WHITE, leaves: null, lit: 0.05 });
  // the corner tower with its slate dome and round windows, a lower block at the other end
  for (const [u0, u1, y, d] of [[0, 4.9, T + 3.3, 4.9], [L - 4.6, L, T + 2.6, 4]]) { const G = new Front(W); G.window((u0 + u1) / 2, 2.5, T + 0.8, T + 2.3, { ...o, lit: 0.2 }); G.lay(u0, u1, [[T, y, 'stone', tile]]); for (const [u, s] of [[u0, -1], [u1, 1]]) W.side('stone', u, T, y, -d, 0, s, tile); W.flat('stone', u0, u1, y, -d, 0, 1, tile); slab(W, u0 - 0.1, u1 + 0.1, y, 0.2, 0.25, tile, 'stone'); }
  { const q = W.P(2.45, 0, -2.45), y = T + 3.3; k.revolve('stone', q[0], q[2], base, [[2.15, y], [2.2, y + 0.5], [2.0, y + 1.1], [1.45, y + 1.65], [0.6, y + 1.95], [0, y + 2]], 16, col('#8d8a84'), { smooth: true }); for (const [y0, r] of [[y + 0.75, 0.75], [y + 2.1, 0.62]]) { W.box('trim', 2.45 - r, 2.45 + r, y0 - r * 0.6, y0 + r * 0.6, -0.9, -0.05, WHITE); W.art('medal', 2.45, y0, r * 2.2, r * 2.2, 0.02, WHITE); if (!k.lite) W.rect('vertex', 2.45 - r * 0.42, 2.45 + r * 0.42, y0 - r * 0.42, y0 + r * 0.42, 0.04, DARK); } }
  rest(k, b, base, T, 'plaster', col('#dcc3a0'), o, B, f); roof(k, b, base + T - 0.05);
}

function fenix(k, b, base) {
  const [W, V] = walls(k, b, base), wall = col('#f1e6cc', 1.14), stone = col('#f4ead8', 1.32), o = { frame: WHITE, shutter: col('#ece6d6') }, B = 8.3, f = 3.12, n = 8, T = B + n * f, A = T + 3.0;
  const part = (S, cols, flip) => {   // cols: [middle, windows in the group]
    const F = new Front(S), L = S.L; cols.forEach(([u, m], i) => { const w = m > 1 ? 1.15 : 1.25, at = Array.from({ length: m }, (_, j) => u + (j - (m - 1) / 2) * 1.4); shop(k, F, u, m > 1 ? 3.6 : 1.5, 3.9, i + flip); for (const v of at) { F.window(v, w, 5.5, 7.2, { ...o, frame: BROWN, seed: i }); for (let j = 0; j < n; j++) F.window(v, w, B + j * f + 0.85, B + j * f + 2.35, { ...o, seed: j * 5 + Math.round(v), leaves: (j * 7 + Math.round(v * 3)) % 5 < 2 ? 'closed' : null }); } if (!k.lite) for (let j = 0; j < n; j++) { const y = B + j * f, a = at[0] - w / 2 - 0.14, c = at[m - 1] + w / 2 + 0.14; S.box('trim', a, c, y + 0.68, y + 0.8, 0, 0.14, wall); S.box('trim', a, c, y + 2.42, y + 2.54, 0, 0.1, wall); } });
    F.lay(0, L, [[0, B, 'stone', stone], [B, T, 'plaster', wall]]); S.rect('stone', 0, L, -5, 0, 0, stone); slab(S, 0, L, 4.75, 0.35, 0.3, stone); S.profile('trim', 0, L, [[0, B - 0.4], [0.2, B - 0.32], [0.38, B - 0.12], [0.4, B + 0.05], [0, B + 0.12]], wall); S.profile('trim', 0, L, [[0, T - 0.35], [0.2, T - 0.28], [0.5, T - 0.05], [0.52, T + 0.1], [0, T + 0.18]], wall);
    if (!k.lite) { for (let j = 1; j < cols.length; j++) { const u = (cols[j - 1][0] + cols[j - 1][1] * 0.7 + cols[j][0] - cols[j][1] * 0.7) / 2; for (const s of [-0.2, 0.2]) S.box('trim', u + s - 0.07, u + s + 0.07, B + 0.1, T - 0.35, 0, 0.1, wall); S.console(u, 0.5, T - 1.5, T - 0.3, 0.45, wall); } for (const y of [5.0, 6.0, 7.0]) S.rect('vertex', 0, L, y - 0.18, y - 0.15, 0.006, shade(wall, 0.7)); }
    S.balustrade(S.c0 - 0.3, S.c1 + 0.3, T + 0.12, 0.25, 0.9, wall, { piers: 2 });
    const R = S.shift(-1.3), G = new Front(R); for (const [u, m] of cols) if (u < S.c0 || u > S.c1) for (let j = 0; j < m; j++) G.window(u + (j - (m - 1) / 2) * 1.4, 1.1, T + 0.9, T + 2.2, { ...o, seed: j }); G.lay(0, L, [[T, A, 'plaster', wall]]); slab(R, 0, L, A, 0.3, 0.25, wall);
  };
  const l0 = W.c0, w1 = W.L - W.c1, r0 = V.c0; part(W, [...spread(0.4, l0 - 0.2, 3).map((u) => [u, 1]), [W.mid, 3], [W.c1 + w1 * 0.16, 1], [W.c1 + w1 * 0.64, 3]], 0); part(V, [[r0 * 0.5, 1], [V.mid, 3], ...spread(V.c1 + 0.2, V.L - 0.4, 3).map((u) => [u, 1])], 3);
  // stepped pediment over the middle of the front, a lead dome and the phoenix with its rider
  const c = W.c1 + w1 * 0.64; for (const [w, y] of [[7.6, A + 1.0], [5.4, A + 1.9], [3.6, A + 2.7]]) W.box('plaster', c - w / 2, Math.min(W.L, c + w / 2), T, y, -2.6, -0.5, wall); { for (const [w, y] of [[7.6, A + 1.0], [5.4, A + 1.9], [3.6, A + 2.7]]) if (c + w / 2 > W.L) V.box('plaster', 0, c + w / 2 - W.L, T, y, -2.6, -0.5, wall); }
  const q = W.P(c, 0, -2.6), y = A + 2.2, lead = col('#5d6468'), bronze = col('#39413f'); k.revolve('vertex', q[0], q[2], base, [[2.0, A], [2.0, y], [1.9, y + 0.7], [1.45, y + 1.4], [0.7, y + 1.8], [0.45, y + 1.9]], 18, lead, { smooth: true }); k.revolve('vertex', q[0], q[2], base, [[0.4, y + 1.8], [0.3, y + 2.4], [0.42, y + 2.9], [0.22, y + 3.3], [0.32, y + 3.7], [0.2, y + 4.1], [0.17, y + 4.4], [0.02, y + 4.6]], 8, bronze, { smooth: true });
  const N = W.N(c), Q = W.T(c), at = (s, h, z) => [q[0] + Q[0] * s + N[0] * z, base + y + h, q[2] + Q[2] * s + N[2] * z]; for (const s of [-1, 1]) for (const up of [true, false]) { k.plate('vertex', [at(s * 0.15, 2.5, 0.1), at(s * 1.5, 2.3, 0.35), at(s * 1.7, 3.3, -0.05), at(s * 0.15, 3.3, -0.1)], bronze, undefined, up); k.plate('vertex', [at(s * 1.5, 2.3, 0.35), at(s * 2.5, 3.3, 0.3), at(s * 3.0, 4.5, -0.1), at(s * 1.7, 3.3, -0.05)], bronze, undefined, up); k.plate('vertex', [at(s * 0.12, 3.75, 0), at(s * 0.3, 3.7, 0.15), at(s * 0.5, 4.9, 0.1), at(s * 0.38, 4.9, 0)], bronze, undefined, up); }
  rest(k, b, base, A, 'plaster', col('#e0d4bb'), o, B, f); roof(k, b, base + T + 0.1); const p = pairs(b.p), m = [0, 1].map((i) => p.reduce((a, v) => a + v[i], 0) / p.length); k.polygon('stone', p.map((v) => [m[0] + (v[0] - m[0]) * 0.86, m[1] + (v[1] - m[1]) * 0.86]), base + A - 0.05, col('#c4b8a2'));
}

function baena(k, b, base) {
  const [W] = walls(k, b, base), L = W.L, F = new Front(W), wall = col('#f1e3c6', 1.12), white = col('#f6f3ea', 1.12), blue = col('#5d86ad'), o = { frame: BROWN, shutter: col('#cfc4ae') }, B = 4.3, f = 3.25, n = 4, T = B + n * f, bays = [[0.5, 3.0], [W.c0 + 0.1, W.c0 + 3.7], [L - 4.4, L - 0.8]];
  spread(0.4, L - 0.4, 3.3).forEach((u, i) => shop(k, F, u, 2.3, 3.2, i)); const free = [[bays[0][1], bays[1][0]], [bays[1][1], bays[2][0]]].flatMap(([a, c]) => spread(a + 0.2, c - 0.2, 2.3)); free.forEach((u, i) => { for (let j = 0; j < n; j++) F.window(u, 1.15, B + j * f + (j === 3 ? 0.8 : 0.1), B + j * f + 2.45, { ...o, seed: i * 3 + j, leaves: (i + j * 2) % 5 ? null : 'closed' }); });
  F.lay(0, L, [[0, B, 'plaster', white], [B, T, 'plaster', wall]]); W.rect('stone', 0, L, -5, 0, 0, col('#2f3a4c')); slab(W, 0, L, B, 0.25, 0.22, white); for (const u of free) for (let j = 0; j < 3; j++) { slab(W, u - 0.85, u + 0.85, B + j * f + 0.05, 0.6, 0.14, wall); W.rail(u - 0.82, u + 0.82, B + j * f + 0.05, 0.55, 0.9, IRON); }
  const floors = [0, 1, 2, 3].map((j) => B + j * f); for (const [a, c] of bays) { const V = bay(k, W, a, c, 0.8, B - 0.1, T, floors, 0.7, 2.6, c - a > 3.2 ? 3 : 2, wall, { ...o, leaves: null }, IRON); if (!k.lite) for (const y of floors) V.profile('trim', a, c, [[0, y + 0.2], [0.08, y + 0.25], [0.08, y + 0.4], [0, y + 0.45]], wall); V.profile('plaster', a - 0.1, c + 0.1, [[0, T - 0.1], [0.25, T], [0.35, T + 0.35], [0, T + 0.4]], blue); V.balustrade(a, c, T + 0.35, 0.2, 0.75, blue, { piers: 1 }); V.flat('plaster', a, c, T + 0.36, -0.8, 0.2, 1, blue); }
  W.profile('plaster', 0, L, [[0, T - 0.1], [0.3, T], [0.42, T + 0.35], [0, T + 0.4]], blue); W.box('plaster', 0, L, T + 0.35, T + 1.05, -0.25, 0.1, blue);
  for (const u of [...bays.flat(), (bays[1][1] + bays[2][0]) / 2]) { const q = W.P(u, 0, 0.0); k.revolve('trim', q[0], q[2], base, [[0.22, T + 1.05], [0.16, T + 1.3], [0.32, T + 1.7], [0.26, T + 2.0], [0.1, T + 2.2], [0.14, T + 2.35], [0.01, T + 2.6]], 8, wall, { smooth: true }); }
  rest(k, b, base, T + 0.4, 'plaster', col('#e2d5ba'), o, B, f); roof(k, b, base + T + 0.38);
}

function mora(k, b, base) {
  const [W] = walls(k, b, base), L = W.L, F = new Front(W), wall = col('#d9a77c', 1.06), red = col('#b0605c', 1.02), o = { frame: col('#4a342b'), shutter: col('#9b7b68') }, B = 4.0, f = 3.2, n = 3, T = B + n * f, A = T + 3.1, a = 3.3, c = 9.5, z = 1.1, us = [1.7, L - 1.35];
  shop(k, F, 1.9, 2.4, 3.0, 0); shop(k, F, 4.6, 1.8, 3.0, 3); { const h = door(W, F, 7.1, 1.6, 3.3, col('#2c4a40')); frame(W, h, 0.3, 0.06, red); } for (const u of [9.4, 11.3]) { const h = F.open(hole(u, 1.3, 0, 2.8, 0, 0.2)); W.rect('slats', h.u0, h.u1, 0, 2.8, k.lite ? 0.03 : -0.18, col('#2f4a86')); }
  for (const u of us) { for (let j = 0; j < n; j++) F.window(u, 1.25, B + j * f + 0.1, B + j * f + 2.5, { ...o, leaves: 'closed', seed: j }); } for (const u of [1.7, 4.9]) { const h = F.window(u, 1.2, T + 0.6, T + 2.3, { ...o, rise: 0.55, leaves: 'closed' }); W.arch('trim', h, 0.14, 0.06, wall); }
  F.lay(0, L, [[0, B, 'stone', col('#c9b79c', 1.05)], [B, T, 'plaster', wall]]); F.lay(0, L - 2.7, [[T, A, 'brick', red]]); W.rect('stone', 0, L, -5, 0, 0, col('#a99c88')); W.side('brick', L - 2.7, T, A, -5, 0, 1, red); slab(W, 0, L - 2.7, A, 0.2, 0.28, wall); W.flat('plaster', 0, L - 2.7, A, -5, 0, 1, wall);
  for (const u of us) for (let j = 0; j < n; j++) { const y = B + j * f; slab(W, u - 1.05, u + 1.05, y + 0.04, 0.9, 0.18, wall); if (k.lite) continue; for (const h of [0.45, 0.7, 0.95]) { W.box('vertex', u - 1.02, u + 1.02, y + h, y + h + 0.045, 0.83, 0.87, IRON); for (const s of [-1, 1]) W.side('vertex', u + s * 1.02, y + h, y + h + 0.045, 0, 0.87, s, IRON); } for (const s of [-1, 0, 1]) W.box('vertex', u + s, u + s + 0.04, y, y + 1, 0.83, 0.87, IRON); }
  // the bow: two windows to a floor, brick between them, its right end rounded; a glazed turret on top
  const pt = (u, d) => { const q = W.P(u, 0, d); return [q[0], q[2]]; }, V = new CornerWall(k, pt(a, z), pt(c, z), pt(c, 0), z * 0.96, base), G = new Front(V), w = V.L; for (let j = 0; j < n; j++) { const y = B + j * f; for (const [u, q] of [[1.45, 2.3], [w - 1.95, 2.7]]) { const h = G.window(u, q, y + 0.85, y + 2.6, { ...o, d: 0.16, seed: j * 3 + q, leaves: (j + Math.round(q)) % 2 ? 'closed' : null }); if (!k.lite) for (const e of [0.15, 0.4]) V.box('vertex', h.u0, h.u1, h.y0 + e, h.y0 + e + 0.05, 0.03, 0.08, IRON); } V.rect('brick', 2.75, w - 3.45, y + 0.85, y + 2.6, 0.012, red); }
  G.lay(0, w, [[B - 0.1, T + 0.75, 'plaster', wall]]); V.side('plaster', 0, B - 0.1, T + 0.75, -z, 0, -1, wall); W.flat('plaster', a, c - 0.3, T + 0.1, 0, z, 1, wall); W.flat('plaster', a, c - 0.3, B - 0.1, 0, z, -1, WHITE); slab(V, 0, w, B, 0.1, 0.16, WHITE); if (!k.lite) for (let j = 0; j < n; j++) for (const y of [0.78, 2.66]) V.box('trim', 0, w, B + j * f + y, B + j * f + y + 0.07, 0, 0.08, wall);
  { const q = W.P(c - 1.35, 0, -0.25), r = 1.35, D = new Wall(k, { c: [q[0], q[2]], r, a0: Math.PI * 1.5 }, base), H = new Front(D); for (const u of spread(0, D.L, D.L / 6)) H.window(u, D.L / 6 - 0.14, T + 0.95, T + 2.5, { ...o, d: 0.12, leaves: 'closed', shutter: col('#d9c3a4') }); H.lay(0, D.L, [[T, T + 3.6, 'plaster', wall]]); k.revolve('plaster', q[0], q[2], base, [[r, T + 3.3], [r + 0.12, T + 3.4], [r + 0.12, T + 3.6], [0, T + 3.65]], 18, wall); }
  if (!k.lite) { for (let i = 0; i < 5; i++) W.box('vertex', L - 2.5 + i * 0.55, L - 2.42 + i * 0.55, T + 2.5, T + 2.62, -2, 0.5, BROWN); W.box('vertex', L - 2.6, L, T + 2.38, T + 2.5, -0.1, 0.02, BROWN); } W.box('brick', L - 2.7, L, T, T + 0.95, -0.2, 0, red);
  rest(k, b, base, T + 0.3, 'plaster', col('#d8bf9f'), o, B, f); roof(k, b, base + T + 0.1);
}

function codesa(k, b, base) {
  const [W] = walls(k, b, base), L = W.L, C = W.mid, F = new Front(W), wall = col('#c8b08e', 1.05), pale = col('#d6cab4', 1.04), o = { frame: col('#d7cdb8'), shutter: col('#c79b6a') }, B = 4.0, f = 3.15, T = B + 3 * f, m = C - 8.2, rows = [0, 1, 2].map((j) => B + j * f);
  for (const [u, w] of [[C - 1.7, 2.5], [C + 1.6, 2.4]]) { const h = F.open(hole(u, w, 1.35, 3.2, 0, 0.2)); W.rect('slats', h.u0, h.u1, 1.35, 3.2, k.lite ? 0.03 : -0.18, col('#4a3f38')); } door(W, F, L - 1.6, 1.1, 2.9, DARK); door(W, F, C - 6.6, 1.1, 2.7, col('#8d8f8e')); shop(k, F, 2.6, 2.6, 2.9, 1);
  const groups = [...spread(m + 0.6, C - 0.2, 1.95), ...spread(C + 0.2, C + 4.2, 1.95)]; rows.forEach((y, j) => { for (const u of groups) F.window(u, 1.6, y + 0.95, y + 2.25, { ...o, seed: j * 7 + Math.round(u), leaves: (j * 3 + Math.round(u)) % 4 ? null : 'closed' }); if (j < 2) for (const u of spread(0.4, m - 0.3, 2.4)) F.window(u, 1.7, y + 0.95, y + 2.2, { ...o, seed: j }); });
  F.lay(0, m, [[0, B - 0.3, 'stone', pale], [B - 0.3, B + 2 * f + 0.7, 'plaster', wall]]); F.lay(m, L, [[0, B - 0.3, 'stone', pale], [B - 0.3, T, 'plaster', wall]]); W.rect('stone', 0, L, -5, 0, 0, pale); slab(W, 0, L, B - 0.25, 0.12, 0.14, pale);
  W.side('plaster', m, B + 2 * f, T, -6, 0, -1, wall); for (const y of rows) for (const h of [0.85, 2.27]) W.box('trim', m + 0.5, C + 4.3, y + h, y + h + 0.1, 0, 0.16, wall);
  // three round windows on the short side
  if (L - C > 6) for (const y of rows) { const q = 0.62, u = C + 5.7, n = 12, N = W.N(u), ring = (r) => Array.from({ length: n + 1 }, (_, i) => [u + Math.cos((i / n) * Math.PI * 2) * r, y + 1.6 + Math.sin((i / n) * Math.PI * 2) * r]), a = ring(q), c = ring(q + 0.16); for (let i = 0; i < n; i += 1) { k.quad('vertex', [W.P(u, y + 1.6, 0.02), W.P(...a[i], 0.02), W.P(...a[i + 1], 0.02), W.P(u, y + 1.6, 0.02)], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], col('#3a4347')); k.quad('trim', [W.P(...a[i], 0.09), W.P(...a[i + 1], 0.09), W.P(...c[i + 1], 0.09), W.P(...c[i], 0.09)], [N, N, N, N], [0, 0, 1, 0, 1, 0.2, 0, 0.2], shade(wall, 0.85)); } if (!k.lite) W.box('vertex', u - q, u + q, y + 1.58, y + 1.63, 0.02, 0.05, o.frame); }
  slab(W, m - 0.3, L, T + 0.15, 0.6, 0.2, wall); slab(W, 0, m, B + 2 * f + 0.75, 0.2, 0.15, wall); if (!k.lite) W.rail(0.1, m - 0.1, B + 2 * f + 0.75, -0.1, 0.9, WHITE, false);
  rest(k, b, base, T, 'plaster', col('#d6c3a4'), o, B, f); roof(k, b, base + B + 2 * f + 0.7); const p = pairs(b.p), q = (u, z) => { const v = W.P(u, 0, z); return [v[0], v[2]]; }; k.polygon('stone', [q(m, 0), q(C, 0), p[1], q(m, -(L - C))], base + T + 0.12, col('#a8937a'));
}

export const CENTRE_BUILD = { [ALBEROLA]: alberola, [TELEFONICA]: telefonica, [BANCO]: bancoCentral, [GOBIERNO]: gobierno, [FENIX]: fenix, [BAENA]: baena, [MORA]: mora, [CODESA]: codesa };
// places for the signs of real shops (shops.js), about every three and a half metres of the street walls
export function centreBays(b, base, k) {
  // where the photos show the shop windows; elsewhere evenly along the wall
  const at = { [MORA]: () => [1.9], [ALBEROLA]: (L) => [2.3, 7.4, L - 7.4, L - 2.3] }[b.id] || ((L) => spread(0.4, L - 0.4, 3.5)), h = { [FENIX]: 4.0, [TELEFONICA]: 4.3, [GOBIERNO]: 3.95, [BANCO]: 4.0, [ALBEROLA]: 3.6, [BAENA]: 3.35, [MORA]: 3.1, [CODESA]: 3.2 }[b.id], out = [];
  for (const W of walls(k, b, base)) for (const u of at(W.L)) { const n = W.N(u), q = W.P(u, 0, 0.06); out.push({ x: q[0], z: q[2], y: base, nx: n[0], nz: n[2], dx: n[2], dz: -n[0], w: 2.7, h, key: `ce|${b.id}|${out.length}` }); }
  return out;
}
