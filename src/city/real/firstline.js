// The first line of the Explanada de España, west to east, redrawn by eye after open street photos (Đuro Jiří, Panoramax; docs/report-real-look.md).
// The photos look along the promenade, so backs and party walls are plain.
import { col } from './kit.js';
import { spread, slab } from './rambla.js';
import { frame, ribbon } from './corners.js';
import { BentWall, bentHouses, glassy, awning, roofline } from './estels.js';

const w = (n) => 'way/' + n;
const CREAM = w(268713517), LACE = w(268713525), DOME = w(268713522), ARCHES = w(268713519), GALLERY = w(266302863), BAYS = w(266302865), GRANITE = w(266302867), PLANKS = w(266302864), FINS = w(266302866), NAVY = w(266302869);
const TAN = w(266302868), VALOR = w(266302590), RAILS = w(266302586), EDIFICIA = w(266302621), LOGGIAS = w(266302602), ROLLERS = w(266302597), BRICK1 = w(266302620), BRICK2 = w(266302607), ORNATE = w(1534643762);
// the corners of the outline each front runs along, left to right from outside; the pitch and the height of the shops
const PLAN = {
  [CREAM]: [[6, 5, 4, 3], 4.2, 3.4], [LACE]: [[3, 2, 1], 3.4, 3.5], [DOME]: [[2, 1, 0], 3.3, 3.4], [ARCHES]: [[1, 0, 3], 2.9, 3.6], [GALLERY]: [[2, 1, 0], 3.4, 3.7], [BAYS]: [[1, 0], 3.0, 3.5], [GRANITE]: [[5, 4, 3, 2, 1], 3.5, 3.5],
  [PLANKS]: [[2, 1, 0], 3.6, 3.6], [FINS]: [[1, 0], 3.9, 3.5], [NAVY]: [[1, 0], 4.6, 3.7], [TAN]: [[0, 5, 4], 4.2, 4.2], [VALOR]: [[1, 0], 3.6, 3.5], [RAILS]: [[1, 0], 3.8, 3.8], [EDIFICIA]: [[0, 7, 6, 5, 4], 3.7, 3.6],
  [LOGGIAS]: [[3, 2, 1], 3.7, 3.6], [ROLLERS]: [[9, 8, 7, 6, 5, 4, 3, 2], 3.2, 3.7], [BRICK1]: [[4, 3, 2, 1], 3.0, 3.6], [BRICK2]: [[3, 2, 1], 3.6, 3.6], [ORNATE]: [[11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 3.3, 3.9],
};
const { fronts, start, bays } = bentHouses(PLAN);
export const FIRSTLINE_IDS = Object.keys(PLAN), FIRSTLINE_FRONTS = fronts, firstlineBays = bays;
const IRON = col('#25282b'), WHITE = col('#f4f1ea', 1.18), BARK = col('#3b2c26'), STONE = col('#ddd2bd', 1.12);

// a body in front of the wall: w wide, z deep, its sides slanted over `cw`
export const body = (W, u, wd, z, cw = 0.04) => { const q = (x, d) => { const p = W.P(x, 0, d); return [p[0], p[2]]; }; return new BentWall(W.k, [q(u - wd / 2, 0), q(u - wd / 2 + cw, z), q(u + wd / 2 - cw, z), q(u + wd / 2, 0)], W.base); };
export const caps = (W, u, wd, z, y0, y1, c) => { W.flat('plaster', u - wd / 2, u + wd / 2, y0, 0, z, -1, c.clone().multiplyScalar(0.75)); W.flat('plaster', u - wd / 2, u + wd / 2, y1, 0, z, 1, c); };
// a glazed storey of a body: parapet, panes, lintel
export const glazed = (B, y, f, sill, head, c, blind, bar, seed, pitch = 0.9, mat = 'plaster') => { const L = B.L; B.rect(mat, 0, L, y, y + sill, 0, c); B.rect(mat, 0, L, y + head, y + f, 0, c); ribbon(B, 0.05, L - 0.05, y + sill, y + head, pitch, blind, bar, seed); };
// a solid balcony between a and c
export const tray = (W, a, c, y, z, h, col_, mat = 'plaster') => { W.box(mat, a, c, y - 0.3, y + h, z - 0.14, z, col_); W.flat(mat, a, c, y - 0.3, 0, z, -1, col_.clone().multiplyScalar(0.72)); W.flat(mat, a, c, y + 0.02, 0, z, 1, col_); for (const [u, s] of [[a, -1], [c, 1]]) W.side(mat, u, y - 0.3, y + h, 0, z, s, col_); };
export const cornice = (W, y, z, c) => W.profile('trim', 0, W.L, [[0, y - 0.5], [z * 0.35, y - 0.42], [z * 0.5, y - 0.2], [z, y - 0.1], [z, y], [0, y + 0.03]], c);
const urns = (W, us, y, c) => { if (W.k.lite) return; for (const u of us) { const q = W.P(u, 0, -0.05); W.k.revolve('trim', q[0], q[2], W.base, [[0.16, y], [0.1, y + 0.15], [0.26, y + 0.45], [0.2, y + 0.7], [0.03, y + 0.95]], 8, c); } };

// ---------- the pale cream house of 1900: tall windows with single balconies, two stacks of dark glazed miradors ----------
function cream(k, b, base) {
  const G = 4.8, f = 4.0, n = 4, T = G + n * f, C = col('#f0dfae', 1.2), TA = col('#b3a489', 1.05), o = { frame: BARK, shutter: col('#d8d4c8'), rise: 0.3 }, [W, F] = start(k, b, base, G, TA, T, C), L = W.L, c0 = W.at[2], m = [c0 + 7.4, c0 + 18.2];
  if (!k.lite) for (let y = 0.5; y < G - 0.4; y += 0.52) W.rect('vertex', 0, L, y, y + 0.05, 0.012, col('#8d806a'));
  const us = [...spread(0.6, W.at[1] - 0.4, 3.1), (W.at[1] + c0) / 2, c0 + 1.7, c0 + 4.4, ...spread(m[0] + 1.9, m[1] - 1.9, 2.6), c0 + 21.2, c0 + 23.8];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of us) { const h = F.window(u, 1.25, y + 0.15, y + 2.9, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); frame(W, h, 0.14, 0.05, C, false); W.balcony(u - 0.95, u + 0.95, y + 0.1, 0.65, C, IRON, { brackets: 1.5 }); }
    if (!k.lite) W.profile('trim', 0, L, [[0, y - 0.22], [0.1, y - 0.16], [0.1, y - 0.04], [0, y]], C); }
  F.lay(0, L, [[G, T, 'plaster', C]]);
  for (const u of m) { for (let r = 0; r < n; r++) { const y = G + r * f, B = body(W, u, 3.0, 0.95, 0.35); glazed(B, y + 0.1, f - 0.1, 0.95, 3.05, C, col('#4d4037'), BARK, r, 0.62); B.profile('trim', 0, B.L, [[0, y - 0.1], [0.14, y], [0.14, y + 0.12], [0, y + 0.2]], C); if (!k.lite) for (const v of [0.8, B.L / 2, B.L - 0.8]) B.art('swag', v, y + 0.62, 0.9, 0.4, 0.02, C); } caps(W, u, 3.0, 0.95, G - 0.05, T + 0.1, C); }
  cornice(W, T + 0.45, 0.75, C); W.balustrade(0, L, T + 0.45, 0, 0.95, C); roofline(k, b, base, T + 0.4);
}

// ---------- the lace house: a wide white lattice mirador between narrow ochre strips ----------
function lace(k, b, base) {
  const G = 4.6, f = 3.55, n = 3, T = G + n * f + 0.5, O = col('#dcc496', 1.14), W0 = col('#e9e9e4', 1.14), GR = col('#8f9290'), o = { frame: WHITE, shutter: col('#8c7a5d') }, [W, F] = start(k, b, base, G, col('#33363a'), T, O), L = W.L, c0 = W.at[1], u = c0 / 2 + 0.4, wd = 8.4;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const x of [1.35, c0 - 1.0, ...spread(c0 + 1.0, L - 0.8, 3.2)]) { F.window(x, 1.1, y + 0.15, y + 2.75, { ...o, seed: r + x, leaves: (r + Math.round(x)) % 3 ? null : 'closed' }); W.balcony(x - 0.8, x + 0.8, y + 0.1, 0.55, W0, IRON); } }
  F.lay(0, L, [[G, T, 'plaster', O]]);
  const B = body(W, u, wd, 1.0, 0.3), M = B.L; for (let r = 0; r < n; r++) { const y = G + r * f; glazed(B, y, f, 1.35, 2.85, W0, col('#cfd3d0'), WHITE, r + 1, 0.62);
    if (!k.lite) { for (const x of spread(0, M, 0.62)) { B.rect('vertex', x - 0.23, x + 0.23, y + 0.3, y + 1.15, 0.012, GR); B.strip('vertex', x - 0.035, x + 0.035, y + 0.3, 0.03, y + 1.15, 0.03, 0, 1, W0); B.rect('vertex', x - 0.23, x + 0.23, y + 0.69, y + 0.76, 0.03, W0); B.rect('vertex', x - 0.23, x + 0.23, y + 3.0, y + 3.3, 0.012, GR); } } B.profile('trim', 0, M, [[0, y - 0.12], [0.16, y - 0.02], [0.16, y + 0.1], [0, y + 0.2]], W0); }
  caps(W, u, wd, 1.0, G - 0.05, G + n * f + 0.1, W0); B.profile('trim', 0, M, [[0, G + n * f - 0.1], [0.25, G + n * f], [0.25, G + n * f + 0.15], [0, G + n * f + 0.2]], W0);
  awning(W, 0.4, c0 - 0.3, 3.95, col('#efe6d2'), 2.6); cornice(W, T + 0.25, 0.5, O); W.rect('plaster', 0, L, T, T + 0.9, 0, O); roofline(k, b, base, T + 0.3);
}

// ---------- the yellow house with the round corner and the little yellow dome ----------
function dome(k, b, base) {
  const G = 4.8, f = 3.2, n = 5, T = G + n * f, Y = col('#ecd39a', 1.2), Y2 = col('#e6cc90', 1.16), o = { frame: col('#e6e2d6'), shutter: col('#b9bab4') }, [W, F] = start(k, b, base, G, STONE, T, Y), L = W.L, c = W.at[1];
  const q = W.P(c, 0, -1.1), R = 2.15, side = [...spread(1, c - 3.2, 3.2)], front = spread(c + 2.4, L - 0.4, 2.9);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [...side, ...front]) { F.window(u, 1.3, y + 0.2, y + 2.55, { ...o, seed: r * 5 + u, leaves: (r * 2 + Math.round(u)) % 3 ? null : 'closed' }); if (u < c || (r + Math.round(u)) % 2 || r > 2) W.balcony(u - 1.0, u + 1.0, y + 0.1, 0.75, Y2, IRON, { brackets: 1.6 }); } }
  F.lay(0, L, [[G, T, 'plaster', Y]]);
  // the corner drum, ringed at every floor
  const S = 24, rv = (mat, pts, c1, s = S, o1) => k.revolve(mat, q[0], q[2], base, pts, s, c1, o1), D = new RoundPanes(k, q, R, base), nn = W.N(c), a = Math.atan2(nn[2], nn[0]); rv('plaster', [[0.4, G - 1.0], [1.2, G - 0.55], [R, G]], Y2);
  for (let r = 0; r < n; r++) { const y = G + r * f; rv('plaster', [[R, y], [R, y + f]], Y); rv('trim', [[R, y - 0.12], [R + 0.16, y - 0.04], [R + 0.16, y + 0.12], [R, y + 0.2]], Y2); for (const t of [-1.05, -0.62, 0.0, 0.62, 1.05]) D.pane(a + t, 0.72, y + 1.0, y + 2.5, (r + Math.round(t * 3)) % 3 === 0, col('#b9bab4')); }
  rv('trim', [[R, T - 0.1], [R + 0.45, T + 0.1], [R + 0.45, T + 0.3], [0.1, T + 0.32]], Y2);
  const E = T + 3.0; rv('plaster', [[1.55, T + 0.3], [1.55, E]], Y); for (let i = 0; i < 8; i++) new RoundPanes(k, q, 1.55, base).pane(a + i * 0.7854, 0.62, T + 0.9, T + 2.5, i % 3 === 1, col('#a9a79c')); rv('trim', [[1.55, E - 0.1], [1.85, E + 0.05], [1.85, E + 0.2], [1.4, E + 0.25]], Y2);
  rv('vertex', [[1.45, E + 0.22], [1.42, E + 0.8], [1.15, E + 1.4], [0.65, E + 1.85], [0.3, E + 2.0]], col('#e0aa3c', 1.05), 16, { smooth: true }); rv('vertex', [[0.3, E + 2.0], [0.3, E + 2.5], [0.42, E + 2.55], [0.2, E + 2.9], [0.02, E + 3.3]], col('#5f8fb0'), 10);
  cornice(W, T + 0.25, 0.6, Y2); W.rect('plaster', 0, L, T, T + 1.0, 0, Y); W.shift(-3.2).box('vertex', c + 3.4, L - 0.3, T + 0.3, T + 3.0, -4, 0, col('#93b08a')); awning(W, c + 0.8, L - 0.3, 3.95, col('#efe6d2'), 2.4); roofline(k, b, base, T + 0.3);
}
// windows on a round body, given by their direction
class RoundPanes { constructor(k, q, r, base) { Object.assign(this, { k, q, r, base }); }
  pane(t, wd, y0, y1, shut, blind) { const { k, q, r, base } = this, d = wd / 2 / r, P = (s, y, z) => [q[0] + Math.cos(t + s) * (r + z), base + y, q[2] + Math.sin(t + s) * (r + z)], N = [Math.cos(t), 0, Math.sin(t)], put = (mat, s0, s1, a, b, z, c, uv = [0, 0, 1, 0, 1, 1, 0, 1]) => k.quad(mat, [P(s0, a, z), P(s1, a, z), P(s1, b, z), P(s0, b, z)], [N, N, N, N], uv, c); put('vertex', -d - 0.05, d + 0.05, y0 - 0.1, y1 + 0.1, 0.05, col('#e6e2d6')); if (shut || k.lite) put(shut ? 'slats' : 'vertex', -d, d, y0, y1, 0.07, shut ? blind : col('#46525a'), [0, 0, wd, 0, wd, y1 - y0, 0, y1 - y0]); else { const i = Math.abs(Math.round(t * 7 + y0)) % 4; put('room', -d, d, y0, y1, 0.07, col('#ffffff'), [i / 4 + 0.004, 0.504, (i + 1) / 4 - 0.004, 0.504, (i + 1) / 4 - 0.004, 0.996, i / 4 + 0.004, 0.996]); put('vertex', -0.02, 0.02, y0, y1, 0.09, col('#e6e2d6')); } } }

// ---------- cream, thin balconies, arched windows on the top floor ----------
function arches(k, b, base) {
  const G = 5.0, f = 3.3, n = 5, T = G + n * f, C = col('#ecdcb4', 1.2), o = { frame: col('#d9d4c6'), shutter: col('#a89b80') }, [W, F] = start(k, b, base, G, STONE, T, C), L = W.L, c = W.at[1];
  for (let r = 0; r < n; r++) { const y = G + r * f, top = r === n - 1; for (const u of [...spread(0.5, c - 0.4, 2.7), ...spread(c + 0.6, L - 1, 3.2)]) { const h = F.window(u, 1.2, y + 0.15, y + 2.65, { ...o, rise: top ? 0.6 : 0, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); frame(W, h, 0.13, 0.05, C, false); W.balcony(u - 0.9, u + 0.9, y + 0.1, 0.55, C, IRON); } if (r === 0) slab(W, 0, L, y, 0.35, 0.3, STONE); }
  F.lay(0, L, [[G, T, 'plaster', C]]); cornice(W, T + 0.4, 0.8, C); W.rect('plaster', 0, L, T, T + 1.2, 0, C); roofline(k, b, base, T + 0.3);
}

// ---------- the tower with aluminium galleries; orange awnings between them, grey glass above ----------
function gallery(k, b, base) {
  const G = 5.0, f = 3.0, n = 10, T = G + n * f, C = col('#ddc9a6', 1.16), GY = col('#aeb9b0', 1.05), OR = col('#e8702e'), [W, F] = start(k, b, base, G, col('#e4e0dc', 1.1), T, C), L = W.L, c = W.at[1], u = (c + L) / 2 + 0.4, wd = L - c - 1.4, B = body(W, u, wd, 1.15, 0.9), M = B.L;
  for (let r = 0; r < n; r++) for (const x of spread(1.0, c - 4, 4.6)) F.window(x, 1.4, G + r * f + 1.0, G + r * f + 2.4, { frame: WHITE, shutter: col('#cbb890'), seed: r + x, leaves: (r + Math.round(x)) % 3 ? null : 'closed' });
  F.lay(0, L, [[G, T, 'plaster', C]]);
  for (let r = 0; r < n; r++) { const y = G + r * f; if (r < 6) { glazed(B, y, f, 0.95, 2.6, r % 2 ? GY : C, col('#d8d5cb'), WHITE, r + 2, 0.85); if (r === 2 || r === 4) awning(B, 1.4, M - 1.4, y + 2.75, OR, 0.8); } else { B.rect('vertex', 0, M, y, y + 0.35, 0, col('#8d979c')); glassy(B, 0, M, y + 0.35, y + f, 0, 0.95, 1.4); } }
  caps(W, u, wd, 1.15, G - 0.02, T, C); slab(B, 0, M, T + 0.1, 0.25, 0.3, C, 'plaster'); W.rect('plaster', 0, L, T, T + 0.9, 0, C); W.box('vertex', c + 0.6, L - 0.5, 3.9, 4.7, 0, 0.12, col('#6b3f92')); roofline(k, b, base, T + 0.2);
}

// ---------- yellow, two stacks of white canted bays, urns on the balustrade ----------
function baysHouse(k, b, base) {
  const G = 5.2, f = 3.7, n = 3, T = G + n * f, Y = col('#efd08c', 1.18), PK = col('#e6c3a6', 1.12), o = { frame: WHITE, shutter: WHITE, rise: 0.35 }, [W, F] = start(k, b, base, G, STONE, T, Y), L = W.L, m = [L * 0.24, L * 0.76];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [L * 0.5 - 1.7, L * 0.5 + 1.7, 0.95, L - 0.95]) { const h = F.window(u, 1.15, y + 0.15, y + 2.85, { ...o, seed: r * 3 + u, leaves: null }); frame(W, h, 0.14, 0.06, PK, false); } W.balcony(L * 0.5 - 2.7, L * 0.5 + 2.7, y + 0.1, 0.7, PK, IRON, { brackets: 1.7 }); }
  F.lay(0, L, [[G, T, 'plaster', Y]]);
  for (const u of m) { for (let r = 0; r < n; r++) { const y = G + r * f, B = body(W, u, 3.7, 1.0, 0.95); glazed(B, y, f, 0.9, 3.0, Y, col('#dfe6e8'), WHITE, r + Math.round(u), 0.72); B.profile('trim', 0, B.L, [[0, y - 0.25], [0.22, y - 0.1], [0.22, y + 0.08], [0, y + 0.18]], PK); B.profile('trim', 0, B.L, [[0, y + 3.05], [0.12, y + 3.12], [0.12, y + 3.24], [0, y + 3.3]], PK); } caps(W, u, 3.7, 1.0, G - 0.2, T + 0.1, PK); }
  cornice(W, T + 0.4, 0.85, PK); W.balustrade(0, L, T + 0.4, 0, 0.95, Y); urns(W, spread(0, L, 3.4), T + 1.4, PK); roofline(k, b, base, T + 0.35);
}

// ---------- mauve granite: slanted parapets, ribbon windows in dark red frames ----------
function granite(k, b, base) {
  const G = 5.4, f = 3.0, n = 8, T = G + n * f, M = col('#a98c80', 1.08), M2 = col('#c0a294', 1.08), RD = col('#5c2422'), BL = col('#c9b9a8'), [W] = start(k, b, base, G, col('#e9e4e0', 1.12), T, M), L = W.L, s = W.at[W.at.length - 2], e0 = W.at[2] - 0.2;
  W.rect('plaster', 0, L, G, T + 0.9, 0, M);
  for (let r = 0; r < n; r++) { const y = G + r * f; ribbon(W, e0 + 4.6, L - 4.4, y + 0.95, y + 2.45, 1.25, BL, RD, r, 0.04); if (!k.lite) W.rect('vertex', e0 + 4.6, L - 4.4, y + 0.86, y + 0.95, 0.06, RD);
    for (const [a, c] of [[e0 + 0.3, e0 + 4.2], [L - 4.1, L - 0.2]]) { ribbon(W, a, c, y + 0.7, y + 2.6, 1.0, BL, RD, r + 2, 0.04); W.strip('plaster', a, c, y - 0.35, 0.35, y + 0.75, 1.25, -0.6, 0.8, M2); W.strip('plaster', a, c, y + 0.75, 1.25, y + 0.95, 1.1, 0.5, 0.85, M2); W.flat('plaster', a, c, y - 0.3, 0, 0.4, -1, M); for (const [u, d] of [[a, -1], [c, 1]]) W.side('plaster', u, y - 0.2, y + 0.85, 0, 1.0, d, M2); if ((r * 2 + (a > 9 ? 1 : 0)) % 5 < 2) awning(W, a + 0.1, c - 0.1, y + 2.75, col('#d8b98c'), 1.2); }
    for (const u of spread(1, s > 8 ? W.at[1] + 1 : 3, 5)) if (u < e0) W.rect('vertex', u - 0.6, u + 0.6, y + 1, y + 2.3, 0.02, RD); }
  slab(W, 0, L, T + 0.9, 0.35, 0.35, M2, 'plaster'); W.box('vertex', L - 9.5, L - 0.6, 3.75, 4.6, 0, 0.12, col('#c43a68')); roofline(k, b, base, T + 0.3);
}

// ---------- grey concrete with the print of the planks, dark frames ----------
function planks(k, b, base) {
  const G = 4.8, f = 3.0, n = 7, T = G + n * f, GY = col('#92959a', 1.08), LN = col('#74777d'), DK = col('#24282d'), o = { frame: DK, shutter: col('#3a3f46') }, [W, F] = start(k, b, base, G, col('#3b4045'), T, GY), L = W.L, c = W.at[1], u = c + 3.7, wd = 5.2;
  for (let r = 0; r < n; r++) { const y = G + r * f; F.window(L - 1.0, 1.1, y + 0.3, y + 2.5, { ...o, seed: r, leaves: 'closed' }); for (const x of [c - 1.4, c - 9]) F.window(x, 1.2, y + 0.9, y + 2.4, { ...o, seed: r + x, leaves: x < c - 3 ? 'closed' : null }); }
  F.lay(0, L, [[G, T + 0.8, 'plaster', GY]]); const B = body(W, u, wd, 0.7), M = B.L; for (let r = 0; r < n; r++) glazed(B, G + r * f, f, 0.95, 2.5, GY, col('#5a6068'), DK, r + 1, 1.35); caps(W, u, wd, 0.7, G, T, GY);
  if (!k.lite) for (let y = G + 0.35; y < T; y += 0.5) { W.rect('vertex', 0, c - 0.02, y, y + 0.03, 0.012, LN); if ((y - G) % f < 0.9) B.rect('vertex', 0, M, y, y + 0.03, 0.012, LN); } roofline(k, b, base, T + 0.2);
}

// ---------- narrow and white behind tall fins of dark wood ----------
function fins(k, b, base) {
  const G = 5.0, f = 3.0, n = 8, T = G + n * f, WD = col('#4d2f20', 1.05), o = { frame: BARK, shutter: col('#d8cdbd') }, [W, F] = start(k, b, base, G, WHITE, T, WHITE), L = W.L, x = L - 3.1;
  for (let r = 0; r < n; r++) { const y = G + r * f; F.window(L - 1.6, 2.0, y + 0.1, y + 2.4, { ...o, seed: r, leaves: r % 3 ? null : 'closed' }); F.window(x / 2 + 0.1, x - 0.9, y + 0.55, y + 2.5, { ...o, seed: r + 5, leaves: r % 4 === 1 ? 'closed' : null }); tray(W, x + 0.1, L - 0.1, y, 1.3, 0.95, WHITE); }
  F.lay(0, L, [[G, T, 'plaster', WHITE]]); for (const u of spread(0.1, x, k.lite ? 1.2 : 0.62)) W.box('vertex', u - 0.07, u + 0.07, G - 0.2, T + 0.9, 0.1, 0.55, WD); W.rect('plaster', 0, L, T, T + 0.9, 0, WHITE); W.box('vertex', 0.2, L - 0.2, 3.7, 4.5, 0, 0.15, col('#e8e4da')); awning(W, 0.2, L - 0.2, 3.75, WHITE, 1.8); roofline(k, b, base, T + 0.3);
}

// ---------- beige terraces of changing depth over blue glass and a navy canopy ----------
function navy(k, b, base) {
  const G = 11.0, f = 3.0, n = 7, T = G + n * f, C = col('#e0c49c', 1.14), NV = col('#1c2b63'), o = { frame: BARK, shutter: col('#cdb58f') }, [W, F] = start(k, b, base, 5.2, col('#26313c'), T, C), L = W.L;
  glassy(W, 0.2, L - 0.2, 5.6, G - 0.4, 0.15, 1.2, 1.45); W.rect('plaster', 0, L, 5.2, G, 0, col('#26313c'));
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(0.3, L - 0.3, 2.7)) F.window(u, 2.1, y + 0.1, y + 2.4, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' }); [[0.1, L / 3], [L / 3, L * 2 / 3], [L * 2 / 3, L - 0.1]].forEach(([a, c], i) => { tray(W, a, c, y, [1.5, 0.85][(r + i) % 2], 0.95, C); if ((r * 2 + i) % 5 === 1) awning(W, a + 0.15, c - 0.15, y + 2.7, col('#d9a35e'), 1.3); }); }
  F.lay(0, L, [[G, T, 'plaster', C]]); W.box('vertex', 0.2, L - 0.2, 5.0, 6.3, 0, 2.4, NV); W.box('vertex', 0.5, L * 0.6, 3.75, 4.5, 0, 0.12, col('#2c8a4a')); W.rect('plaster', 0, L, T, T + 1, 0, C); roofline(k, b, base, T + 0.3);
}

// ---------- orange tan boxes at both edges, dark red fins between, glass below ----------
function tan(k, b, base) {
  const G = 8.4, f = 3.0, n = 7, T = G + n * f, C = col('#dca878', 1.14), RD = col('#5a2622'), o = { frame: RD, shutter: col('#c8a884') }, [W, F] = start(k, b, base, 5.0, col('#2a3238'), T, C), L = W.L, c = W.at[1];
  W.rect('plaster', 0, L, 5, G, 0, col('#2a3238')); glassy(W, 0.2, c - 0.1, 5.2, G - 0.5, 0.12, 1.3, 1.5); glassy(W, c + 0.1, L - 0.3, 5.2, G - 0.5, 0.12, 1.5, 1.5);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [1.7, c - 1.7, c + 1.9, ...spread(c + 5, L - 4.2, 3.0), L - 2]) F.window(u, 2.0, y + 0.1, y + 2.4, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); for (const u of spread(3.7, c - 3.7, 1.5)) F.window(u, 1.2, y + 0.5, y + 2.6, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' });
    for (const [a, d] of [[0.1, 3.4], [c - 3.4, c + 3.6], [L - 3.8, L - 0.2]]) tray(W, a, d, y, 1.35, 0.95, C); }
  F.lay(0, L, [[G, T, 'plaster', C]]); for (const u of [...spread(3.3, c - 3.3, k.lite ? 2 : 0.75), ...spread(c + 4, L - 4, k.lite ? 4 : 1.5)]) W.box('vertex', u - 0.06, u + 0.06, G - 0.2, T + 0.6, 0.02, 0.4, RD);
  slab(W, 0, L, G - 0.1, 0.5, 0.4, C, 'plaster'); W.rect('plaster', 0, L, T, T + 1, 0, C); roofline(k, b, base, T + 0.3);
}

// ---------- white loggias round a red brick middle ----------
function valor(k, b, base) {
  const G = 7.4, f = 3.0, n = 6, T = G + n * f, RB = col('#ac7a6e', 1.12), o = { frame: WHITE, shutter: col('#e9e6de') }, [W, F] = start(k, b, base, 4.6, STONE, T, WHITE), L = W.L, a = 4.2, c = L - 4.2;
  for (const u of spread(0.6, L - 0.6, 2.6)) F.window(u, 1.5, 5.1, 6.6, { ...o, seed: u, leaves: null }); F.lay(0, L, [[4.6, G, 'plaster', WHITE]]);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [a / 2 + 0.1, (L + c) / 2 - 0.1]) { const h = F.window(u, 3.0, y + 0.05, y + 2.5, { ...o, d: 1.0, seed: r + u, leaves: null }); W.rail(h.u0, h.u1, y + 0.1, 0.06, 0.95, IRON, false); if ((r + Math.round(u)) % 2) W.strip('vertex', h.u0, h.u1, y + 1.6, 0.6, y + 2.5, 0.02, 0.7, 0.7, col('#c9b089')); }
    spread(a + 0.2, c - 0.2, 3.2).forEach((u) => { const h = F.window(u, 1.35, y + 0.15, y + 2.4, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' }); frame(W, h, 0.16, 0.06, WHITE, false); W.balcony(u - 1.0, u + 1.0, y + 0.1, 0.65, WHITE, IRON); }); }
  F.lay(0, a, [[G, T, 'plaster', WHITE]]); F.lay(c, L, [[G, T, 'plaster', WHITE]]); F.lay(a, c, [[G, T, 'plaster', RB]]); slab(W, 0, L, G, 0.35, 0.3, WHITE); cornice(W, T + 0.3, 0.7, WHITE); W.rect('plaster', 0, L, T, T + 1.0, 0, WHITE); W.box('vertex', 0.4, L * 0.5, 3.75, 4.5, 0, 0.12, col('#2f5a3e')); awning(W, 0.4, L * 0.5, 3.8, col('#2f5a3e'), 1.3); W.box('vertex', L * 0.55, L - 0.3, 3.7, 4.6, 0, 0.12, col('#17181a')); roofline(k, b, base, T + 0.3);
}

// ---------- brown brick parapets with red tubes on top ----------
function rails(k, b, base) {
  const G = 5.0, f = 3.0, n = 8, T = G + n * f, BR = col('#8a6450', 1.05), RD = col('#a5302a'), [W] = start(k, b, base, G, col('#1f2225'), T, col('#9c7a66')), L = W.L; W.rect('plaster', 0, L, G, T + 0.6, 0, BR);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, wd, z] of [[L * 0.27, L * 0.5, 1.25], [L * 0.76, L * 0.44, 0.9]]) { const B = body(W, u, wd, z, 0.7), M = B.L; B.rect('plaster', 0, M, y - 0.3, y + 0.75, 0, BR); caps(W, u, wd, z * 0.8, y - 0.3, y + 0.02, BR); if (!k.lite) for (const q of [0.9, 1.05]) B.rect('vertex', 0, M, y + q, y + q + 0.05, -0.03, RD); } ribbon(W, 0.3, L - 0.3, y + 0.2, y + 2.55, 1.15, col('#b9a894'), BARK, r, 0.04); }
  W.box('vertex', 0.2, L - 0.2, 4.0, 4.5, 0, 2.6, col('#24272a')); slab(W, 0, L, T + 0.7, 0.6, 0.3, BR, 'plaster'); roofline(k, b, base, T + 0.3);
}

// ---------- Edificia: five floors of blue green glass between grey metal bands, slats below ----------
function edificia(k, b, base) {
  const G = 7.0, f = 3.15, n = 5, T = G + n * f, MT = col('#b9c0c4', 1.08), DK = col('#33302e'), [W] = start(k, b, base, 4.4, DK, T, WHITE), L = W.L, a = 3.6; W.rect('plaster', 0, a, 4.4, T + 0.6, 0.01, WHITE); W.rect('vertex', a, L, 4.4, G, 0, DK);
  if (!k.lite) for (let y = 4.0; y < G - 0.3; y += 0.28) W.rect('vertex', a, L, y, y + 0.12, 0.08, col('#6f655c'));
  for (let r = 0; r < n; r++) { const y = G + r * f; W.box('vertex', a, L, y - 0.15, y + 0.5, 0, 0.32, MT); W.strip('vertex', a, L, y + 0.5, 0.12, y + f - 0.15, 0.12, 0, 1, col('#4f8794', 0.85), null, col('#a8d2da', 1.1)); if (!k.lite) { for (const u of spread(a, L, 1.45)) W.rect('vertex', u - 0.025, u + 0.025, y + 0.5, y + f - 0.15, 0.15, col('#3c4a52')); W.rect('vertex', a, L, y + 1.25, y + 1.3, 0.15, col('#d7dee0')); } }
  W.box('vertex', a, L, T - 0.15, T + 0.35, 0, 0.32, MT); W.side('vertex', a, G - 0.15, T + 0.35, 0, 0.32, -1, MT); const Q = W.shift(-2.2); Q.rect('plaster', 1, L - 2.6, T, T + 2.7, 0, WHITE); if (!k.lite) for (let i = 0; i < 9; i++) if (i !== 1 && i !== 5) Q.rect('vertex', 9 + i * 0.95, 9.55 + i * 0.95, T + 1.1, T + 2.0, 0.03, col('#5c6a70')); slab(Q, 1, L - 2.6, T + 2.8, 0.2, 0.15, WHITE); roofline(k, b, base, T + 0.2);
}

// ---------- the white tower of the solid balconies ----------
function loggias(k, b, base) {
  const G = 8.0, f = 3.0, n = 12, T = G + n * f, o = { frame: IRON, shutter: col('#dedad0') }, [W, F] = start(k, b, base, 4.6, col('#222426'), T, WHITE), L = W.L, c = W.at[1]; for (const u of spread(0.4, L - 0.4, 2.7)) F.window(u, 2.0, 5.2, 7.2, { ...o, seed: u, leaves: null }); F.lay(0, L, [[4.6, G, 'plaster', WHITE]]);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [p, q] of [[0.4, c - 0.3], [c + 0.3, L - 0.4]]) for (const u of spread(p, q, 2.6)) F.window(u, 2.2, y + 0.1, y + 2.5, { ...o, seed: r * 3 + u, leaves: (r * 3 + Math.round(u)) % 4 ? null : 'closed' }); W.box('plaster', 0.2, L - 0.2, y - 0.25, y + 0.85, 1.05, 1.2, WHITE); W.flat('plaster', 0.2, L - 0.2, y - 0.25, 0, 1.2, -1, col('#c9c6c0')); W.flat('plaster', 0.2, L - 0.2, y + 0.02, 0, 1.1, 1, WHITE); for (const [u, s] of [[0.2, -1], [L - 0.2, 1]]) W.side('plaster', u, y - 0.25, y + 0.85, 0, 1.2, s, WHITE); }
  F.lay(0, L, [[G, T, 'plaster', col('#d5d2ca')]]); for (const u of [L * 0.17, c - 0.5, c + 0.5, L * 0.83]) W.box('plaster', u - 0.12, u + 0.12, G, T + 0.5, 0, 1.18, WHITE); slab(W, 0, L, T + 0.5, 1.3, 0.4, WHITE, 'plaster'); W.box('vertex', 0.4, c - 0.4, 3.75, 4.55, 0, 0.12, col('#1b1c1e')); roofline(k, b, base, T + 0.4);
}

// ---------- white, canted stacks with yellow roller shutters ----------
function rollers(k, b, base) {
  const G = 5.0, f = 3.0, n = 11, T = G + n * f, YL = col('#e2b24e', 1.05), RD = col('#a8433a'), o = { frame: WHITE, shutter: YL }, [W, F] = start(k, b, base, G, WHITE, T, WHITE), L = W.L, c = W.at[1], st = [c * 0.3, c * 0.78];
  for (let r = 0; r < n; r++) { const y = G + r * f; F.window(c * 0.54, 1.5, y + 0.1, y + 2.4, { ...o, seed: r, leaves: r % 3 ? null : 'closed' }); F.window(L - 2.6, 2.6, y + 0.1, y + 2.4, { ...o, seed: r + 3, leaves: r % 4 === 2 ? 'closed' : null }); }
  F.lay(0, L, [[G, T, 'plaster', WHITE]]); for (const u of st) { const B = body(W, u, 3.0, 0.85, 0.75); for (let r = 0; r < n; r++) glazed(B, G + r * f, f, 0.95, 2.5, WHITE, YL, WHITE, r * 2 + Math.round(u), 0.9); caps(W, u, 3.0, 0.85, G, T, WHITE); }
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [p, q] of [[c * 0.54 - 0.95, c * 0.54 + 0.95], [L - 5.0, L - 0.2]]) { slab(W, p, q, y + 0.05, 1.1, 0.25, r % 2 ? RD : WHITE, 'plaster'); const V = W.shift(1.08); V.rect('vertex', p, q, y + 0.12, y + 0.95, 0, col('#9fb6bb', 1.05)); if (!k.lite) V.box('vertex', p, q, y + 0.95, y + 1.0, -0.03, 0.03, IRON); } }
  W.rect('plaster', 0, L, T, T + 1, 0, WHITE); W.box('vertex', 0.4, c - 0.4, 3.95, 4.7, 0, 0.1, col('#2a3f7a')); roofline(k, b, base, T + 0.3);
}

// ---------- the brown brick towers: deep brick balconies, yellow frames, red ceramic panels ----------
const brickTower = (deep) => (k, b, base) => {
  const G = 7.6, f = 3.0, n = 11, T = G + n * f, BR = col('#91756a', 1.08), YL = col('#dba83c', 1.0), RD = col('#a14a38'), o = { frame: YL, shutter: col('#d9c7a6') }, [W, F] = start(k, b, base, 4.6, col('#5d4238'), T, col('#8f6656')), L = W.L, x = deep ? 5.4 : L * 0.55, c = deep ? W.at[1] : L;
  W.rect('plaster', 0, L, 4.6, G, 0, BR); if (!k.lite) for (const u of spread(0.2, L - 0.2, 0.7)) W.rect('vertex', u - 0.2, u + 0.2, 5.1, 7.1, 0.015, col('#2b211d'));
  for (let r = 0; r < n; r++) { const y = G + r * f; F.window(x / 2, x - 1.3, y + 0.1, y + 2.4, { ...o, seed: r, leaves: r % 4 === 1 ? 'closed' : null }); tray(W, 0.1, x - 0.2, y, 1.3, 0.95, BR, 'plaster');
    for (const u of [...(c - x > 2 ? spread(x + 0.2, c - 0.4, 3.1) : []), ...(c < L ? spread(c + 0.6, L - 0.6, 3.6) : [])]) { const h = F.window(u, 2.1, y + 0.85, y + 2.5, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); if (!k.lite) { W.rect('vertex', h.u0 - 0.08, h.u1 + 0.08, y + 2.5, y + 2.6, 0.03, YL); W.rect('vertex', h.u0, h.u1, y + 0.05, y + 0.78, 0.02, RD); for (const v of spread(h.u0, h.u1, 0.7)) W.rect('vertex', v - 0.12, v + 0.12, y + 0.28, y + 0.55, 0.03, col('#7d3327')); } } }
  F.lay(0, L, [[G, T, 'plaster', BR]]); slab(W, 0, L, G, 0.3, 0.3, col('#a5806e'), 'plaster'); slab(W, 0, L, T + 0.9, 0.4, 0.35, col('#a5806e'), 'plaster'); W.rect('plaster', 0, L, T, T + 0.9, 0, BR); if (deep) awning(W, 0.4, c - 0.4, 4.1, col('#e9d3a4'), 3.0); roofline(k, b, base, T + 0.3);
};

// ---------- the cream house of the 1920s beside the Casa Lamaignere: stone miradors that stand on the ground, long iron balconies ----------
function ornate(k, b, base) {
  const G = 5.4, f = 3.75, n = 5, T = G + n * f, C = col('#efe6d0', 1.2), ST = col('#d9cbb0', 1.14), o = { frame: WHITE, shutter: col('#cfc8b6'), rise: 0.25 }, [W, F] = start(k, b, base, G, ST, T, C), L = W.L, at = W.at;
  // edges of the outline: 0 the side street, 2..4 the left mirador, 5 the middle, 6..8 the right one
  const sideU = spread(0.8, at[1] - 0.6, 3.2), midU = spread(at[5] + 0.7, at[6] - 0.7, 2.75), bay = [[at[2], at[5]], [at[6], at[9]]];
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of [...sideU, ...midU]) { const h = F.window(u, 1.2, y + 0.15, y + 2.85, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); frame(W, h, 0.15, 0.07, ST, false); if (!k.lite) W.art('swag', u, y + 3.2, 1.3, 0.38, 0.05, C); }
    for (const [a, c] of bay) { ribbon(W, a + 0.15, c - 0.15, y + 0.95, y + 2.95, 0.72, col('#dcd6c6'), WHITE, r, 0.05); if (!k.lite) W.balustrade(a, c, y + 0.1, 0.12, 0.85, ST, { piers: 0 }); W.profile('trim', a, c, [[0, y + 3.0], [0.16, y + 3.12], [0.16, y + 3.3], [0, y + 3.36]], ST); }
    if (r === 0) { W.profile('trim', at[5], at[6], [[0, y - 0.35], [0.6, y - 0.25], [0.8, y - 0.1], [0.8, y + 0.05], [0, y + 0.05]], ST); W.balustrade(at[5] + 0.1, at[6] - 0.1, y + 0.05, 0.8, 0.95, ST); for (const u of spread(at[5] + 0.2, at[6] - 0.2, 1.6)) W.console(u, 0.3, y - 1.1, y - 0.3, 0.65, ST); } else W.balcony(at[5] + 0.3, at[6] - 0.3, y + 0.1, 0.75, ST, IRON, { brackets: 2.6 });
    for (const u of sideU) W.balcony(u - 0.9, u + 0.9, y + 0.1, 0.6, ST, IRON); }
  F.lay(0, L, [[G, T, 'plaster', C]]); W.profile('trim', 0, L, [[0, G - 0.35], [0.22, G - 0.2], [0.22, G - 0.05], [0, G]], ST); cornice(W, T + 0.45, 0.8, ST); W.balustrade(0, L, T + 0.45, 0, 1.0, ST); urns(W, spread(at[5], at[6], 3.4), T + 1.5, ST); W.box('vertex', at[5] + 0.6, at[6] - 0.6, 4.1, 4.75, 0, 0.12, col('#5a2f22')); roofline(k, b, base, T + 0.4);
}

export const FIRSTLINE_BUILD = { [CREAM]: cream, [LACE]: lace, [DOME]: dome, [ARCHES]: arches, [GALLERY]: gallery, [BAYS]: baysHouse, [GRANITE]: granite, [PLANKS]: planks, [FINS]: fins, [NAVY]: navy, [TAN]: tan, [VALOR]: valor, [RAILS]: rails, [EDIFICIA]: edificia, [LOGGIAS]: loggias, [ROLLERS]: rollers, [BRICK1]: brickTower(false), [BRICK2]: brickTower(true), [ORNATE]: ornate };
