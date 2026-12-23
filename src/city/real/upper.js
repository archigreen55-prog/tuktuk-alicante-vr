// The upper Rambla de Méndez Núñez and the corners of Calle San Tomás, San José and Zaragoza, redrawn by eye after a drive filmed with a dashboard camera
// (robertogeb, 25.03.2024, Mapillary, CC BY-SA 4.0, copies on Wikimedia Commons; docs/report-real-look.md). Backs and lower storeys behind the trees are guesses.
import { pairs } from '../geo.js';
import { col } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { frame } from './corners.js';
import { BentWall, bentHouses, roofline } from './estels.js';

const w = (n) => 'way/' + n, PROP = w(53273841), BANK = w(33197578), YEL = w(265391551), VEE = w(265391550), CRE = w(265997618), GAL = w(265997614), WHT = w(265998248);
const DRK = w(53276521), BRI = w(265998453), PYR = w(265998452), OCH = w(265998433), NOR = w(265998432), BACK = w(269331776), RUS = w(33197572), BND = w(267935955), PLE = w(267936221), BAY = w(267936226), GLS = w(267936223), JUL = w(265273161), GR1 = w(265435786), GR2 = w(265435791), ZIG = w(265435787);
// corners of the outline each front runs along, left to right from outside; the pitch and the height of the shops
const PLAN = {
  [YEL]: [[0, 7, 6], 3.4, 3.8], [VEE]: [[4, 3], 3.1, 3.8], [CRE]: [[1, 0], 3.0, 3.8], [GAL]: [[4, 3], 3.3, 3.8], [WHT]: [[7, 6, 5], 3.3, 3.8], [DRK]: [[5, 4, 3], 3.6, 4.2], [BRI]: [[6, 5, 4, 3, 2], 4.0, 3.4], [PYR]: [[4, 3, 2], 3.6, 3.7], [OCH]: [[5, 4, 3, 2, 1], 3.6, 3.7], [NOR]: [[2, 1, 0, 4], 3.3, 3.8],
  [BACK]: [[4, 3, 2, 1], 3.4, 3.6], [RUS]: [[1, 0, 16], 4.2, 3.6], [BND]: [[7, 6, 5], 3.4, 3.7], [PLE]: [[1, 0, 3], 3.2, 3.8], [BAY]: [[5, 4], 3.5, 3.9], [GLS]: [[3, 2, 1, 0], 3.4, 4.0], [JUL]: [[2, 1, 0, 5], 3.4, 3.8], [GR1]: [[5, 4, 3], 2.7, 4.6], [GR2]: [[8, 7], 3.1, 4.6], [ZIG]: [[5, 4, 3], 3.4, 3.8],
};
const NOSHOP = { [PROP]: [0, 3, 2, 1, 0], [BANK]: [0, 5, 4, 3, 2, 1, 0] };
const { fronts, start, bays } = bentHouses(PLAN);
export const UPPER_IDS = [...Object.keys(PLAN), ...Object.keys(NOSHOP)], UPPER_FRONTS = { ...fronts, [PROP]: [[2, 1], [0, 3]], [BANK]: [[2, 1], [3, 2]] }, upperBays = (b, base, k) => (PLAN[b.id] ? bays(b, base, k) : []);
const IRON = col('#25282b'), WHITE = col('#f6f2e8', 1.16), DARK = col('#1d2226'), ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;
const wall = (k, b, base) => { const p = pairs(b.p); return new BentWall(k, NOSHOP[b.id].map((i) => p[i]), base); };

// a pointed bay standing out of the wall: two leaves meeting at the edge, with its floor and its lid
function vee(W, u0, u1, y0, y1, d, mat, c, c2 = c) {
  const m = (u0 + u1) / 2, n0 = W.N(m), t = [n0[2], 0, -n0[0]];
  for (const [a, za, b, zb, s] of [[u0, 0, m, d, -1], [m, d, u1, 0, 1]]) { const l = Math.hypot(m - u0, d), n = [(n0[0] * (m - u0) + t[0] * s * d) / l, 0, (n0[2] * (m - u0) + t[2] * s * d) / l]; W.k.quad(mat, [W.P(a, y0, za), W.P(b, y0, zb), W.P(b, y1, zb), W.P(a, y1, za)], [n, n, n, n], [a / 2.4, y0 / 2.4, b / 2.4, y0 / 2.4, b / 2.4, y1 / 2.4, a / 2.4, y1 / 2.4], s < 0 ? c : c2); }
  for (const [y, s] of [[y0, -1], [y1, 1]]) { const n = [0, s, 0]; W.k.quad(mat, [W.P(u0, y, 0), W.P(m, y, d), W.P(u1, y, 0), W.P(m, y, 0)], [n, n, n, n], [0, 0, 1, 1, 2, 0, 1, 0], c); }
}
// a balcony with a solid parapet
const tray = (W, a, c, y, d, h, C, under = C) => { const V = W.shift(d); V.rect('plaster', a, c, y - 0.2, y + h, 0, C); W.flat('plaster', a, c, y - 0.2, 0, d, -1, under); W.flat('plaster', a, c, y, 0, d, 1, under); for (const [u, s] of [[a, -1], [c, 1]]) W.side('plaster', u, y - 0.2, y + h, 0, d, s, C); return V; };
const panes = (W, a, c, y0, y1, z, C, step = 1.5, F = WHITE) => { W.rect('vertex', a, c, y0, y1, z, C, C.clone().multiplyScalar(1.7)); if (W.k.lite) return; for (const u of spread(a, c, step)) W.rect('vertex', u - 0.035, u + 0.035, y0, y1, z + 0.02, F); W.rect('vertex', a, c, y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.36 + 0.06, z + 0.02, F); };

// ---------- the wedge tower of the Generalitat: turquoise glass balconies round its tip, a carved slab of travertine, a white grid along both sides ----------
function wedge(k, b, base) {
  const G = 6.6, f = 3.15, n = 12, T = G + n * f, ST = col('#eee0c0', 1.25), SD = col('#cbb991', 1.05), TQ = col('#6fb3bb', 1.05), GP = col('#7e8a8c', 0.95), GL = col('#4c5a5e', 0.9), W = wall(k, b, base), [, s0, s1, s2, L] = W.at, F = new Front(W), mid = (s0 + s1) / 2;
  W.rect('stone', 0, L, -5, 0, 0, ST);
  // travertine: the tip, the slabs beside it and the blind north end
  for (let r = 0; r < n; r++) F.window(mid, s1 - s0 - 1.4, G + r * f + 0.05, G + r * f + 2.5, { frame: col('#8a9496'), shutter: GP, leaves: null, d: 0.8, seed: r }); F.window(mid, 3.6, 0.1, 4.6, { frame: DARK, shutter: GP, leaves: null, d: 0.8, seed: 3 });
  F.lay(s0 - 1.2, s1 + 7, [[0, T, 'stone', ST]]); W.rect('stone', s2, L, 0, T, 0, ST); if (!k.lite) for (let y = 0.5; y < T; y += 0.62) W.rect('vertex', s1 + 0.05, s1 + 7, y, y + 0.025, 0.008, SD);
  // the long sides: a green glass storey, then the grid
  for (const [a, c] of [[0, s0 - 1.2], [s1 + 7, s2]]) {
    W.rect('stone', a, c, 0, 1.0, 0.05, ST); panes(W, a, c, 1.0, 4.4, 0.0, DARK, 2.4, col('#6f9a90')); W.rect('vertex', a, c, 4.4, G - 0.4, 0.05, col('#8fc4b4', 0.95), col('#a9d6c8')); W.box('plaster', a, c, G - 0.4, G, 0, 0.7, WHITE);
    const m = spread(a, c, 3.1), p = (c - a) / m.length;
    for (let r = 0; r < n; r++) { const y = G + r * f; m.forEach((u, i) => { const x = u - p / 2; W.rect('vertex', x, x + p, y, y + 1.25, 0.1, (r + i) % 3 ? GP : col('#969d9c')); W.rect('vertex', x, x + p, y + 1.25, y + f, 0.02, (r * 5 + i * 3) % 7 < 2 ? col('#b9bfba') : GL, (r * 5 + i * 3) % 7 < 2 ? col('#c9cdc6') : col('#8ea0a4')); if (!k.lite) W.rect('vertex', u - 0.04, u + 0.04, y, y + f, 0.12, WHITE); }); W.box('plaster', a, c, y - 0.12, y + 0.1, 0, 0.3, WHITE); }
    m.concat([c + p / 2]).forEach((u) => W.box('plaster', u - p / 2 - 0.13, u - p / 2 + 0.13, G, T + 0.4, 0, 0.55, WHITE)); W.box('plaster', a, c, T, T + 0.5, -0.3, 0.6, WHITE);
  }
  // the balconies
  const q = W.P(mid - 0.7, 0, -1.2); for (let r = 0; r < n; r++) { const y = G + r * f, R = 3.2; k.revolve('plaster', q[0], q[2], base, [[0.1, y - 0.32], [R, y - 0.32], [R, y + 0.02], [0.1, y + 0.03]], 28, WHITE); k.revolve('vertex', q[0], q[2], base, [[R - 0.05, y + 0.02], [R - 0.05, y + 1.05]], 28, r ? TQ : col('#7fa39c')); if (!k.lite) k.revolve('vertex', q[0], q[2], base, [[R - 0.1, y + 1.05], [R, y + 1.05], [R, y + 1.1], [R - 0.1, y + 1.1]], 28, col('#dfe6e4')); }
  // two robed figures one above the other in half relief on the slab
  if (!k.lite) for (const [y, s, u] of [[7.4, 1.6, 4.3], [16.4, 1.45, 4.5]]) { const c = W.P(s1 + u, 0, 0.02), RL = col('#dcc89c', 1.15); k.revolve('stone', c[0], c[2], base, [[0.5 * s, y], [0.72 * s, y + 0.3 * s], [0.42 * s, y + 2.4 * s], [0.5 * s, y + 3.2 * s], [0.6 * s, y + 3.9 * s], [0.2 * s, y + 4.2 * s], [0.18 * s, y + 4.35 * s], [0.3 * s, y + 4.6 * s], [0.26 * s, y + 4.95 * s], [0.02, y + 5.1 * s]], 14, RL, { smooth: true }); for (const e of [-1, 1]) W.box('stone', s1 + u + e * 0.62 * s - 0.17, s1 + u + e * 0.62 * s + 0.17, y + (e > 0 ? 2.5 : 3.0) * s, y + (e > 0 ? 3.8 : 4.9) * s, 0, 0.3, RL); W.box('stone', s1 + u - 1.4, s1 + u + 1.4, y - 0.35, y, 0, 0.45, RL); }
  // the grey louvred box over the tip
  const X = W.shift(-0.7); X.rect('slats', s0 - 3, s1 + 3, T, T + 3.4, 0, GP); roofline(k, b, base, T + 0.05); k.polygon('stone', [s0 - 3, s0, s1, s1 + 3].map((u) => { const e = X.P(u, 0); return [e[0], e[2]]; }), base + T + 3.4, GP);
}

// ---------- Banco de España: a pale stone base, brick panels at the ends of every front, heavy cornices ----------
function bank(k, b, base) {
  const B = 7.6, M = 12.0, T = 15.6, ST = col('#f3ecd9', 1.3), BR = col('#c98a74', 1.12), SD = col('#bfb497', 1.08), W = wall(k, b, base), F = new Front(W), L = W.L, o = { frame: col('#e9e4d6'), shutter: col('#a7967e') }, faces = [[0, W.at[1]], [W.at[1], W.at[3]], [W.at[3], W.at[4]], [W.at[4], L]];
  W.rect('stone', 0, L, -5, 0, 0, ST);
  faces.forEach(([a, c], fi) => { const us = spread(a + 1.6, c - 1.6, 3.1); us.forEach((u, i) => { const end = i === 0 || i === us.length - 1, door = fi === 3 && i === Math.floor(us.length / 2);
    if (door) F.window(u, 2.2, 0.1, 5.8, { ...o, frame: col('#4b3322'), seed: 1, d: 0.5, leaves: null }); else { const h = F.window(u, 1.25, 3.3, 6.6, { ...o, frame: col('#5a6468'), seed: u, leaves: null }); if (!k.lite) for (let x = h.u0 + 0.15; x < h.u1; x += 0.22) W.rect('vertex', x, x + 0.035, 3.3, 6.6, 0.02, IRON); F.window(u, 1.0, 0.9, 2.0, { ...o, seed: u, leaves: null, d: 0.2 }); }
    const h1 = F.window(u, 1.35, B + 0.95, M - 0.75, { ...o, seed: u + 1, leaves: (i + fi) % 3 ? 'closed' : null }), h2 = F.window(u, 1.25, M + 0.75, T - 0.75, { ...o, seed: u + 2, leaves: (i + fi) % 4 ? null : 'closed' });
    if (end) for (const h of [h1, h2]) for (const [p, q] of [[h.u0 - 0.85, h.u0 - 0.2], [h.u1 + 0.2, h.u1 + 0.85]]) W.rect('brick', p, q, h.y0 - 0.5, h.y1 + 0.6, 0.02, BR); else for (const [p, q] of [[u - 1.5, u - 0.95], [u + 0.95, u + 1.5]]) W.rect('brick', p, q, M + 0.5, T - 0.5, 0.02, BR);
    frame(W, h1, 0.16, 0.08, ST); frame(W, h2, 0.13, 0.06, ST); W.profile('trim', h1.u0 - 0.3, h1.u1 + 0.3, [[0, M - 0.6], [0.22, M - 0.5], [0.28, M - 0.38], [0, M - 0.34]], ST); if (end || i % 2) W.balustrade(h1.u0 - 0.15, h1.u1 + 0.15, B + 0.25, 0.3, 0.75, ST, { piers: 0 }); }); });
  F.lay(0, L, [[0, B, 'stone', ST], [B, T, 'stone', ST]]); for (const u of W.at) for (const [p, q] of [[u - 0.9, u - 0.02], [u + 0.02, u + 0.9]]) if (p > -0.01 && q < L + 0.01) W.box('stone', p, q, B, T, 0, 0.1, ST);
  for (const [y, z] of [[B, 0.28], [M + 0.1, 0.14], [T + 0.3, 0.75]]) W.profile('trim', 0, L, [[0, y - 0.35], [z * 0.5, y - 0.25], [z, y - 0.06], [z, y + 0.06], [0, y + 0.12]], ST); if (!k.lite) for (let y = 1; y < B - 0.4; y += 0.75) W.rect('vertex', 0, L, y, y + 0.03, 0.006, SD); W.rect('stone', 0, L, T + 0.4, T + 1.3, 0, ST);
  // the raised middle towards the Rambla
  const [a, c] = [W.at[4] + 7.5, L - 7.5], A = new Front(W.shift(-0.6)); spread(a + 0.6, c - 0.6, 3.1).forEach((u, i) => { A.window(u, 1.2, T + 1.5, T + 3.3, { ...o, seed: i, leaves: null }); for (const s of [-1, 1]) A.W.rect('brick', u + s * 1.1 - 0.3, u + s * 1.1 + 0.3, T + 1.4, T + 3.5, 0.02, BR); }); A.lay(a, c, [[T + 1.2, T + 4.2, 'stone', ST]]); A.W.profile('trim', a, c, [[0, T + 3.9], [0.4, T + 4.1], [0.45, T + 4.3], [0, T + 4.35]], ST); for (const [u, s] of [[a, -1], [c, 1]]) A.W.side('stone', u, T + 1.2, T + 4.3, -7, 0, s, ST); A.W.flat('stone', a, c, T + 4.3, -7, 0, 1, SD); W.shift(-7.6).rect('stone', a, c, T, T + 4.3, 0, ST);
  if (!k.lite) for (const [i, cc] of [[0, '#c8372d'], [1, '#e4b63a'], [2, '#2f4fa0']]) { const u = (a + c) / 2 - 1.2 + i * 1.2; W.box('vertex', u - 0.03, u + 0.03, B + 1.2, B + 3.2, 0.9, 0.96, IRON); W.box('vertex', u - 0.02, u + 0.5, B + 1.9, B + 3.1, 0.9, 0.93, col(cc)); }
  roofline(k, b, base, T + 0.6);
}

// ---------- the corner of yellow edges: deep balconies wrap the corner, orange awnings ----------
function yellow(k, b, base) {
  const G = 6.6, f = 2.95, n = 11, T = G + n * f, WH = col('#e6e0cd', 1.14), YE = col('#e2bb3c', 1.12), WD = col('#d3bd98', 1.12), AW = col('#e2795c'), o = { frame: DARK, shutter: col('#e5dfd0') }, [W, F] = start(k, b, base, G, col('#6d5f52'), T, WH), L = W.L, m = W.at[1], a = 9.6, g = ink(3, 5);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [4.0, 7.6]) F.window(u, 1.5, y + 0.8, y + 2.4, { ...o, seed: r + u, leaves: g(r, u) ? null : 'closed' }); F.window(1.5, 1.9, y + 0.1, y + 2.4, { ...o, seed: r }); for (const u of [a + 1.7, a + 5.6, m - 1.4, m + 2.0, m + 5.6, m + 9.4]) F.window(u, 2.0, y + 0.1, y + 2.4, { ...o, seed: r * 3 + u, leaves: g(r, u) === 1 ? 'closed' : null });
    for (const [p, q, d] of [[0.1, 2.9, 0.9], [a, L - 0.1, 1.5]]) { slab(W, p, q, y + 0.06, d, 0.3, WH, 'plaster'); W.shift(d + 0.02).rect('plaster', p, q, y - 0.12, y + 0.08, 0, YE); if (!k.lite) W.shift(d - 0.06).rail(p, q, y + 0.08, 0, 0.95, IRON, false); }
    W.box('plaster', 2.9, a, y - 0.05, y + 0.1, 0, 0.12, YE); for (const [p, q, i] of [[a + 0.5, a + 4.6, 0], [m + 1, m + 4.6, 1], [m + 6.6, m + 10.6, 2]]) if ((r * 2 + i) % 3) W.strip('vertex', p, q, y + 1.75, 1.35, y + 2.5, 0.1, 0.7, 0.7, AW);
    if (!k.lite) for (const u of [m - 1.4, m - 1.1, m - 0.8, m - 0.5, m - 0.2, m + 0.2, m + 0.5, m + 0.8, m + 1.1]) W.shift(1.38).rect('vertex', u - 0.02, u + 0.02, y, y + f, 0, IRON); }
  F.lay(0, a, [[G, T, 'plaster', WH]]); F.lay(a, L, [[G, T, 'plaster', WD]]); slab(W, 0, L, T + 0.1, 1.6, 0.3, WH, 'plaster'); const P = W.shift(-2.2); P.rect('plaster', 3, L - 1, T, T + 2.6, 0, WH); slab(P, 2.4, L - 0.6, T + 2.8, 1.4, 0.2, WH, 'plaster'); roofline(k, b, base, T + 0.1);
}

// ---------- grey stone with pointed glass bays ----------
function pointed(k, b, base) {
  const G = 6.4, f = 2.95, n = 8, T = G + n * f, GR = col('#a9a48e', 1.06), o = { frame: WHITE, shutter: col('#8d8a7c') }, [W, F] = start(k, b, base, G, col('#4b4a48'), T + 1, GR), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [L * 0.27, L * 0.73]) { vee(W, u - 1.75, u + 1.75, y - 0.15, y + 0.95, 1.05, 'stone', GR); vee(W, u - 1.6, u + 1.6, y + 0.95, y + 2.5, 0.92, 'vertex', col('#39474d'), col('#7d9096')); vee(W, u - 1.75, u + 1.75, y + 2.5, y + f - 0.15, 1.05, 'stone', GR); if (!k.lite) for (const [x, z] of [[-1.55, 0.05], [-0.8, 0.5], [0, 0.96], [0.8, 0.5], [1.55, 0.05]]) W.box('vertex', u + x - 0.045, u + x + 0.045, y + 0.95, y + 2.5, z - 0.05, z + 0.05, WHITE); } F.window(L / 2, 0.7, y + 0.7, y + 2.3, { ...o, seed: r, leaves: r % 2 ? 'closed' : null }); }
  F.lay(0, L, [[G, T + 1, 'stone', GR]]); slab(W, 0, L, G, 0.5, 0.4, GR, 'stone'); roofline(k, b, base, T + 0.6);
}

// ---------- cream front with deep square openings under a quarter-round top ----------
function cream(k, b, base) {
  const G = 6.2, f = 2.95, n = 8, T = G + n * f, CR = col('#e4d9b2', 1.16), o = { frame: col('#e6e2d4'), shutter: col('#b7ad8f') }, [W, F] = start(k, b, base, G, CR, T + 1.2, CR), L = W.L, us = spread(0.4, L - 0.4, 2.9);
  for (let r = 0; r < n; r++) { const y = G + r * f; us.forEach((u, i) => { const deep = i === 0 || i === us.length - 1; F.window(u, 2.1, y + (deep ? 0.12 : 0.85), y + 2.4, { ...o, seed: r + u, d: deep ? 1.0 : 0.3, leaves: (r + i) % 5 ? null : 'closed' }); if (deep) { W.rail(u - 1.05, u + 1.05, y + 0.12, 0.02, 0.9, IRON, false); if (!k.lite) W.box('plaster', u - 1.05, u + 1.05, y + 0.12, y + 0.55, -0.1, 0.04, CR); } }); W.box('plaster', 0, L, y - 0.14, y - 0.02, 0, 0.1, CR); }
  F.lay(0, L, [[G, T + 0.2, 'plaster', CR]]); for (const u of [us[0] + 1.45, us[us.length - 1] - 1.45]) W.box('plaster', u - 0.14, u + 0.14, G, T + 1.2, 0, 0.28, CR);
  const s = 8, R = 3.4; W.rect('plaster', 0, L - R, T + 0.2, T + 0.2 + R * 0.55, 0, CR); for (let i = 0; i < s; i++) { const A = (i / s) * 1.5708, B = ((i + 1) / s) * 1.5708, x0 = L - R + Math.sin(A) * R, x1 = L - R + Math.sin(B) * R, h = (q) => T + 0.2 + Math.cos(q) * R * 0.55, N = W.N(1); k.quad('plaster', [W.P(x0, T + 0.2), W.P(x1, T + 0.2), W.P(x1, h(B)), W.P(x0, h(A))], [N, N, N, N], [x0 / 2.4, 0, x1 / 2.4, 0, x1 / 2.4, 1, x0 / 2.4, 1], CR); }
  roofline(k, b, base, T + 0.2);
}

// ---------- glazed galleries with white frames hang over the street ----------
function galleries(k, b, base) {
  const G = 6.6, f = 2.95, n = 10, T = G + n * f, CO = col('#8b8a80', 1.05), GL = col('#46545c', 0.9), [W, F] = start(k, b, base, G, col('#56524b'), T + 0.8, col('#cfc8b4')), L = W.L, V = W.shift(1.35);
  for (let r = 0; r < n; r++) { const y = G + r * f; slab(W, 0.6, L - 0.6, y + 0.02, 1.4, 0.32, CO, 'plaster'); V.rect('plaster', 0.6, L - 0.6, y, y + 0.35, 0, CO); spread(0.6, L - 0.6, 2.6).forEach((u, i) => { const open = (r * 3 + i * 2) % 7 === 0; if (open) { V.rail(u - 1.3, u + 1.3, y + 0.35, 0, 0.6, IRON, false); F.window(u, 1.9, y + 0.1, y + 2.4, { frame: WHITE, shutter: CO, seed: r + u, leaves: null }); } else panes(V, u - 1.28, u + 1.28, y + 0.35, y + f - 0.3, -0.03, GL, 0.85); }); for (const [u, s] of [[0.6, -1], [L - 0.6, 1]]) W.side('vertex', u, y + 0.3, y + f - 0.3, 0, 1.33, s, GL); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', CO]]); slab(W, 0.4, L - 0.4, T + 0.1, 1.5, 0.4, CO, 'plaster'); roofline(k, b, base, T + 0.5);
}

// ---------- the tall white block: bands and glass bays that step in and out from floor to floor ----------
function whiteBays(k, b, base) {
  const north = b.id === NOR, G = 6.0, f = 3.0, n = north ? 12 : 14, T = G + n * f, WH = north ? col('#d9d4c6', 1.1) : col('#ecebe6', 1.16), GL = north ? col('#343c40', 0.9) : col('#66757a', 0.9), o = { frame: north ? DARK : WHITE, shutter: col('#d8d4c8') }, [W, F] = start(k, b, base, G, col('#7a7266'), T + 0.8, WH), L = W.L, g = ink(5, 6), m = W.at.slice(1).flatMap((x, i) => (x - W.at[i] < 2 ? [] : spread(W.at[i] + 0.3, x - 0.3, 3.4).map((u) => [u, (x - W.at[i] - 0.6) / Math.max(1, Math.round((x - W.at[i] - 0.6) / 3.4))])));
  for (let r = 0; r < n; r++) { const y = G + r * f; m.forEach(([u, p], i) => { const d = (i + (r >> 1)) % 2 ? 1.1 : 0.55, V = W.shift(d), a = u - p / 2 + 0.06, c = u + p / 2 - 0.06; slab(W, a, c, y + 0.02, d, 0.26, WH, 'plaster'); V.rect('plaster', a, c, y, y + 0.7, 0, WH); for (const [x, s] of [[a, -1], [c, 1]]) W.side('plaster', x, y - 0.2, y + 0.7, 0, d, s, WH); if (g(r, u) < 4) { panes(V, a, c, y + 0.7, y + f - 0.24, -0.04, GL, 1.1, north ? col('#8b8f8e') : WHITE); for (const [x, s] of [[a, -1], [c, 1]]) W.side('vertex', x, y + 0.7, y + f - 0.24, 0, d - 0.04, s, GL); } else F.window(u, 1.9, y + 0.1, y + 2.4, { ...o, seed: r + u, leaves: null }); }); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', north ? col('#9a8f7c') : WH]]); slab(W, 0, L, T + 0.1, 1.2, 0.35, WH, 'plaster'); roofline(k, b, base, T + 0.5);
}

// ---------- the dark corner: long balconies the colour of slate, brown posts from top to bottom ----------
function slate(k, b, base) {
  const G = 7.2, f = 2.95, n = 11, T = G + n * f, BK = col('#756b65', 1.05), RL = col('#7d756e', 1.02), BR = col('#a4604a', 1.05), LT = col('#a79f98', 1.05), o = { frame: col('#c9c6c0'), shutter: col('#8d857c') }, [W, F] = start(k, b, base, G, col('#3c3633'), T + 0.5, BK), L = W.L, m = W.at[1], e = m + 10.4, posts = [0.4, 7.2, 14.4, e + 0.2, e + 3.1, e + 6.0, L - 0.35], g = ink(3, 6);
  panes(W, 0.6, e, 4.8, G - 0.5, 0.1, col('#2f4a44'), 2.2, BK);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [...spread(0.6, m - 0.5, 3.5), ...spread(m + 0.6, e - 0.3, 3.3)]) F.window(u, 2.3, y + 0.1, y + 2.35, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); for (const u of [e + 1.65, e + 4.55, (e + 6 + L) / 2]) F.window(u, Math.min(2.2, L - e - 6.8), y + 0.75, y + 2.45, { ...o, seed: r + u, leaves: g(r, u) === 1 ? 'closed' : null });
    const V = tray(W, 0, e, y, 1.35, 0.55, RL, BK); V.rail(0, e, y + 0.55, 0, 0.4, IRON, false); V.rect('plaster', 0, e, y - 0.21, y - 0.05, 0.01, LT); W.box('plaster', e + 0.4, L - 0.6, y - 0.1, y + 0.6, 0, 0.12, RL); }
  F.lay(0, L, [[G, T, 'plaster', BK]]); for (const u of posts) { const d = u < e ? 1.6 : 0.5; W.box('plaster', u - 0.28, u + 0.28, u < e ? G - 0.5 : G - 0.3, T + 0.7, 0, d, BK); if (!k.lite) W.rect('plaster', u - 0.05, u + 0.05, G - 0.3, T + 0.7, d + 0.01, LT); }
  W.box('brick', e + 0.3, L, 3.9, G - 0.2, 0, 0.12, BR); slab(W, 0, L, T + 0.1, 1.5, 0.4, BK, 'plaster'); slab(W, 0, e, G - 0.1, 1.5, 0.5, BK, 'plaster'); const X = W.shift(-2.5); X.rect('plaster', 2.6, L - 2.6, T, T + 2.7, 0, BK); roofline(k, b, base, T + 0.1);
}

// ---------- orange brick with long window bands and thin ribs ----------
function brick(k, b, base) {
  const G = 5.0, f = 2.95, n = 8, T = G + n * f, BR = col('#cf8055', 1.1), RB = col('#b56a45', 1.05), o = { frame: col('#4a3a34'), shutter: col('#d9cbb6') }, [W, F] = start(k, b, base, G, col('#b08a76'), T + 1, col('#d08a62')), L = W.L, g = ink(3, 5);
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], c = x; if (c - a < 6) return; const m = spread(a + 1.4, c - 0.4, 4.0), p = (c - a - 1.8) / m.length; for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of m) for (const s of [-0.5, 0.5]) F.window(u + s * (p / 2 - 0.05), p / 2 - 0.25, y + 1.05, y + 2.45, { ...o, d: 0.35, seed: r * 3 + u + s, leaves: g(r, u + s * 3) ? null : 'closed' }); if (!k.lite) W.box('plaster', a + 1.2, c - 0.2, y + 0.9, y + 1.02, 0, 0.1, RB); } for (const u of [...m.map((q) => q - p / 2), c - 0.4]) W.box('plaster', u - 0.14, u + 0.14, G - 0.2, T + 1, 0, 0.3, BR); W.box('plaster', a, a + 1.0, G - 0.2, T + 1.2, 0, 0.45, BR); });
  F.lay(0, L, [[G, T + 1, 'plaster', BR]]); slab(W, 0, L, G - 0.05, 0.5, 0.45, RB, 'plaster'); roofline(k, b, base, T + 0.6);
}

// ---------- white panels studded with small pyramids ----------
function pyramids(k, b, base) {
  const G = 6.0, f = 2.9, n = 11, T = G + n * f, WH = col('#d9d6c8', 1.12), SH = col('#aaa698', 1.05), o = { frame: col('#b9bcb8'), shutter: col('#c9c5b6') }, [W, F] = start(k, b, base, G, col('#b5574a', 1.02), T + 0.9, WH), L = W.L, g = ink(3, 5);
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], m = spread(a + 0.1, x - 0.1, 2.25); for (let r = 0; r < n; r++) { const y = G + r * f; m.forEach((u, q) => { const left = (q + r) % 2 ? 0.3 : -0.3; F.window(u + left, 1.15, y + 0.55, y + 2.55, { ...o, d: 0.22, seed: r + u, leaves: g(r, u) ? null : 'closed' });
    if (!k.lite) for (const t of [0, 1, 2]) { const c = u + left - Math.sign(left) * 0.86, s = 0.29, y0 = y + 0.55 + t * 0.64, N = W.N(u), P = [[c - s, y0], [c + s, y0], [c + s, y0 + 0.6], [c - s, y0 + 0.6]].map(([p, v]) => W.P(p, v, 0.01)), A = W.P(c, y0 + 0.3, 0.26), T_ = [N[2], 0, -N[0]]; for (const [j, d] of [[0, [0, -1]], [1, [1, 0]], [2, [0, 1]], [3, [-1, 0]]]) { const e = [N[0] * 0.75 + T_[0] * d[0] * 0.66, d[1] * 0.66, N[2] * 0.75 + T_[2] * d[0] * 0.66]; k.quad('plaster', [P[j], P[(j + 1) % 4], A, A], [e, e, e, e], [0, 0, 0.2, 0, 0.1, 0.2, 0.1, 0.2], j === 0 ? SH : WH); } }
  }); W.box('plaster', a, x, y - 0.12, y + 0.1, 0, 0.1, SH); } });
  F.lay(0, L, [[G, T + 0.9, 'plaster', WH]]); W.box('plaster', 0, L, G - 0.3, G, 0, 0.35, SH); W.box('plaster', 0, L, T + 0.7, T + 1.0, -0.2, 0.25, WH); roofline(k, b, base, T + 0.6);
}

// ---------- the ochre corner: white-edged balconies round the cut corner, windows in white boxes, a pergola on the roof ----------
function ochre(k, b, base) {
  const back = b.id === BACK, G = 7.0, f = 2.95, n = back ? 8 : 10, T = G + n * f, YE = col('#d0ab68', 1.12), WH = col('#e9e4d4', 1.14), WD = col('#8a6242', 1.05), ST = col('#a29a86', 1.08), o = { frame: col('#e6e2d6'), shutter: col('#cfc09c') }, [W, F] = start(k, b, base, G, ST, T + 0.8, back ? col('#d8c48c') : YE), L = W.L, c0 = back ? W.at[1] - 5.2 : W.at[1] - 3.6, c1 = back ? W.at[2] : W.at[2] + 3.6, g = ink(3, 4);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [a, c] of [[0.4, c0 - 0.3], [c1 + 0.3, W.at[3] - 0.3], ...(back ? [] : [[W.at[3] + 0.4, L - 0.4]])]) if (c - a > 2) for (const u of spread(a, c, 2.7)) { const h = F.window(u, 1.7, y + 0.8, y + 2.35, { ...o, d: 0.2, seed: r + u, leaves: g(r, u) ? null : 'closed' }); frame(W, h, 0.13, 0.16, WH); }
    for (const u of spread(c0 + 0.4, c1 - 0.4, 2.7)) F.window(u, 1.9, y + 0.1, y + 2.4, { ...o, seed: r * 3 + u, leaves: null }); slab(W, c0, c1, y + 0.06, 1.4, 0.3, WH, 'plaster'); W.shift(1.34).rail(c0, c1, y + 0.06, 0, 0.95, IRON, false); if (!k.lite) for (const u of [c0 + 0.1, W.at[1], W.at[2] - 0.02, c1 - 0.1]) W.shift(1.3).rect('vertex', u - 0.03, u + 0.03, y, y + f, 0, col('#6a5140')); }
  F.lay(0, c0, [[G, T + 0.8, 'plaster', YE]]); F.lay(c0, c1, [[G, T, back ? 'plaster' : 'wood', back ? YE : WD]]); F.lay(c1, L, [[G, T + 0.8, 'plaster', YE]]); slab(W, c0, c1, T + 0.1, 1.5, 0.3, WH, 'plaster');
  if (!back) { W.box('vertex', 0, W.at[3], G - 1.5, G - 0.75, 0, 0.3, col('#24407c')); panes(W, 0.5, W.at[3] - 0.5, 4.2, G - 1.6, 0.06, col('#2d3a48'), 1.8, ST); } slab(W, 0, L, G - 0.05, 0.6, 0.3, WH, 'plaster');
  if (!k.lite) for (const u of spread(0.3, W.at[3], 0.75)) { W.box('plaster', u - 0.06, u + 0.06, T + 2.35, T + 2.5, -1.2, 1.0, col('#e3d08a', 1.1)); } W.box('plaster', 0.3, W.at[3], T + 2.5, T + 2.62, 0.85, 1.0, col('#e3d08a', 1.1)); W.shift(-1.2).rect('plaster', 0.3, W.at[3], T, T + 2.5, 0, col('#d8c48c', 1.1)); roofline(k, b, base, T + 0.1);
}

// ---------- the bank house of rust-coloured concrete: a jutting grid of deep windows over a ribbed storey ----------
function rust(k, b, base) {
  const G = 7.4, f = 3.1, n = 7, T = G + n * f, RU = col('#a98476', 1.08), RD = col('#8d6a5e', 1.05), PK = col('#b98a7a', 1.08), o = { frame: col('#4a342c'), shutter: col('#7d5446') }, [W] = start(k, b, base, G, col('#a98577'), T + 0.5, RU), L = W.L, V = W.shift(1.1), E = new Front(V), g = ink(5, 7);
  W.box('plaster', 0, L, 3.9, G - 0.4, 0, 0.35, PK); if (!k.lite) for (const u of spread(0, L, 0.42)) W.box('plaster', u - 0.07, u + 0.07, 3.9, G - 0.4, 0.35, 0.44, RD); else W.rect('plaster', 0, L, 3.9, G - 0.4, 0.4, RU);
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], m = spread(a + 0.3, x - 0.3, 3.3); for (let r = 0; r < n; r++) for (const u of m) for (const s of [-0.72, 0.72]) E.window(u + s, 1.2, G + r * f + 0.8, G + r * f + 2.5, { ...o, d: 0.5, seed: r * 3 + u + s, leaves: g(r, u + s) ? null : 'closed', lit: 0.08 }); for (const u of m) V.box('plaster', u - 1.72, u - 1.5, G, T + 0.4, 0, 0.3, RU); });
  for (let r = 0; r <= n; r++) V.box('plaster', 0, L, G + r * f - 0.1, G + r * f + 0.2, 0, 0.3, RU); E.lay(0, L, [[G, T + 0.5, 'plaster', RD]]); W.flat('plaster', 0, L, G, 0, 1.1, -1, RD); W.flat('plaster', 0, L, T + 0.5, -0.5, 1.1, 1, RU); for (const [u, s] of [[0, -1], [L, 1]]) W.side('brick', u, G, T + 0.5, 0, 1.1, s, col('#b98a62')); roofline(k, b, base, T + 0.2);
}

// ---------- white slanting parapets between two brick piers, orange awnings ----------
function banded(k, b, base) {
  const G = 6.0, f = 2.95, n = 9, T = G + n * f, WH = col('#d9d5c9', 1.12), BR = col('#b98a6a', 1.05), BE = col('#b8a07e', 1.05), AW = col('#d98a66'), o = { frame: col('#d8d5cc'), shutter: col('#cbb893') }, [W, F] = start(k, b, base, G, col('#5b564e'), T + 0.8, BE), L = W.L, m = W.at[1], runs = [[0.2, m - 2.0], [m + 1.6, L - 0.4]], g = ink(3, 5);
  for (let r = 0; r < n; r++) { const y = G + r * f; runs.forEach(([a, c], q) => { for (const u of spread(a, c, 2.7)) F.window(u, 2.0, y + 0.1, y + 2.4, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); const M = spread(a, c, 5.2), p = (c - a) / M.length; M.forEach((u, i) => { const x0 = u - p / 2 + 0.08, x1 = u + p / 2 - 0.08; W.strip('plaster', x0, x1, y - 0.25, 0.75, y + 0.75, 1.35, -0.4, 0.92, WH); W.flat('plaster', x0, x1, y, 0, 1.0, 1, BE); W.flat('plaster', x0, x1, y - 0.25, 0, 0.75, -1, BE); for (const [x, s] of [[x0, -1], [x1, 1]]) W.side('plaster', x, y - 0.25, y + 0.75, 0, 0.95, s, WH); if (!k.lite) W.shift(1.3).rail(x0, x1, y + 0.75, 0, 0.3, IRON, false); if ((r * 2 + i + q) % 4 === 0) W.strip('vertex', x0, x1, y + 1.8, 1.3, y + 2.55, 0.1, 0.7, 0.7, AW); if (r === n - 1) panes(W.shift(1.25), x0, x1, y + 0.75, y + f - 0.2, 0, col('#59696f'), 1.0); }); }); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', BE]]); W.box('plaster', m - 1.9, m - 0.01, G - 0.3, T + 1.2, 0, 1.6, BR); W.box('plaster', m + 0.01, m + 1.5, G - 0.3, T + 1.2, 0, 1.6, BR); slab(W, 0, L, T + 0.05, 1.4, 0.3, WH, 'plaster'); slab(W, 0, L, G - 0.1, 0.9, 0.4, WH, 'plaster'); roofline(k, b, base, T + 0.4);
}

// ---------- cream concrete in upright folds, dark slanted openings beside them ----------
function pleated(k, b, base) {
  const G = 6.2, f = 2.95, n = 8, T = G + n * f, CR = col('#e0d6b8', 1.14), SH = col('#c5b996', 1.08), o = { frame: DARK, shutter: col('#b9ad8c') }, [W, F] = start(k, b, base, G, col('#4a4640'), T + 0.9, CR), L = W.L;
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], c = x, half = (a + c) / 2; for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(half + 0.3, c - 0.4, 3.6)) { F.window(u, 2.4, y + 0.15, y + 2.4, { ...o, seed: r + u, d: 0.6, leaves: null }); const V = W.shift(0.02), t = (r % 2 ? 1 : -1); k.quad('plaster', [V.P(u - 1.2, y + 0.15, 0), V.P(u + 1.2, y + 0.15, 0), V.P(u + 1.2, y + (t > 0 ? 1.3 : 0.5), 0.5), V.P(u - 1.2, y + (t > 0 ? 0.5 : 1.3), 0.5)], Array(4).fill([W.N(u)[0] * 0.9, -0.4, W.N(u)[2] * 0.9]), [0, 0, 1, 0, 1, 0.5, 0, 0.5], CR); } F.window(a + 1.0, 1.0, y + 0.9, y + 2.3, { ...o, seed: r, leaves: r % 3 ? null : 'closed' }); }
    for (const u of spread(a + 1.8, half - 0.1, 0.95)) W.box('plaster', u - 0.3, u + 0.3, G - 0.2, T + 1.3, 0, 0.55, CR); });
  F.lay(0, L, [[G, T + 0.9, 'plaster', SH]]); for (let r = 1; r <= n; r++) if (!k.lite) W.rect('vertex', 0, L, G + r * f - 0.05, G + r * f, 0.012, SH); W.box('plaster', 0, L, T + 0.6, T + 1.0, -0.2, 0.2, CR); roofline(k, b, base, T + 0.5);
}

// ---------- white ledges with dark pointed bays, shifted from floor to floor ----------
function darkBays(k, b, base) {
  const G = 6.2, f = 2.95, n = 8, T = G + n * f, WH = col('#d6d2c6', 1.12), DG = col('#39424c', 0.95), RD = col('#9b4138', 1.02), o = { frame: DARK, shutter: col('#c8c2b2') }, [W, F] = start(k, b, base, G, col('#57534d'), T + 0.8, WH), L = W.L, m = spread(0.3, L - 0.3, 3.7), p = (L - 0.6) / m.length;
  for (let r = 0; r < n; r++) { const y = G + r * f; m.forEach((u, i) => { const x = u + (r % 2 ? 0.35 : -0.35); vee(W, x - p / 2 + 0.35, x + p / 2 - 0.35, y - 0.18, y + 0.25, 1.35, 'plaster', WH); vee(W, x - p / 2 + 0.45, x + p / 2 - 0.45, y + 0.25, y + 1.0, 1.2, 'vertex', (r + i) % 5 ? DG : RD); vee(W, x - p / 2 + 0.45, x + p / 2 - 0.45, y + 1.0, y + 2.45, 1.2, 'vertex', col('#54636c', 0.9), col('#8b9ca4')); if (!k.lite) for (const [q, z] of [[-0.62, 0.62], [0, 1.24], [0.62, 0.62]]) W.box('vertex', x + q * (p / 2 - 0.45) * 0.8 - 0.04, x + q * (p / 2 - 0.45) * 0.8 + 0.04, y + 0.25, y + 2.45, z - 0.06, z + 0.02, DARK); }); W.box('plaster', 0, L, y - 0.18, y + 0.1, 0, 0.3, WH); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', WH]]); W.box('plaster', 0, L, T - 0.1, T + 0.9, 0, 0.5, WH); roofline(k, b, base, T + 0.4);
}

// ---------- the glass prism: its roof climbs to the corner of the Rambla ----------
function glass(k, b, base) {
  const G = 4.8, T = 25.5, UP = 4.2, [W] = start(k, b, base, G, col('#26292b'), T - 1, col('#9fb3ac')), L = W.L, m = W.at[1], m2 = W.at[2], C = col('#7fa9a6', 0.8), D = col('#b9d6d2', 1.05), LN = col('#4f6f70'), top = (u) => T + UP * Math.max(0, 1 - Math.abs(u - m) / (u < m ? m : m2 - m)), out = (u, y) => 0.15 + 0.9 * Math.max(0, 1 - Math.abs(u - m / 2) / (m / 2)) * ((y - G) / (T - G));
  for (let i = 1; i < W.at.length; i++) { const a = W.at[i - 1], c = W.at[i], N = k.lite ? 2 : Math.round((c - a) / 1.8), nn = W.N((a + c) / 2), R = k.lite ? 1 : 12, z = i === 1 ? out : () => 0.15; for (let q = 0; q < N; q++) { const u0 = a + 0.002 + ((c - a - 0.004) * q) / N, u1 = a + 0.002 + ((c - a - 0.004) * (q + 1)) / N; for (let r = 0; r < R; r++) { const Y = (u, t) => G + ((top(u) - G) * t) / R; k.quad('vertex', [W.P(u0, Y(u0, r), z(u0, Y(u0, r))), W.P(u1, Y(u1, r), z(u1, Y(u1, r))), W.P(u1, Y(u1, r + 1), z(u1, Y(u1, r + 1))), W.P(u0, Y(u0, r + 1), z(u0, Y(u0, r + 1)))], [nn, nn, nn, nn], [0, 0, 1, 0, 1, 1, 0, 1], C.clone().lerp(D, (r / R) * 0.7 + ((q * 7 + r * 3) % 5) * 0.05), C.clone().lerp(D, ((r + 1) / R) * 0.7 + ((q * 7 + r * 3) % 5) * 0.05)); if (!k.lite) { const e = 0.03, v = (u, y) => W.P(u, y, z(u, y) + e); k.quad('vertex', [v(u0, Y(u0, r)), v(u1, Y(u1, r)), v(u1, Y(u1, r) + 0.05), v(u0, Y(u0, r) + 0.05)], [nn, nn, nn, nn], [0, 0, 1, 0, 1, 1, 0, 1], LN); k.quad('vertex', [v(u0, Y(u0, r)), v(u0 + 0.05, Y(u0, r)), v(u0 + 0.05, Y(u0, r + 1)), v(u0, Y(u0, r + 1))], [nn, nn, nn, nn], [0, 0, 1, 0, 1, 1, 0, 1], LN); } } } W.shift(-0.1).rect('vertex', a, c, T - 1.2, T, 0, LN); }
  W.box('vertex', 0, L, G - 0.7, G, 0, 0.4, col('#2c3032')); roofline(k, b, base, T - 0.3);
}

// ---------- cream front of glass-railed french windows, set at random ----------
function juliet(k, b, base) {
  const G = 5.4, f = 3.0, n = 7, T = G + n * f, CR = col('#e6dfca', 1.16), GL = col('#a9bcbb', 0.95), o = { frame: DARK, shutter: col('#cfc7b0') }, [W, F] = start(k, b, base, G, col('#8c8372'), T + 0.9, CR), L = W.L;
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], m = spread(a + 0.5, x - 0.5, 3.1); for (let r = 0; r < n; r++) m.forEach((u, q) => { const y = G + r * f, s = ((r * 5 + q * 3) % 4) * 0.22 - 0.33, h = F.window(u + s, 1.5, y + 0.15, y + 2.45, { ...o, d: 0.45, seed: r * 3 + u, leaves: (r + q) % 6 ? null : 'closed' }); if (!k.lite) { W.box('vertex', h.u0 - 0.2, h.u1 + 0.2, y + 0.05, y + 1.05, 0.12, 0.16, GL); W.box('vertex', h.u0 - 0.2, h.u1 + 0.2, y + 1.05, y + 1.1, 0.1, 0.18, WHITE); } }); });
  F.lay(0, L, [[G, T + 0.9, 'plaster', CR]]); slab(W, 0, L, G, 0.35, 0.3, CR, 'plaster'); W.box('plaster', 0, L, T + 0.75, T + 0.95, -0.2, 0.2, CR); roofline(k, b, base, T + 0.5);
}

// ---------- the granite tower: paired slits in moulded frames, a middle that steps forward, a deep slatted cornice ----------
function granite(k, b, base) {
  const G = 7.6, f = 2.9, n = 9, T = G + n * f + (b.id === GR1 ? 0.6 : 0) + (b.y0 || 0), ST = col('#c2bfb8', 1.2), SD = col('#96928a', 1.1), o = { frame: col('#3a3f42'), shutter: SD, leaves: null, lit: 0.08 }, [W, F] = start(k, b, base, G - 1.2, SD, T, ST), L = W.L;
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], c = x, m = spread(a + 0.4, c - 0.4, 3.0); const mid = c - a > 9 ? [a + (c - a) * 0.22, c - (c - a) * 0.22] : null, V = W.shift(0.9), E = new Front(V);
    for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of m) { const jut = mid && r > 5 && u > mid[0] + 0.9 && u < mid[1] - 0.9, Q = jut ? E : F; for (const s of [-0.42, 0.42]) Q.window(u + s, 0.56, y + 0.55, y + 2.35, { ...o, d: 0.3, seed: r + u + s }); frame(Q.W, { u0: u - 0.75, u1: u + 0.75, y0: y + 0.5, y1: y + 2.4 }, 0.12, 0.09, ST); if (!k.lite) Q.W.rect('vertex', u - 0.7, u + 0.7, y + 2.52, y + 2.6, 0.02, SD); } }
    if (mid) { const y = G + 6 * f - 0.2; E.lay(mid[0], mid[1], [[y, T, 'stone', ST]]); W.flat('stone', mid[0], mid[1], y, 0, 0.9, -1, SD); for (const [u, s] of [[mid[0], -1], [mid[1], 1]]) W.side('stone', u, y, T, 0, 0.9, s, ST); }
    for (const u of [...m.map((q) => q - (c - a - 0.8) / m.length / 2), c - 0.4]) W.box('stone', u - 0.16, u + 0.16, 0, T, 0, 0.16, ST); });
  F.lay(0, L, [[G - 1.2, T, 'stone', ST]]); slab(W, 0, L, T + 0.35, 1.5, 0.35, SD, 'plaster'); if (!k.lite) for (const u of spread(0, L, 0.6)) W.box('vertex', u - 0.09, u + 0.09, T - 0.25, T, 0, 1.4, col('#5a4636')); roofline(k, b, base, T + 0.3);
}

// ---------- cream parapets folded into points, one over the other ----------
function zigzag(k, b, base) {
  const G = 6.0, f = 2.95, n = 9, T = G + n * f, CR = col('#dcd2b4', 1.14), SH = col('#c0b491', 1.08), o = { frame: DARK, shutter: col('#b7ab8a') }, [W, F] = start(k, b, base, G, col('#4d4842'), T + 0.8, CR), L = W.L, g = ink(3, 6);
  W.at.slice(1).forEach((x, i) => { const a = W.at[i], m = spread(a + 0.1, x - 0.1, 3.6), p = (x - a - 0.2) / m.length; for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of m) { F.window(u, 2.3, y + 0.1, y + 2.35, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); vee(W.shift(0.7), u - p / 2, u + p / 2, y - 0.35, y + 0.85, 0.85, 'plaster', CR, SH); W.flat('plaster', u - p / 2, u + p / 2, y, 0, 0.7, 1, SH); W.flat('plaster', u - p / 2, u + p / 2, y - 0.35, 0, 0.7, -1, SH); if (!k.lite) W.shift(0.8).rail(u - p / 2, u + p / 2, y + 0.85, 0, 0.25, IRON, false); } } });
  F.lay(0, L, [[G, T + 0.8, 'plaster', SH]]); slab(W, 0, L, T + 0.1, 1.1, 0.35, CR, 'plaster'); roofline(k, b, base, T + 0.4);
}

export const UPPER_BUILD = { [PROP]: wedge, [BANK]: bank, [YEL]: yellow, [VEE]: pointed, [CRE]: cream, [GAL]: galleries, [WHT]: whiteBays, [NOR]: whiteBays, [DRK]: slate, [BRI]: brick, [PYR]: pyramids, [OCH]: ochre, [BACK]: ochre, [RUS]: rust, [BND]: banded, [PLE]: pleated, [BAY]: darkBays, [GLS]: glass, [JUL]: juliet, [GR1]: granite, [GR2]: granite, [ZIG]: zigzag };
