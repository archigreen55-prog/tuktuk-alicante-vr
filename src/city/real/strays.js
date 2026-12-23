// Single houses across the centre, each redrawn by eye after an open photo or a frame of the dashboard camera drive (docs/report-real-look.md).
// Backs and whatever a van or a tree hides are guesses.
import { pairs } from '../geo.js';
import { col } from './kit.js';
import { Front, spread, slab, shop } from './rambla.js';
import { frame, rest } from './corners.js';
import { BentWall, bentHouses, awning, roofline } from './estels.js';
import { townHouse } from './altamira.js';

const w = (n) => 'way/' + n, SANT = w(266884878), TOMA = w(266885261), ORAN = w(269125366), BRICK = w(269122035), WAVE = w(269122033);
const PLAN = { [SANT]: [[0, 7, 6], 3.7, 3.1], [TOMA]: [[9, 8], 4.4, 3.6], [ORAN]: [[1, 0, 7], 3.1, 3.2], [BRICK]: [[5, 4, 3, 2], 3.4, 3.4], [WAVE]: [[3, 2], 3.8, 3.3] };
const { fronts, start, bays } = bentHouses(PLAN);
export const STRAY_IDS = Object.keys(PLAN), STRAY_FRONTS = fronts, strayBays = (b, base, k) => { const q = bays(b, base, k); if (b.id !== SANT) return q; const c = pairs(b.p)[7]; return q.filter((s) => Math.hypot(s.x - c[0], s.z - c[1]) > 5); };   // no shop on the round corner
const IRON = col('#25282b'), WHITE = col('#f4f1e8', 1.16), DARK = col('#1d2226'), ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;
// a corner rounded to an arc of radius about `r`
export const rounded = (a, c, b, r, n = 5) => { const q = (p) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [c[0] + ((p[0] - c[0]) * r) / l, c[1] + ((p[1] - c[1]) * r) / l]; }, A = q(a), B = q(b); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [0, 1].map((j) => s * s * A[j] + 2 * s * t * c[j] + t * t * B[j]); }); };

// ---------- the great corner of the Rambla and Carrer Major: peach walls, cream strips and surrounds, a striped round corner, deep blue-grey eaves ----------
function peachCorner(k, b, base) {
  const p = pairs(b.p), arc = rounded(p[0], p[7], p[6], 3), W = new BentWall(k, [p[0], ...arc, p[6]], base), F = new Front(W), L = W.L, c0 = W.at[1], c1 = W.at[W.at.length - 2];
  const G = 7.0, rows = [[7.0, 3.75], [10.75, 3.6], [14.35, 3.5], [17.85, 3.2]], T = 21.3, PE = col('#edb98a', 1.13), CR = col('#f2ead0', 1.18), RD = col('#c22a2c'), o = { frame: col('#3c3a35'), shutter: col('#4a4038') }, g = ink(3, 5);
  const sides = [[0.3, c0 - 0.7], [c1 + 0.7, L - 0.3]], m = sides.map(([a, c]) => spread(a, c, 3.55)), P = sides.map(([a, c], i) => (c - a) / m[i].length);
  m.forEach((us, i) => us.forEach((u, q) => { shop(k, F, u, P[i] - 0.75, 3.15, q); F.window(u, P[i] - 0.75, 4.0, 6.5, { ...o, d: 0.35, seed: u, leaves: null }); W.rail(u - P[i] / 2 + 0.4, u + P[i] / 2 - 0.4, 4.0, 0.04, 0.95, IRON, false); W.box('vertex', u - P[i] / 2 + 0.38, u + P[i] / 2 - 0.38, 3.25, 3.75, 0, 0.12, RD);
    rows.forEach(([y, f], r) => { const h = F.window(u, 1.25, y + 0.15, y + f - (r === 3 ? 0.95 : 0.8), { ...o, seed: r * 3 + u, leaves: g(r, u) ? 'out' : 'closed' }); frame(W, h, 0.18, 0.07, CR, false); W.box('trim', h.u0 - 0.35, h.u1 + 0.35, h.y1 + 0.18, h.y1 + 0.34, 0, 0.18, CR); if (r < 3) W.art('swag', u, h.y1 + 0.02, 1.2, 0.34, 0.1, CR); const long = r === 0 && q % 3 === 1; W.balcony(u - (long ? 1.6 : 0.95), u + (long ? 1.6 : 0.95), y + 0.08, r === 3 ? 0.35 : 0.6, CR, IRON); }); }));
  m.forEach((us, i) => { for (let q = 0; q <= us.length; q++) { const u = Math.min(L - 0.3, Math.max(0.3, (q === us.length ? us[q - 1] + P[i] / 2 : us[q] - P[i] / 2))); W.box('plaster', u - 0.3, u + 0.3, G, T, 0, 0.09, CR); W.box('stone', u - 0.3, u + 0.3, 0, G, 0, 0.12, CR); } });
  F.lay(0, L, [[0, G, 'plaster', CR], [G, T, 'plaster', PE]]); W.rect('stone', 0, L, -5, 0, 0, CR);
  const V = W.shift(0.12); V.rect('plaster', c0 - 0.35, c1 + 0.35, 0, T, 0, CR); if (!k.lite) { for (let i = 1; i < 6; i++) { const u = c0 - 0.35 + ((c1 - c0 + 0.7) * i) / 6; for (const [y, f] of rows) V.rect('plaster', u - 0.13, u + 0.13, y + 0.35, y + f - 0.35, 0.015, PE); } for (let y = 0.9; y < G - 0.4; y += 0.6) V.rect('vertex', c0 - 0.35, c1 + 0.35, y, y + 0.03, 0.012, col('#b8ae93')); }
  for (const y of [G, 14.35, 17.85]) W.profile('trim', 0, L, [[0, y - 0.3], [0.16, y - 0.24], [0.3, y - 0.05], [0.3, y + 0.05], [0, y + 0.08]], CR); W.strip('vertex', 0, L, T + 0.15, 0, T + 0.4, 1.35, -1, 0.2, col('#5d6a7c')); W.strip('vertex', 0, L, T + 0.4, 1.35, T + 0.52, 1.35, 0, 1, col('#46536a')); W.strip('vertex', 0, L, T + 0.52, 1.35, T + 1.0, 0, 0.9, 0.4, col('#8d6f58')); if (!k.lite) for (const u of spread(0, L, 0.9)) W.box('wood', u - 0.05, u + 0.05, T + 0.02, T + 0.2, 0, 1.15, col('#4c586a'));
  rest(k, b, base, [7, 6], T, CR); roofline(k, b, base, T + 0.6);
}

// ---------- the salmon house of the rooms with a red door: wide windows, a black pierced shop box ----------
function salmon(k, b, base) {
  const G = 4.7, f = 3.0, n = 4, T = G + n * f, SA = col('#e8c6a4', 1.14), PALE = col('#dcd8cc', 1.12), BK = col('#26272a'), o = { frame: WHITE, shutter: col('#d9d2c2') }, [W, F] = start(k, b, base, G, SA, T + 0.5, SA), L = W.L, g = ink(3, 4);
  for (let r = 0; r < n; r++) for (const u of spread(0.4, L - 0.4, 3.1)) { const y = G + r * f, h = F.window(u, 1.9, y + 0.8, y + 2.25, { ...o, d: 0.45, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); if (!k.lite) W.box('plaster', h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.12, h.y0, 0, 0.12, PALE); }
  F.lay(0, L, [[G, T + 0.5, 'plaster', SA]]); W.box('vertex', 0.5, L * 0.58, 3.5, 4.45, 0, 0.55, BK); if (!k.lite) for (let u = 0.6; u < L * 0.58 - 0.1; u += 0.22) W.rect('vertex', u, u + 0.08, 3.6, 4.35, 0.56, col('#46484c')); W.rect('vertex', L - 2.1, L - 0.6, 0.05, 2.9, 0.03, col('#c8262a')); W.rect('vertex', L - 3.2, L - 0.4, 3.0, 4.2, 0.04, PALE); slab(W, 0, L, T + 0.5, 0.25, 0.2, SA, 'plaster'); roofline(k, b, base, T + 0.3);
}

// ---------- the orange corner opposite the town hall ----------
const ORANGE = { G: 3.9, f: 3.35, n: 3, pitch: 2.9, w: 1.15, wall: col('#d9793f', 1.1), trim: col('#efe4c8', 1.16), ground: col('#dccfae', 1.13), shutter: col('#7a5136'), frame: col('#d9d3c4'), sur: true, quoins: true, bw: 0.85, bd: 0.5 };
function orange(k, b, base) { const [W, , T] = townHouse(k, b, base, ORANGE, start), L = W.L; for (let r = 1; r < 3; r++) W.box('trim', 0, L, ORANGE.G + r * ORANGE.f - 0.2, ORANGE.G + r * ORANGE.f - 0.02, 0, 0.07, ORANGE.trim); W.strip('vertex', 0, L, T + 0.15, 0.4, T + 0.7, 0, 0.9, 0.4, col('#8d6f58')); roofline(k, b, base, T + 0.3); }

// ---------- the brown brick corner: long balconies of pale tiles to the sea, a plain brick corner with white rails ----------
function brick(k, b, base) {
  const G = 6.6, f = 2.95, n = 8, T = G + n * f, BR = col('#b89578', 1.14), RB = col('#a87a60'), TI = col('#eee6c8', 1.16), o = { frame: WHITE, shutter: col('#ddd6c4') }, [W, F] = start(k, b, base, G, col('#a08468', 1.08), T + 0.9, BR), L = W.L, e = W.at[1] - 1.6, g = ink(3, 4);
  for (const u of spread(0.4, L - 0.4, 3.3)) F.window(u, 2.3, 4.0, 5.7, { ...o, seed: u, leaves: g(1, u) ? 'closed' : null }); W.box('vertex', 0, L, 5.85, 6.45, 0, 0.1, col('#7d6652'));
  const V = W.shift(1.3); for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(0.5, e - 0.3, 3.1)) F.window(u, 2.1, y + 0.1, y + 2.35, { ...o, d: 0.2, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' });
    W.box('vertex', 0.2, e, y - 0.18, y + 0.05, 0, 1.3, RB); W.flat('vertex', 0.2, e, y - 0.18, 0, 1.3, -1, RB); V.rect('plaster', 0.2, e, y + 0.05, y + 0.85, 0, TI); for (const [u, s] of [[0.2, -1], [e, 1]]) W.side('plaster', u, y + 0.05, y + 0.85, 0, 1.3, s, BR); if (!k.lite) { for (const u of spread(0.2, e, 0.8)) V.rect('vertex', u - 0.02, u + 0.02, y + 0.05, y + 0.85, 0.012, col('#b9ad8a')); V.rail(0.2, e, y + 0.85, 0, 0.3, WHITE, false); }
    for (let i = 1; i < W.at.length; i++) for (const u of spread(i === 1 ? e + 0.2 : W.at[i - 1] + 0.3, W.at[i] - 0.3, 3.0)) { if (W.at[i] - W.at[i - 1] < 2.2 || i === 1) continue; const h = F.window(u, 1.6, y + 0.35, y + 2.3, { ...o, seed: r * 5 + u, leaves: g(r, u) ? null : 'closed' }); W.rail(h.u0 - 0.05, h.u1 + 0.05, y + 0.35, 0.08, 0.7, WHITE, false); } }
  F.lay(0, L, [[G, T + 0.9, 'plaster', BR]]); if (!k.lite) for (let y = G + 0.5; y < T; y += 0.98) W.rect('vertex', W.at[1], L, y, y + 0.02, 0.011, col('#8d6f58')); W.box('vertex', 0.5, W.at[1] - 0.3, 3.35, 3.85, 0, 0.2, WHITE); slab(W, 0, L, T + 0.9, 0.3, 0.25, BR, 'plaster'); roofline(k, b, base, T + 0.5);
}

// ---------- the cream house of broken balconies: every bay of the parapet steps out, some are glazed in ----------
function wave(k, b, base) {
  const G = 6.3, f = 2.9, n = 8, T = G + n * f, CR = col('#eedfb4', 1.17), GR = col('#6f7173', 1.02), o = { frame: col('#4a3d33'), shutter: col('#e2d8bd') }, [W, F] = start(k, b, base, G, GR, T + 0.7, CR), L = W.L, q = 6, dw = L / q, g = ink(5, 4);
  for (const u of spread(0.3, L - 0.3, 2.7)) F.window(u, 2.2, 4.7, 5.9, { ...o, seed: u, leaves: null }); W.box('vertex', 0, L, 3.5, 4.45, 0, 0.35, col('#55585b'));
  for (let r = 0; r < n; r++) { const y = G + r * f; for (let i = 0; i < q; i++) { const a = i * dw, c = a + dw, z = (i + r) % 2 ? 0.75 : 1.2, z1 = (i + r) % 2 ? 1.2 : 0.75, u = a + dw / 2; F.window(u, dw - 0.7, y + 0.1, y + 2.35, { ...o, d: 0.2, seed: r * 3 + u, leaves: g(r, u) === 1 ? 'closed' : null });
    // the slanted front of the parapet, its bevel below and the step to the next bay
    const nn = W.N(u), t = 0.95, quad = (y0, k0, y1, k1, ny) => k.quad('plaster', [W.P(a, y0, z * k0), W.P(c, y0, z1 * k0), W.P(c, y1, z1 * k1), W.P(a, y1, z * k1)], Array(4).fill([nn[0], ny, nn[2]]), [a / 3, y0 / 3, c / 3, y0 / 3, c / 3, y1 / 3, a / 3, y1 / 3], CR); quad(y - 0.05, 1, y + t, 1, 0); quad(y - 0.5, 0.02, y - 0.05, 1, -0.8); W.side('plaster', a, y - 0.05, y + t, 0, z, -1, CR); W.side('plaster', c, y - 0.05, y + t, 0, z1, 1, CR); W.flat('plaster', a, c, y, 0, 0.75, 1, CR);
    if (g(r, i) === 3 || (i === q - 1 && r % 2 === 0)) { const V = W.shift(0.72); V.rect('vertex', a + 0.1, c - 0.1, y + t, y + 2.55, 0, col('#5f757c'), col('#b9ccd0')); if (!k.lite) for (const v of [a + 0.1, u, c - 0.1]) V.box('vertex', v - 0.05, v + 0.05, y + t, y + 2.55, 0, 0.06, o.frame); W.box('vertex', a + 0.05, c - 0.05, y + 2.5, y + 2.6, 0, 0.8, o.frame); } } }
  F.lay(0, L, [[G, T + 0.7, 'plaster', CR]]); awning(W, L - 5, L - 0.6, 5.9, col('#4d5053'), 1.1); slab(W, 0, L, T + 0.7, 0.4, 0.25, CR, 'plaster'); roofline(k, b, base, T + 0.4);
}

export const STRAY_BUILD = { [SANT]: peachCorner, [TOMA]: salmon, [ORAN]: orange, [BRICK]: brick, [WAVE]: wave };
