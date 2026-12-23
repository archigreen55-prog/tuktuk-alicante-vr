// Carrer de Rafael Altamira, Carrer de Sant Elm, the corner of Carrer de Gravina and six houses of the lower Rambla, redrawn by eye after the same dashboard camera drive as upper.js
// (robertogeb, 25.03.2024, Mapillary, CC BY-SA 4.0, copies on Wikimedia Commons; docs/report-real-look.md). Backs and the ground floors behind parked vans are guesses.
import { pairs } from '../geo.js';
import { col } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { frame } from './corners.js';
import { BentWall, bentHouses, awning, roofline } from './estels.js';

const w = (n) => 'way/' + n, HARB = w(210113499), GRID = w(269122037), LOCK = w(269121308), HOT1 = w(269121314), HOT2 = w(269121311), ELM = w(269121309), BROWN = w(269124406);
const TIMB = w(268434616), FRUIT = w(268434614), BAYS = 'relation/21100051', WHITE8 = 'relation/21100052', MURAL = w(1539135458), MIRA = w(269008950), SALM = w(269008941), OCHR = w(269008947), RIBS = w(269008937), PALE = w(269008940), ATTIC = w(269008164), SLIM = w(269008161), ORNG = w(269008162);
const SABA = w(265182116), GLAS = w(265182124), IRONS = w(265182122), BALU = w(265182121), CUBE = w(265273159), CUBE2 = w(265273168);   // the lower Rambla, half hidden by its trees
const PLAN = {
  [SABA]: [[1, 0], 3.9, 3.6], [GLAS]: [[1, 0], 5.0, 3.3], [IRONS]: [[1, 0], 3.1, 3.4], [BALU]: [[3, 2], 3.7, 3.6], [CUBE]: [[2, 1, 0], 3.7, 4.0], [CUBE2]: [[3, 2], 4.2, 4.0],
  [GRID]: [[1, 0, 7, 6], 3.6, 3.7], [LOCK]: [[4, 3, 2, 1], 3.1, 3.0], [ELM]: [[4, 3, 2, 1], 3.1, 3.4], [BROWN]: [[4, 3], 3.6, 3.4], [TIMB]: [[2, 1], 3.8, 3.7], [FRUIT]: [[6, 5, 4, 3], 3.2, 3.2],
  [BAYS]: [[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 36], 3.4, 3.6], [WHITE8]: [[4, 3, 2, 1, 0, 13], 3.0, 3.5], [MURAL]: [[0, 5], 3.0, 3.2], [MIRA]: [[16, 15], 3.1, 3.2], [SALM]: [[14, 13], 2.4, 3.0], [OCHR]: [[8, 7], 2.9, 3.0], [RIBS]: [[12, 11, 10], 3.6, 3.5], [PALE]: [[12, 11, 10, 9], 3.5, 3.6], [ATTIC]: [[10, 9, 8], 3.3, 3.2], [SLIM]: [[5, 4, 3], 2.8, 3.3], [ORNG]: [[9, 8, 7], 2.8, 3.2],
};
const FREE = { [HARB]: [0, 3, 2, 1, 0], [HOT1]: [8, 7], [HOT2]: [6, 5] };
const { fronts, start, bays } = bentHouses(PLAN);
export const ALTAMIRA_IDS = [...Object.keys(PLAN), ...Object.keys(FREE)], ALTAMIRA_FRONTS = { ...fronts, [HARB]: [[3, 2], [0, 3]], [HOT1]: [[8, 7]], [HOT2]: [[6, 5]] }, altamiraBays = (b, base, k) => (PLAN[b.id] ? bays(b, base, k) : []);
const IRON = col('#25282b'), WHITE = col('#f4f1e8', 1.16), DARK = col('#1d2226'), ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;
const free = (k, b, base) => { const p = pairs(b.p); return new BentWall(k, FREE[b.id].map((i) => p[i]), base); };
// the axes of the openings, segment by segment: [axis, bay width]
const axes = (W, pitch, pad = 0.35, min = 2.2) => W.at.slice(1).flatMap((x, i) => { const a = W.at[i] + pad, c = x - pad; if (c - a < min) return []; const m = spread(a, c, pitch); return m.map((u) => [u, (c - a) / m.length]); });

// ---------- the plain town house: French windows with iron balconies, a cornice ----------
export function townHouse(k, b, base, s, begin = start) {
  const T = s.G + s.n * s.f + 0.35, C = s.wall, TR = s.trim, o = { frame: s.frame || WHITE, shutter: s.shutter || TR }, [W, F] = begin(k, b, base, s.G, s.ground, T, s.side || C), L = W.L, g = ink(3, 5), m = axes(W, s.pitch, 0.3, 1.8);
  for (let r = 0; r < s.n; r++) { const y = s.G + r * s.f, last = r === s.n - 1 && s.small; for (const [u] of m) { const h = F.window(u, s.w || 1.1, y + (last ? 0.9 : 0.12), y + (last ? 2.1 : s.f - 0.6), { ...o, seed: r * 3 + u, leaves: g(r, u) ? s.leaves || null : 'closed' }); if (s.sur) frame(W, h, 0.15, 0.06, TR, false); if (!last && !(s.long && s.long.includes(r))) W.balcony(u - (s.bw || 0.85), u + (s.bw || 0.85), y + 0.06, s.bd || 0.6, s.slab || TR, s.iron || IRON); }
    if (s.long && s.long.includes(r)) W.at.slice(1).forEach((x, i) => { if (x - W.at[i] > 2.4) W.balcony(W.at[i] + 0.35, x - 0.35, y + 0.06, 0.65, s.slab || TR, s.iron || IRON); }); }
  F.lay(0, L, [[s.G, T, s.mat || 'plaster', C]]); W.box('trim', 0, L, s.G - 0.25, s.G - 0.05, 0, 0.14, TR); W.profile('trim', 0, L, [[0, T - 0.3], [0.12, T - 0.25], [0.42, T], [0.42, T + 0.14], [0, T + 0.2]], TR); if (s.quoins && !k.lite) for (const u of W.at) for (let y = s.G + 0.2; y < T - 0.6; y += 0.62) W.box('trim', Math.max(0, u - 0.42), Math.min(L, u + 0.42), y, y + 0.4, 0, 0.05, TR);
  if (s.band) W.box('vertex', 0.1, L - 0.1, s.G - 1.0, s.G - 0.35, 0, 0.16, s.band); return [W, F, T];
}
const flatTop = (k, b, base, T) => roofline(k, b, base, T + 0.05);

// ---------- the old house by the harbour, now of the city hall: white over slate-grey, stone corners, arches ----------
function harbour(k, b, base) {
  const G = 5.3, f = 3.7, T = 13.6, WH = col('#f4f0e2', 1.18), GR = col('#7b8085', 1.05), ST = col('#e8dcc0', 1.18), W = free(k, b, base), F = new Front(W), L = W.L, o = { frame: col('#dfe6e6'), shutter: col('#8fa6a4') }, g = ink(3, 4);
  W.rect('stone', 0, L, -5, 0, 0, ST);
  for (let i = 1; i < W.at.length; i++) { const a = W.at[i - 1], c = W.at[i], m = spread(a + 1.4, c - 1.4, 3.7); m.forEach((u, q) => { const arch = i === 1 && (q % 3 === 1 || q === m.length - 1); const h = arch ? F.window(u, 1.9, 0.15, 4.2, { ...o, rise: 0.95, seed: u, leaves: null }) : F.window(u, 1.0, 1.7, 3.3, { ...o, seed: u, leaves: null }); frame(W, h, arch ? 0.28 : 0.2, 0.05, ST, !arch);
    for (let r = 0; r < 2; r++) { const y = G + 0.45 + r * f; const v = F.window(u, 1.15, y + 0.1, y + 2.55, { ...o, seed: r + u, leaves: g(r, u) === 1 ? 'closed' : null }); frame(W, v, 0.12, 0.05, WH, false); W.balcony(u - 0.95, u + 0.95, y + 0.05, 0.75, ST, IRON); if (!k.lite) for (const e of [-0.6, 0.6]) W.box('trim', u + e - 0.08, u + e + 0.08, y - 0.45, y - 0.08, 0, 0.45, ST); } }); }
  F.lay(0, L, [[0, G, 'plaster', GR], [G, T, 'plaster', WH]]); W.box('stone', 0, L, -0.2, 0.95, 0, 0.08, ST); W.profile('trim', 0, L, [[0, G - 0.15], [0.2, G - 0.05], [0.24, G + 0.16], [0, G + 0.22]], ST); W.profile('trim', 0, L, [[0, T - 0.45], [0.18, T - 0.35], [0.6, T - 0.05], [0.6, T + 0.12], [0, T + 0.2]], WH);
  for (const u of W.at) for (let q = 0, y = 0.95; y < G - 0.3; q++, y += 0.72) for (const [p, r] of [[u - (q % 2 ? 0.95 : 0.7), u - 0.01], [u + 0.01, u + (q % 2 ? 0.95 : 0.7)]]) if (p > -0.02 && r < L + 0.02) W.box('stone', p, r, y, y + 0.67, 0, 0.09, ST); roofline(k, b, base, T + 0.1);
}

// ---------- the office block of pale window frames over a dark storey ----------
function grid(k, b, base) {
  const G = 6.6, f = 3.05, n = 7, T = G + n * f, CR = col('#e3ddcb', 1.14), DK = col('#6b6d6c', 1.0), o = { frame: DARK, shutter: col('#cfc8b4') }, [W, F] = start(k, b, base, G, DK, T + 0.6, CR), L = W.L, g = ink(3, 5), m = axes(W, 2.6, 0.2);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, p] of m) { F.window(u, p - 0.7, y + 0.7, y + 2.55, { ...o, d: 0.55, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); if (!k.lite) W.box('plaster', u - p / 2 - 0.12, u - p / 2 + 0.12, y, y + f, 0, 0.16, CR); } W.box('plaster', 0, L, y - 0.14, y + 0.14, 0, 0.2, CR); }
  F.lay(0, L, [[G, T + 0.6, 'plaster', CR]]); W.box('vertex', L - 12.5, L - 5.5, 3.9, 4.6, 0, 0.18, col('#24509c')); W.box('plaster', 0, L, G - 0.4, G - 0.1, 0, 0.4, CR); roofline(k, b, base, T + 0.3);
}

// ---------- the ochre corner of Gravina and Sant Elm: a stone storey under a flared ledge, orange boards ----------
function lockers(k, b, base) {
  const G = 4.7, f = 2.95, n = 6, T = G + n * f, OC = col('#ecd6ae', 1.14), ST = col('#d6cbb0', 1.14), OR = col('#e8772a', 1.05), o = { frame: WHITE, shutter: col('#ece4d2') }, [W, F] = start(k, b, base, G, ST, T + 0.6, OC), L = W.L, g = ink(5, 4), m = axes(W, 2.9);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u] of m) { const h = F.window(u, 1.7, y + 0.95, y + 2.3, { ...o, d: 0.2, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); W.box('plaster', h.u0 - 0.15, h.u1 + 0.15, y + 0.75, y + 0.9, 0, 0.22, ST); if (!k.lite && g(r, u) === 2) { W.box('vertex', u + 1.0, u + 1.65, y + 0.75, y + 1.25, 0.02, 0.32, WHITE); W.rect('vertex', u + 1.08, u + 1.45, y + 0.82, y + 1.18, 0.33, col('#6d7376')); } } }
  F.lay(0, L, [[G, T + 0.6, 'plaster', OC]]); W.strip('plaster', 0, L, G - 0.55, 0.04, G + 0.05, 0.85, 0, 0.7, ST); W.flat('plaster', 0, L, G + 0.05, 0, 0.85, 1, ST); const m1 = W.at[2]; W.box('vertex', m1 - 6.4, m1 - 0.3, 3.35, 4.0, 0, 0.2, OR); W.box('vertex', m1 + 0.3, m1 + 5.2, 3.35, 4.0, 0, 0.2, OR); slab(W, 0, L, T + 0.6, 0.35, 0.25, ST, 'plaster'); roofline(k, b, base, T + 0.4);
}

// ---------- the hotel: a black ribbed storey, white walls with windows in slanted reveals ----------
function hotel(k, b, base) {
  const G = 5.6, f = 2.95, n = 5, T = G + n * f, WH = col('#f1eee6', 1.18), BK = col('#26282a'), o = { frame: DARK, shutter: col('#d8d4c8') }, W = free(k, b, base), F = new Front(W), L = W.L, own = pairs(b.p), N = own.length, i0 = FREE[b.id][1];
  W.rect('stone', 0, L, -5, 0, 0, BK); if (b.id === HOT1) F.window(1.6, 1.5, 0.05, 3.0, { ...o, seed: 1, leaves: null, d: 1.0 });
  for (let r = 0; r < n; r++) spread(0.2, L - 0.2, 3.1).forEach((u, i) => { const y = G + r * f, s = (r + i) % 2 ? 0.3 : -0.3, h = F.window(u + s, 1.0, y + 0.25, y + 2.45, { ...o, d: 0.35, seed: r * 3 + u, leaves: null }); if (!k.lite) { const e = s > 0 ? h.u0 : h.u1, z = 0.38, v = [W.P(e, h.y0, 0.01), W.P(e - Math.sign(s) * 0.42, h.y0, z), W.P(e - Math.sign(s) * 0.42, h.y1, z), W.P(e, h.y1, 0.01)]; if (s < 0) v.reverse(); const nn = W.N(u); k.quad('plaster', v, [nn, nn, nn, nn], [0, 0, 0.2, 0, 0.2, 1, 0, 1], WH); W.rect('plaster', Math.min(e, e - Math.sign(s) * 0.42), Math.max(e, e - Math.sign(s) * 0.42), h.y0, h.y1, z, WH); } });
  F.lay(0, L, [[0, G, 'vertex', BK], [G, T + 0.6, 'plaster', WH]]); if (!k.lite) for (const u of spread(0, L, 0.32)) if (b.id !== HOT1 || u < 0.8 || u > 2.4) W.box('vertex', u - 0.05, u + 0.05, 0.1, G, 0, 0.07, col('#34373a')); W.box('vertex', 0, L, G - 0.1, G + 0.05, 0, 0.12, BK);
  for (let q = 0; q < N; q++) if (q !== i0) { const S = new BentWall(k, [own[(q + 1) % N], own[q]], base); S.rect('plaster', 0, S.L, 0, T + 0.6, 0, WH); } roofline(k, b, base, T + 0.4);
}

// ---------- the yellow corner with stepped bays, corner strips and stone parapets under the lowest bay floor ----------
function stepped(k, b, base) {
  const G = 4.6, f = 3.0, n = 9, T = G + n * f, YE = col('#efe2b6', 1.18), TR = col('#e0d0a0', 1.14), o = { frame: col('#d8cfb8'), shutter: col('#6f4d3a') }, [W, F] = start(k, b, base, G, col('#34373a'), T + 0.9, YE), L = W.L, g = ink(3, 5), m = axes(W, 3.1, 0.35, 2.0);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, p] of m) { const h = F.window(u, Math.min(1.3, p - 0.9), y + 0.95, y + 2.35, { ...o, d: 0.2, seed: r * 3 + u, leaves: g(r, u) < 2 ? 'closed' : null }); if (r && !k.lite) W.box('trim', h.u0 - 0.1, h.u1 + 0.1, y + 0.82, y + 0.95, 0, 0.12, TR); } if (r > 1) W.rect('vertex', 0, L, y - 0.03, y + 0.02, 0.012, TR); }
  F.lay(0, L, [[G, T + 0.9, 'plaster', YE]]); W.box('trim', 0, L, G - 0.3, G - 0.05, 0, 0.2, TR);
  const V = W.shift(0.55), B = W.at[7], y0 = G + f - 0.35; for (const [a, c] of [[W.at[2] + 1.2, W.at[3] - 5.4], [B + 0.3, L - 0.2], [W.at[4] + 0.6, W.at[5] - 0.6]]) { if (c - a < 1.4) continue; const y1 = T - 0.2, E = new Front(V); for (let r = 1; r < n; r++) for (const u of spread(a + 0.2, c - 0.2, 2.6)) E.window(u, 1.2, G + r * f + 0.95, G + r * f + 2.35, { ...o, d: 0.2, seed: r + u, leaves: g(r, u) < 2 ? 'closed' : null }); E.lay(a, c, [[y0, y1, 'plaster', YE]]); for (const [u, s] of [[a, -1], [c, 1]]) W.side('plaster', u, y0, y1, 0, 0.55, s, YE); W.flat('plaster', a, c, y0, 0, 0.55, -1, TR); W.flat('plaster', a, c, y1, 0, 0.55, 1, TR); for (const u of spread(a + 0.2, c - 0.2, 2.6)) V.balustrade(u - 0.6, u + 0.6, G + f + 0.02, 0.1, 0.72, TR, { piers: 0 });
    if (!k.lite) for (let y = y0 + 0.4; y < y1; y += 0.42) for (const u of [a + 0.02, c - 0.5]) V.box('vertex', u, u + 0.48, y, y + 0.05, 0, 0.015, TR); }
  W.box('vertex', L - 6.5, L - 1.2, G - 1.05, G - 0.4, 0, 0.18, col('#1f7a4e')); slab(W, 0, L, T + 0.9, 0.4, 0.3, TR, 'plaster'); roofline(k, b, base, T + 0.5);
}

// ---------- white front, black window frames, wedge balconies at both ends ----------
function wedges(k, b, base) {
  const G = 6.9, f = 2.9, n = 7, T = G + n * f, WH = col('#f0f0ec', 1.18), BK = col('#2e3133'), o = { frame: BK, shutter: col('#d9d9d4'), leaves: null }, [W, F] = start(k, b, base, G - 2.7, BK, T + 0.7, WH), L = W.L, a0 = W.at[2], c0 = W.at[3];
  for (const u of spread(0.2, L - 0.2, 1.9)) { const h = F.window(u, 1.15, G - 2.0, G - 0.8, { ...o, seed: u }); frame(W, h, 0.12, 0.05, BK); }
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(a0 + 2.3, c0 - 2.3, 2.1)) { const h = F.window(u, 1.2, y + 0.75, y + 2.2, { ...o, seed: r * 3 + u }); frame(W, h, 0.12, 0.08, BK); } for (const [u, s] of [[a0 + 0.9, 1], [c0 - 0.9, -1]]) { F.window(u, 1.3, y + 0.12, y + 2.3, { ...o, seed: r + u }); const p = Math.max(0.05, u - 1.6), q = Math.min(L - 0.05, u + 1.6), zp = s > 0 ? 0.95 : 0.35, zq = s > 0 ? 0.35 : 0.95, N = W.N(u), P = (e, yy, z) => W.P(e, yy, z); k.quad('plaster', [P(p, y - 0.2, zp), P(q, y - 0.2, zq), P(q, y + 0.45, zq), P(p, y + 0.45, zp)], [N, N, N, N], [0, 0, 1.3, 0, 1.3, 0.3, 0, 0.3], WH); for (const [e, z, d] of [[p, zp, -1], [q, zq, 1]]) W.side('plaster', e, y - 0.2, y + 0.45, 0, z, d, WH);
      k.quad('plaster', [P(p, y - 0.2, 0), P(q, y - 0.2, 0), P(q, y - 0.2, zq), P(p, y - 0.2, zp)], Array(4).fill([0, -1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], WH); k.quad('plaster', [P(p, y, zp), P(q, y, zq), P(q, y, 0), P(p, y, 0)], Array(4).fill([0, 1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], WH); if (!k.lite) for (const yy of [0.65, 0.9]) k.quad('vertex', [P(p, y + yy, zp), P(q, y + yy, zq), P(q, y + yy + 0.05, zq), P(p, y + yy + 0.05, zp)], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], IRON); } }
  F.lay(0, L, [[G - 2.7, T + 0.7, 'plaster', WH]]); W.box('plaster', 0, L, G - 0.5, G - 0.2, 0, 0.35, WH); if (!k.lite) for (const u of [a0 + 2.0, c0 - 2.0]) W.box('plaster', u - 0.08, u + 0.08, G - 0.2, T + 0.7, 0, 0.12, WH); slab(W, 0, L, T + 0.7, 0.5, 0.25, WH, 'plaster'); roofline(k, b, base, T + 0.4);
}

// ---------- the house behind a printed sheet with its own front on it: teal shutters in ochre frames ----------
function mural(k, b, base) {
  const G = 5.4, f = 3.2, n = 5, T = G + n * f, SH = col('#e9e6d6', 1.14), TE = col('#4fb0b4', 1.05), OC = col('#d3ab72', 1.08), GN = col('#b9bf8c', 1.05), [W, F] = start(k, b, base, G - 0.9, col('#e0bd95', 1.08), T, SH), L = W.L; F.lay(0, L, [[G - 0.9, T, 'plaster', SH]]); W.rect('vertex', 0, L, G - 0.55, G - 0.2, 0.03, GN);
  for (let r = 0; r < n; r++) { const y = G + r * f; spread(0.4, L - 0.4, 3.0).forEach((u, i) => { const q = i === 1 ? 0.95 : 0.62; W.rect('vertex', u - q - 0.2, u + q + 0.2, y + 0.1, y + 2.6, 0.02, OC); for (const s of [-1, 1]) W.rect('vertex', u + (s < 0 ? -q : 0.05), u + (s < 0 ? -0.05 : q), y + 0.55, y + 2.4, 0.035, TE, TE.clone().multiplyScalar(1.12)); if (!k.lite) for (const v of [1.15, 1.8]) W.rect('vertex', u - q, u + q, y + v, y + v + 0.07, 0.045, OC); W.rect('vertex', u - q, u + q, y + 0.15, y + 0.5, 0.035, SH); }); W.rect('vertex', 0, L, y - 0.18, y - 0.06, 0.03, GN); } W.box('plaster', 0, L, T - 0.2, T, 0, 0.1, SH); flatTop(k, b, base, T);
}

// ---------- cream house: red doors on little balconies, a column of wooden glazed bays ----------
function glazedBay(k, b, base) {
  const G = 5.2, f = 3.0, n = 7, T = G + n * f, CR = col('#ecd2b0', 1.14), RD = col('#8a2f33'), TR = col('#f3e2c6', 1.14), o = { frame: RD, shutter: col('#a2453f') }, [W, F] = start(k, b, base, G, col('#6d6a63'), T + 0.7, CR), L = W.L, bay = [L - 3.0, L - 0.4], g = ink(3, 4);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [1.5, 4.4]) { F.window(u, 1.15, y + 0.12, y + 2.4, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); W.balcony(u - 0.95, u + 0.95, y + 0.06, 0.65, TR, r % 3 ? RD : IRON); }
    const V = W.shift(0.75); V.rect('vertex', bay[0], bay[1], y, y + 0.75, 0, RD); V.rect('vertex', bay[0], bay[1], y + 0.75, y + 2.6, -0.02, col('#4b565a'), col('#8d9ba0')); V.rect('vertex', bay[0], bay[1], y + 2.6, y + f, 0, RD); for (const [u, s] of [[bay[0], -1], [bay[1], 1]]) W.side('vertex', u, y, y + f, 0, 0.75, s, RD); if (!k.lite) { for (const u of [0, 0.25, 0.5, 0.75, 1]) { const x = bay[0] + (bay[1] - bay[0]) * u; V.rect('vertex', Math.max(bay[0], x - 0.05), Math.min(bay[1], x + 0.05), y + 0.75, y + 2.6, 0, RD); } V.rect('vertex', bay[0], bay[1], y + 1.95, y + 2.02, 0, RD); } }
  F.lay(0, L, [[G, T + 0.7, 'plaster', CR]]); W.flat('vertex', bay[0], bay[1], G, 0, 0.75, -1, RD); W.flat('vertex', bay[0], bay[1], T, 0, 0.75, 1, RD); slab(W, 0, L, T + 0.7, 0.5, 0.25, TR, 'plaster'); flatTop(k, b, base, T + 0.4);
}

// ---------- offices of brown ribs and pale window strips ----------
function ribs(k, b, base) {
  const G = 5.2, f = 3.0, n = 5, T = G + n * f, PA = col('#d3cbb6', 1.12), BR = col('#574d45', 1.02), o = { frame: col('#cfd2cf'), shutter: col('#c9c2ae'), leaves: null }, [W, F] = start(k, b, base, G, col('#8f8a7e'), T + 0.5, PA), L = W.L, m = axes(W, 1.5, 0.15);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, p] of m) { F.window(u, p - 0.45, y + 0.95, y + 2.65, { ...o, d: 0.25, seed: r * 3 + u }); W.rect('vertex', u - p / 2 + 0.2, u + p / 2 - 0.2, y + 0.1, y + 0.85, 0.02, r % 2 ? PA : BR); } } F.lay(0, L, [[G, T + 0.5, 'plaster', PA]]); for (const [u, p] of m) W.box('plaster', u - p / 2 - 0.1, u - p / 2 + 0.1, G - 0.1, T + 0.6, 0, 0.32, BR); slab(W, 0, L, G - 0.05, 0.4, 0.3, PA, 'plaster'); roofline(k, b, base, T + 0.3);
}

const CREAM = col('#ecdcae', 1.15), PLAIN = {
  [ELM]: { G: 4.4, f: 3.05, n: 5, pitch: 3.1, wall: col('#eee2c4', 1.16), trim: col('#d8caa8', 1.12), ground: col('#d5c8a8', 1.12), shutter: col('#d9d3c2'), slab: WHITE },
  [BROWN]: { G: 4.6, f: 3.0, n: 6, pitch: 3.6, wall: col('#cdb58c', 1.1), trim: col('#b8a27a', 1.08), ground: col('#8d7a5c', 1.05), shutter: col('#2f5a4e'), leaves: 'out', iron: col('#24443c'), band: col('#2b2a28') },
  [TIMB]: { G: 4.6, f: 3.2, n: 4, pitch: 3.7, w: 1.25, wall: col('#efe3c6', 1.16), trim: col('#e3d3ae', 1.12), ground: col('#efe4cc', 1.16), frame: col('#7a4326'), shutter: col('#8a5232'), bw: 1.0 },
  [FRUIT]: { G: 4.4, f: 3.0, n: 4, pitch: 3.2, wall: col('#efe0b4', 1.17), trim: col('#e0cfa0', 1.14), ground: col('#2f3130'), shutter: col('#6b5a48'), small: true, band: col('#3d7a3c') },
  [SALM]: { G: 4.3, f: 3.35, n: 3, pitch: 2.4, wall: col('#e8a87c', 1.12), trim: col('#efe6d2', 1.14), ground: col('#c9b795', 1.1), sur: true, shutter: col('#e4ddca'), bd: 0.55 },
  [OCHR]: { G: 4.4, f: 3.15, n: 4, pitch: 2.8, wall: col('#e8c690', 1.13), trim: col('#d9c090', 1.1), ground: col('#c8b48c', 1.1), shutter: col('#e6e0d0'), long: [1], small: true },
  [PALE]: { G: 5.1, f: 3.4, n: 4, pitch: 3.6, w: 1.3, wall: col('#dfe5d6', 1.17), trim: WHITE, ground: col('#e6ebdf', 1.17), frame: DARK, shutter: WHITE, sur: true, bw: 1.15, bd: 0.65 },
  [ATTIC]: { G: 4.2, f: 3.2, n: 4, pitch: 3.2, wall: CREAM, trim: col('#f3ead0', 1.16), ground: col('#7d2a24', 1.02), sur: true, quoins: true, shutter: col('#c98d5c') },
  [SLIM]: { G: 4.7, f: 3.1, n: 5, pitch: 2.8, wall: col('#e8e4d2', 1.16), trim: WHITE, ground: DARK, shutter: col('#e4dfd0'), frame: col('#6a4a38') },
  [ORNG]: { G: 4.3, f: 3.05, n: 5, pitch: 2.7, wall: col('#dd9a5e', 1.1), trim: col('#c9834c', 1.05), ground: col('#b98d62', 1.05), frame: col('#5b3a28'), shutter: col('#6d4630'), leaves: 'out' },
};
function plain(k, b, base) {
  const [W, F, T] = townHouse(k, b, base, PLAIN[b.id]), L = W.L;
  if (b.id === PALE || b.id === ATTIC) { const A = W.shift(-1.5), GL = b.id === ATTIC ? col('#5d6d74') : col('#7d9096'); A.rect('vertex', 1.5, L - 1.5, T, T + 2.9, 0, GL, GL.clone().multiplyScalar(1.6)); if (!k.lite) for (const u of spread(1.5, L - 1.5, 1.2)) A.box('vertex', u - 0.04, u + 0.04, T, T + 2.9, 0, 0.06, WHITE); slab(A, 1, L - 1, T + 3.0, 0.8, 0.18, WHITE, 'plaster'); W.shift(-0.1).rail(0.3, L - 0.3, T + 0.2, 0, 0.9, IRON, false); }
  if (b.id === ATTIC) awning(W, W.at[1] - 8, W.at[1] - 0.3, 3.7, col('#8c2b25'), 1.1); if (b.id === TIMB) for (const u of spread(0.3, L - 0.3, 3.7)) if (!k.lite) W.box('vertex', u - 1.25, u + 1.25, 3.75, 3.95, 0, 0.12, col('#7a4326')); roofline(k, b, base, T + 0.05);
}

// ---------- the lower Rambla (frames 090116-090122): the upper floors are seen between the trees, the rest repeats them ----------
// the bank: two storeys of pale rusticated stone, plain windows above
function bank(k, b, base) {
  const G = 7.4, f = 3.1, n = 7, T = G + n * f, ST = col('#e6dfca', 1.16), CR = col('#ece6d4', 1.17), o = { frame: DARK, shutter: col('#d8d2c0') }, [W, F] = start(k, b, base, G, ST, T + 0.6, CR), L = W.L, g = ink(3, 5), m = axes(W, 3.9);
  for (const [u, p] of m) { const h = F.window(u, p - 1.7, 4.75, 6.6, { ...o, seed: u, leaves: null }); frame(W, h, 0.2, 0.08, ST); W.box('vertex', u - p / 2 + 0.6, u + p / 2 - 0.6, 3.45, 4.1, 0, 0.22, col('#1d6fae')); for (const e of [-1, 1]) if (!k.lite) for (let y = 0.2; y < G - 0.6; y += 0.62) W.box('stone', u + e * (p / 2 - 0.28) - 0.26, u + e * (p / 2 - 0.28) + 0.26, y, y + 0.56, 0, 0.1, ST); }
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, p] of m) for (const e of [-1, 1]) { const h = F.window(u + e * p / 4, 1.15, y + 0.85, y + 2.4, { ...o, seed: r * 3 + u + e, leaves: g(r, u + e) ? null : 'closed' }); if (!k.lite) W.box('trim', h.u0 - 0.12, h.u1 + 0.12, y + 0.7, y + 0.85, 0, 0.14, ST); } }
  F.lay(0, L, [[G, T + 0.6, 'plaster', CR]]); W.box('trim', 0, L, 4.3, 4.5, 0, 0.16, ST); W.box('trim', 0, L, G - 0.25, G, 0, 0.3, ST); slab(W, 0, L, T + 0.6, 0.45, 0.3, ST, 'plaster'); roofline(k, b, base, T + 0.4);
}

// the slim house of glazed bays, one above the other
function glassBays(k, b, base) {
  const G = 4.6, f = 3.0, n = 8, T = G + n * f, PG = col('#d3dcd8', 1.16), o = { frame: WHITE, shutter: WHITE }, [W, F] = start(k, b, base, G, col('#4a5254'), T + 0.6, PG), L = W.L, V = W.shift(0.8), a = 0.5, c = L - 0.5;
  F.lay(0, L, [[G, T + 0.6, 'plaster', PG]]); for (let r = 0; r < n; r++) { const y = G + r * f, t = r / n, A = col('#7f9ca3', 1.05 + t * 0.25), B = col('#c6d9dc', 1.05 + t * 0.2); V.rect('vertex', a, c, y + 0.35, y + 2.75, 0, A, B); for (const [u, s] of [[a, -1], [c, 1]]) W.side('vertex', u, y + 0.35, y + 2.75, 0, 0.8, s, B); W.box('plaster', a - 0.1, c + 0.1, y, y + 0.35, 0, 0.86, WHITE); W.box('plaster', a - 0.1, c + 0.1, y + 2.75, y + 3.0, 0, 0.86, WHITE); W.flat('plaster', a - 0.1, c + 0.1, y, 0, 0.86, -1, WHITE);
    if (!k.lite) { for (const u of spread(a, c, 1.0).map((q) => q - 0.5).concat(c)) V.box('vertex', Math.max(a, u - 0.04), Math.min(c, u + 0.04), y + 0.35, y + 2.75, 0, 0.05, WHITE); V.box('vertex', a, c, y + 1.2, y + 1.27, 0, 0.05, WHITE); } }
  slab(W, 0, L, T + 0.6, 0.9, 0.25, WHITE, 'plaster'); roofline(k, b, base, T + 0.4);
}

// the cream tower: balconies with stone balusters on both sides, bare wall between them, a pierced parapet
function balusters(k, b, base) {
  const G = 7.6, f = 3.0, n = 8, T = G + n * f, CR = col('#ecd9ae', 1.16), TR = col('#f0e4c6', 1.16), o = { frame: DARK, shutter: col('#cfa98a') }, [W, F] = start(k, b, base, G, col('#4c463c'), T + 1.0, CR), L = W.L, g = ink(3, 4), bw = Math.min(3.8, L * 0.36);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [a, c] of [[0.25, 0.25 + bw], [L - 0.25 - bw, L - 0.25]]) { const u = (a + c) / 2; F.window(u, bw - 1.1, y + 0.1, y + 2.35, { ...o, d: 0.5, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); W.box('trim', a, c, y - 0.42, y + 0.05, 0, 1.15, TR); W.flat('trim', a, c, y - 0.42, 0, 1.15, -1, TR); if (k.lite) W.rect('trim', a, c, y + 0.05, y + 0.95, 1.12, TR); else W.balustrade(a, c, y + 0.05, 1.08, 0.9, TR, { piers: 1 }); } if (L > 9) F.window(L / 2, 1.0, y + 0.95, y + 2.3, { ...o, seed: r + 7, leaves: g(r, 3) ? null : 'closed' }); }
  F.lay(0, L, [[G, T + 1.0, 'plaster', CR]]); W.box('trim', 0, L, G - 0.6, G - 0.42, 0, 0.3, TR); if (!k.lite) for (const u of spread(0.6, L - 0.6, 2.6)) W.rect('vertex', u - 0.85, u + 0.85, T + 0.3, T + 0.8, 0.02, col('#a58a72')); slab(W, 0, L, T + 1.0, 0.3, 0.2, TR, 'plaster'); roofline(k, b, base, T + 0.6);
}

// the new cream house over two outlines: deep dark openings, each second one with a glass rail pushed out of the wall
function cube(k, b, base) {
  const G = 5.4, f = 3.05, n = 6, T = G + n * f, CR = col('#eee7d2', 1.18), GL = col('#c3d6d8', 1.15), o = { frame: DARK, shutter: col('#8d9496') }, [W, F] = start(k, b, base, G, col('#8f9290', 1.05), T + 0.7, CR), L = W.L, m = axes(W, 3.7, 0.5, 2.0);
  for (let r = 0; r < n; r++) m.forEach(([u, p], i) => { const y = G + r * f, w1 = Math.min(1.9, p - 0.9); F.window(u, w1, y + 0.1, y + 2.4, { ...o, d: 0.7, seed: r * 3 + u, leaves: (r + i) % 4 === 3 ? 'closed' : null }); W.box('vertex', u - w1 / 2 - 0.25, u + w1 / 2 + 0.25, y + 0.02, y + 1.05, 0.02, 0.32, GL); });
  F.lay(0, L, [[G, T + 0.7, 'plaster', CR]]); if (b.id === CUBE) W.box('vertex', W.at[1] + 0.2, L - 0.2, 3.9, 4.9, 0, 0.2, col('#c8252b')); slab(W, 0, L, T + 0.7, 0.08, 0.2, CR, 'plaster'); roofline(k, b, base, T + 0.4);
}
PLAIN[IRONS] = { G: 4.8, f: 3.5, n: 3, pitch: 3.1, w: 1.25, wall: col('#eceade', 1.18), trim: WHITE, ground: col('#53585a'), frame: col('#a2434e'), shutter: col('#a2434e'), sur: true, bw: 1.2, bd: 0.7, iron: col('#d9d8d0', 1.1), quoins: true };

export const ALTAMIRA_BUILD = { [SABA]: bank, [GLAS]: glassBays, [BALU]: balusters, [CUBE]: cube, [CUBE2]: cube, [HARB]: harbour, [GRID]: grid, [LOCK]: lockers, [HOT1]: hotel, [HOT2]: hotel, [BAYS]: stepped, [WHITE8]: wedges, [MURAL]: mural, [MIRA]: glazedBay, [RIBS]: ribs, ...Object.fromEntries(Object.keys(PLAIN).map((i) => [i, plain])) };
