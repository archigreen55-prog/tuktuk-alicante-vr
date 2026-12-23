// Carrer de Girona from the Portal d'Elx, and the corner where the mushrooms of Carrer de Sant Francesc begin, redrawn by eye after open photos
// ("Alicante en julio de 2022" 41, 42, 43, 151 and 152 on Wikimedia Commons; docs/report-real-look.md). Backs and hidden ground floors are guesses.
import { pairs } from '../geo.js';
import { col } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { frame, rest, ribbon } from './corners.js';
import { bay } from './centre.js';
import { BentWall, bentHouses, awning, roofline } from './estels.js';
import { rounded } from './strays.js';

const w = (n) => 'way/' + n, RED = w(266881083), LACE = w(266881081), CREAM = w(266881084), PEACH = w(266881085), PINK = w(266885398), SOFFIT = w(266885399), YELLOW = w(266886619), GLASS = w(266886623), MIRA = w(265189859), PLANTS = w(268944070), MAROON = w(268985253), BANDS = w(268630992);
const PLAN = {
  [RED]: [[2, 1, 0], 3.3, 3.5], [LACE]: [[1, 0], 4.2, 3.3], [CREAM]: [[3, 2], 3.6, 3.3], [PEACH]: [[5, 4], 3.4, 3.1], [PINK]: [[3, 2, 1, 0], 3.4, 3.7], [SOFFIT]: [[4, 3, 2], 3.6, 3.6],
  [YELLOW]: [[2, 1, 0], 4.2, 2.9], [GLASS]: [[0, 4, 3], 3.3, 3.3], [MIRA]: [[2, 1, 0], 3.2, 3.2], [PLANTS]: [[3, 2, 1, 0], 2.9, 3.2], [MAROON]: [[0, 7, 6, 5, 4, 3, 2], 3.6, 3.4], [BANDS]: [[0, 3, 2], 3.7, 3.2],
};
const { fronts, start, bays } = bentHouses(PLAN);
export const GIRONA_IDS = Object.keys(PLAN), GIRONA_FRONTS = fronts, gironaBays = bays;
const IRON = col('#25282b'), WHITE = col('#f4f1e8', 1.16), DARK = col('#1d2226'), TILE = col('#a8674a'), LEAF = [col('#46572f'), col('#596b3a'), col('#34462a')], ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;
// the axes of the openings edge by edge: [axis, width of the bay, edge, number in the edge]
const axes = (W, pitch, pad = 0.4, min = 2.4) => W.at.slice(1).flatMap((x, i) => { const a = W.at[i] + pad, c = x - pad; if (c - a < min) return []; const m = spread(a, c, pitch); return m.map((u, q) => [u, (c - a) / m.length, i, q]); });
// a white wooden mirador on a moulded foot
const mirador = (k, W, u, wd, z, y0, y1, rows, h0, h1, n, c, o) => { bay(k, W, u - wd / 2, u + wd / 2, z, y0, y1, rows, h0, h1, n, c, { shutter: c, leaves: null, ...o }, null); const a = u - wd / 2 - 0.08, d = u + wd / 2 + 0.08; W.profile('trim', a, d, [[0, y0 - 0.4], [z * 0.6, y0 - 0.26], [z + 0.06, y0 - 0.06], [z + 0.06, y0 + 0.05], [0, y0 + 0.06]], c); W.profile('trim', a, d, [[0, y1 - 0.08], [z + 0.06, y1 - 0.04], [z + 0.15, y1 + 0.08], [z + 0.15, y1 + 0.14], [0, y1 + 0.22]], c); };
// pots and hanging leaves behind and over a rail
const plants = (W, a, c, y, z, seed) => { if (W.k.lite) return; for (let u = a, i = seed; u < c - 0.1; u += 0.15, i++) { const q = (i * 7919) % 11, h = 0.04 + q * 0.035, g = ((i * 5) % 7) * 0.06; if (q === 4 || q === 7) continue; W.box('vertex', u, u + 0.11 + (q % 3) * 0.04, y - g, y + h, z - 0.12 - (q % 4) * 0.04, z + 0.03 + (i % 3) * 0.05, LEAF[(i + q) % 3]); } };
const eaves = (W, L, T, c, tile = TILE) => { W.profile('trim', 0, L, [[0, T - 0.35], [0.14, T - 0.28], [0.45, T], [0.45, T + 0.12]], c); W.strip('vertex', 0, L, T + 0.12, 0.55, T + 0.6, -0.4, 0.9, 0.4, tile); };

// ---------- the red corner of the Portal d'Elx: white crowned surrounds, two white miradors on its corner bay, black awnings ----------
function red(k, b, base) {
  const G = 4.7, rows = [[4.7, 3.75], [8.45, 3.3], [11.75, 2.75]], T = 14.7, RD = col('#d9603a', 1.1), ST = col('#f3f0ea', 1.24), o = { frame: col('#e9ebe8'), shutter: col('#dcd8cd') }, [W, F] = start(k, b, base, G, ST, T, RD), L = W.L, e = W.at[1];
  for (const [u, p, s, q] of axes(W, 3.4, 0.5)) { const bow = s === 1 && q === 0; rows.forEach(([y, f], r) => { if (bow && r < 2) { mirador(k, W, u, 1.9, 0.5, y + 1.05, y + f - 0.5, [y + 1.05], 0.08, f - 1.75, 2, WHITE, { frame: WHITE }); W.rail(u - 0.95, u + 0.95, y + 0.12, 0.45, 0.85, IRON); slab(W, u - 1.05, u + 1.05, y + 0.12, 0.55, 0.16, ST); return; }
      const h = F.window(u, 1.2, y + 0.15, y + f - (r === 2 ? 0.7 : 0.95), { ...o, seed: r * 3 + u, leaves: null }); frame(W, h, 0.17, 0.07, ST, false); if (r < 2 && !k.lite) { W.box('trim', h.u0 - 0.3, h.u1 + 0.3, h.y1 + 0.17, h.y1 + 0.3, 0, 0.16, ST); W.art('crest', u, h.y1 + 0.42, 1.5, 0.42, 0.1, ST); } W.balcony(u - 0.95, u + 0.95, y + 0.1, r === 2 ? 0.3 : 0.6, ST, IRON); });
    if (s === 0 || q === 0) awning(W, u - 1.2, u + 1.2, 3.75, DARK, 1.0); }
  F.lay(0, L, [[G, T, 'plaster', RD]]); for (const [y, h] of [[G, 0.4], [8.45, 0.22], [11.75, 0.22]]) W.box('trim', 0, L, y - h, y, 0, 0.14, ST);
  for (const u of [0.35, e, L - 0.35]) { W.box('plaster', u - 0.35, u + 0.35, 0, T, 0, 0.1, ST); } W.profile('trim', 0, L, [[0, T - 0.45], [0.12, T - 0.4], [0.36, T - 0.05], [0.36, T + 0.12], [0, T + 0.16]], ST); W.rect('plaster', 0, L, T, T + 0.5, 0, ST);
  if (!k.lite) for (let y = 0.8; y < 4; y += 0.65) for (const u of [e - 1.1, e + 0.25]) W.rect('vertex', u, u + 0.85, y, y + 0.03, 0.11, col('#b9b3a6')); roofline(k, b, base, T + 0.35);
}

// ---------- its neighbour on the square: white, carved, a lattice mirador on the right and curved balconies ----------
function lace(k, b, base) {
  const G = 4.5, f = 3.5, n = 4, T = G + n * f, WH = col('#eceae4', 1.17), o = { frame: WHITE, shutter: WHITE }, [W, F] = start(k, b, base, G, col('#dcd6ca', 1.12), T, WH), L = W.L, u1 = 2.1, u2 = L - 3.3;
  for (let r = 0; r < n; r++) { const y = G + r * f, h = F.window(u1, 1.25, y + 0.12, y + 2.65, { ...o, seed: r, leaves: null, rise: 0.25 }); frame(W, h, 0.18, 0.08, WH, false); W.art('swag', u1, h.y1 + 0.34, 1.4, 0.4, 0.09, WH); slab(W, u1 - 1.25, u1 + 1.25, y + 0.05, 0.85, 0.2, WH); W.rail(u1 - 1.2, u1 + 1.2, y + 0.05, 0.8, 0.95, IRON); if (r === n - 1) { const v = F.window(u2, 1.4, y + 0.12, y + 2.6, { ...o, leaves: null }); frame(W, v, 0.18, 0.08, WH, false); } }
  F.lay(0, L, [[G, T, 'plaster', WH]]); mirador(k, W, u2, 3.6, 0.8, G + 0.1, G + 3 * f - 0.2, [0, 1, 2].map((r) => G + r * f), 1.05, 2.95, 4, WH, { frame: WHITE, rise: 0.2 });
  if (!k.lite) for (let r = 0; r < 3; r++) { const y = G + r * f, V = W.shift(0.8); V.balustrade(u2 - 1.75, u2 + 1.75, y + 0.15, 0.06, 0.75, WHITE, { piers: 1 }); V.box('trim', u2 - 1.85, u2 + 1.85, y + 3.05, y + 3.2, 0, 0.08, WHITE); } W.balustrade(u2 - 1.75, u2 + 1.75, G + 3 * f + 0.05, 0.7, 0.8, WH, { piers: 1 }); eaves(W, L, T, WH); roofline(k, b, base, T + 0.4);
}

// ---------- the cream and the peach house beyond it: plaster oriels with rounded brows, balconies beside them ----------
const oriels = (s) => (k, b, base) => {
  const { G, f, n } = s, T = G + n * f, C = s.wall, DP = s.deep, o = { frame: col('#c9b489'), shutter: col('#a89a86') }, [W, F] = start(k, b, base, G, s.ground, T + 0.6, C), L = W.L, us = s.at.map((t) => t * L), g = ink(3, 4);
  const free = spread(0.5, L - 0.5, 2.9).filter((u) => us.every((q) => Math.abs(q - u) > 2.1));
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of free) { F.window(u, 1.15, y + 0.12, y + 2.45, { ...o, seed: r + u, leaves: g(r, u) ? null : 'closed' }); W.balcony(u - 1.0, u + 1.0, y + 0.06, 0.6, C, IRON); if (g(r, u) === 2) plants(W, u - 0.95, u + 0.95, y + 0.85, 0.55, r); } W.box('trim', 0, L, y + f - 0.3, y + f - 0.12, 0, 0.08, DP); }
  F.lay(0, L, [[G, T + 0.6, 'plaster', C]]);
  for (const u of us) { bay(k, W, u - 1.45, u + 1.45, 0.85, G - 0.1, T + 0.9, Array.from({ length: n }, (_, r) => G + r * f), 0.85, 2.35, 2, C, { ...o, leaves: 'closed' }, null); const V = W.shift(0.85); if (!k.lite) for (let r = 0; r < n; r++) V.box('trim', u - 1.5, u + 1.5, G + r * f + 2.6, G + r * f + 2.8, 0, 0.08, DP); W.profile('trim', u - 1.5, u + 1.5, [[0, G - 0.9], [0.3, G - 0.7], [0.6, G - 0.35], [0.9, G - 0.2], [0.9, G - 0.08], [0, G - 0.05]], DP); V.box('plaster', u - 1.0, u + 1.0, T + 0.9, T + 1.4, -0.2, 0, C); if (!k.lite) for (const q of [-1.3, 1.3]) { const p = V.P(u + q, 0, -0.1); k.revolve('trim', p[0], p[2], base, [[0.13, T + 0.9], [0.13, T + 1.3], [0.2, T + 1.4], [0.02, T + 1.65]], 7, DP); } }
  slab(W, 0, L, T + 0.6, 0.3, 0.2, DP); roofline(k, b, base, T + 0.4);
};

// ---------- the pink house: cream strips and slabs, a column of glazed balconies, five floors ----------
function pink(k, b, base) {
  const G = 4.6, f = 3.05, n = 5, T = G + n * f, PK = col('#e6a597', 1.12), CR = col('#ecd8b4', 1.15), o = { frame: WHITE, shutter: col('#d9cdb4') }, [W, F] = start(k, b, base, G, col('#cfc6b2', 1.1), T + 0.8, PK), L = W.L, g = ink(5, 4), m = axes(W, 3.1);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, p, s, q] of m) { const h = F.window(u, 1.15, y + 0.12, y + 2.4, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); frame(W, h, 0.14, 0.05, CR, false); W.balcony(u - 0.95, u + 0.95, y + 0.06, 0.65, CR, IRON); if (s === 0 && q === 1 && r > 0 && r < 4) { const V = W.shift(0.62); V.rect('vertex', u - 0.9, u + 0.9, y + 0.95, y + 2.6, 0, col('#74888c'), col('#c3d2d4')); if (!k.lite) for (const v of [-0.9, 0, 0.9]) V.box('vertex', u + v - 0.03, u + v + 0.03, y + 0.95, y + 2.6, 0, 0.05, WHITE); } if (r === 0) plants(W, u - 0.9, u + 0.9, y + 0.8, 0.6, q * 5); } W.box('trim', 0, L, y - 0.12, y + 0.02, 0, 0.1, CR); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', PK]]); for (const [u, p] of m) W.box('plaster', u - p / 2 - 0.16, u - p / 2 + 0.16, G, T, 0, 0.07, CR); slab(W, 0, L, G - 0.02, 0.3, 0.3, CR); W.profile('trim', 0, L, [[0, T - 0.1], [0.15, T], [0.4, T + 0.2], [0.4, T + 0.32], [0, T + 0.36]], CR); roofline(k, b, base, T + 0.6);
}

// ---------- the tall block on the square: long balconies with wooden soffits, white rails ----------
function soffit(k, b, base) {
  const G = 5.4, f = 2.95, n = 8, T = G + n * f, CR = col('#ecdcb8', 1.15), WD = col('#dfc7a4', 1.3), o = { frame: col('#4b3a2e'), shutter: col('#d8cbb0') }, [W, F] = start(k, b, base, G, col('#a98f80', 1.05), T + 0.9, CR), L = W.L, g = ink(3, 4), V = W.shift(1.35), at = W.at[1];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u] of axes(W, 3.0, 0.3)) F.window(u, 2.1, y + 0.1, y + 2.35, { ...o, d: 0.2, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' });
    W.flat('vertex', 0.3, L, y - 0.2, 0, 1.35, -1, WD); W.flat('vertex', 0.3, L, y + 0.04, 0, 1.35, 1, col('#b89f86')); V.rect('plaster', 0.3, L, y - 0.2, y + 0.5, 0, CR); V.rail(0.3, L, y + 0.5, 0, 0.5, WHITE, false); for (const [u, s] of [[0.3, -1], [L, 1]]) W.side('plaster', u, y - 0.2, y + 0.5, 0, 1.35, s, CR); if (!k.lite) for (const u of [at + 3.6, at + 7.8]) W.side('plaster', u, y, y + 2.7, 0, 1.0, r % 2 ? 1 : -1, CR); }
  F.lay(0, L, [[G, T + 0.9, 'plaster', CR]]); W.flat('vertex', 0.3, L, T - 0.1, 0, 1.35, -1, WD); V.rect('plaster', 0.3, L, T - 0.1, T + 0.4, 0, CR); W.flat('plaster', 0.3, L, T + 0.4, 0, 1.35, 1, CR); roofline(k, b, base, T + 0.6);
}

// ---------- the plain yellow corner with brown blinds ----------
function yellow(k, b, base) {
  const G = 3.7, f = 2.95, n = 5, T = G + n * f, YE = col('#e7c27c', 1.14), o = { frame: col('#4a3a2d'), shutter: col('#7d5f45') }, [W, F] = start(k, b, base, G, col('#dcb25f', 1.08), T + 0.8, YE), L = W.L, g = ink(3, 3);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, , , q] of axes(W, 3.6)) { const h = F.window(u, q % 2 ? 1.5 : 1.1, y + 0.95, y + 2.3, { ...o, d: 0.16, seed: r * 3 + u, leaves: g(r, u) ? 'closed' : null }); W.box('trim', h.u0 - 0.08, h.u1 + 0.08, h.y0 - 0.1, h.y0, 0, 0.1, YE); } }
  F.lay(0, L, [[G, T + 0.8, 'plaster', YE]]); W.box('plaster', 0, L, G - 0.2, G, 0, 0.12, YE); slab(W, 0, L, T + 0.8, 0.12, 0.15, YE, 'plaster'); roofline(k, b, base, T + 0.5);
}

// ---------- the block of white balconies with frosted glass over brown brick ----------
function glass(k, b, base) {
  const G = 4.2, f = 2.95, n = 7, T = G + n * f, WH = WHITE, BR = col('#6a5145', 1.05), GL = col('#c6d3cf', 1.05), o = { frame: WHITE, shutter: WHITE }, [W, F] = start(k, b, base, G, col('#cfcac0', 1.08), T + 1, WH), L = W.L, V = W.shift(0.95), m = axes(W, 4.6, 0.35);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, p] of m) { const a = u - p / 2 + 0.3, c = u + p / 2 - 0.9; F.window((a + c) / 2, 1.9, y + 0.1, y + 2.35, { ...o, d: 0.2, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); W.box('plaster', a, c, y - 0.2, y + 0.05, 0, 0.95, WH); V.rect('vertex', a, c, y + 0.1, y + 0.95, -0.02, GL); if (!k.lite) { V.rail(a, c, y + 0.05, 0, 0.98, WH, true); W.side('vertex', a, y + 0.1, y + 0.95, 0, 0.9, -1, GL); W.side('vertex', c, y + 0.1, y + 0.95, 0, 0.9, 1, GL); if ((r + Math.round(u)) % 3 === 0) W.box('vertex', c + 0.05, c + 0.8, y + 0.3, y + 0.85, 0.02, 0.3, WHITE); } W.box('plaster', c + 0.9, c + 1.15, y - 0.2, y + f - 0.2, 0, 0.12, WH); } }
  F.lay(0, L, [[G, T, 'plaster', BR], [T, T + 1, 'plaster', WH]]); slab(W, 0, L, T + 0.05, 0.95, 0.22, WH, 'plaster'); roofline(k, b, base, T + 0.8);
}

// ---------- the two old fronts that close the street: lilac white, then yellow with a white mirador on the corner ----------
function twoFronts(k, b, base) {
  const G = 4.3, f = 3.25, n = 3, T = G + n * f, LI = col('#dcd6da', 1.15), YE = col('#e9b95c', 1.13), CR = col('#f0e4c8', 1.16), o = { frame: WHITE, shutter: col('#e3dccb') }, [W, F] = start(k, b, base, G, col('#a9adb0', 1.05), T, YE), L = W.L, e = W.at[1], s = e - 5.6;
  const m = [...spread(0.4, s - 0.2, 3.1).map((u) => [u, 0]), [e - 3.6, 1], [e + 3.2, 1], [e + 5.9, 1]].filter(([u]) => u < L - 0.8);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, q] of m) { const h = F.window(u, 1.1, y + 0.12, y + 2.5, { ...o, seed: r * 3 + u, leaves: q && r === 1 ? 'closed' : null }); frame(W, h, 0.14, 0.05, q ? YE : LI, false); if (q && !k.lite) W.box('trim', h.u0 - 0.2, h.u1 + 0.2, h.y1 + 0.16, h.y1 + 0.3, 0, 0.14, CR); W.balcony(u - 0.9, u + 0.9, y + 0.06, 0.5, q ? CR : LI, IRON); if (r === 1 && !q) plants(W, u - 0.85, u + 0.85, y + 0.85, 0.45, Math.round(u)); } }
  F.lay(0, s, [[G, T, 'plaster', LI]]); F.lay(s, L, [[G, T, 'plaster', YE]]); mirador(k, W, e, 3.4, 0.6, G + 0.05, T - 0.35, [0, 1, 2].map((r) => G + r * f), 0.85, 2.8, 4, WHITE, { frame: WHITE });
  if (!k.lite) { for (const y of [G, G + f, G + 2 * f]) W.shift(0.6).box('trim', e - 1.7, e + 1.7, y + 0.5, y + 0.62, 0, 0.06, WHITE); for (const u of [s + 0.25, L - 0.25]) for (let y = G + 0.1; y < T - 0.5; y += 0.6) W.box('trim', u - 0.24, u + 0.24, y, y + 0.36, 0, 0.05, CR); } W.box('vertex', s + 0.3, L - 0.2, 3.35, 4.15, 0, 0.16, col('#5a2f1c')); W.box('trim', 0, L, G - 0.12, G + 0.02, 0, 0.12, CR); eaves(W, L, T, CR); roofline(k, b, base, T + 0.4);
}

// ---------- the house of plants where the mushrooms begin: sand walls, dark green mouldings, pots on every balcony ----------
function plantHouse(k, b, base) {
  const G = 4.2, f = 3.35, n = 3, T = G + n * f, SA = col('#e6c49a', 1.13), GN = col('#4f5b48', 1.0), WH = col('#ece8e2', 1.15), o = { frame: col('#e6e2d6'), shutter: col('#6a5a50') }, [W, F] = start(k, b, base, G, WH, T, SA), L = W.L, m = axes(W, 2.75, 0.45);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, , , q] of m) { const h = F.window(u, 1.1, y + 0.12, y + 2.5, { ...o, seed: r * 3 + u, leaves: (r + q) % 4 === 1 ? 'closed' : null }); frame(W, h, 0.13, 0.05, WH, false); W.art('crest', u, h.y1 + 0.33, 1.4, 0.4, 0.07, WH); W.balcony(u - 0.95, u + 0.95, y + 0.08, 0.6, GN, IRON); if ((q * 2 + r) % 5 !== 2 || r === 0) plants(W, u - 0.9, u + 0.9, y + (r === 2 ? 0.55 : 0.85), 0.55, r * 7 + q * 3); if ((r * 2 + q) % 3 === 0) k.plate('cloth', [W.P(u - 0.62, y + 2.55, 0.06), W.P(u + 0.62, y + 2.55, 0.06), W.P(u + 0.62, y + 1.15, 0.72), W.P(u - 0.62, y + 1.15, 0.72)], col('#6b5a52')); }
    W.profile('trim', 0, L, [[0, y - 0.3], [0.1, y - 0.24], [0.2, y - 0.06], [0.2, y + 0.02], [0, y + 0.06]], GN); }
  F.lay(0, L, [[G, T, 'plaster', SA]]); W.box('stone', 0, L, -0.2, 0.75, 0, 0.05, col('#c3a487')); awning(W, W.at[1] + 5.2, W.at[2] - 0.5, 3.95, col('#55524f'), 1.1); awning(W, W.at[2] + 0.7, L - 0.5, 3.95, col('#55524f'), 1.1); eaves(W, L, T, GN, col('#6d6a5a')); roofline(k, b, base, T + 0.4);
}

// ---------- the maroon house across the mushrooms: white quoined strips, wide windows under flat arches, moulded white slabs ----------
function maroon(k, b, base) {
  const G = 4.5, f = 3.05, n = 4, T = G + n * f, MA = col('#7b2f42', 1.08), WH = col('#e9e6df', 1.15), DK = col('#2c3338'), o = { frame: WHITE, shutter: col('#b59a78') }, [W, F] = start(k, b, base, G, DK, T, col('#d8cbb6', 1.1)), L = W.L, m = axes(W, 3.7, 0.7), g = ink(3, 4), a = W.at[1], c = W.at[W.at.length - 2];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u] of [...m, [(a + c) / 2]]) { const h = F.window(u, 1.85, y + 0.12, y + 2.45, { ...o, rise: 0.22, seed: r * 3 + u, leaves: g(r, u) ? 'closed' : null }); frame(W, h, 0.17, 0.08, WH, false); slab(W, u - 1.3, u + 1.3, y + 0.05, 0.6, 0.24, WH); W.rail(u - 1.25, u + 1.25, y + 0.05, 0.56, 0.95, IRON); } W.profile('trim', 0, L, [[0, y - 0.2], [0.1, y - 0.16], [0.16, y - 0.02], [0, y + 0.03]], WH); }
  F.lay(0, L, [[G, T, 'plaster', MA]]); for (const u of [0.4, a - 0.45, c + 0.45, L - 0.4]) { W.box('plaster', u - 0.4, u + 0.4, G, T, 0, 0.07, WH); if (!k.lite) for (let y = G + 0.6; y < T; y += 0.61) W.rect('vertex', u - 0.4, u + 0.4, y, y + 0.03, 0.08, col('#a9a59b')); } eaves(W, L, T, WH); roofline(k, b, base, T + 0.4);
}

// ---------- the pale brick block with a rounded corner of ribbon windows and stepped boxes ----------
function bands(k, b, base) {
  const p = pairs(b.p), W = new BentWall(k, [p[0], ...rounded(p[0], p[3], p[2], 5, 8), p[2]], base), F = new Front(W), L = W.L, i0 = W.at[1], i1 = W.at[W.at.length - 2], G = 6.2, f = 3.0, n = 4, T = G + n * f, BR = col('#c8b29f', 1.13), DB = col('#94796a', 1.05), BK = col('#33302f'), o = { frame: BK, shutter: col('#d8cdbc') };
  const c0 = i0 - 0.6, c1 = i1 + 1.8, sides = [[0.4, c0 - 0.4], [c1 + 0.4, L - 0.4]];
  for (const [a, c] of sides) spread(a, c, 3.6).forEach((u, q) => { F.open({ u0: u - 1.45, u1: u + 1.45, y0: 0, y1: 3.0, rise: 0, d: 0.3 }); W.rect(q % 2 ? 'slats' : 'vertex', u - 1.45, u + 1.45, 0, 3.0, -0.28, q % 2 ? col('#6c665f') : BK); F.window(u, 1.6, 4.1, 5.3, { ...o, seed: u, leaves: null }); for (let r = 0; r < n; r++) { const y = G + r * f; if (q === 1) continue; F.window(u, 1.5, y + 0.95, y + 2.3, { ...o, d: 0.15, seed: r + u, leaves: (r + q) % 3 ? null : 'closed' }); } if (q === 1) for (let r = 0; r < n; r++) { const y = G + r * f; if (r % 2) { bay(k, W, u - 1.5, u + 1.5, 0.75, y - 0.1, y + 2.6, [y], 1.0, 2.35, 2, BR, { ...o, leaves: null }, null); } else { W.box('plaster', u - 1.5, u + 1.5, y - 0.1, y + 1.0, 0, 0.95, BR); W.rect('vertex', u - 1.2, u + 1.2, y + 1.0, y + 2.4, 0.02, BK); } } });
  F.lay(0, L, [[0, G, 'plaster', DB], [G, T + 0.8, 'plaster', BR]]); W.rect('stone', 0, L, -5, 0, 0, DB); const V = W.shift(0.18);
  for (let r = -1; r < n; r++) { const y = G + r * f; ribbon(V, c0 + 0.25, c1 - 0.25, y + 0.95, y + 2.3, 1.0, o.shutter, BK, r + 2, 0.02); if (r >= 0) { V.rect('plaster', c0, c1, y - 0.7, y + 0.95, 0.05, BR); V.flat('plaster', c0, c1, y + 0.95, -0.18, 0.05, 1, BR); } } V.rect('plaster', c0, c1, T - 0.7, T + 0.8, 0.05, BR);
  if (!k.lite) for (let y = G; y < T + 0.6; y += 0.42) W.rect('vertex', 0, L, y, y + 0.02, 0.006, col('#a07e69')); rest(k, b, base, [3, 2], T + 0.8, BR); roofline(k, b, base, T + 0.5);
}

export const GIRONA_BUILD = {
  [RED]: red, [LACE]: lace, [PINK]: pink, [SOFFIT]: soffit, [YELLOW]: yellow, [GLASS]: glass, [MIRA]: twoFronts, [PLANTS]: plantHouse, [MAROON]: maroon, [BANDS]: bands,
  [CREAM]: oriels({ G: 4.4, f: 3.15, n: 5, at: [0.2, 0.8], wall: col('#f4d8a4', 1.17), deep: col('#e4bd80', 1.13), ground: col('#d9c8a4', 1.1) }), [PEACH]: oriels({ G: 4.0, f: 3.1, n: 4, at: [0.74], wall: col('#eec394', 1.14), deep: col('#e2a978', 1.1), ground: col('#cdb894', 1.08) }),
};
