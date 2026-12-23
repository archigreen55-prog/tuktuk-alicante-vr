// The head of Avinguda del Doctor Gadea by the Plaça de Calvo Sotelo, redrawn by eye after open photos ("Alicante - panoramio" 54, 55 and 57 on
// Wikimedia Commons; docs/report-real-look.md). Backs, side streets and what the palms hide are guesses.
import { pairs } from '../geo.js';
import { col } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { frame, rest, ribbon } from './corners.js';
import { BentWall, bentHouses, roofline } from './estels.js';
import { rounded } from './strays.js';

const w = (n) => 'way/' + n, TEAL = w(270284427), GABLE = w(270284431), BROWN = w(270284424), ORANGE = w(270284425), CURVE = 'relation/3618171', GRANITE = w(269007673), PIERS = w(270416956);
const PLAN = {
  [TEAL]: [[4, 3, 1, 0], 3.7, 3.9], [GABLE]: [[3, 2], 3.6, 3.9], [BROWN]: [[1, 0], 3.5, 3.6], [ORANGE]: [[3, 2, 1, 0], 3.4, 3.6], [CURVE]: [[4, 3, 2, 1], 3.6, 3.6], [GRANITE]: [[8, 7, 6, 5], 3.1, 3.7], [PIERS]: [[4, 3, 2, 1], 3.6, 3.7],
};
const { fronts, start, bays } = bentHouses(PLAN);
export const GADEA_IDS = Object.keys(PLAN), GADEA_FRONTS = fronts, gadeaBays = bays;
const IRON = col('#25282b'), WHITE = col('#f4f1ea', 1.16), BARK = col('#5b4034'), WOOD = col('#c29a78', 1.25), ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;
// a long balcony: slab, soffit, floor and closed ends; V is the wall moved out to its edge
const deck = (W, V, a, c, y, z, t, edge, under) => { V.rect('plaster', a, c, y - t, y + 0.04, 0, edge); W.flat('vertex', a, c, y - t, 0, z, -1, under); W.flat('plaster', a, c, y + 0.04, 0, z, 1, edge); W.side('plaster', a, y - t, y + 0.04, 0, z, -1, edge); W.side('plaster', c, y - t, y + 0.04, 0, z, 1, edge); };
// panes of coloured glass between brown posts, instead of a rail
const panes = (W, V, a, c, y, h, z, glass, bar, pitch = 1.15) => { V.rect('vertex', a, c, y, y + h, -0.03, glass); V.rect('vertex', a, c, y + h, y + h + 0.07, 0, bar); for (const [u, s] of [[a, -1], [c, 1]]) W.side('vertex', u, y, y + h, 0, z, s, glass); if (V.k.lite) return; V.rect('vertex', a, c, y - 0.02, y + 0.06, 0, bar); const n = Math.max(1, Math.round((c - a) / pitch)); for (let i = 0; i <= n; i++) { const u = a + ((c - a) * i) / n; V.rect('vertex', Math.max(a, u - 0.04), Math.min(c, u + 0.04), y, y + h, 0, bar); } };

// ---------- the white tower on the corner of the square: long decks of green glass over a two-storey stone foot ----------
function teal(k, b, base) {
  const G = 7.2, f = 2.92, n = 10, T = G + n * f, WH = WHITE, GR = col('#c3bfc6', 1.08), CR = col('#e2d6c6', 1.12), ST = col('#d8c7ab', 1.13), GL = col('#4b8582', 1.15), o = { frame: BARK, shutter: col('#7a6153') }, [W, F] = start(k, b, base, 4.2, ST, T + 1, GR), L = W.L, V = W.shift(1.25), a = 3.6, c = W.at[2] + 2.4, g = ink(3, 4);
  for (const u of spread(0.4, L - 0.4, 3.7)) { F.open({ u0: u - 1.35, u1: u + 1.35, y0: 4.6, y1: 6.6, rise: 0, d: 0.2 }); W.rect('vertex', u - 1.35, u + 1.35, 4.6, 6.6, k.lite ? 0.03 : -0.18, col('#3a2f2b')); }
  for (let r = 0; r < n; r++) { const y = G + r * f, h = F.window(1.75, 1.5, y + 0.15, y + 2.3, { ...o, seed: r, leaves: g(r, 1) ? null : 'closed' }); W.shift(0.12).rect('vertex', h.u0 - 0.1, h.u1 + 0.1, y + 0.15, y + 0.95, 0, GL); if (!k.lite) W.box('vertex', h.u0 - 0.15, h.u1 + 0.15, y + 0.93, y + 1.02, 0, 0.16, BARK); W.box('plaster', 0.3, 3.0, y - 0.18, y + 0.02, 0, 0.1, WH);
    for (const u of [...spread(a + 0.4, W.at[1] - 0.3, 2.2), (W.at[1] + W.at[2]) / 2]) F.window(u, 1.35, y + 0.08, y + 2.3, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' });
    for (const u of spread(c + 0.5, L - 0.5, 2.1)) { const q = F.window(u, 0.95, y + 0.85, y + 2.2, { ...o, seed: r + u, leaves: g(r, u) === 1 ? 'closed' : null }); frame(W, q, 0.07, 0.08, BARK, false); }
    deck(W, V, a, c, y, 1.25, 0.26, WH, WOOD); if (r === 0) { V.rect('vertex', a, c, y + 1.0, y + f - 0.26, -0.04, col('#7e6243')); ribbon(V, a, c, y + 1.0, y + f - 0.3, 1.2, col('#a08a72'), BARK, 3, 0); } else if (r === 1 || r === 2) ribbon(V, a + 0.1, a + (r === 1 ? 5 : 8), y + 1.0, y + f - 0.3, 1.2, col('#8b7a6c'), BARK, r, -0.02);
    panes(W, V, a, c, y + 0.08, 0.86, 1.25, GL, BARK); if (!k.lite) for (const u of [a + 3.6, a + 7.4, W.at[1]]) V.rect('vertex', u - 0.05, u + 0.05, y, y + f - 0.26, 0.01, BARK); }
  F.lay(0, L, [[4.2, G, 'stone', ST]]); F.lay(0, 3.1, [[G, T, 'plaster', GR]]); F.lay(3.1, c, [[G, T, 'plaster', CR]]); F.lay(c, L, [[G, T, 'plaster', GR]]); W.box('plaster', 3.05, a, G - 0.3, T + 0.9, 0, 0.45, WH); W.box('plaster', c, c + 0.45, G - 0.3, T + 0.9, 0, 0.45, WH);
  deck(W, V, a, c, T, 1.25, 0.26, WH, WOOD); W.rect('plaster', 0, L, T, T + 1, 0, WH); roofline(k, b, base, T + 0.8);
}

// ---------- the narrow rose front beside it: curved balconies in the middle under a broken gable ----------
function gable(k, b, base) {
  const G = 6.4, f = 2.95, n = 6, T = G + n * f, RO = col('#ecc6b6', 1.18), GR = col('#4a4f52'), o = { frame: GR, shutter: col('#76706a') }, [W, F] = start(k, b, base, 4.1, col('#cfaa9c', 1.15), T + 0.6, RO), L = W.L, m = L / 2, g = ink(3, 4), V = W.shift(0.75);
  F.window(m, L - 2.4, 4.5, 6.1, { ...o, d: 0.3, seed: 2, leaves: null });
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [2.1, L - 2.1]) { const h = F.window(u, 2.1, y + 0.1, y + 2.75, { ...o, d: 0.22, seed: r * 5 + u, leaves: g(r, u) > 1 ? 'closed' : null }); if (!k.lite) W.box('vertex', h.u0, h.u1, y + 0.9, y + 1.0, -0.1, 0.04, GR); } F.window(m, 2.6, y + 0.08, y + 2.5, { ...o, d: 0.5, seed: r, leaves: null }); W.box('vertex', m - 1.6, m + 1.6, y - 0.18, y + 0.04, 0, 0.75, GR); W.box('vertex', m - 1.1, m + 1.1, y - 0.18, y + 0.04, 0.75, 0.95, GR); V.rect('vertex', m - 1.55, m + 1.55, y + 0.15, y + 0.95, 0.02, r % 3 === 1 ? col('#7fa0bd') : col('#9aa39f')); if (!k.lite) V.box('vertex', m - 1.6, m + 1.6, y + 0.95, y + 1.0, -0.03, 0.04, IRON); }
  F.lay(0, L, [[4.1, G, 'stone', col('#cfaa9c', 1.15)], [G, T, 'plaster', RO]]); for (const u of [0.45, m - 1.85, m + 1.85, L - 0.45]) W.box('plaster', u - 0.4, u + 0.4, G - 0.3, T, 0, 0.3, RO);
  const p = 1.7, Y = (u) => T + 0.9 + p * (1 - Math.abs(u - m) / m), N = W.N(0); for (const z of [0.55]) for (const [a, c] of [[0, m], [m, L]]) k.quad('plaster', [W.P(a, T - 0.1, z), W.P(c, T - 0.1, z), W.P(c, Y(c), z), W.P(a, Y(a), z)], [N, N, N, N], [0, 0, (c - a) / 2.4, 0, (c - a) / 2.4, 0.9, 0, 0.9], RO);
  W.flat('plaster', 0, L, T - 0.1, 0, 0.55, -1, RO); for (const [u, s] of [[0, -1], [L, 1]]) W.side('plaster', u, T - 0.1, T + 0.9, 0, 0.55, s, RO); for (const [a, c] of [[0, m], [m, L]]) k.plate('plaster', [W.P(a, Y(a), 0.55), W.P(c, Y(c), 0.55), W.P(c, Y(c), -1.2), W.P(a, Y(a), -1.2)], RO); W.art('medal', m, T + 1.25, 0.95, 0.95, 0.57, col('#c9b6ae')); roofline(k, b, base, T + 0.5);
}

// ---------- the brown block: dark brick parapets with a white fringe, blinds and glazed terraces, a pierced strip at its end ----------
function brown(k, b, base) {
  const G = 6.0, f = 2.95, n = 9, T = G + n * f, BR = col('#8a6660', 1.12), GR = col('#4b4a4f', 1.05), CR = col('#e0d2ba', 1.13), BL = [col('#8a5a50', 1.06), col('#d9c6a2', 1.1), col('#a58f7c')], o = { frame: col('#3b2f2b'), shutter: BL[0] }, [W, F] = start(k, b, base, G, col('#4f3a35'), T + 0.9, CR), L = W.L, e = L - 1.3, V = W.shift(1.15), g = ink(5, 7);
  for (let r = 0; r < n; r++) { const y = G + r * f; deck(W, V, 0, e, y, 1.15, 0.3, BR, col('#a59a8c')); V.rect('brick', 0, e, y - 0.3, y + 0.45, 0.02, col('#a98a84', 1.05)); if (!k.lite) { V.box('vertex', 0, e, y - 0.36, y - 0.29, 0, 0.06, WHITE); V.rail(0, e, y + 0.45, 0.03, 0.42, IRON, false); }
    spread(0.2, e - 0.1, 2.9).forEach((u, q) => { const open = g(r, q) === 2, a = u - 1.2, c = u + 1.2; if (open) { F.window(u, 2.1, y + 0.1, y + 2.3, { ...o, seed: r + q, leaves: null }); if ((r + q) % 3 === 0) V.strip('vertex', a, c, y + 1.5, 0.75, y + 2.6, 0, 0.7, 0.7, col('#a9ad78')); } else { ribbon(V, a, c, y + 0.45, y + f - 0.3, 1.2, BL[(r * 2 + q) % 5 < 3 ? 0 : (r + q) % 2 ? 1 : 2], GR, r * 3 + q, -0.12); V.rect('vertex', c, c + 0.5, y + 0.45, y + f - 0.3, -0.1, GR); } });
    if (!k.lite) for (let q = 0; q < 3; q++) W.box('plaster', e + 0.15 + (q % 2) * 0.35, e + 0.75 + (q % 2) * 0.35, y + q * 0.98, y + q * 0.98 + 0.6, 0, 0.3, CR); }
  F.lay(0, e, [[G, T, 'plaster', col('#8a7a6e')]]); W.rect('plaster', e, L, G, T, 0, col('#a08d78')); W.side('plaster', 0, G, T, 0, 1.15, -1, BR); W.side('plaster', e, G, T, 0, 1.15, 1, BR); deck(W, V, 0, e, T, 1.15, 0.3, BR, col('#a59a8c')); W.rect('brick', 0, L, T, T + 0.9, 0.02, col('#a98a84', 1.05)); if (!k.lite) V.rail(0, e, T + 0.04, 0, 0.9, IRON, false); roofline(k, b, base, T + 0.6);
}

// ---------- the corner of ochre balconies with blue glass, faceted at the end ----------
function orange(k, b, base) {
  const G = 5.6, f = 2.95, n = 10, T = G + n * f, OC = col('#efbd88', 1.18), GL = col('#6f9cb8', 1.12), CR = col('#e5d3b4', 1.13), o = { frame: BARK, shutter: col('#b0713f', 1.05) }, [W, F] = start(k, b, base, G, col('#a88d74'), T + 0.8, CR), L = W.L, V = W.shift(1.3), a = 3.4, c = L - 0.6, g = ink(3, 3);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [i, x] of W.at.slice(1).entries()) for (const u of spread(W.at[i] + 0.4, x - 0.4, 2.7)) F.window(u, 1.7, y + 0.1, y + 2.35, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); deck(W, V, a, c, y, 1.3, 0.55, OC, WOOD); V.rect('plaster', a, c, y, y + 0.3, 0.01, OC); panes(W, V, a, c, y + 0.3, 0.7, 1.3, GL, col('#35495a'), 2.2); }
  F.lay(0, L, [[G, T, 'plaster', CR]]); deck(W, V, a, c, T, 1.3, 0.35, OC, WOOD); W.rect('plaster', 0, L, T, T + 0.8, 0, CR); panes(W, V, a, c, T + 0.04, 0.8, 1.3, GL, col('#35495a'), 2.2); roofline(k, b, base, T + 0.6);
}

// ---------- the sand-coloured house with a rounded corner of small wide windows, each floor under its own brow ----------
function curve(k, b, base) {
  const p = pairs(b.p), W = new BentWall(k, [p[4], ...rounded(p[4], p[2], p[1], 6.5, k.lite ? 5 : 9), p[1]], base), F = new Front(W), L = W.L, i0 = W.at[1], i1 = W.at[W.at.length - 2], G = 4.6, f = 3.0, n = 8, T = G + n * f, SA = col('#f2ddba', 1.18), SH = col('#e6cba0', 1.13), o = { frame: WHITE, shutter: col('#8a5f4c', 1.05) }, g = ink(5, 4), V = W.shift(0.45);
  for (const u of [...spread(0.4, i0 - 0.2, 3.4), (i0 + i1) / 2, ...spread(i1 + 0.4, L - 0.4, 3.4)]) { F.open({ u0: u - 1.3, u1: u + 1.3, y0: 0, y1: 3.5, rise: 0, d: 0.3 }); W.image('room', u - 1.3, u + 1.3, 0.35, 3.5, k.lite ? 0.03 : -0.28, [0.004, 0.504, 0.246, 0.996]); W.rect('vertex', u - 1.3, u + 1.3, 0, 0.36, k.lite ? 0.04 : -0.26, BARK); }
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [...spread(0.5, i0 - 0.7, 2.7), ...spread(i1 + 0.7, L - 0.5, 2.7)]) { const h = F.window(u, 1.5, y + 0.95, y + 2.3, { ...o, d: 0.14, seed: r * 3 + u, leaves: g(r, u) === 1 ? 'closed' : null }); W.box('trim', h.u0 - 0.08, h.u1 + 0.08, h.y0 - 0.1, h.y0, 0, 0.1, SA); }
    ribbon(V, (i0 + i1) / 2 - 2.1, (i0 + i1) / 2 + 2.1, y + 0.95, y + 2.3, 1.05, o.shutter, WHITE, r * 2 + 1, 0.01); V.rect('plaster', i0 - 0.6, i1 + 0.6, y, y + 0.95, 0, SA); V.rect('plaster', i0 - 0.6, i1 + 0.6, y + 2.3, y + f, 0, SA); for (const [q, d] of [[i0 - 0.6, (i0 + i1) / 2 - 2.1], [(i0 + i1) / 2 + 2.1, i1 + 0.6]]) V.rect('plaster', q, d, y + 0.95, y + 2.3, 0, SA); W.shift(0.6).box('trim', i0 - 0.65, i1 + 0.65, y - 0.14, y + 0.04, -0.6, 0, SA); }
  W.flat('plaster', i0 - 0.6, i1 + 0.6, G, 0, 0.45, -1, SH); for (const [u, s] of [[i0 - 0.6, -1], [i1 + 0.6, 1]]) W.side('plaster', u, G, T, 0, 0.45, s, SA);
  F.lay(0, L, [[0, G, 'plaster', SH], [G, T + 0.4, 'plaster', SA]]); W.rect('stone', 0, L, -5, 0, 0, SH); V.rect('plaster', i0 - 0.6, i1 + 0.6, T, T + 0.4, 0, SA); W.box('trim', 0, L, T + 0.35, T + 0.55, -0.3, 0.75, SA); rest(k, b, base, [3, 2, 1], T + 0.4, SA); roofline(k, b, base, T + 0.4);
}

// ---------- the block on the east pavement: granite piers with black lintels, a stone mezzanine, deep decks with wooden soffits ----------
function granite(k, b, base) {
  const G = 7.0, f = 2.95, n = 8, T = G + n * f, GR = col('#aebccd', 1.25), ST = col('#d9cdb6', 1.14), BK = col('#1d1e20'), GN = col('#7f9088', 1.05), WD = col('#d39a62', 1.25), o = { frame: BARK, shutter: col('#a99a86') }, [W, F] = start(k, b, base, 4.4, GR, T + 0.9, ST), L = W.L, V = W.shift(1.5), a = W.at[1] + 0.5, g = ink(3, 4);
  if (!k.lite) for (const [i, x] of W.at.slice(1).entries()) if (x - W.at[i] > 3) for (const u of spread(W.at[i] + 0.35, x - 0.35, 3.1)) W.box('vertex', u - 1.2, u + 1.2, 3.7, 4.2, 0, 0.12, BK);
  for (const [i, x] of W.at.slice(1).entries()) { if (x - W.at[i] < 2.4) continue; for (const u of spread(W.at[i] + 0.35, x - 0.35, 3.1)) { F.window(u, 1.5, 4.8, 6.4, { ...o, seed: u, leaves: Math.round(u) % 3 ? 'closed' : null, shutter: BARK }); for (let r = 0; r < n; r++) F.window(u, 2.0, G + r * f + 0.1, G + r * f + 2.35, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); } }
  for (let r = 0; r <= n; r++) { const y = G + r * f; deck(W, V, a, L, y, 1.5, 0.28, GN, WD); if (!k.lite && r < n) V.rail(a, L, y + 0.04, 0, 0.95, IRON, false); if (r < n && !k.lite) for (const u of spread(a, L, 9).slice(1).map((u, i, l) => u - (L - a) / (l.length + 1) / 2)) for (const s of [-1, 1]) W.side('plaster', u, y, y + f - 0.28, 0, 1.3, s, ST); if (r && r % 3 === 0) V.strip('vertex', a + 6, a + 9, y - 0.9, 0.7, y - 0.3, 0, 0.7, 0.7, col('#c98d4e')); }
  F.lay(0, L, [[4.4, G, 'stone', ST], [G, T + 0.9, 'plaster', ST]]); roofline(k, b, base, T + 0.7);
}

// ---------- the brick corner of Avinguda de Maisonnave: tall rose piers over red brick, blinds between them, a glazed attic ----------
function piers(k, b, base) {
  const G = 5.0, f = 3.2, n = 6, T = G + n * f, RO = col('#ecc9b2', 1.18), RD = col('#cd8f7c', 1.15), DK = col('#35322f'), o = { frame: DK, shutter: col('#c8a18e', 1.08) }, [W, F] = start(k, b, base, G, col('#a88f80', 1.05), T, RO), L = W.L, e = W.at[1], end = e - 2.6, g = ink(3, 4), sides = [[0.4, end - 0.3], [W.at[2] + 0.4, L - 0.4]];
  for (const [a, c] of sides) { if (c - a < 3) continue; const m = spread(a, c, 3.1), p = (c - a) / m.length; for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of m) F.window(u, p - 1.1, y + 0.9, y + 2.7, { ...o, d: 0.3, seed: r * 3 + u, leaves: g(r, u) < 2 ? 'closed' : null }); } for (let i = 0; i <= m.length; i++) { const u = a + i * p; W.box('plaster', u - 0.36, u + 0.36, G, T - 0.5, 0, 0.35, RO); if (!k.lite) for (const [h, z] of [[1.0, 0.43], [0.75, 0.5]]) W.box('trim', u - 0.44, u + 0.44, T - h - 0.1, T - h + 0.04, 0, z, RO); }
    if (!k.lite) for (let r = 0; r < n; r++) W.box('trim', a, c, G + r * f + 2.7, G + r * f + 2.95, 0, 0.12, RO); }
  for (let r = 0; r < n; r++) for (const u of [e - 1.1]) F.window(u, 1.9, G + r * f + 0.8, G + r * f + 2.7, { ...o, seed: r, leaves: null });
  F.lay(0, L, [[G, T, 'plaster', RD]]); W.profile('trim', 0, L, [[0, T - 0.45], [0.4, T - 0.35], [0.55, T - 0.05], [0.55, T + 0.15], [0, T + 0.2]], RO); W.box('trim', 0, L, G - 0.15, G + 0.15, 0, 0.3, RO); ribbon(W, 0.4, L - 0.3, T + 0.45, T + 2.3, 1.6, o.shutter, DK, 4, -0.8); W.rect('plaster', 0, L, T + 0.15, T + 0.45, -0.8, RO); slab(W.shift(-0.8), 0, L, T + 2.6, 0.5, 0.3, col('#5a4a44')); roofline(k, b, base, T + 2.4);
}

export const GADEA_BUILD = { [TEAL]: teal, [GABLE]: gable, [BROWN]: brown, [ORANGE]: orange, [CURVE]: curve, [GRANITE]: granite, [PIERS]: piers };
