// The north-west side of Doctor Ramón y Cajal, across from the Canalejas park, redrawn by eye after open photos (Đuro Jiří, Panoramax;
// Joanbanjo, Wikimedia Commons; docs/report-real-look.md): Casa Alberola with its round tower and copper dome, the old cream house, the houses of the 1970s.
// Trees hide the ground floors on the photos, so most of them are a guess; backs and party walls are plain.
import { pairs } from '../geo.js';
import { Wall, col as tint } from './kit.js';
import { CornerWall, Front, spread, slab, crossing, closeEnds } from './rambla.js';
import { rest, frame, ribbon, bars } from './corners.js';
import { bentHouses, awning, roofline } from './estels.js';
import { tray } from './firstline.js';
import { terraces } from './postiguet.js';

const col = (h, k = 1) => { const c = tint(h, k * 1.15); c.b *= 0.9; return c; };   // these fronts are in the shade most of the day, under a blue sky
const w = (n) => 'way/' + n;
const ALBEROLA = w(269003089), CLINIC = w(269003096), OLD = 'relation/3604218', GLAZED = w(269003095), BANK = w(270523705), WHITE8 = w(270619817), RIBBON = w(270619815), CORNER = w(270619819);
// the corners of the outline each front runs along, left to right from outside; the pitch and the height of the shops
const PLAN = { [CLINIC]: [[4, 3], 3.6, 3.4], [OLD]: [[10, 9], 4, 3.6], [GLAZED]: [[5, 4], 4, 3.4], [BANK]: [[4, 3, 2, 1], 4.2, 3.1], [WHITE8]: [[0, 3], 4.2, 3.2], [RIBBON]: [[4, 3], 4, 3.4], [CORNER]: [[1, 0], 4.6, 3.3] };
const NOSHOPS = new Set([ALBEROLA, OLD]), { fronts, start, bays } = bentHouses(PLAN);
export const CAJAL_IDS = [ALBEROLA, ...Object.keys(PLAN)], CAJAL_FRONTS = { ...fronts, [ALBEROLA]: [[6, 5]] };
export const cajalBays = (b, base, k) => (NOSHOPS.has(b.id) ? [] : bays(b, base, k));
const IRON = col('#25282b'), WHITE = col('#f4f1ea', 1.18), WOOD = col('#8a5533', 1.05), BARK = col('#3b2c26'), PALE = col('#dbd3c2'), ORANGE = col('#e8702a', 1.05), GREENS = col('#0f8a6a');

// ---------- Casa Alberola (1890s): cream stucco, a round tower on the corner with ring balconies, a lantern of arches, a dome of copper scales ----------
function alberola(k, b, base) {
  const p = pairs(b.p), C = col('#ecdcae', 1.17), ST = col('#e4d8bd', 1.17), DK = col('#4a3a30'), o = { frame: WHITE, shutter: col('#dfe0da') }, lev = [5.0, 9.0, 13.5, 18.0, 22.5, 26.5], T = lev[5];
  const X = crossing(p[6], p[5], p[3], p[2]), W = new CornerWall(k, p[6], X, p[2], 0.05, base), F = new Front(W), L = W.L, c = W.mid, R = 2.75, front = [c * 0.32], side = spread(c + R + 0.9, L - 0.5, 2.75), all = [...front, ...side];
  rest(k, b, base, [2, 3, 4, 5], T - 2, C);
  const dress = (S, G, u, wd, tower) => {   // one column of windows, on the walls and round the tower
    const g = G.window(u, wd, 1.95, 4.5, { ...o, seed: u, leaves: null }); frame(S, g, 0.12, 0.05, ST, false); if (!k.lite) S.balustrade(g.u0, g.u1, 1.05, 0.05, 0.85, ST, { piers: 0 });
    const h = G.window(u, wd, 5.35, 8.0, { ...o, rise: 0.25, seed: u + 2, leaves: null }); frame(S, h, 0.14, 0.06, ST, false); S.rail(h.u0 - 0.08, h.u1 + 0.08, 5.35, 0.1, 0.95, IRON, false);
    for (let r = 1; r < 4; r++) { const y = lev[r], q = G.window(u, wd, y + 0.1, y + 2.75, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' }); frame(S, q, 0.17, 0.08, ST, false); if (k.lite) continue; S.profile('trim', q.u0 - 0.35, q.u1 + 0.35, [[0, y + 3.05], [0.12, y + 3.1], [0.24, y + 3.24], [0, y + 3.32]], ST); S.art(r === 3 ? 'crest' : 'swag', u, y + 3.55, wd * 1.1, 0.55, 0.06, ST); if (!tower) S.balcony(u - 0.95, u + 0.95, y + 0.08, 0.7, ST, IRON, { brackets: 1.5 }); }
    const a = G.window(u, wd * 0.8, 23.3, 25.0, { ...o, seed: u, leaves: null }); frame(S, a, 0.12, 0.05, ST, false); S.rail(a.u0, a.u1, 23.3, 0.08, 0.5, IRON, false);
  };
  for (const u of all) dress(W, F, u, 1.15, false);
  F.lay(0, L, [[0, 5.0, 'stone', ST], [5.0, T, 'plaster', C]]); W.rect('stone', 0, L, -5, 0, 0, ST); W.box('stone', 0, L, 0, 0.95, 0, 0.12, ST);
  if (!k.lite) { for (let y = 1.4; y < 4.9; y += 0.5) W.rect('vertex', 0, L, y, y + 0.04, 0.013, col('#b9aa86')); for (const u of [0.35, c - R - 0.25, c + R + 0.35, L - 0.35]) { W.box('plaster', u - 0.3, u + 0.3, 5.0, T - 0.4, 0, 0.1, C); for (let y = 5.6; y < T - 1; y += 0.62) W.rect('vertex', u - 0.3, u + 0.3, y, y + 0.05, 0.113, col('#c2b288')); } }
  const belt = (S, a, d, y, z) => S.profile('trim', a, d, [[0, y - 0.32], [z * 0.5, y - 0.24], [z, y - 0.1], [z, y], [0, y + 0.03]], ST); belt(W, 0, L, 5.0, 0.22); belt(W, 0, L, 22.5, 0.2);
  // dark wooden eaves on both sides of the tower
  for (const [a, d] of [[0, c - R + 0.2], [c + R - 0.2, L]]) { W.box('vertex', a, d, T - 0.35, T, 0, 0.75, DK); W.box('plaster', a, d, T, T + 0.35, -0.5, 0.2, C); if (!k.lite) for (const u of spread(a, d, 0.55)) W.box('vertex', u - 0.06, u + 0.06, T - 0.5, T - 0.35, 0, 0.7, BARK); }
  // the tower
  const m = [0, 1].map((i) => W.n1[i] + W.n2[i]), l = Math.hypot(...m), q = [X[0] - (m[0] / l) * 1.75, X[1] - (m[1] / l) * 1.75], mid = Math.atan2(m[1], m[0]), turret = (r) => new Wall(k, { c: q, r, a0: mid + Math.PI }, base), D = turret(R), E = new Front(D), H = D.L / 2, cols = [-2, -1, 0, 1, 2].map((i) => H + i * R * 0.66);
  for (const u of cols) dress(D, E, u, 1.0, true);
  E.lay(0, D.L, [[0, 5.0, 'stone', ST], [5.0, T, 'plaster', ST]]); D.rect('stone', 0, D.L, -5, 0, 0, ST); D.box('stone', 0, D.L, 0, 0.95, 0, 0.14, ST); belt(D, 0, D.L, 5.0, 0.24); belt(D, 0, D.L, 22.5, 0.22);
  for (let r = 1; r < 4; r++) { const y = lev[r], z = 1.0 - r * 0.06, S = turret(R + z); k.revolve('trim', q[0], q[1], base, [[R, y - 0.45], [R + z * 0.5, y - 0.3], [R + z, y - 0.15], [R + z, y + 0.08], [R, y + 0.1]], 28, ST); S.rail(0, S.L, y + 0.08, -0.06, 1.0, IRON, false); if (!k.lite) for (const u of cols) for (const s of [-0.85, 0.85]) D.console(u + s * 0.75, 0.26, y - 1.2, y - 0.3, 0.75, ST); }
  k.revolve('trim', q[0], q[1], base, [[R, T - 0.9], [R + 0.15, T - 0.75], [R + 0.2, T - 0.5], [R + 0.6, T - 0.2], [R + 0.65, T + 0.1], [0.1, T + 0.12]], 28, ST); if (!k.lite) for (let i = 0; i < 40; i++) { const u = (i / 40) * D.L; D.box('trim', u - 0.07, u + 0.07, T - 0.5, T - 0.3, 0, 0.36, ST); }
  { const S = turret(R + 0.55); S.rail(0, S.L, T + 0.1, 0, 1.0, IRON, false); }
  // the lantern: a ring of arches between slim columns
  const r1 = 2.15, y0 = T + 0.1, y1 = y0 + 4.1, N = turret(r1), G = new Front(N), n = 12, du = N.L / n;
  for (let i = 0; i < n; i++) { const h = G.window(du * (i + 0.5), du - 0.34, y0 + 0.35, y0 + 3.0, { ...o, rise: (du - 0.34) / 2, seed: i, leaves: null, d: 0.2 }); N.arch('trim', h, 0.13, 0.08, ST); if (!k.lite) { const v = N.P(du * i, 0, 0.05); k.revolve('trim', v[0], v[2], base, [[0.17, y0], [0.17, y0 + 0.3], [0.11, y0 + 0.4], [0.1, y0 + 2.1], [0.18, y0 + 2.3], [0.18, y0 + 2.4]], 8, ST); N.art('medal', du * i, y0 + 3.1, 0.34, 0.34, 0.03, ST); } }
  G.lay(0, N.L, [[y0, y1, 'plaster', ST]]); k.revolve('trim', q[0], q[1], base, [[r1, y1 - 0.6], [r1 + 0.12, y1 - 0.4], [r1 + 0.4, y1 - 0.15], [r1 + 0.42, y1 + 0.05], [0.1, y1 + 0.07]], 28, ST); if (!k.lite) for (let i = 0; i < 24; i++) { const u = (i / 24) * N.L; N.box('trim', u - 0.09, u + 0.09, y1 - 0.55, y1 - 0.15, 0, 0.3, ST); }
  // the dome, its cage and the mast
  const r2 = 2.1, z0 = y1 + 0.75, dome = [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.45].map((t) => [Math.cos(t) * r2, z0 + Math.sin(t) * 2.7]); k.revolve('vertex', q[0], q[1], base, [[r2, y1], [r2, z0]], 24, col('#33302f')); k.revolve('lm', q[0], q[1], base, dome, 24, col('#ef9a68', 1.5), { region: [0, 0, 0.5, 0.5], around: 3, smooth: true });
  k.revolve('vertex', q[0], q[1], base, [[0.42, z0 + 2.6], [0.45, z0 + 2.85], [0.2, z0 + 3.05], [0.05, z0 + 3.2], [0.035, z0 + 6.1], [0, z0 + 6.15]], 10, col('#3a3634'));
  if (!k.lite) { for (const [r, y] of [[r1 + 0.4, y1 + 0.35], [r1 + 0.42, y1 + 0.95]]) k.revolve('vertex', q[0], q[1], base, [[r, y], [r + 0.05, y], [r + 0.05, y + 0.05], [r, y + 0.05], [r, y]], 28, IRON); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, P = (r, y) => [q[0] + Math.cos(a) * r, base + y, q[1] + Math.sin(a) * r], t = [-Math.sin(a) * 0.03, Math.cos(a) * 0.03], pts = [[r1 + 0.42, y1], [r1 + 0.42, y1 + 0.95], [r1 + 0.25, y1 + 1.7], [r1 - 0.25, y1 + 2.4]]; for (let j = 1; j < pts.length; j++) { const A = P(...pts[j - 1]), B = P(...pts[j]); k.plate('vertex', [[A[0] - t[0], A[1], A[2] - t[1]], [A[0] + t[0], A[1], A[2] + t[1]], [B[0] + t[0], B[1], B[2] + t[1]], [B[0] - t[0], B[1], B[2] - t[1]]], IRON); } } }
  roofline(k, b, base, T + 0.05);
}

// ---------- the old cream house: tall windows under carved crests, short iron balconies, a rusticated ground floor ----------
function old(k, b, base) {
  const C = col('#e9e2cd', 1.17), ST = col('#dccb9c', 1.16), o = { frame: BARK, shutter: col('#6a4c3a') }, p = pairs(b.p), W = new Wall(k, { a: p[10], b: p[9] }, base), F = new Front(W), L = W.L, lev = [4.9, 9.0, 13.1, 17.2], T = 20.4, us = spread(0.4, L - 0.4, 3.1); rest(k, b, base, [9], T, C);
  us.forEach((u, i) => { const door = i === Math.floor(us.length / 2), h = F.window(u, door ? 1.7 : 1.25, door ? 0.05 : 1.5, 4.0, { ...o, seed: i, leaves: door ? 'closed' : null }); frame(W, h, 0.2, 0.08, ST, false); if (!door && !k.lite) W.balustrade(h.u0, h.u1, 0.75, 0.05, 0.75, ST, { piers: 0 });
    for (let r = 0; r < 3; r++) { const y = lev[r], q = F.window(u, 1.2, y + 0.1, y + 2.85, { ...o, seed: r * 3 + i, leaves: (r + i) % 4 === 1 ? 'closed' : null }); frame(W, q, 0.16, 0.06, ST, false); W.balcony(u - 1.05, u + 1.05, y + 0.08, 0.65, ST, IRON, { brackets: 1.6 }); if (!k.lite) { W.profile('trim', u - 0.95, u + 0.95, [[0, y + 3.1], [0.12, y + 3.15], [0.22, y + 3.28], [0, y + 3.35]], ST); W.art('crest', u, y + 3.55, 1.0, 0.5, 0.08, ST); for (const s of [-0.8, 0.8]) W.console(u + s, 0.18, y + 2.6, y + 3.15, 0.18, ST); } }
    const a = F.window(u, 0.95, 18.0, 19.5, { ...o, seed: i + 7, leaves: null }); frame(W, a, 0.1, 0.04, ST, false); W.rail(a.u0, a.u1, 18.0, 0.07, 0.5, IRON, false); });
  F.lay(0, L, [[0, 4.9, 'stone', ST], [4.9, T, 'plaster', C]]); W.rect('stone', 0, L, -5, 0, 0, ST); W.box('stone', 0, L, 0, 0.7, 0, 0.1, ST); if (!k.lite) for (let y = 1.1; y < 4.6; y += 0.52) W.rect('vertex', 0, L, y, y + 0.05, 0.013, col('#a8977a'));
  for (const y of [4.9, 17.2]) W.profile('trim', 0, L, [[0, y - 0.35], [0.14, y - 0.25], [0.26, y - 0.1], [0.26, y], [0, y + 0.03]], ST); W.box('vertex', 0, L, T - 0.25, T + 0.05, 0, 0.9, col('#4a382c')); if (!k.lite) for (const u of spread(0, L, 0.6)) W.box('vertex', u - 0.07, u + 0.07, T - 0.42, T - 0.25, 0, 0.8, BARK); roofline(k, b, base, T + 0.1);
}

// ---------- cream house over the clinic: bands of marble, dark rails, wooden ceilings, green awnings ----------
function clinic(k, b, base) {
  const M = col('#e6d8c4', 1.17), [W, T, L] = terraces(k, b, base, { G: 7.0, n: 11, wall: col('#7d6a58', 1.05), band: M, z: 1.5, h: 0.9, cols: 1, cut: 0.35, open: 2, awn: [GREENS], iron: IRON, bar: IRON, blind: col('#a08f7c'), side: M, ground: col('#8d8478'), soffit: WOOD, top: 1.4, seed: 4 }, start);
  for (const u of [0.22, L - 0.22]) W.box('plaster', u - 0.22, u + 0.22, 6.6, T + 1.4, 0, 0.5, M); W.box('plaster', 0, L, T + 1.2, T + 1.55, -0.3, 1.5, M);
  W.box('plaster', 0, L, 3.6, 4.5, 0, 0.55, col('#cfc6b6', 1.1)); W.box('vertex', L * 0.5, L - 0.5, 4.5, 5.2, 0, 0.6, col('#1c5fb0')); ribbon(W, 0.4, L - 0.4, 4.6, 6.5, 1.3, PALE, IRON, 2, 0.04);
}

// ---------- pinkish house: a stack of steel terraces with orange awnings, a plain strip with roller blinds, a stack of deep loggias ----------
function glazedHouse(k, b, base) {
  const G = 4.6, f = 2.95, n = 11, T = G + n * f, C = col('#ead9c6', 1.16), o = { frame: PALE, shutter: col('#e4dccb') }, [W, F] = start(k, b, base, G, col('#3c3936'), T + 1, col('#dcc3a6', 1.12)), L = W.L, s = [[0.2, L * 0.36], [L * 0.62, L - 0.2]], z = 1.35;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [a, c] of s) F.window((a + c) / 2, c - a - 0.4, y + 0.08, y + 2.45, { ...o, frame: IRON, d: 0.9, seed: r + a, leaves: null }); spread(L * 0.38, L * 0.6, 2.6).forEach((u, i) => F.window(u, 1.6, y + 0.85, y + 2.35, { ...o, seed: r + i, leaves: (r * 3 + i) % 4 ? 'closed' : null })); }
  F.lay(0, L, [[G, T + 1, 'plaster', C]]); if (!k.lite) for (let r = 1; r < n; r++) W.rect('vertex', L * 0.36, L * 0.62, G + r * f, G + r * f + 0.05, 0.012, col('#bfae99'));
  s.forEach(([a, c], q) => { for (let r = 0; r < n; r++) { const y = G + r * f, V = W.shift(z), v = (r * 5 + q * 3) % 7; W.box('plaster', a, c, y - 0.28, y + 0.1, 0, z, WHITE); if (q) W.rail(a, c, y + 0.1, z - 0.05, 0.95, IRON); else { V.rect('vertex', a, c, y + 0.1, y + 0.85, -0.05, col('#c3cbca')); V.box('vertex', a, c, y + 0.85, y + 0.93, -0.08, 0, IRON); if (!k.lite) for (const u of [a, (a + c) / 2, c]) W.box('vertex', u - 0.05, u + 0.05, y, y + f - 0.28, z - 0.1, z, PALE); if (v < 3) ribbon(V, a + 0.05, c - 0.05, y + 0.93, y + f - 0.28, 1.2, PALE, WHITE, r, -0.06); }
    if (v > 2) awning(W, a, c, y + f - 0.32, v === 5 ? col('#e08a62') : ORANGE, z + 0.35); } });
  slab(W, 0, L, T + 0.1, 0.9, 0.3, WHITE, 'plaster'); roofline(k, b, base, T + 0.7);
}

// ---------- the corner of the bank: two storeys of pale stone, long cream terraces round the chamfer with a red-brown rail ----------
function bank(k, b, base) {
  const G = 7.4, f = 2.95, n = 10, T = G + n * f, ST = col('#ddd0b8', 1.15), C = col('#ece1cc', 1.17), BR = col('#8a6a52', 1.08), RED = col('#8f4632'), o = { frame: WHITE, shutter: PALE }, [W, F] = start(k, b, base, 3.6, ST, T + 1, C), L = W.L, z = 1.35, V = W.shift(z), e = 0.25, aw = [ORANGE, col('#5c4a3e'), col('#d9cdb4')];
  for (const [a, d] of [[0.8, W.at[1] - 0.8], [W.at[2] + 0.6, L - 0.8]]) spread(a, d, 6.4).forEach((u, i) => F.window(u, Math.min(4.6, d - a - 0.6), 4.7, 6.5, { frame: IRON, shutter: BARK, seed: i, leaves: null }));
  for (let r = 0; r < n; r++) { const y = G + r * f; for (let i = 1; i < W.at.length; i++) { const a = W.at[i - 1] + 0.25, d = W.at[i] - 0.25; spread(a, d, 3.0).forEach((u, q) => F.window(u, Math.min(2.5, d - a - 0.3), y + 0.08, y + 2.4, { ...o, seed: r * 5 + q + i, leaves: (r * 3 + q) % 6 ? null : 'closed' })); } }
  F.lay(0, L, [[3.6, G, 'stone', ST], [G, T + 1, 'plaster', BR]]); W.box('vertex', 0.2, L - 0.2, 3.35, 3.85, 0, 0.12, col('#17191c'));
  for (let r = 0; r <= n; r++) { const y = G + r * f, h = r === n ? 0.35 : 0.55; V.rect('plaster', e, L - e, y - 0.26, y + h, 0, C); W.flat('plaster', e, L - e, y - 0.26, 0, z, -1, r ? WOOD : C); W.flat('plaster', e, L - e, y + 0.02, 0, z, 1, C); closeEnds(V, e, L - e, y - 0.26, y + h, z, 'plaster', C); if (r === n) continue; V.box('vertex', e, L - e, y + 0.82, y + 0.92, -0.08, -0.01, RED); if (k.lite) continue; for (const u of spread(e, L - e, 1.6)) V.rect('vertex', u - 0.02, u + 0.02, y + h, y + 0.82, -0.04, RED);
    for (let i = 1; i < W.at.length; i++) spread(W.at[i - 1] + 0.7, W.at[i] - 0.7, 5).forEach((u, q, l) => { const d = Math.min(2.4, (W.at[i] - W.at[i - 1] - 1.4) / l.length / 2), v = (r * 5 + q * 3 + i * 2) % 7; if (v < 2) ribbon(V, u - d, u + d, y + 0.92, y + f - 0.26, 1.2, PALE, WHITE, r + q, -0.12); else if (v < 5) awning(W, u - d, u + d, y + f - 0.3, aw[(r + q) % 3], z + 0.3); }); }
  // the wooden porch of the entrance on the avenue
  { const u = L - 4.2; W.box('vertex', u - 1.7, u + 1.7, 2.9, 3.3, 0, 1.7, col('#6d3b26')); for (const s of [-1.6, 1.6]) W.box('vertex', u + s - 0.08, u + s + 0.08, 0, 2.9, 1.5, 1.66, col('#6d3b26')); }
  roofline(k, b, base, T + 0.6);
}

// ---------- the white house: white balconies that step sideways from floor to floor, wooden ceilings, a dark porch ----------
function white8(k, b, base) {
  const G = 5.6, f = 2.95, n = 7, T = G + n * f, o = { frame: BARK, shutter: col('#cfc7b8') }, [W, F] = start(k, b, base, G, WHITE, T + 1, WHITE), L = W.L, cols = 3, cw = L / cols, z = 1.4;
  for (let r = 0; r < n; r++) for (const u of spread(0.3, L - 0.3, 3.0)) F.window(u, 2.1, G + r * f + 0.08, G + r * f + 2.4, { ...o, seed: r * 3 + u, leaves: (r + Math.round(u)) % 4 ? null : 'closed' });
  F.lay(0, L, [[G, T + 1, 'plaster', WHITE]]);
  for (let r = 0; r <= n; r++) for (let q = 0; q < cols; q++) { const y = G + r * f, d = (r % 2 ? 0.55 : -0.05), a = Math.max(0.05, q * cw + 0.25 + d), c = Math.min(L - 0.05, (q + 1) * cw - 0.45 + d), hi = a + (c - a) * 0.55; tray(W, a, c, y, z, r === n ? 0.3 : 0.55, WHITE); W.flat('vertex', a, c, y - 0.31, 0, z - 0.1, -1, WOOD); if (r === n) continue; W.box('plaster', a, hi, y + 0.5, y + 1.0, z - 0.14, z, WHITE); if (!k.lite) W.rail(hi, c, y + 0.55, z - 0.06, 0.45, IRON, false); if ((r * 2 + q) % 5 === 0) ribbon(W.shift(z), a + 0.1, c - 0.1, y + 1.0, y + f - 0.3, 1.2, PALE, WHITE, r + q, -0.1); }
  W.box('vertex', L * 0.42, L * 0.62, 0.02, 3.6, 0, 0.05, col('#1d1b1a')); W.box('plaster', L * 0.4, L * 0.64, 3.6, 4.1, 0, 1.3, WHITE); W.flat('vertex', L * 0.4, L * 0.64, 3.59, 0, 1.3, -1, WOOD); ribbon(W, 0.5, L * 0.38, 4.2, 5.2, 1.4, PALE, IRON, 1, 0.04); roofline(k, b, base, T + 0.7);
}

// ---------- the long house: slanted cream bands, dark glass, orange awnings ----------
const ribbonHouse = (k, b, base) => { const [W, , L] = terraces(k, b, base, { G: 5.0, n: 11, wall: col('#7a5a48', 1.05), band: col('#e7cdb2', 1.17), z: 1.35, h: 0.8, cols: 3, cut: 0.3, gap: 0.15, open: 3, awn: [ORANGE, col('#e58d62')], bar: IRON, blind: col('#8d8a84'), side: col('#e2c8ac', 1.12), ground: col('#2c2b2d'), soffit: col('#9a5a3e'), seed: 1 }, start); W.box('vertex', 0.4, L * 0.6, 3.5, 4.4, 0, 0.14, col('#17181b')); };

// ---------- the corner house: rounded peach bands over brown brick, an orange ground floor with a red metal corner ----------
function cornerHouse(k, b, base) {
  const G = 4.8, f = 2.95, n = 11, T = G + n * f, P = col('#eec9a8', 1.17), BK = col('#8a6552', 1.06), OR = col('#d9834a', 1.1), RD = col('#7a2f36', 1.05), o = { frame: PALE, shutter: col('#dccfb4') }, [W, F] = start(k, b, base, G, OR, T + 1, BK), L = W.L, z = 1.15, a = 1.6;
  for (let r = 0; r < n; r++) spread(a, L - 0.3, 2.6).forEach((u, q) => { const door = (q + (r % 3)) % 3 === 0; F.window(u, door ? 2.1 : 1.35, G + r * f + (door ? 0.1 : 0.85), G + r * f + 2.45, { ...o, d: door ? 0.7 : 0.28, seed: r * 3 + q, leaves: (r * 5 + q * 2) % 7 < 2 ? 'closed' : null }); });
  F.lay(0, L, [[G, T + 1, 'plaster', BK]]);
  const e = pairs(b.p), S = new Wall(k, { a: e[2], b: e[1] }, base);
  for (let r = 0; r <= n; r++) { const y = G + r * f, h = r === n ? 0.5 : 0.8, V = W.shift(z), pts = [[-0.05, z * 0.45], [0.9, z * 0.85], [2.0, z], [L * 0.55, z], [L * 0.62, z * 0.8], [L - 0.05, z * 0.8]];
    for (let i = 1; i < pts.length; i++) { const [u0, z0] = pts[i - 1], [u1, z1] = pts[i], A = W.P(u0, 0, z0), B = W.P(u1, 0, z1), Q = new Wall(k, { a: [A[0], A[2]], b: [B[0], B[2]] }, base), U = [W.P(u0, y, 0), W.P(u1, y, 0), W.P(u1, y, z1), W.P(u0, y, z0)]; Q.rect('plaster', 0, Q.L, y - 0.28, y + h, 0, P); k.plate('plaster', U.map((v) => [v[0], v[1] - 0.28, v[2]]), P.clone().multiplyScalar(0.68), undefined, false); k.plate('plaster', U, P); }
    S.box('plaster', S.L - 1.3, S.L, y - 0.28, y + h, 0, z * 0.45, P); if (r === n) continue; bars(V, 2.2, L * 0.5, y + 0.55, -0.02, BARK, 2); const v = (r * 5) % 7; if (v < 4) ribbon(V, L * 0.18, L * 0.42, y + h, y + f - 0.28, 1.2, PALE, WHITE, r, -0.15); if (v > 2) ribbon(V, L * 0.66, L - 0.4, y + h, y + f - 0.28, 1.2, PALE, WHITE, r + 3, -0.4); }
  for (const Q of [[W, 0, 2.6], [S, 0, S.L]]) { Q[0].box('vertex', Q[1], Q[2], 0, 4.1, 0, 0.14, RD); if (!k.lite) for (let y = 0.5; y < 4; y += 0.45) Q[0].rect('vertex', Q[1], Q[2], y, y + 0.05, 0.15, col('#5a2028')); } W.box('vertex', 3.0, 6.4, 1.6, 3.2, 0, 0.07, col('#c2417a')); roofline(k, b, base, T + 0.7);
}

export const CAJAL_BUILD = { [ALBEROLA]: alberola, [OLD]: old, [CLINIC]: clinic, [GLAZED]: glazedHouse, [BANK]: bank, [WHITE8]: white8, [RIBBON]: ribbonHouse, [CORNER]: cornerHouse };
