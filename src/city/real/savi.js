// Alfonso el Sabio, the top of the Rambla and three hotels, redrawn by eye after open photos (docs/report-real-look.md).
import { col } from './kit.js';
import { Front, hole, spread, slab } from './rambla.js';
import { frame } from './corners.js';
import { bentHouses, glassy, awning, roofline } from './estels.js';

const w = (n) => 'way/' + n, RND = w(267065956), GLA = w(267065955), GRA = w(267065957), WCO = 'relation/3644736', STO = w(46192045), STR = w(266301926), CON = w(269331782), DRK = w(269331778), CIN = w(269121310), BNB = w(270281066), REI = w(265183549);
// the corners of the outline each front runs along, left to right from outside; the pitch and the height of the shops
const PLAN = {
  [RND]: [[8, 7, 6, 5, 4, 3, 2, 1], 3.2, 3.8], [GLA]: [[4, 3], 3.3, 3.7], [GRA]: [[4, 3], 3.2, 3.8], [WCO]: [[4, 3, 2, 1], 3.2, 3.9], [STO]: [[1, 0, 4], 5.2, 4.2], [STR]: [[5, 4, 3, 2], 3.2, 3.7], [CON]: [[3, 2, 1, 0, 8], 3.2, 3.4], [DRK]: [[5, 4], 3.4, 3.6], [CIN]: [[5, 4], 6.6, 3.5], [BNB]: [[2, 1, 0], 3.2, 3.0], [REI]: [[0, 4, 3, 2], 3.0, 3.9],
};
const { fronts, start, bays } = bentHouses(PLAN);
export const SAVI_IDS = Object.keys(PLAN), SAVI_FRONTS = fronts, saviBays = bays;
const IRON = col('#25282b'), WHITE = col('#f6f2e8', 1.18), BARK = col('#3b2c26'), ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;

// ---------- the round corner: orange bands round glazed terraces, white rolling shutters along both streets ----------
function round(k, b, base) {
  const G = 7.4, f = 2.95, n = 10, T = G + n * f, CR = col('#eee4cf', 1.16), OR = col('#c9673f', 1.08), ST = col('#cbb89a', 1.08), o = { frame: col('#e9e7e0'), shutter: col('#efeadd') }, [W, F] = start(k, b, base, G, ST, T, CR), L = W.L, a = W.at[1] - 0.4, c = W.at[6] + 0.9, V = W.shift(0.95), g = ink(3, 5);
  for (const u of [...spread(0.4, a - 0.3, 2.9), ...spread(c + 0.3, L - 0.4, 2.9), (a + c) / 2]) { const G2 = new Front(W.shift(0.02)); G2.window(u, 1.8, 5.1, 6.5, { ...o, d: 0.02, seed: u, leaves: null }); for (const [h, q] of G2.win) G2.W.window(h, q); }
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [x0, x1] of [[0.3, a - 0.2], [c + 0.2, L - 3.0]]) for (const u of spread(x0, x1, 2.35)) F.window(u, 2.0, y + 0.95, y + 2.45, { ...o, d: 0.14, seed: r * 3 + u, leaves: g(r, u) < 2 ? 'closed' : null }); F.window(L - 1.5, 1.8, y + 0.1, y + 2.4, { ...o, d: 0.7, seed: r }); W.rect('plaster', L - 2.8, L - 0.2, y - 0.2, y + 0.55, 0.05, OR); if (!k.lite) for (const [x0, x1] of [[0, a], [c, L - 2.9]]) W.rect('plaster', x0, x1, y + 2.62, y + 2.7, 0.01, col('#c9bda4'));
    slab(W, a, c, y + 0.05, 0.95, 0.35, OR, 'plaster'); V.rect('plaster', a, c, y, y + 0.6, 0, OR); const open = r === 2 || r === 3 || r === 6 || r === 8; if (open) { if (!k.lite) V.rail(a, c, y + 0.6, -0.05, 0.45, IRON, false); for (const u of spread(a + 0.3, c - 0.3, 1.7)) F.window(u, 1.4, y + 0.1, y + 2.35, { ...o, seed: r + u }); } else glassy(V, a, c, y + 0.6, y + f - 0.3, -0.1, 0.8, 9); for (const [u, s] of [[a, -1], [c, 1]]) W.side('plaster', u, y - 0.3, y + 0.6, 0, 0.95, s, OR); }
  F.lay(0, L, [[G, T, 'plaster', CR]]); slab(W, a, c, T + 0.05, 1.1, 0.4, OR, 'plaster'); slab(W, 0, L, G, 0.3, 0.3, ST); W.shift(-1.6).rect('plaster', 0.5, L - 0.5, T, T + 2.5, 0, CR); W.box('plaster', 0, L, T + 2.45, T + 2.7, 0.5, 0.9, OR); if (!k.lite) for (const u of spread(0, L, 1.5)) W.box('plaster', u - 0.06, u + 0.06, T + 2.45, T + 2.6, -1.6, 0.6, OR); roofline(k, b, base, T + 0.1);
}

// ---------- blue glass between stone posts, a stone lip on top ----------
function blueGlass(k, b, base) {
  const G = 6.6, T = 28.4, ST = col('#c9b48c', 1.08), SO = col('#e3bd78', 1.12), [W] = start(k, b, base, G, col('#26303a'), T + 0.9, col('#d8ccb6')), L = W.L;
  // the glass swells a little in the middle
  const N = k.lite ? 4 : 9, a = 1.0, c = L - 1.0, z = (u) => 0.1 + 0.55 * Math.sin(((u - a) / (c - a)) * Math.PI), P = col('#4f86c8', 0.62), Q = col('#8fc0ea', 1.12), ln = col('#33506e'), nn = [W.N(1)[0], 0, W.N(1)[2]];
  for (let i = 0; i < N; i++) { const u0 = a + ((c - a) * i) / N, u1 = a + ((c - a) * (i + 1)) / N; k.quad('vertex', [W.P(u0, G, z(u0)), W.P(u1, G, z(u1)), W.P(u1, T, z(u1)), W.P(u0, T, z(u0))], [nn, nn, nn, nn], [0, 0, 1, 0, 1, 1, 0, 1], P, Q); if (!k.lite) { for (let y = G; y < T; y += 1.75) k.quad('vertex', [W.P(u0, y, z(u0) + 0.02), W.P(u1, y, z(u1) + 0.02), W.P(u1, y + 0.05, z(u1) + 0.02), W.P(u0, y + 0.05, z(u0) + 0.02)], [nn, nn, nn, nn], [0, 0, 1, 0, 1, 1, 0, 1], ln); W.rect('vertex', u0 - 0.02, u0 + 0.02, G, T, z(u0) + 0.03, ln); } W.flat('plaster', u0, u1, T, 0, Math.max(z(u0), z(u1)) + 0.3, -1, SO); W.rect('plaster', u0, u1, T, T + 0.9, Math.max(z(u0), z(u1)) + 0.3, SO); W.flat('plaster', u0, u1, T + 0.9, -0.3, Math.max(z(u0), z(u1)) + 0.3, 1, SO); }
  for (const [x0, x1] of [[0, a], [c, L]]) { W.box('stone', x0, x1, G, T, 0, 0.45, ST); W.box('plaster', x0, x1, T, T + 0.9, -0.3, 0.45, SO); } roofline(k, b, base, T + 0.6);
}

// ---------- grey slabs with white windows, deep on the right ----------
function granite(k, b, base) {
  const G = 6.2, f = 3.0, n = 7, T = G + n * f, GR = col('#8d8488', 1.0), o = { frame: col('#f0f1f0'), shutter: col('#d9d7d2'), leaves: null }, [W, F] = start(k, b, base, G, col('#55524f'), T + 0.9, col('#cfc4b2')), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [2.3, 5.2]) { const h = F.window(u, 1.45, y + 0.95, y + 2.4, { ...o, seed: r + u }); frame(W, h, 0.09, 0.04, WHITE); } for (const u of [8.4, 10.9]) F.window(u, 1.9, y + 0.15, y + 2.45, { ...o, d: 0.75, seed: r * 2 + u }); W.box('stone', 7.1, L - 0.4, y - 0.15, y + 0.85, 0, 0.35, GR); }
  F.lay(0, L, [[G, T + 0.9, 'stone', GR]]); if (!k.lite) for (let y = G; y < T; y += 1) W.rect('vertex', 1, 7, y, y + 0.025, 0.006, col('#5f585b')); W.box('stone', 0, 1.0, G, T + 1.5, 0, 0.5, GR); W.box('stone', 0, L, T + 0.7, T + 1.1, -0.3, 0.3, GR); roofline(k, b, base, T + 0.5);
}

// ---------- the white corner of 1940s: two towers with red panels under heavy eaves, balconies between them ----------
function whiteCorner(k, b, base) {
  const G = 5.4, f = 3.05, n = 5, T = G + n * f, TT = T + f + 0.5, WH = col('#ebe8e1', 1.16), RD = col('#a4584d', 1.05), ST = col('#7d7871', 1.05), o = { frame: col('#f1f1ee'), shutter: col('#b9b3a8') }, [W, F] = start(k, b, base, G, ST, T, WH), L = W.L, m = W.at[1], m2 = W.at[2], tw = [[0.2, 6.6], [m - 2.8, m2 + 2.8], [L - 7, L - 0.2]], V = W.shift(0.5), E = new Front(V), g = ink(3, 4);
  const inT = (u) => tw.some(([a, c]) => u > a && u < c), cols = [...spread(6.8, m - 2.9, 1.9), ...spread(m2 + 3, L - 7.1, 2.6)];
  for (let r = 0; r < n; r++) { const y = G + r * f; cols.forEach((u, q) => { if (inT(u)) return; F.window(u, 1.25, y + 0.12, y + 2.45, { ...o, seed: r * 3 + q, leaves: g(r, u) ? null : 'closed' }); }); W.balcony(6.9, m - 3.0, y + 0.05, 0.75, WH, IRON); W.balcony(m2 + 3.1, L - 7.2, y + 0.05, 0.75, WH, IRON); }
  F.lay(0, L, [[G, T, 'plaster', WH]]);
  tw.forEach(([a, c], t) => { const us = t === 1 ? [m - 1.4, (m + m2) / 2 - 1.1, (m + m2) / 2 + 1.1, m2 + 1.4] : spread(a + 0.4, c - 0.4, 2.8); for (let r = 0; r <= n; r++) { const y = G + r * f + (r === n ? 0.25 : 0); for (const u of us) { const h = E.window(u, 1.3, y + 0.85, y + 2.45, { ...o, seed: r + u, leaves: g(r, u) ? null : 'closed' }); frame(V, h, 0.1, 0.05, WH); if (!k.lite && r < n) V.rail(h.u0, h.u1, h.y0, 0.1, 0.35, IRON, false); if (r === n && !k.lite) for (const s of [-1, 1]) V.rect('brick', u + s * 1.02 - 0.24, u + s * 1.02 + 0.24, y + 0.8, y + 2.5, 0.01, RD); } }
    E.lay(a, c, [[G - 0.2, TT, 'plaster', WH]]); for (const [u, s] of [[a, -1], [c, 1]]) V.side('plaster', u, G - 0.2, TT, -0.5, 0, s, WH); V.flat('plaster', a, c, G - 0.2, -0.5, 0, -1, WH); for (const [y, z] of [[T + 0.05, 0.3], [TT, 0.75]]) { V.profile('trim', a - z * 0.8, c + z * 0.8, [[0, y - 0.3], [z * 0.5, y - 0.2], [z, y], [z, y + 0.12], [0, y + 0.16]], WH); } const q = W.shift(-5); if (t < 2) q.rect('plaster', a, c, T, TT, 0, WH); });
  // the small lantern over the corner with its four spikes
  const X = (m + m2) / 2; W.box('plaster', X - 2.0, X + 2.0, TT, TT + 1.7, -3.6, 0, WH); W.box('trim', X - 2.2, X + 2.2, TT + 1.6, TT + 1.85, -3.8, 0.2, WH); W.box('plaster', X - 1.3, X + 1.3, TT + 1.85, TT + 2.9, -2.9, -0.7, WH); for (const [u, z] of [[X - 1.9, -0.1], [X + 1.9, -0.1], [X - 1.9, -3.5], [X + 1.9, -3.5]]) { const q = W.P(u, 0, z); k.revolve('trim', q[0], q[2], base, [[0.22, TT + 1.8], [0.24, TT + 2.2], [0.08, TT + 2.5], [0.02, TT + 3.6]], 8, WH); }
  slab(W, 0, L, T, 0.5, 0.25, WH); if (!k.lite) for (const u of spread(1, 9, 0.7)) W.box('vertex', u - 0.04, u + 0.04, TT + 1.0, TT + 1.1, -3, 0.9, IRON); k.polygon('stone', [0, m, m2, L].map((u) => { const q = W.P(u, 0, 0.4); return [q[0], q[2]]; }), base + TT, col('#c9bda8')); roofline(k, b, base, T + 0.1);
}

// ---------- the store on Alfonso el Sabio: three floors of beige stone, nine of fluted concrete balconies between brick piers ----------
function store(k, b, base) {
  const G = 5.0, P = 11.6, f = 2.95, n = 8, T = P + n * f, BE = col('#d9bf98', 1.1), CO = col('#c9bea8', 1.12), CD = col('#a3967f', 1.05), BR = col('#a0644a', 1.05), GN = col('#1f9468', 0.95), PI = col('#9aa3aa', 1.02), o = { frame: col('#d8d5cc'), shutter: col('#d5cbb6') }, [W, F] = start(k, b, base, G, col('#4b4a4a'), T, CO), L = W.L, m = W.at[1], bays_ = [...Array.from({ length: 5 }, (_, i) => [(m * i) / 5, (m * (i + 1)) / 5]), ...Array.from({ length: 10 }, (_, i) => [m + ((L - m) * i) / 10, m + ((L - m) * (i + 1)) / 10])], V = W.shift(1.25);
  bays_.forEach(([a, c], i) => { const u = (a + c) / 2, wide = c - a; if (i % 4 < 2) { const h = F.open(hole(u, wide - 1.6, 5.6, 9.6, 0, 0.3)); W.rect('vertex', h.u0, h.u1, 5.6, 9.6, k.lite ? 0.03 : -0.28, col('#23282c')); if (!k.lite) for (const x of spread(h.u0, h.u1, 0.5)) W.rect('vertex', x - 0.05, x + 0.05, 5.6, 9.6, -0.25, i % 4 ? col('#3a4046') : col('#d3d5d2')); }
    W.box('stone', a - 0.4, a + 0.4, 0, P - 1.0, 0, 0.2, PI);
    for (let r = 0; r < n; r++) { const y = P + r * f, e = 0.45, glaz = (r * 5 + i * 3) % 7 < 3; if (!glaz) for (const x of spread(a + e, c - e, 2.1)) F.window(x, 1.8, y + 0.1, y + 2.4, { ...o, d: 0.3, seed: r * 3 + x, leaves: (r + i) % 4 ? null : 'closed' });
      slab(W, a + e, c - e, y + 0.05, 1.25, 0.3, CO, 'plaster'); V.rect('plaster', a + e, c - e, y - 0.1, y + 0.85, 0, CO); if (!k.lite) for (const x of spread(a + e, c - e, 0.42)) { V.strip('plaster', x - 0.1, x + 0.1, y - 0.05, 0.0, y + 0.38, 0.12, -0.3, 0.95, CD); V.strip('plaster', x - 0.1, x + 0.1, y + 0.38, 0.12, y + 0.8, 0.0, 0.3, 0.95, CO); } for (const [x, s] of [[a + e, -1], [c - e, 1]]) W.side('plaster', x, y - 0.1, y + 0.85, 0, 1.25, s, CO);
      if (glaz) { V.strip('vertex', a + e, c - e, y + 0.85, -0.08, y + f - 0.25, -0.08, 0, 1, col('#59676c', 0.8), null, col('#a9b6b6')); if (!k.lite) for (const x of spread(a + e, c - e, 0.9)) V.rect('vertex', x - 0.03, x + 0.03, y + 0.85, y + f - 0.25, -0.05, o.frame); } else if ((r * 3 + i) % 5 === 0) V.strip('vertex', a + e, c - e, y + 1.75, 0.35, y + 2.6, -0.5, 0.7, 0.7, GN); }
    W.box('brick', a - 0.42, a + 0.42, P - 0.4, T + 0.2, 0, 1.45, BR); });
  W.box('brick', L - 0.5, L, P - 0.4, T + 0.2, 0, 1.45, BR); F.lay(0, L, [[G, P, 'stone', BE], [P, T, 'plaster', CD]]); slab(W, 0, L, P - 0.35, 1.5, 0.45, CO, 'plaster'); slab(W, 0, L, G + 0.1, 0.7, 0.8, col('#1e1e20'), 'vertex'); slab(W, 0, L, T + 0.2, 1.5, 0.35, CO, 'plaster'); roofline(k, b, base, T + 0.2);
}

// ---------- the corner of fluted parapets (Alfonso el Sabio), pink brick between white strips ----------
function stripes(k, b, base) {
  const G = 6.4, f = 2.95, n = 6, T = G + n * f, PK = col('#caa28e', 1.1), WH = col('#eee4da', 1.16), RB = col('#b98d7c', 1.06), o = { frame: col('#4a3a36'), shutter: col('#d9c9b8'), leaves: null }, [W, F] = start(k, b, base, G, col('#3a2f30'), T + 0.6, PK), L = W.L, m = W.at[1], m2 = W.at[2], V = W.shift(1.0), bal = [[0.3, 2.9], [m - 3.2, m2 + 3.0], [L - 1.7, L - 0.1]];
  const parapet = (a, c, y) => { V.rect('plaster', a, c, y - 0.2, y + 0.95, 0, RB); if (!k.lite) for (const u of spread(a, c, 0.26)) V.box('plaster', u - 0.07, u + 0.07, y - 0.15, y + 0.95, 0, 0.06, WH); else V.rect('plaster', a, c, y - 0.2, y + 0.95, 0.02, WH); W.flat('plaster', a, c, y - 0.2, 0, 1.0, -1, RB); W.flat('plaster', a, c, y, 0, 1.0, 1, RB); for (const [u, s] of [[a, -1], [c, 1]]) W.side('plaster', u, y - 0.2, y + 0.95, 0, 1.0, s, WH); };
  for (let r = 0; r <= n; r++) for (const [a, c] of bal) parapet(a, c, G + r * f + (r === n ? 0.9 : 0));
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [1.6, m - 1.7, (m + m2) / 2, m2 + 1.6]) F.window(u, 1.9, y + 0.1, y + 2.4, { ...o, seed: r * 3 + u }); for (const u of [...spread(3.6, m - 3.5, 1.35), ...spread(m2 + 3.2, L - 1.8, 1.1)]) F.window(u, 0.55, y + 0.3, y + 2.6, { ...o, d: 0.2, seed: u + r }); if (r % 2) glassy(V, m + 0.4, m2 - 0.4, y + 0.95, y + 2.6, -0.1, 1.2, 9); }
  F.lay(0, L, [[G, T + 0.6, 'brick', PK]]); if (!k.lite) for (const u of [3.3, m - 3.5, m2 + 3.2]) for (let q = 0; q < 3; q++) W.box('trim', u - 0.5 + q * 0.3, u - 0.34 + q * 0.3, 3.6 - q * 0.7, G - 0.3, 0, 0.25, WH); roofline(k, b, base, T + 0.4);
}

// ---------- the top of the Rambla: sheer concrete folded in pleats, rounded glazed bays on its two edges ----------
function pleats(k, b, base) {
  const G = 6.8, f = 2.95, n = 9, T = G + n * f, CO = col('#d3c3a6', 1.12), CD = col('#a8987d', 1.05), ST = col('#77706a'), o = { frame: BARK, shutter: col('#c9bca0'), lit: 0.1 }, [W, F] = start(k, b, base, G, ST, T + 1, CO), L = W.L, s1 = W.at[2], s2 = W.at[3], g = ink(3, 4);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [2.0, 4.6, 7.2, s1 - 1.4]) F.window(u, 1.05, y + 1.0, y + 2.3, { ...o, seed: r + u, leaves: g(r, u) ? null : 'closed' }); for (const u of [s1 + 3.3, s1 + 6.6]) F.window(u, 0.6, y + 0.9, y + 2.3, { ...o, seed: r + u, leaves: null }); }
  F.lay(0, L, [[G, T + 1, 'plaster', CO]]); for (const [a, c] of [[0.3, 1.3], [2.8, 3.8], [5.4, 6.4], [s1 + 0.3, s1 + 2.6], [s1 + 4.0, s1 + 5.9], [s1 + 7.3, s2 - 0.2]]) for (let q = 0; q < 2; q++) W.box('plaster', a + ((c - a) * q) / 2, a + ((c - a) * (q + 1)) / 2 - 0.06, G - 0.2, T + 1.3, 0, 0.42 - q * 0.16, CO);
  // rounded bays
  for (const [u, R] of [[s1 - 5.2, 2.3], [s2 + 2.6, 1.9]]) { const q = W.P(u, 0, -0.75), s = 24; for (let r = 0; r <= n; r++) { const y = G + r * f, e = r === n ? 0.9 : 0.75; k.revolve('plaster', q[0], q[2], base, [[R - 0.35, y - 0.42], [R, y - 0.3], [R, y + e], [R - 0.12, y + e]], s, CO); if (r < n) { k.revolve('vertex', q[0], q[2], base, [[R - 0.12, y + 0.75], [R - 0.12, y + f - 0.4]], s, r % 3 ? col('#4d5a60', 0.9) : col('#a9a596')); if (!k.lite) for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.2832; k.revolve('vertex', q[0] + Math.cos(t) * (R - 0.1), q[2] + Math.sin(t) * (R - 0.1), base, [[0.04, y + 0.75], [0.04, y + f - 0.4]], 4, BARK); } } } k.revolve('plaster', q[0], q[2], base, [[R - 0.12, T + 0.85], [0.02, T + 0.86]], s, CD); }
  slab(W, 0, L, G - 0.1, 0.4, 0.35, CO, 'plaster'); glassy(W, s1 + 0.4, L - 0.3, 4.9, 6.3, 0.05, 1.5, 9); W.box('vertex', s1 + 0.2, L - 0.1, 3.75, 4.6, 0, 0.35, col('#e9e9e6')); roofline(k, b, base, T + 0.5);
}

// ---------- its dark neighbour: grey bands broken by slatted panels, offices of black glass below ----------
function darkBands(k, b, base) {
  const G = 4.6, P = 11.0, f = 2.9, n = 9, T = P + n * f, GR = col('#8f877a', 1.02), DK = col('#4c4842', 1.0), o = { frame: col('#d5d3cc'), shutter: col('#cfc6b4') }, [W, F] = start(k, b, base, G, col('#33363a'), T + 1, col('#d9d0c0')), L = W.L, g = ink(5, 4);
  for (const y of [G + 0.3, G + 3.3]) glassy(W, 0.4, L - 0.4, y, y + 2.6, 0.08, 1.4, 9);
  for (let r = 0; r < n; r++) { const y = P + r * f; spread(0.5, L - 0.5, 2.75).forEach((u, q) => { const s = (q + r) % 2 ? 0.45 : -0.2; F.window(u + s, 1.6, y + 0.95, y + 2.45, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); W.box('slats', u + s + (s > 0 ? -1.75 : 0.85), u + s + (s > 0 ? -0.85 : 1.75), y + 0.9, y + 2.5, 0, 0.1, DK); }); W.box('plaster', 0, L, y - 0.15, y + 0.75, 0, 0.35, GR); if (!k.lite) for (const u of spread(0, L, 2.75)) W.rect('vertex', u - 0.03, u + 0.03, y - 0.15, y + 0.75, 0.36, DK); }
  F.lay(0, L, [[G, P, 'plaster', DK], [P, T, 'plaster', DK]]); W.box('plaster', 0, L, T - 0.15, T + 0.9, 0, 0.35, GR); slab(W, 0, L, P - 0.15, 0.9, 0.35, GR, 'plaster'); roofline(k, b, base, T + 0.6);
}

// ---------- DormirDCine: white, two balconies to a floor, black frontage ----------
function cine(k, b, base) {
  const G = 4.6, f = 3.0, n = 6, T = G + n * f, WH = col('#f1f1ef', 1.2), BK = col('#1d1e20'), o = { frame: BK, shutter: BK, leaves: null }, [W, F] = start(k, b, base, G, BK, T, col('#d8c4a4')), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [L * 0.27, L * 0.73]) { F.window(u, 1.25, y + 0.12, y + 2.4, { ...o, seed: r * 2 + u }); W.balcony(u - 1.05, u + 1.05, y + 0.05, 0.6, WH, IRON); } if (r === 1 || r === 5) W.box('trim', 0, L, y - 0.35, y - 0.2, 0, 0.12, WH); }
  F.lay(0, L, [[G, T, 'plaster', WH]]); W.box('vertex', 0, L, 3.6, G + 0.05, 0, 0.35, BK); if (!k.lite) for (const u of spread(0.1, L - 0.1, 0.22)) W.box('vertex', u - 0.03, u + 0.03, 3.6, G + 0.05, 0.35, 0.39, IRON); slab(W, 0.2, L - 0.2, T + 0.15, 0.7, 0.3, WH); slab(W, 0.4, L - 0.4, T + 0.5, 0.45, 0.2, WH);
  for (const u of [0.25, L - 0.25]) W.box('plaster', u - 0.25, u + 0.25, T, T + 2.6, -0.4, 0, WH); W.box('plaster', 0, L, T + 2.2, T + 2.6, -0.4, 0, WH); W.box('plaster', 0, L, T, T + 0.9, -0.3, 0, WH); roofline(k, b, base, T + 0.2);
}

// ---------- B&B Hotel: cream with glazed bays below, three red floors above ----------
function bnb(k, b, base) {
  const G = 3.9, f = 3.0, M = G + 3 * f, T = M + 3 * f + 0.3, CR = col('#f0dfc4', 1.15), RD = col('#b5483f', 1.05), GY = col('#8f959b'), o = { frame: BARK, shutter: CR, leaves: null }, [W, F] = start(k, b, base, G, CR, T, col('#b97a58')), L = W.L, m = W.at[1], bay = [[1.0, 4.4], [m + 7.6, m + 10.6], [m + 15.2, m + 18.2]];
  for (let r = 0; r < 3; r++) { const y = G + r * f; F.window(m + 2.3, 1.05, y + 0.1, y + 2.45, { ...o, seed: r }); W.balcony(m + 1.4, m + 3.2, y + 0.05, 0.6, CR, IRON); for (const u of [m + 5.2, m + 12.9]) { const h = F.window(u, 1.1, y + 1.05, y + 2.4, { ...o, seed: r + u }); if (!k.lite) W.box('trim', h.u0 - 0.15, h.u1 + 0.15, h.y0 - 0.15, h.y0, 0, 0.12, CR); } }
  for (let r = 0; r < 3; r++) for (const u of [2.7, m + 2.0, m + 4.7, m + 8.4, m + 9.8, m + 12.9, m + 16, m + 17.4]) F.window(u, 1.1, M + r * f + 0.75, M + r * f + 2.45, { ...o, seed: r * 3 + u });
  F.lay(0, L, [[G, M, 'plaster', CR], [M, T, 'plaster', RD]]); W.box('stone', 0, L, 0, 0.8, 0, 0.06, GY); const V = W.shift(0.7), E = new Front(V);
  for (const [a, c] of bay) { for (let r = 0; r < 3; r++) E.window((a + c) / 2, c - a - 0.9, G + r * f + 0.75, G + r * f + 2.5, { ...o, d: 0.12, seed: r + a }); E.lay(a, c, [[G - 0.1, M + 0.1, 'plaster', CR]]); for (const [u, s] of [[a, -1], [c, 1]]) { V.side('plaster', u, G - 0.1, M + 0.1, -0.7, 0, s, CR); if (!k.lite) for (let r = 0; r < 3; r++) V.side('vertex', u + s * 0.01, G + r * f + 0.75, G + r * f + 2.5, -0.5, -0.15, s, col('#22282c')); } V.flat('plaster', a, c, M + 0.1, -0.7, 0, 1, CR); V.flat('plaster', a, c, G - 0.1, -0.7, 0, -1, CR); }
  W.profile('trim', 0, L, [[0, M - 0.4], [0.12, M - 0.35], [0.35, M - 0.05], [0.35, M + 0.08], [0, M + 0.12]], CR); if (!k.lite) for (const y of [M + f, M + 2 * f]) W.rect('vertex', 0, L, y + 0.35, y + 0.38, 0.006, col('#7c2f2a')); W.box('vertex', m - 0.75, m - 0.4, M + 1.2, M + 8.2, 0.05, 0.2, col('#cdd03a')); roofline(k, b, base, T);
}

// ---------- Reina Victoria opposite the market: cream, narrow French windows, two plain floors added on top ----------
function reina(k, b, base) {
  const G = 4.9, f = 3.1, M = G + 3 * f, T = M + 2 * 2.9 + 0.4, CR = col('#f0e2c6', 1.15), PL = col('#dccbb0', 1.12), ST = col('#d6cab4', 1.1), o = { frame: col('#24272c'), shutter: CR, leaves: null }, [W, F] = start(k, b, base, G, CR, T, col('#d9cbb2')), L = W.L, m = W.at[1], m2 = W.at[2], X = (m + m2) / 2, us = [...spread(0.4, m - 0.6, 2.7), ...spread(m2 + 0.8, L - 0.4, 2.65)];
  for (let r = 0; r < 3; r++) { const y = G + r * f; for (const u of us) { F.window(u, 0.95, y + 0.1, y + 2.45, { ...o, seed: r * 3 + u }); W.balcony(u - 0.85, u + 0.85, y + 0.05, 0.55, CR, IRON); } for (const u of [X - 0.85, X + 0.85]) F.window(u, 0.95, y + 0.1, y + 2.45, { ...o, seed: r + u }); W.balcony(X - 1.85, X + 1.85, y + 0.05, 0.7, CR, IRON); if (r < 2) awning(W, X - 1.6, X + 1.6, y + 2.85, col('#b9b0a2'), 1.0); }
  for (let r = 0; r < 2; r++) for (const u of [...us, X - 0.75, X + 0.75]) { const h = F.window(u, 1.0, M + 0.35 + r * 2.9 + 0.6, M + 0.35 + r * 2.9 + 2.2, { ...o, seed: r + u }); if (!k.lite) W.rail(h.u0, h.u1, h.y0, 0.04, 0.6, IRON, false); }
  F.lay(0, L, [[G, M + 0.2, 'plaster', CR], [M + 0.2, T, 'plaster', PL]]); W.box('stone', 0, L, 0, 0.9, 0, 0.1, ST); if (!k.lite) for (const y of [1.6, 2.4, 3.2, 4.0]) W.rect('vertex', 0, L, y, y + 0.03, 0.008, col('#b9aa8c')); W.box('trim', 0, L, G - 0.3, G - 0.1, 0, 0.16, CR); W.profile('trim', 0, L, [[0, M - 0.35], [0.12, M - 0.3], [0.4, M], [0.4, M + 0.14], [0, M + 0.2]], CR); W.box('trim', 0, L, T - 0.15, T + 0.1, -0.2, 0.12, PL); roofline(k, b, base, T);
}

export const SAVI_BUILD = { [RND]: round, [GLA]: blueGlass, [GRA]: granite, [WCO]: whiteCorner, [STO]: store, [STR]: stripes, [CON]: pleats, [DRK]: darkBands, [CIN]: cine, [BNB]: bnb, [REI]: reina };
