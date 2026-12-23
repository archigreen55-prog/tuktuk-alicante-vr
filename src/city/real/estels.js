// The houses round the Plaza de los Luceros (Plaça dels Estels) redrawn by eye after open photos (docs/report-real-look.md). The square is a ring, so most
// fronts are bent: one wall runs along all the edges of the outline that face it.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { Front, spread, shop, slab } from './rambla.js';
import { rest, frame } from './corners.js';

// a wall along several edges of an outline: gentle bends are shaded round, sharp ones stay sharp
export class BentWall extends Wall {
  constructor(k, pts, base, off = 0) {
    super(k, { a: pts[0], b: pts[pts.length - 1] }, base); this.round = true; this.pts = pts; this.off = off;
    this.seg = pts.slice(1).map((q, i) => { const dx = q[0] - pts[i][0], dz = q[1] - pts[i][1], l = Math.hypot(dx, dz); return { l, n: [-dz / l, dx / l] }; }); this.at = [0]; for (const s of this.seg) this.at.push(this.at[this.at.length - 1] + s.l); this.L = this.at[this.at.length - 1];
    this.v = pts.map((_, i) => { const a = (this.seg[i - 1] || this.seg[0]).n, b = (this.seg[i] || this.seg[i - 1]).n, m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m), n = [m[0] / l, m[1] / l], c = n[0] * a[0] + n[1] * a[1]; return { n, k: 1 / Math.max(0.4, c), sharp: c < 0.97 }; });
  }
  find(u) { let i = 0; while (i < this.seg.length - 1 && u > this.at[i + 1] - 1e-9) i++; return [i, Math.min(1, Math.max(0, (u - this.at[i]) / this.seg[i].l))]; }
  P(u, y, z = 0) { z += this.off; const [i, t] = this.find(u), f = (j, a) => this.pts[j][a] + this.v[j].n[a] * this.v[j].k * z; return [f(i, 0) + (f(i + 1, 0) - f(i, 0)) * t, this.base + y, f(i, 1) + (f(i + 1, 1) - f(i, 1)) * t]; }
  N(u) { const [i, t] = this.find(u), s = this.seg[i].n, a = this.v[i].sharp ? s : this.v[i].n, b = this.v[i + 1].sharp ? s : this.v[i + 1].n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, l = Math.hypot(x, z); return [x / l, 0, z / l]; }
  cut(u0, u1) { const q = [u0]; this.v.forEach((v, i) => { const u = this.at[i]; if (u > u0 + 0.01 && u < u1 - 0.01) v.sharp ? q.push(u - 0.003, u + 0.003) : q.push(u); }); q.push(u1); return q.slice(1).map((v, i) => [q[i], v]); }
  shift(off) { return new BentWall(this.k, this.pts, this.base, off); }
}

const w = (n) => 'way/' + n, CUR1 = w(266553406), CUR2 = w(266553388), BLUE = w(266553404), CAJ = w(266553390), TEAL = w(266553405), BEIR = w(266553407), OCH = w(266831649), BRO = w(266831654), VOD = w(266831659), SOTO = w(266831650), CRE = w(267061571), WHI = w(267061572), MIR = w(267061569), RED = w(267061568), BEI = w(267061564), WES = 'relation/3609278', PINK = w(269657532), ING = w(269657530);
// the corners of the outline each front runs along, left to right as seen from outside; the pitch and the height of the shops
const PLAN = {
  [CUR1]: [[7, 6, 5, 4, 3, 2], 3.4, 4], [CUR2]: [[10, 9, 8, 7, 6], 3.4, 4], [BLUE]: [[3, 2, 1, 0], 3.1, 3.9], [CAJ]: [[4, 3, 2, 1, 0], 3.3, 3.9], [TEAL]: [[4, 3, 2, 1, 0, 7, 6], 3.2, 3.6], [BEIR]: [[6, 5], 3.6, 3.6], [OCH]: [[5, 4, 3], 2.9, 3.6], [BRO]: [[0, 5, 4, 3], 3.2, 3.7], [VOD]: [[4, 3, 2, 1, 0], 3.2, 4.9], [SOTO]: [[5, 4, 3, 2], 3.0, 3.7],
  [CRE]: [[3, 2, 1, 0], 3.3, 3.9], [WHI]: [[4, 3, 2, 1, 0], 3.1, 3.7], [MIR]: [[4, 3, 2, 1], 3.1, 3.7], [RED]: [[5, 4, 3], 3.3, 3.6], [BEI]: [[0, 4, 3], 3.2, 3.8], [WES]: [[13, 12, 11, 10], 3.1, 3.7], [PINK]: [[7, 6, 5, 4], 3.0, 3.6], [ING]: [[7, 6, 5, 4, 3, 2, 1], 3.2, 3.8],
};
// shop windows are spread edge by edge, so none sits across a sharp corner
const shopCols = (W, pitch) => { const e = [0]; W.v.forEach((v, i) => { if (v.sharp && i && i < W.seg.length) e.push(W.at[i]); }); e.push(W.L); return e.slice(1).flatMap((x, i) => (x - e[i] < 1.8 ? [] : spread(e[i] + 0.35, x - 0.35, pitch))); };
// what every table of bent fronts shares: the wall, the ground floor with its shops (the rest of the outline is plain), the places for the signs
export const bentHouses = (PLAN) => {
  const bent = (k, b, base) => { const p = pairs(b.p); return new BentWall(k, PLAN[b.id][0].map((i) => p[i]), base); };
  const skip = (b) => { const n = b.p.length / 2, q = PLAN[b.id][0]; return q.slice(1).map((j, i) => (j === (q[i] + n - 1) % n ? j : q[i])); };
  return {
    fronts: Object.fromEntries(Object.entries(PLAN).map(([id, [q]]) => [id, q.slice(1).map((j, i) => [q[i], j])])),
    start(k, b, base, G, ST, T, side) {
      const W = bent(k, b, base), F = new Front(W), [, pitch, h] = PLAN[b.id]; shopCols(W, pitch).forEach((u, i) => shop(k, F, u, pitch - 0.75, h, i)); F.lay(0, W.L, [[0, G, 'stone', ST]]); W.rect('stone', 0, W.L, -5, 0, 0, ST); rest(k, b, base, skip(b), T, side); return [W, new Front(W)];
    },
    bays(b, base, k) { const W = bent(k, b, base), [, pitch, h] = PLAN[b.id]; return shopCols(W, pitch).map((u, i) => { const n = W.N(u), q = W.P(u, 0, 0.06); return { x: q[0], z: q[2], y: base, nx: n[0], nz: n[2], dx: n[2], dz: -n[0], w: pitch - 0.55, h: h + 0.05, key: `es|${b.id}|${i}` }; }); },
  };
};
const { fronts, start, bays } = bentHouses(PLAN);
export const ESTELS_IDS = Object.keys(PLAN), ESTELS_FRONTS = fronts, estelsBays = bays;

const IRON = col('#25282b'), WHITE = col('#f6f2e8', 1.18), BARK = col('#3b2c26');
// the roof is also what the man with the jetpack lands on: the map's height of some of these houses is wrong by several floors
export const roofline = (k, b, base, y, c = col('#bfae94')) => { b.h = base + y - (b.y || 0); k.polygon('stone', pairs(b.p), base + y, c); };
export const awning = (W, a, c, y, col_, d = 0.9) => W.strip('vertex', a, c, y - 0.75, d, y, 0.05, 0.7, 0.7, col_);

// ---------- the curved block of white bands ----------
function banded(k, b, base) {
  const G = 5.4, f = 2.95, n = 11, T = G + n * f, BR = col('#8a6a58', 1.1), WB = col('#f4f1ec', 1.16), RF = col('#8c3d36', 1.05), AW = [col('#e08a3c'), col('#a79a8a'), col('#8f8577')], o = { frame: BARK, shutter: col('#b9aa98') }, [W, F] = start(k, b, base, G, col('#8d7a6c'), T, WB), L = W.L, V = W.shift(1.25), pier = b.id === CUR2 ? 1.3 : 0, e = L - pier;
  for (let r = 0; r < n; r++) { const y = G + r * f; spread(0.1, e - 0.1, 2.6).forEach((u, q) => { F.window(u, 2.2, y + 0.1, y + 2.4, { ...o, seed: r * 7 + q, d: 0.15, leaves: (r * 5 + q * 3) % 7 === 0 ? 'closed' : null }); if ((r * 3 + q * 5) % 9 === 0) W.strip('vertex', u - 1.2, u + 1.2, y + 2.0, 1.2, y + f - 0.25, 0.2, 0.7, 0.7, AW[(r + q) % 3]); });
    V.rect('plaster', 0, e, y - 0.28, y + 0.42, 0, WB); W.flat('plaster', 0, e, y - 0.28, 0, 1.25, -1, col('#cfc8be')); W.flat('plaster', 0, e, y + 0.02, 0, 1.25, 1, col('#b9a898')); if (!k.lite) V.rail(0, e, y + 0.42, 0, 0.6, IRON, false); }
  F.lay(0, L, [[G, T, 'brick', BR]]); V.rect('plaster', 0, e, T - 0.25, T + 0.1, 0, RF); W.flat('plaster', 0, e, T - 0.25, 0, 1.25, -1, RF); W.flat('plaster', 0, e, T + 0.1, -0.2, 1.25, 1, RF);
  if (pier) { V.rect('brick', e, L, G - 0.3, T + 0.1, 0, BR); W.side('brick', e, G - 0.3, T + 0.1, 0, 1.25, -1, BR); W.side('brick', L, G - 0.3, T + 0.1, 0, 1.25, 1, BR); } roofline(k, b, base, T + 0.05);
}

// ---------- Cajamar: grey-blue tiles, a strip of glass up the middle, loggias on both sides; the lower wing on its left ----------
const TILES = col('#7f98a3', 1.0), PANE = col('#5b88b4', 0.9), LINE = col('#2f4a5c');
export const glassy = (W, a, c, y0, y1, z, px, py) => { W.strip('vertex', a, c, y0, z, y1, z, 0, 1, PANE.clone().multiplyScalar(0.62), null, PANE.clone().multiplyScalar(1.25)); if (W.k.lite) return; for (const u of spread(a, c, px).slice(1).map((u, i, l) => u - (c - a) / (l.length + 1) / 2)) W.rect('vertex', u - 0.03, u + 0.03, y0, y1, z + 0.02, LINE); for (let y = y0 + py; y < y1 - 0.2; y += py) W.rect('vertex', a, c, y - 0.03, y + 0.03, z + 0.02, LINE); };
function cajaWing(k, b, base) {
  const G = 5, f = 3.45, n = 6, T = G + n * f, o = { frame: col('#27343c'), shutter: col('#5a6a72'), leaves: null }, [W, F] = start(k, b, base, G, TILES, T + 0.7, TILES), L = W.L;
  for (let r = 0; r < n; r++) for (const u of [2.9, 6.6]) { F.window(u, 2.7, G + r * f + 0.7, G + r * f + 2.95, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); if (!k.lite) W.rect('vertex', u - 1.35, u + 1.35, G + r * f + 1.35, G + r * f + 1.4, -0.2, o.frame); }
  F.lay(0, L, [[G, T + 0.7, 'plaster', TILES]]); roofline(k, b, base, T + 0.3);
}
function cajamar(k, b, base) {
  const G = 5, f = 3.45, n = 8, T = G + n * f, o = { frame: col('#27343c'), shutter: col('#5a6a72'), leaves: null }, [W, F] = start(k, b, base, G, TILES, T, TILES), L = W.L, g0 = L / 2 - 1.55, g1 = L / 2 + 1.55, lg = [[1.5, g0 - 0.75], [g1 + 0.75, L - 1.5]], mid = G + 4 * f;
  for (const [a, c] of lg) for (let r = 4; r < n; r++) { const y = G + r * f; F.window((a + c) / 2, c - a, y + 0.55, y + 2.95, { ...o, d: 0.75, seed: r + a, leaves: r % 2 ? null : 'closed' }); if (!k.lite) for (const q of [0.75, 0.95, 1.15]) W.rect('vertex', a, c, y + q, y + q + 0.04, 0.02, WHITE); }
  F.lay(0, L, [[G, T + 0.9, 'plaster', TILES]]); glassy(W, g0, g1, G + 0.3, T - 0.5, 0.1, 1.05, 1.15); for (const [a, c] of lg) glassy(W, a, c, G + 0.3, mid, 0.06, 1.1, 1.15); for (const u of [0.6, g0 - 0.35, g1 + 0.35, L - 0.6]) W.box('plaster', u - 0.35, u + 0.35, G, T + 0.9, 0, 0.3, TILES);
  W.box('vertex', L / 2 - 3.4, L / 2 + 3.4, T + 1.1, T + 3.0, -0.6, -0.4, col('#1f7f80')); roofline(k, b, base, T + 0.5);
}

// ---------- the corner of the teal awnings: sage walls, long terraces round the corner ----------
function awnings(k, b, base) {
  const G = 6.2, f = 2.95, n = 9, T = G + n * f, SG = col('#93a899', 1.05), BR = col('#a87a62', 1.05), BE = col('#ddd0c0', 1.14), TE = col('#17907c', 0.95), o = { frame: col('#d8d6d0'), shutter: col('#d9cdbb') }, [W, F] = start(k, b, base, G, col('#4a3f3a'), T + 1, SG), L = W.L, a = 5.6, c = L - 6.2, V = W.shift(1.5);
  for (let r = 0; r < n; r++) { const y = G + r * f; [1.5, 4.2, L - 1.5, L - 4.4].forEach((u, q) => { F.window(u, 1.75, y + 0.95, y + 2.45, { ...o, seed: r * 5 + q, leaves: (r * 3 + q) % 5 < 2 ? 'closed' : null }); if (q < 2 && (r * 2 + q) % 5 < 3) awning(W, u - 1.0, u + 1.0, y + 2.6, TE, 0.8); if (!k.lite) W.rect('vertex', u - 0.9, u + 0.9, y + 0.3, y + 0.75, 0.02, col('#4d6b66')); });
    for (const u of [...spread(a + 0.2, W.at[4] - 0.2, 2.5), ...spread(W.at[4] + 0.2, W.at[5] - 0.2, 2.6), ...spread(W.at[5] + 0.2, c - 0.2, 2.5)]) F.window(u, 1.9, y + 0.1, y + 2.35, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' });
    slab(W, a, c, y + 0.05, 1.5, 0.35, BE, 'plaster'); V.rect('vertex', a, c, y + 0.2, y + 0.55, 0, BE); if (!k.lite) for (const q of [0.62, 0.78, 0.94]) V.box('vertex', a, c, y + q, y + q + 0.04, -0.04, 0, WHITE); for (const u of [a, c]) W.side('plaster', u, y, y + 0.55, 0, 1.5, u === a ? -1 : 1, BE);
    for (const [x0, x1] of [[a + 0.1, W.at[4] - 0.3], [W.at[5] + 0.2, c - 0.2]]) if ((r * 5 + (x0 > 9 ? 2 : 0)) % 7 < 4) W.strip('vertex', x0, x0 + (x1 - x0) * (r % 2 ? 1 : 0.6), y + 1.75, 1.7, y + 2.7, 0.3, 0.7, 0.7, TE); }
  F.lay(0, a, [[G, T, 'plaster', SG]]); F.lay(c, L, [[G, T, 'plaster', SG]]); F.lay(a, c, [[G, T, 'brick', BR]]); slab(W, a, c, T + 0.1, 1.5, 0.35, BE, 'plaster'); W.rect('plaster', 0, L, T, T + 1, 0, BE); slab(W, 0, L, 5.6, 1.1, 0.7, col('#c9b79c'), 'plaster');
  const Q = W.shift(-2.4); glassy(Q, 1, L - 1, T + 0.4, T + 2.9, 0, 1.5, 1.2); slab(Q, 0.6, L - 0.6, T + 3.1, 0.4, 0.2, WHITE); roofline(k, b, base, T + 0.6);
}

// ---------- its neighbour on Alfonso el Sabio: concrete terraces from wall to wall ----------
function terraces(k, b, base) {
  const G = 5.2, f = 2.95, n = 9, T = G + n * f, BE = col('#cdbfae', 1.1), BR = col('#6f5648'), o = { frame: BARK, shutter: col('#c9bda8') }, [W, F] = start(k, b, base, G, col('#8a7a6d'), T, BE), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(0.3, L - 0.3, 2.4)) F.window(u, 1.9, y + 0.1, y + 2.4, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); slab(W, 0.1, L - 0.1, y + 0.05, 1.4, 0.3, BE, 'plaster'); const V = W.shift(1.4); V.rect('plaster', 0.1, L - 0.1, y, y + 0.8, 0, BE); for (const u of [0.1, L - 0.1]) W.side('plaster', u, y, y + 0.8, 0, 1.4, u < 1 ? -1 : 1, BE); if (!k.lite) for (const u of spread(0.1, L - 0.1, 1.9)) V.box('plaster', u - 0.6, u + 0.6, y + 0.15, y + 0.65, 0, 0.1, BE); }
  F.lay(0, L, [[G, T, 'plaster', BR]]); slab(W, 0, L, T + 0.2, 1.6, 0.45, BE, 'plaster'); roofline(k, b, base, T + 0.2);
}

// ---------- Banco Santander's corner: concrete boxes with portholes between dark fins ----------
function portholes(k, b, base) {
  const G = 5.4, f = 3.0, n = 7, T = G + n * f, OC = col('#dcb877', 1.12), SH = col('#c49a5c', 1.05), FI = col('#4a3524'), o = { frame: BARK, shutter: BARK, leaves: null }, [W, F] = start(k, b, base, G, col('#a98a5c'), T, OC), L = W.L, m = W.at[1];
  for (const [a, c] of [[0, m], [m, L]]) { const us = spread(a + 0.15, c - 0.15, 2.3), hw = (c - a) / us.length / 2; for (const u of us) { for (let r = 0; r < n; r++) { const y = G + r * f; if (r < n - 2) { F.window(u, 1.7, y + 1.35, y + 2.75, { ...o, seed: r + u }); W.box('plaster', u - 0.85, u + 0.85, y + 0.1, y + 1.25, 0, 0.7, OC); if (!k.lite) W.strip('plaster', u - 0.85, u + 0.85, y - 0.35, 0.05, y + 0.1, 0.7, -0.8, 0.6, SH); } }
      const y = T - 2 * f; W.box('plaster', u - 0.95, u + 0.95, y + 0.3, T - 0.2, 0, 1.0, OC); if (!k.lite) { W.strip('plaster', u - 0.95, u + 0.95, y - 0.75, 0.05, y + 0.3, 1.0, -0.8, 0.6, SH); const N = W.N(u); for (const [rr, z, c0] of [[0.62, 1.02, col('#a37c44')], [0.5, 1.04, col('#b9c4c6')]]) { const V = 12, q = (t) => W.P(u + Math.cos(t) * rr, T - 1.9 + Math.sin(t) * rr, z), C = W.P(u, T - 1.9, z); for (let i = 0; i < V; i++) k.quad('vertex', [C, q((i / V) * 6.2832), q(((i + 1) / V) * 6.2832), C], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], c0); } } }
    for (let i = 0; i <= us.length; i++) { const u = Math.min(c - 0.08, Math.max(a + 0.08, a + 0.15 + i * hw * 2)); W.box('vertex', u - 0.07, u + 0.07, G - 0.2, T + 0.3, 0, 1.25, FI); } }
  F.lay(0, L, [[G, T, 'plaster', SH]]); slab(W, 0, L, G, 1.2, 0.4, SH, 'plaster'); W.box('trim', 0, L, T - 0.05, T + 0.35, -0.4, 0.5, SH); W.box('plaster', 1, m - 0.6, T + 0.9, T + 2.6, -0.8, -0.5, col('#c8452f')); roofline(k, b, base, T);
}

// ---------- brown offices: bands of slatted wood colour and ribbon windows ----------
function ribbon7(k, b, base) {
  const G = 5.6, f = 3.0, n = 6, T = G + n * f, BR = col('#80685a', 1.0), o = { frame: BARK, shutter: BARK, leaves: null }, [W, F] = start(k, b, base, G, col('#d9cfbf', 1.1), T + 0.8, col('#cdbca4')), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(0.5, L - 0.5, 2.1)) F.window(u, 1.95, y + 1.1, y + 2.7, { ...o, d: 0.18, seed: r * 3 + u, lit: 0.25 }); W.box('slats', 0.4, L - 0.4, y - 0.15, y + 1.0, 0, 0.28, BR); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', BARK]]); W.box('slats', 0.4, L - 0.4, T - 0.15, T + 0.8, 0, 0.28, BR); for (const u of [0.2, L - 0.2]) W.box('trim', u - 0.2, u + 0.2, 0, T + 0.9, 0, 0.45, WHITE); roofline(k, b, base, T + 0.4);
}

// ---------- the house of the smoked-glass balconies (1970s): angular ones at the sides, round pairs in the middle ----------
function smoked(k, b, base) {
  const G = 6.3, f = 2.9, n = 7, T = G + n * f, WH = col('#f1ede4', 1.18), GL = [col('#8a4632', 0.9), col('#4a3440')], SL = col('#e7e4dc', 1.1), BK = col('#2a2828'), o = { frame: BK, shutter: col('#d9d2c4') }, [W, F] = start(k, b, base, G, col('#2f3234'), T + 1, WH), L = W.L, m = L / 2, side = [1.9, L - 1.9], sl = [4.5, L - 4.5];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [...side, m - 1.1, m + 1.1]) F.window(u, 1.7, y + 0.1, y + 2.4, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 5 ? null : 'closed' });
    for (const u of sl) { W.rect('plaster', u - 1.05, u + 1.05, y + 0.3, y + 2.6, 0.12, SL); W.rect('vertex', u - 1.1, u + 1.1, y - 0.1, y + 0.2, 0.14, BK); if (!k.lite) for (const x of spread(u - 1.0, u + 1.0, 0.3)) { W.rect('vertex', x - 0.05, x + 0.05, y + 0.45, y + 1.35, 0.13, BK); W.rect('vertex', x - 0.05, x + 0.05, y + 1.55, y + 2.5, 0.13, BK); } }
    side.forEach((u, s) => { const V = W.shift(1.15); slab(W, u - 1.35, u + 1.35, y + 0.05, 1.15, 0.45, WH, 'plaster'); const x = u + (s ? -0.35 : 0.35); V.rect('vertex', x, u + 1.35, y + 0.1, y + 1.0, 0.02, GL[s ? 0 : 1]); V.rect('vertex', u - 1.35, x, y + 0.1, y + 1.0, -0.25, GL[s ? 1 : 0]); for (const e of [-1, 1]) W.side('vertex', u + e * 1.35, y + 0.1, y + 1.0, 0, 1.1, e, GL[1]); if (r % 2 === s) awning(W, u - 1.2, u + 1.2, y + 2.75, col('#e5d3a8')); });
    for (const u of [m - 1.05, m + 1.05]) { const q = W.P(u, 0, 0.45); k.revolve('plaster', q[0], q[2], base, [[0.5, y - 0.45], [0.98, y - 0.2], [1.02, y + 0.1]], 14, WH); k.revolve('vertex', q[0], q[2], base, [[0.98, y + 0.1], [0.98, y + 1.0], [0.92, y + 1.0], [0.92, y + 0.1], [0.05, y + 0.1]], 14, GL[1]); } }
  F.lay(0, L, [[G, T + 1, 'plaster', col('#8d857b')]]); for (const u of [0.25, L - 0.25]) { W.box('plaster', u - 0.25, u + 0.25, G - 0.3, T + 1.4, 0, 0.35, WH); if (!k.lite) for (let y = G; y < T + 1; y += 0.42) W.rect('vertex', u - 0.12, u + 0.12, y, y + 0.16, 0.36, col('#9b958a')); }
  // the crown: a cage of coloured glass between two white boxes
  W.box('vertex', m - 1.7, m + 1.7, T + 0.1, T + 2.6, -0.8, 1.2, BK); if (!k.lite) for (const u of spread(m - 1.6, m + 1.6, 0.64)) for (let y = T + 0.25; y < T + 2.4; y += 0.6) W.rect('vertex', u - 0.24, u + 0.24, y, y + 0.44, 1.23, (Math.round(u * 7 + y * 5) % 3) ? col('#5f5a24') : col('#6b3a56')); for (const u of side) W.box('plaster', u - 1.1, u + 1.1, T + 0.3, T + 2.1, -0.6, 0.8, WH);
  slab(W, 0, L, G, 0.4, 0.4, WH, 'plaster'); roofline(k, b, base, T + 0.6);
}

// ---------- Federico Soto: narrow and tall, terraces with orange awnings under a flat hood ----------
function hood(k, b, base) {
  const G = 5, f = 2.95, n = 9, T = G + n * f, CR = col('#ece2cd', 1.16), GY = col('#9c9688', 1.05), OR = col('#ec7a24'), o = { frame: col('#d9d6cd'), shutter: col('#d8c6a4') }, [W, F] = start(k, b, base, G, col('#a8977f'), T, WHITE), L = W.L, m = W.at[1], m2 = W.at[2];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [...spread(0.4, m - 1.4, 2.6), ...spread(m2 + 1.2, L - 0.4, 2.7)]) F.window(u, 1.8, y + 0.1, y + 2.35, { ...o, seed: r + u * 3, leaves: (r + Math.round(u)) % 3 ? null : 'closed' }); F.window((m + m2) / 2, 1.5, y + 0.9, y + 2.35, { ...o, seed: r }); const V = W.shift(1.25);
    for (const [a, c] of [[0.2, m - 1.4], [m2 + 1.2, L - 0.3]]) { slab(W, a, c, y + 0.05, 1.25, 0.3, CR, 'plaster'); V.rect('plaster', a, c, y + 0.05, y + 0.45, 0, GY); for (const e of [a, c]) W.side('plaster', e, y, y + 0.45, 0, 1.25, e === a ? -1 : 1, GY); V.rail(a, c, y + 0.45, 0, 0.55, IRON, false); if (r > n - 5 && (r + (a > 1 ? 1 : 0)) % 2) W.strip('vertex', a + 0.2, c - 0.4, y + 1.5, 1.5, y + 2.7, 0.15, 0.7, 0.7, OR); } }
  F.lay(0, L, [[G, T + 0.4, 'plaster', CR]]); slab(W, 0, L, T + 0.6, 1.7, 0.35, CR, 'plaster'); roofline(k, b, base, T + 0.3);
}

// ---------- the big corner of Federico Soto: cream bands, terracotta loggias and a terracotta pier on the corner ----------
function cream(k, b, base) {
  const G = 6.4, f = 2.95, n = 10, T = G + n * f, CR = col('#efd9c4', 1.14), BA = col('#efe6cc', 1.14), TC = col('#cf8a68', 1.08), RL = col('#a34a40'), o = { frame: col('#eeeae0'), shutter: col('#efe7d6') }, [W, F] = start(k, b, base, G, col('#a9a196'), T, CR), L = W.L, s1 = W.at[1], X = W.at[2], P0 = X - 2.2, P1 = X + 2.2;
  const cut = [[0, P0 - 0.3], [P1 + 0.3, L]], log = [[s1 + 6.2, s1 + 13.2], [s1 + 19.5, s1 + 24.0], [L - 2.8, L - 0.3]], inLog = (u) => log.some(([a, c]) => u > a - 1 && u < c + 1);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [X - 1.15, X + 1.15]) { const h = F.window(u, 1.15, y + 0.85, y + 2.4, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' }); frame(W, h, 0.1, 0.05, BA); }
    for (const [a, c] of [[0.3, s1 - 0.3], [s1 + 0.3, P0 - 0.5], [P1 + 0.5, L - 3.0]]) for (const u of spread(a, c, 3.0)) if (!inLog(u)) F.window(u, 1.9, y + 0.8, y + 2.4, { ...o, seed: r * 3 + u, leaves: (r * 3 + Math.round(u)) % 5 < 2 ? 'closed' : null });
    for (const [a, c] of log) for (const u of spread(a + 0.1, c - 0.1, 2.1)) F.window(u, 1.5, y + 0.15, y + 2.4, { ...o, d: 0.8, seed: r + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' });
    for (const [a, c] of cut) { const V = W.shift(0.75); slab(W, a, c, y + 0.05, 0.75, 0.5, BA, 'plaster'); if (!k.lite) for (const q of [0.3, 0.5]) V.box('vertex', a, c, y + q, y + q + 0.045, -0.05, 0, RL); } }
  F.lay(P0 - 0.3, P1 + 0.3, [[G, T, 'plaster', TC]]); const e = [0, ...log.flatMap((v) => v).filter((u) => u < P0), P0 - 0.3]; for (let i = 1; i < e.length; i++) F.lay(e[i - 1], e[i], [[G, T, 'plaster', i % 2 ? CR : TC]]); F.lay(P1 + 0.3, L - 2.8, [[G, T, 'plaster', CR]]); F.lay(L - 2.8, L, [[G, T, 'plaster', TC]]);
  slab(W, 0, L, G - 0.3, 0.5, 0.3, BA, 'plaster'); slab(W, 0, L, T + 0.25, 1.35, 0.25, BA, 'plaster'); if (!k.lite) for (const u of spread(0, L, 4)) W.box('plaster', u - 0.1, u + 0.1, T + 0.25, T + 1.7, 0.6, 0.8, BA); W.box('plaster', 0, L, T + 1.6, T + 1.8, 0.4, 1.3, BA); roofline(k, b, base, T + 0.25);
}

// ---------- the white house: shallow bays, grey balconies, a balustrade on top ----------
function whiteBays(k, b, base) {
  const G = 5, f = 3.1, n = 6, T = G + n * f, GY = col('#a9adb0', 1.1), WH = col('#f2eee6', 1.18), o = { frame: col('#f2f1ec'), shutter: col('#a7815f') }, [W, F] = start(k, b, base, G, col('#cfc4b2', 1.08), T, WH), L = W.L, V = W.shift(0.55), E = new Front(V), bay = [[3.4, 6.4], [L - 6.4, L - 3.4]];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [1.8, L / 2, L - 1.8]) { F.window(u, 1.25, y + 0.15, y + 2.5, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 2 ? 'closed' : null }); W.balcony(u - 0.95, u + 0.95, y + 0.05, 0.6, WH, GY, { h: 0.9 }); } for (const [a, c] of bay) spread(a + 0.15, c - 0.15, 1.4).forEach((u, q) => { E.window(u, 1.15, y + 0.75, y + 2.5, { ...o, seed: r + u, leaves: (r + q) % 2 ? 'closed' : null }); V.rail(u - 0.6, u + 0.6, y + 0.7, 0.12, 0.45, GY, false); }); W.box('trim', 0, L, y - 0.12, y + 0.02, 0, 0.12, WH); }
  F.lay(0, L, [[G, T, 'plaster', WH]]); for (const [a, c] of bay) { E.lay(a, c, [[G - 0.2, T - 0.1, 'plaster', WH]]); for (const [u, s] of [[a, -1], [c, 1]]) V.side('plaster', u, G - 0.2, T - 0.1, -0.55, 0, s, WH); V.flat('plaster', a, c, G - 0.2, -0.55, 0, -1, WH); V.flat('plaster', a, c, T - 0.1, -0.55, 0, 1, WH); }
  slab(W, 0, L, T + 0.1, 0.8, 0.3, WH); W.balustrade(0, L, T + 0.1, 0.6, 0.95, WH); roofline(k, b, base, T + 0.15);
}

// ---------- ochre with two stacks of rounded glazed bays and balconies between them; its party walls are red ----------
function miradors(k, b, base) {
  const G = 5.2, f = 2.95, n = 9, T = G + n * f, OC = col('#e2c08e', 1.12), RD = col('#b0444a', 1.05), o = { frame: col('#efe9dc'), shutter: col('#e3d3b2') }, [W, F] = start(k, b, base, G, col('#b9a07a'), T + 1.2, RD), L = W.L, mid = [4.1, L - 4.1];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(mid[0], mid[1], 2.3)) F.window(u, 1.35, y + 0.12, y + 2.4, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' }); W.balcony(mid[0], mid[1], y + 0.05, 1.0, OC, IRON, { h: 0.95 }); }
  F.lay(0, L, [[G, T + 1.2, 'plaster', OC]]);
  for (const u0 of [2.4, L - 2.4]) { const R = 1.55, N = 7, d = 0.35, at = (i) => { const t = (i / N) * Math.PI, q = W.P(u0 - Math.cos(t) * R, 0, Math.sin(t) * R * 0.75 + d); return [q[0], q[2]]; }; for (let i = 0; i < N; i++) { const S = new Wall(k, { a: at(i), b: at(i + 1), seed: i }, base), E = new Front(S); if (i > 0 && i < N - 1) for (let r = 0; r < n; r++) E.window(S.L / 2, S.L - 0.12, G + r * f + 0.85, G + r * f + 2.35, { ...o, d: 0.12, seed: r + i, leaves: (r * 2 + (i >> 1)) % 3 ? null : 'closed' }); E.lay(0, S.L, [[G - 0.2, T + 0.2, 'plaster', OC]]); if (!k.lite) for (let r = 0; r <= n; r++) S.box('trim', 0, S.L, G + r * f - 0.1, G + r * f + 0.05, 0, 0.06, OC); }
    k.polygon('plaster', Array.from({ length: N + 1 }, (_, i) => at(i)), base + T + 0.2, OC); for (const s of [-1, 1]) W.side('plaster', u0 + s * R, G - 0.2, T + 0.2, 0, d, s, OC); }
  slab(W, 0, L, T + 0.3, 0.4, 0.2, OC); const Q = W.shift(-2.5); glassy(Q, 1.5, L - 1.5, T + 1.2, T + 3.6, 0, 1.4, 1.2); slab(Q, 1.2, L - 1.2, T + 3.8, 0.5, 0.2, WHITE); roofline(k, b, base, T + 1.2);
}

// ---------- red plaster in bands, ribbon windows, white glazed galleries at both ends ----------
function redBands(k, b, base) {
  const G = 5, f = 2.9, n = 8, T = G + n * f, RD = col('#c05e58', 1.02), WH = WHITE, o = { frame: col('#f1f3f2'), shutter: col('#dcdcd6') }, [W, F] = start(k, b, base, G, col('#a8957c'), T + 0.9, RD), L = W.L, V = W.shift(0.95), E = new Front(V), ends = [[0.7, 3.9], [L - 2.9, L - 0.2]];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(4.1, L - 3.1, 1.65)) F.window(u, 1.55, y + 1.05, y + 2.45, { ...o, d: 0.14, seed: r * 3 + u, leaves: (r + Math.round(u)) % 5 ? null : 'closed' }); ends.forEach(([a, c], s) => { if ((r * 3 + s * 2) % 5 !== 1) { for (const u of spread(a, c, 1.05)) E.window(u, 0.98, y + 1.05, y + 2.5, { ...o, d: 0.1, seed: r + u }); } else { F.window((a + c) / 2, 1.7, y + 0.1, y + 2.35, { ...o, seed: r }); } }); }
  F.lay(0, L, [[G, T + 0.9, 'plaster', RD]]);
  ends.forEach(([a, c], s) => { for (let r = 0; r < n; r++) { const y = G + r * f, open = (r * 3 + s * 2) % 5 === 1; slab(W, a, c, y + 0.05, 0.95, 0.3, WH, 'plaster'); if (open) V.rail(a, c, y + 0.05, 0, 0.95, col('#dfe3e4'), false); else { V.holes('vertex', a, c, y + 0.05, y + f - 0.2, E.hs.filter((h) => h.y0 > y && h.y1 < y + f && h.u0 > a - 0.1 && h.u1 < c + 0.1), WH); for (const [u, q] of [[a, -1], [c, 1]]) W.side('vertex', u, y, y + f - 0.2, 0, 0.95, q, WH); } } }); for (const [h, q] of E.win) V.window(h, q); slab(W, 0, L, T + 0.05, 0.95, 0.25, WH, 'plaster'); roofline(k, b, base, T + 0.6);
}

// ---------- sober beige stone, small iron balconies, cornices above the first and under the last floor ----------
function sober(k, b, base) {
  const G = 5.2, f = 3.0, n = 7, T = G + n * f, BE = col('#d8c9aa', 1.12), o = { frame: col('#d9d2c2'), shutter: col('#6d5f55') }, [W, F] = start(k, b, base, G, col('#b9a888', 1.05), T, BE), L = W.L, m = W.at[1], cols = [...spread(0.4, m - 0.5, 2.85), ...spread(m + 0.5, L - 0.4, 3.0)];
  for (let r = 0; r < n; r++) { const y = G + r * f; cols.forEach((u, q) => { const h = F.window(u, 1.25, y + (r % 3 === 1 ? 0.12 : 0.8), y + 2.4, { ...o, seed: r * 3 + q, leaves: (r * 3 + q) % 3 ? 'closed' : null }); frame(W, h, 0.12, 0.05, BE, false); if (r % 3 === 1 || r === n - 3) W.balcony(u - 0.95, u + 0.95, y + 0.05, 0.55, BE, IRON); }); }
  F.lay(0, L, [[G, T, 'stone', BE]]); for (const y of [G, G + (n - 1) * f]) W.profile('trim', 0, L, [[0, y - 0.35], [0.15, y - 0.3], [0.45, y - 0.08], [0.45, y + 0.05], [0, y + 0.08]], BE); W.profile('trim', 0, L, [[0, T - 0.4], [0.2, T - 0.3], [0.7, T - 0.05], [0.7, T + 0.1], [0, T + 0.14]], BE); W.box('stone', 0, L, T, T + 0.8, -0.3, 0, BE); roofline(k, b, base, T + 0.1);
}

// ---------- the plain white house next to the pink one ----------
function plainWhite(k, b, base) {
  const G = 4.8, f = 2.95, n = 7, T = G + n * f, WH = col('#f3f1ec', 1.18), o = { frame: col('#eceae4'), shutter: col('#d6cdbb') }, [W, F] = start(k, b, base, G, col('#b8ab98'), T, WH), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [L / 2 + 1.6, L - 1.7]) { const h = F.window(u, 1.6, y + 0.95, y + 2.35, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? 'closed' : null }); if (!k.lite) W.rail(h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.05, 0.25, 0.4, WHITE); } for (const u of spread(0.6, L / 2, 2.4)) F.window(u, 1.9, y + 0.12, y + 2.35, { ...o, d: 0.8, seed: r * 2 + u, leaves: (r * 2 + Math.round(u)) % 5 ? null : 'closed' }); slab(W, 0.4, L / 2 + 0.2, y + 0.05, 0.7, 0.25, WH, 'plaster'); W.rail(0.4, L / 2 + 0.2, y + 0.05, 0.66, 0.9, col('#b9bcbc')); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', WH]]); slab(W, 0, L, T + 0.8, 0.5, 0.2, WH); roofline(k, b, base, T + 0.4);
}

// ---------- the pink house: round balconies of pink tiles in stacks, terracotta domes with a ring of blue discs ----------
function domes(k, b, base) {
  const G = 4.6, f = 2.95, n = 7, T = G + n * f, PK = col('#c27780', 1.05), PL = col('#dfa9ab', 1.1), TC = col('#d57a35', 1.1), RM = col('#e8b8a0', 1.15), BL = col('#4b6a80'), [W, F] = start(k, b, base, G, col('#8f4a4c'), T + 0.8, col('#d9b8a8')), L = W.L, o = { frame: BARK, shutter: col('#8a5634') };
  const big = [[4.6, 1.75], [9.7, 1.65]], small = [2.75, 0.8];
  for (let r = 0; r < n; r++) for (const [u] of big) F.window(u, 2.9, G + r * f + 0.1, G + r * f + 2.45, { ...o, d: 0.6, seed: r + u, leaves: null }); F.lay(0, L, [[G, T + 0.8, 'vertex', PK]]);
  if (!k.lite) for (const [a, c] of [[0, 1.9], [6.5, 7.9], [L - 0.75, L]]) for (let y = G; y < T + 0.6; y += 0.36) for (const u of spread(a, c, 0.24)) if ((Math.round(u * 31 + y * 17) % 3) === 0) W.rect('vertex', u - 0.1, u + 0.1, y, y + 0.32, 0.008, PL);
  const pod = (u, R, y, z) => { const q = W.P(u, 0, z), s = R > 1 ? 20 : 12; k.revolve('vertex', q[0], q[2], base, [[R * 0.45, y - 0.5], [R * 0.9, y - 0.18], [R, y - 0.06]], s, TC, { smooth: true }); k.revolve('vertex', q[0], q[2], base, [[R, y - 0.06], [R + 0.03, y], [R + 0.03, y + 0.55], [R - 0.08, y + 0.55]], s, PK); if (!k.lite) { for (const h of [0.02, 0.5]) k.revolve('vertex', q[0], q[2], base, [[R + 0.05, y + h], [R + 0.05, y + h + 0.05]], s, RM); if (R > 1) for (const h of [0.7, 0.84, 0.98]) k.revolve('vertex', q[0], q[2], base, [[R - 0.05, y + h], [R - 0.02, y + h + 0.03], [R - 0.06, y + h + 0.04]], s, BARK); } k.revolve('vertex', q[0], q[2], base, [[R - 0.08, y + 0.03], [0.02, y + 0.04]], s, TC); return q; };
  const dome = (u, R, y, z) => { const q = W.P(u, 0, z), s = R > 1 ? 20 : 12, H = R * 0.95; k.revolve('vertex', q[0], q[2], base, [[R + 0.03, y + 0.5], ...[0, 0.3, 0.6, 0.9, 1.2, 1.45, 1.57].map((t) => [Math.max(0.02, R * Math.cos(t)), y + 0.95 + H * Math.sin(t)])], s, TC, { smooth: true }); if (!k.lite) for (let i = 0; i < s; i += 1) { const t = (i / s) * 6.2832, r0 = R * 0.17, c = [q[0] + Math.cos(t) * (R + 0.03), base + y + 0.85, q[2] + Math.sin(t) * (R + 0.03)], N = [Math.cos(t), 0, Math.sin(t)], e = (a) => [c[0] - Math.sin(t) * Math.cos(a) * r0, c[1] + Math.sin(a) * r0, c[2] + Math.cos(t) * Math.cos(a) * r0]; for (let j = 0; j < 8; j++) k.quad('vertex', [c, e((j / 8) * 6.2832), e(((j + 1) / 8) * 6.2832), c], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], BL); } };
  for (const [u, R] of [...big, small]) { for (let r = 0; r < n; r++) pod(u, R, G + r * f + (u === small[0] ? 0.2 : 0), R > 1 ? 0.35 : 1.0); const y = T - 0.1; pod(u, R, y, R > 1 ? 0.35 : 1.0); dome(u, R, y, R > 1 ? 0.35 : 1.0); }
  // the round shaft between the stacks and the chimneys
  const tube = (u, z, R, y0, y1) => { const q = W.P(u, 0, z); k.revolve('vertex', q[0], q[2], base, [[R, y0], [R, y1 - 0.7]], 14, TC); k.revolve('vertex', q[0], q[2], base, [[R * 0.9, y1 - 0.7], [R * 0.9, y1 - 0.25]], 14, BARK); k.revolve('vertex', q[0], q[2], base, [[R, y1 - 0.25], [R * 0.9, y1 + 0.1], [R * 0.5, y1 + 0.32], [0.02, y1 + 0.42]], 14, TC, { smooth: true }); };
  tube(7.1, 0.35, 0.5, G - 0.4, T + 3.3); tube(1.2, -0.8, 0.32, T, T + 2.3); tube(2.2, -1.4, 0.36, T, T + 2.7); W.box('vertex', 2.6, 8.6, T + 0.6, T + 2.2, -1.6, -1.2, TC); roofline(k, b, base, T + 0.7);
}

// ---------- the pale stone corner: green glass bays turning the corner, small windows ----------
function greenGlass(k, b, base) {
  const G = 5, f = 3.05, n = 7, T = G + n * f, ST = col('#ebe4d8', 1.16), GN = col('#7fb58a', 1.05), o = { frame: GN, shutter: col('#9fb8a8'), leaves: null, lit: 0.05 }, [W, F] = start(k, b, base, G, col('#c4b7a3', 1.08), T + 0.8, ST), L = W.L, X = W.at[4], Y = W.at[5], us = [1.6, 4.6, ...spread(X + 4.6, Y - 0.6, 2.4), ...spread(Y + 0.8, L - 0.6, 3.2)], a = X - 4.3, c = X + 3.4;
  for (let r = 0; r < n; r++) { const y = G + r * f, top = r === n - 1; for (const u of us) if (u < a - 0.8 || u > c + 0.8) { const h = F.window(u, u < a ? 1.5 : 1.0, y + 0.9, y + 2.4, { ...o, seed: r + u }); if (!k.lite) W.box('trim', h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.14, h.y0, 0, 0.12, ST); } if (top) for (const u of spread(5.6, a, 1.7)) F.window(u, 1.5, y + 0.9, y + 2.2, { ...o, seed: u }); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', ST]]);
  const V = W.shift(0.5); for (let r = 0; r < n; r++) { const y = G + r * f; V.strip('vertex', a, c, y + 0.35, 0, y + 2.7, 0, 0, 1, col('#6d9a94', 0.85), null, col('#a9cbbd', 1.05)); if (!k.lite) { for (const u of [a, ...spread(a, c, 1.25), X, c]) V.rect('vertex', u - 0.04, u + 0.04, y + 0.35, y + 2.7, 0.02, GN); for (const q of [0.35, 1.1, 2.0, 2.65]) V.rect('vertex', a, c, y + q, y + q + 0.07, 0.02, GN); } V.rect('plaster', a, c, y - 0.35, y + 0.35, 0, ST); } V.rect('plaster', a, c, T - 0.35, T, 0, ST); for (const [u, s] of [[a, -1], [c, 1]]) V.side('plaster', u, G - 0.35, T, -0.5, 0, s, ST); V.flat('plaster', a, c, G - 0.35, -0.5, 0, -1, ST); V.flat('plaster', a, c, T, -0.5, 0, 1, ST);
  W.box('trim', 0, L, T + 0.65, T + 0.85, -0.2, 0.1, ST); roofline(k, b, base, T + 0.4);
}

export const ESTELS_BUILD = { [CUR1]: banded, [CUR2]: banded, [BLUE]: cajaWing, [CAJ]: cajamar, [TEAL]: awnings, [BEIR]: terraces, [OCH]: portholes, [BRO]: ribbon7, [VOD]: smoked, [SOTO]: hood, [CRE]: cream, [WHI]: whiteBays, [MIR]: miradors, [RED]: redBands, [BEI]: sober, [WES]: plainWhite, [PINK]: domes, [ING]: greenGlass };
