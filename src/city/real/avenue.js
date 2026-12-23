// Plaza de Calvo Sotelo, the top of the Rambla and the tower of Los Representantes, redrawn by eye after open photos
// (docs/report-real-look.md): Calvo Sotelo 11, 12, 13 and the house beside them, the old Galerías Preciados, Alfonso el Sabio 1.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { CornerWall, Front, hole, spread, crossing, shop, closeEnds, slab } from './rambla.js';
import { flat, out, rest, frame, ribbon, bars } from './corners.js';
import { RIBS, NAME2, tiled } from './civic.js';

const CS11 = 'way/268628138', CS12 = 'way/268628134', CS13 = 'way/268628136', CS14 = 'way/268628133', STORE = 'way/20929398', SABIO = 'way/264931106', TOWER = 'way/265832868';
export const AVENUE_IDS = [CS11, CS12, CS13, CS14, STORE, SABIO, TOWER];
export const AVENUE_FRONTS = { [CS11]: [[1, 0], [2, 1]], [CS12]: [[3, 2], [1, 0]], [CS13]: [[3, 2], [4, 3], [1, 0]], [CS14]: [[2, 1], [3, 2]], [STORE]: [[5, 4], [7, 6]], [SABIO]: [[6, 5], [8, 7], [4, 3]], [TOWER]: [[0, 21]] };
const IRON = col('#23272a'), DARK = col('#191a1b');

// ---------- Calvo Sotelo 11: a sand-coloured block, white balconies with awnings, a concrete pergola on the roof ----------
function sotelo11(k, b, base) {
  const W = col('#f0dfbf', 1.16), IN = col('#ecc9ab', 1.14), WH = col('#f1efe8', 1.15), o = { frame: col('#eceae4'), shutter: col('#c9b8a0') }, B = 7.0, f = 2.95, n = 9, T = B + n * f, STR = [col('#a08a70'), col('#e6e2d8'), col('#b79a78')];
  // [wall, groups of balcony doors, balconies]
  const face = (S, groups, seed) => {
    const F = new Front(S), L = S.L; for (let i = 0; i < n; i++) { const y = B + i * f; for (const [u0, u1, m] of groups) spread(u0 + 0.1, u1 - 0.1, (u1 - u0) / m).forEach((u, j) => F.window(u, 1.2, y + 0.08, y + 2.2, { ...o, seed: i * 5 + j + seed })); }
    spread(0.6, L - 0.6, 4.1).forEach((u, i) => { shop(k, F, u, 2.7, 3.3, i + seed); F.window(u, 2.4, 4.7, 6.0, { ...o, frame: col('#8b8d8e'), seed: i }); }); F.lay(0, L, [[0, B, 'plaster', W], [B, T, 'plaster', groups.length ? IN : W], [T, T + 0.9, 'plaster', W]]); S.rect('stone', 0, L, -5, 0, 0, W);
    // plain piers between the groups
    let a = 0; for (const [u0, u1] of [...groups, [L, L]]) { if (u0 - a > 0.05) S.box('plaster', a, u0, B, T, 0, 0.3, W); a = u1; } S.box('plaster', 0, L, T - 0.1, T + 0.9, 0, 0.3, W); S.box('plaster', 0, L, B - 0.25, B, 0, 0.3, W);
    for (const [u0, u1] of groups) for (let i = 0; i < n; i++) { const y = B + i * f, m = u0 + (u1 - u0) * 0.45; for (const [x0, x1, z] of [[u0, m, 1.35], [m, u1, 1.1]]) { slab(S, x0, x1, y + 0.06, z, 0.24, WH); if (k.lite) { S.rect('vertex', x0, x1, y + 0.1, y + 0.8, z - 0.05, col('#c3beb4')); continue; } S.rail(x0 + 0.05, x1 - 0.05, y + 0.06, z - 0.05, 0.92, WH); const q = (i * 5 + seed + (x0 > u0 ? 2 : 0)) % 8; if (q < 2) S.rect('cloth2', x0 + 0.1, x1 - 0.1, y + 1.0, y + 2.7, z - 0.03, STR[q]); else if (q < 5) for (let u = x0 + 0.1; u < x1 - 0.2; u += 0.36) S.rect('cloth2', u, u + 0.34, y + 2.42, y + 2.7, z + 0.02, STR[Math.round(u / 0.36) % 2]); } }
  };
  const S = flat(k, b, base, 1, 0), V = flat(k, b, base, 2, 1); face(S, [[0.6, S.L * 0.67]], 0); face(V, [[1.0, V.L * 0.42], [V.L * 0.5, V.L - 2.4]], 3);
  for (const [i, j] of [[3, 2], [4, 3]]) { const Q = flat(k, b, base, i, j), F = new Front(Q); spread(0.4, Q.L - 0.4, 2.8).forEach((u, m) => { shop(k, F, u, 1.7, 3.2, m); for (let r = 0; r < n; r++) F.window(u, 1.3, B + r * f + 0.9, B + r * f + 2.2, { ...o, seed: r + m, leaves: (r + m) % 3 ? null : 'closed' }); }); F.lay(0, Q.L, [[0, B, 'plaster', W], [B, T + 0.9, 'plaster', W]]); Q.rect('stone', 0, Q.L, -5, 0, 0, W); }
  for (const Q of [S, V]) { const e = Q === S ? Q.L * 0.67 : Q.L; Q.box('plaster', 0, e, T + 2.2, T + 2.45, -0.6, 0.35, W); if (!k.lite) for (const u of spread(0, e, 2)) Q.box('plaster', u - 0.12, u + 0.12, T + 0.9, T + 2.2, -0.3, 0, W); }
  { const q = (u, z) => { const v = S.P(u, 0, z); return [v[0], v[2]]; }, r = [q(5, -3), q(10.5, -3), q(10.5, -9), q(5, -9)]; for (let i = 0; i < 4; i++) { const Q = new Wall(k, { a: r[i], b: r[(i + 1) % 4] }, base); Q.rect('plaster', 0, Q.L, T, T + 4, 0, W); } k.polygon('stone', r, base + T + 4, col('#bfb39c')); }
  rest(k, b, base, [0, 1, 2, 3], T + 0.9, W); k.polygon('stone', pairs(b.p), base + T + 0.5, col('#bfb39c'));
}

// ---------- Calvo Sotelo 12: painted ashlar, iron balconies, a cream glazed tower under a round pediment ----------
function sotelo12(k, b, base) {
  const W = col('#ddc290', 1.1), J = col('#a98f62'), CR = col('#f0e5cc', 1.14), o = { frame: col('#e9e7e0'), shutter: col('#8d7461') }, B = 5.0, f = 3.3, n = 4, T = B + n * f, S = flat(k, b, base, 3, 2), L = S.L, F = new Front(S), us = spread(5.5, L - 0.3, 2.75);
  for (const [i, u] of [2.6, ...spread(5.6, L - 0.4, 3.6)].entries()) shop(k, F, u, i ? 2.7 : 3.2, 3.5, i); for (let i = 0; i < n; i++) us.forEach((u, j) => { const y = B + i * f, h = F.window(u, 1.15, y + 0.1, y + 2.45, { ...o, seed: i * 4 + j }); if (k.lite) return; S.rect('slats', h.u0, h.u1, h.y1 - (i ? 0.45 : 1.0), h.y1, -0.05, i ? o.shutter : col('#2b2d30')); if (!i) S.box('cloth2', h.u0 - 0.1, h.u1 + 0.1, h.y1 - 0.7, h.y1 + 0.1, 0, 0.5, col('#2b2d30')); });
  F.lay(0, L, [[0, B, 'stone', CR], [B, T, 'plaster', W]]); S.rect('stone', 0, L, -5, 0, 0, CR);
  if (!k.lite) for (let y = B + 0.1, r = 0; y < T - 0.6; y += 0.47, r++) { const row = Math.floor((y - B) / f), q = y - B - row * f, cuts = [5.2, ...(q < 2.5 ? us.flatMap((u) => [u - 0.6, u + 0.6]) : []), L]; for (let i = 0; i < cuts.length; i += 2) { S.rect('vertex', cuts[i], cuts[i + 1], y, y + 0.035, 0.006, J); for (let u = cuts[i] + (r % 2 ? 0.25 : 0.7); u < cuts[i + 1]; u += 0.95) S.rect('vertex', u, u + 0.03, y, y + 0.47, 0.006, J); } }
  for (let i = 1; i < n; i++) for (const u of us) S.balcony(u - 1.15, u + 1.15, B + i * f + 0.08, 0.85, CR, IRON); slab(S, 5.1, L, B + 0.08, 1.3, 0.75, CR); S.balustrade(5.1, L, B + 0.08, 1.25, 0.95, CR);
  S.box('trim', 0, L, T - 0.75, T - 0.6, 0, 0.1, CR); if (!k.lite) for (const u of us) S.art('swag', u, T - 0.32, 1.8, 0.4, 0.06, CR); S.profile('trim', 0, L, [[0, T - 0.1], [0.35, T + 0.05], [0.4, T + 0.25], [0, T + 0.3]], CR); S.box('plaster', 0, L, T + 0.25, T + 0.8, -0.3, 0, W);
  // the tower: a flat face between two canted ones
  { const D = 1.35, H = T + 0.6, q = (u, z) => { const v = S.P(u, 0, z); return [v[0], v[2]]; }, pts = [q(0.35, 0), q(1.25, D), q(4.05, D), q(4.95, 0)], y0 = B - 0.5;
    for (let s = 0; s < 3; s++) { const V = new Wall(k, { a: pts[s], b: pts[s + 1], seed: s }, base), G = new Front(V), c = V.L / 2, w = s === 1 ? 1.75 : 0.6; for (let i = 0; i < n; i++) { const y = B + i * f, h = G.window(c, w, y + 0.65, y + 2.65, { frame: col('#dfe3e2'), shutter: DARK, rise: i === n - 1 && s === 1 ? 0.35 : 0, leaves: i ? null : 'closed', seed: i + s, d: 0.16 }); if (k.lite) continue; V.box('trim', h.u0 - 0.15, h.u1 + 0.15, y + 0.5, y + 0.62, 0, 0.1, CR); if (i) { V.rect('trim', h.u0, h.u1, y - 0.35, y + 0.25, 0.04, CR.clone().multiplyScalar(0.9)); if (s === 1) for (let u = h.u0 + 0.15; u < h.u1 - 0.2; u += 0.26) V.rect('vertex', u, u + 0.09, y - 0.2, y + 0.1, 0.05, J); } for (let u = h.u0 + 0.28; u < h.u1 - 0.1; u += 0.28) V.rect('vertex', u - 0.015, u + 0.015, h.y1 - 0.75, h.y1, -0.09, col('#dfe3e2')); }
      G.lay(0, V.L, [[y0, H, 'plaster', CR]]); if (!k.lite) for (const u of [0.12, V.L - 0.12]) V.box('trim', u - 0.12, u + 0.12, B + 0.4, H - 0.3, 0, 0.1, CR); V.profile('trim', 0, V.L, [[0, H - 0.3], [0.2, H - 0.1], [0.2, H], [0, H + 0.05]], CR); V.profile('trim', 0, V.L, [[0, B - 0.1], [0.15, B], [0.15, B + 0.3], [0, B + 0.4]], CR); }
    k.polygon('trim', pts, base + H, CR); S.flat('trim', 0.35, 4.95, y0, 0, D, -1, CR); const m = k.lite ? 5 : 12, N = [S.n[0], 0, S.n[1]], Y = (t) => H + 1.35 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); for (let i = 0; i < m; i++) { const a = i / m, c = (i + 1) / m, ua = 1.0 + 3.3 * a, uc = 1.0 + 3.3 * c; k.quad('trim', [S.P(ua, H, D), S.P(uc, H, D), S.P(uc, Y(c), D), S.P(ua, Y(a), D)], [N, N, N, N], [0, 0, 1, 0, 1, 0.3, 0, 0.3], CR); const U = [0, 1, 0]; k.quad('trim', [S.P(ua, Y(a) + 0.1, D + 0.12), S.P(uc, Y(c) + 0.1, D + 0.12), S.P(uc, Y(c) + 0.1, -0.6), S.P(ua, Y(a) + 0.1, -0.6)], [U, U, U, U], [0, 0, 1, 0, 1, 1, 0, 1], CR); k.quad('trim', [S.P(ua, Y(a) - 0.14, D + 0.12), S.P(uc, Y(c) - 0.14, D + 0.12), S.P(uc, Y(c) + 0.1, D + 0.12), S.P(ua, Y(a) + 0.1, D + 0.12)], [N, N, N, N], [0, 0, 1, 0, 1, 0.1, 0, 0.1], col('#d8c190', 1.1)); } S.art('crest', 2.65, H + 1.5, 1.7, 0.7, D + 0.16, col('#d8c190', 1.1)); }
  rest(k, b, base, [2], T + 0.3, W); k.polygon('stone', pairs(b.p), base + T + 0.3, col('#bfae8e'));
}

// ---------- Calvo Sotelo 13: ochre between white fluted strips, a bay in the middle ----------
function sotelo13(k, b, base) {
  const W = col('#d6b26f', 1.08), CR = col('#f2ede0', 1.15), o = { frame: col('#efeeea'), shutter: col('#a07d68') }, B = 4.4, f = 3.12, n = 4, A = B + n * f, T = A + 3.2;
  const face = (S, a, c, m, bay = false) => { const F = new Front(S), w = (c - a) / m; for (let j = 0; j < m; j++) { const u = a + (j + 0.5) * w; for (let i = 0; i < n + 1; i++) { const y = B + i * f + (i === n ? 0.2 : 0), h = F.window(u, Math.min(1.25, w - 0.65), y + 0.75, y + 2.35, { ...o, seed: i * 3 + j, leaves: (i * 2 + j) % 5 === 1 ? 'closed' : null, d: 0.2 }); if (!k.lite && i < n) bars(S, h.u0, h.u1, h.y0 - 0.2, 0.06, col('#efeeea'), 2); if (!k.lite && i === n) frame(S, h, 0.12, 0.05, CR); } }
    F.lay(a, c, [[B, T, 'plaster', W]]); for (let j = 0; j <= m; j++) { const u = a + j * w, x0 = Math.max(a, u - 0.24), x1 = Math.min(c, u + 0.24); if (k.lite) { S.rect('trim', x0, x1, B, A - 0.2, 0.03, CR); continue; } for (let q = 0; q < 3; q++) S.box('trim', x0 + ((x1 - x0) * q) / 3 + 0.02, x0 + ((x1 - x0) * (q + 1)) / 3 - 0.02, B + 0.1, A - 0.15, 0, 0.1, CR); }
    S.box('trim', a, c, A - 0.2, A + 0.1, 0, 0.14, CR); S.profile('trim', a, c, [[0, T - 0.6], [0.12, T - 0.5], [0.12, T - 0.2], [0.45, T], [0.45, T + 0.2], [0, T + 0.25]], CR); S.box('trim', a, c, B - 0.35, B + 0.1, 0, 0.3, CR); if (!bay) S.box('plaster', a, c, T + 0.2, T + 0.75, -0.3, 0, CR); };
  const low = (S) => { const F = new Front(S); spread(0.3, S.L - 0.3, 3.7).forEach((u, i) => shop(k, F, u, 2.7, 3.4, i)); F.lay(0, S.L, [[0, B, 'stone', CR]]); S.rect('stone', 0, S.L, -5, 0, 0, CR); };
  const S1 = flat(k, b, base, 4, 3), S2 = flat(k, b, base, 3, 2), N = flat(k, b, base, 1, 0); low(S1); low(S2); low(N); face(S1, 0, S1.L, 4); face(S2, 0, S2.L, 6); face(N, 0, N.L, 13);
  { const V = out(S2, 1.0); face(V, 0.3, 5.7, 3, true); closeEnds(V, 0.3, 5.7, B, T + 0.2, 1.0, 'plaster', W); V.flat('plaster', 0.3, 5.7, B - 0.3, -1, 0.3, -1, CR); V.flat('plaster', 0.3, 5.7, T + 0.2, -1, 0, 1, CR); }
  rest(k, b, base, [0, 2, 3], T + 0.2, W); k.polygon('stone', pairs(b.p), base + T + 0.2, col('#b9a67f'));
}

// ---------- the house at the corner of the Montañeta: white bands of windows, a stack of round balconies (only its edge is in the photo) ----------
function sotelo14(k, b, base) {
  const W = col('#e6dfcf', 1.12), BL = col('#8f7a68'), BAR = col('#4c4a47'), B = 4.6, f = 3.0, n = 8, T = B + n * f;
  for (const [i, j] of [[3, 2], [2, 1], [1, 0]]) { const S = flat(k, b, base, i, j), F = new Front(S), L = S.L, a = i === 3 ? 2.1 : 0.4; spread(0.4, L - 0.4, 3.8).forEach((u, q) => shop(k, F, u, 2.8, 3.5, q + i)); F.lay(0, L, [[0, B, 'stone', col('#b9b2a6', 1.1)]]); S.rect('stone', 0, L, -5, 0, 0, col('#b9b2a6')); const V = out(S, 0.5); for (let r = 0; r < n; r++) { const y = B + r * f; V.rect('plaster', a, L, y, y + 1.15, 0, W); V.rect('plaster', a, L, y + 2.5, y + f, 0, W); V.flat('plaster', a, L, y + 1.15, -0.15, 0, 1, W); ribbon(V, a, L, y + 1.15, y + 2.5, 1.3, BL, BAR, r + i, -0.14); } closeEnds(V, a, L, B, T, 0.5, 'plaster', W); V.flat('plaster', a, L, B, -0.5, 0, -1, W); if (a > 1) S.rect('plaster', 0, a, B, T, 0, W); V.box('plaster', a, L, T - 0.1, T + 0.8, -0.4, 0, W); }
  { const S = flat(k, b, base, 3, 2), v = S.P(1.1, 0, 0.35); for (let r = 0; r < n; r++) { const y = B + r * f; k.revolve('plaster', v[0], v[2], base, [[0.05, y - 0.15], [0.95, y - 0.12], [1.02, y], [1.02, y + 1.0], [0.92, y + 1.0], [0.92, y + 0.05], [0.02, y + 0.05]], k.lite ? 8 : 18, W, { smooth: true }); S.rect('vertex', 0.4, 1.8, y + 0.1, y + 2.3, 0.02, col('#3b4247')); } }
  rest(k, b, base, [0, 1, 2], T, W); k.polygon('stone', pairs(b.p), base + T + 0.1, col('#bdb5a6'));
}

// ---------- the old Galerías Preciados, now El Corte Inglés: sand panels, white bands, long windows bending round the corner ----------
const STORE_WALL = (k, b, base) => { const p = pairs(b.p); return new CornerWall(k, p[7], crossing(p[7], p[6], p[5], p[4]), p[4], 7.2, base); };
// the same wall for the curtain of lights at Christmas (src/city/xmas)
export const storeWall = (city, H) => { const b = city.buildings.find((q) => q.id === STORE); if (!b) return null; const W = STORE_WALL({ lite: true }, b, 0), y = [0, 0.25, 0.5, 0.75, 1].map((t) => { const p = W.P(W.L * t, 0, 1); return H(p[0], p[2]); }).sort((a, c) => a - c); W.base = y[1]; return W; };
function galerias(k, b, base) {
  const W = STORE_WALL(k, b, base), L = W.L, SAND = col('#f1e2cc', 1.24), WH = col('#f1efe9', 1.16), RIB = col('#a8a69c', 1.15), STEEL = col('#ffffff', 2.7), GL = col('#33424b'), G = 3.6, CAN = 6.2, TOP = 22.4, D = 1.5, g0 = W.c0 - 17, g1 = W.c1 + 19, V = W.shift(D);
  // shop windows under a ribbed canopy
  const F = new Front(W); spread(0.5, L - 0.5, 5.4).forEach((u, i) => shop(k, F, u, 4.5, G - 0.2, i)); F.lay(0, L, [[0, G, 'stone', col('#8f8a82', 1.1)]]); W.rect('stone', 0, L, -5, 0, 0, col('#8f8a82')); { const C = W.shift(3.0); tiled(C, RIBS, 0, L, G - 0.1, CAN, 0, 8, 4, STEEL); C.flat('vertex', 0, L, G - 0.1, -3.0, 0, -1, col('#77756f')); C.flat('vertex', 0, L, CAN, -3.0, 0, 1, col('#8b897f')); closeEnds(C, 0, L, G - 0.1, CAN, 3.0, 'vertex', RIB); }
  const line = (S, a, c, y) => S.box('plaster', a, c, y, y + 0.42, 0, 0.12, WH), panels = (S, a, c, y0, y1) => { S.rect('stone', a, c, y0, y1, 0, SAND); if (!k.lite) for (const u of spread(a, c, 1.9)) S.rect('vertex', u, u + 0.03, y0, y1, 0.008, SAND.clone().multiplyScalar(0.62)); };
  // the wings
  for (const [a, c] of [[0, g0], [g1, L]]) { panels(W, a, c, G, TOP); for (const y of [8.1, 9.0, 12.3, 13.2, 16.6, 17.5]) line(W, a, c, y); }
  // the corner body with its two runs of windows
  for (const [y0, y1] of [[CAN - 0.4, 11.3], [12.9, 17.2], [20.0, 21.2]]) panels(V, g0, g1, y0, y1); for (const y of [8.1, 13.2, 16.6]) line(V, g0, g1, y); for (const [y0, y1, p] of [[11.3, 12.9, 1.5], [17.2, 20.0, 1.2], [21.2, TOP, 1.5]]) { V.rect('vertex', g0, g1, y0, y1, -0.3, GL); if (k.lite) continue; for (const u of spread(g0, g1, p)) { V.rect('vertex', u - 0.04, u + 0.04, y0, y1, -0.24, col('#d5d6d2')); const q = Math.round(u * 7) % 5; if (q < 2 && y0 > 17 && y0 < 18) V.rect('slats', u + 0.05, u + p - 0.05, y0 + (q ? 1.2 : 0.3), y1, -0.26, col('#c9c6bb')); } V.flat('plaster', g0, g1, y0, -0.3, 0, 1, WH); V.flat('plaster', g0, g1, y1, -0.3, 0, -1, SAND); }
  closeEnds(V, g0, g1, CAN, TOP, D, 'stone', SAND);
  // the ribbed crown, wider than the walls
  { const C = W.shift(D + 0.5); tiled(C, RIBS, 0, L, TOP, TOP + 3.0, 0, 8, 4, STEEL); C.flat('vertex', 0, L, TOP, -(D + 0.5), 0, -1, RIB); C.flat('vertex', 0, L, TOP + 3.0, -(D + 0.5), 0, 1, RIB); closeEnds(C, 0, L, TOP, TOP + 3.0, D + 0.5, 'vertex', RIB); for (const u of [g0 - 9, g1 + 9]) { C.box('vertex', u - 6.2, u + 6.2, TOP + 0.25, TOP + 2.75, 0, 0.12, col('#3a3532')); C.image('civic', u - 6, u + 6, TOP + 0.35, TOP + 2.65, 0.14, NAME2); } }
  // the other streets: the same panels, plain
  const p = pairs(b.p), n = p.length; for (let q = 0; q < n; q++) { if ([4, 5, 6].includes(q)) continue; const S = flat(k, b, base, (q + 1) % n, q); S.rect('stone', 0, S.L, -5, TOP + 1.5, 0, SAND); if (!((b.e.charCodeAt(q) - 48) & 1)) { for (const y of [8.1, 12.3, 16.6]) line(S, 0, S.L, y); const H = new Front(S); if (S.L > 9 && !k.lite) for (const u of spread(1, S.L - 1, 7)) S.rect('slats', u - 1.8, u + 1.8, 0, 3.3, 0.02, col('#8d8f8f')); } } k.polygon('stone', p, base + TOP + 1.4, col('#a9a498'));
}

// ---------- Alfonso el Sabio 1 (1969): fourteen storeys of brown-framed panes in a cream grid, glass walls at both ends ----------
function sabio(k, b, base) {
  const CR = col('#efdfbd', 1.14), BR = col('#4a3527'), BL = col('#d8cdb2', 1.08), GR = col('#57483c', 1.05), OR = col('#d8652a', 1.05), B = 8.8, f = 2.94, n = 14, T = B + n * f, D = 0.9;
  const low = (S, u0 = 0, u1 = S.L) => { const F = new Front(S); spread(u0 + 0.2, u1 - 0.2, 3.4).forEach((u, i) => shop(k, F, u, 2.6, 3.4, i, BR)); F.lay(u0, u1, [[0, 4.4, 'stone', GR], [4.4, B, 'stone', col('#8d7a66', 1.1)]]); S.rect('stone', u0, u1, -5, 0, 0, GR); S.box('stone', u0, u1, 6.0, B - 0.05, 0, D - 0.1, col('#8a7360', 1.05)); S.box('trim', u0, u1, 6.0, 6.2, 0, D, col('#b59f82')); const m = Math.max(1, Math.round((u1 - u0) / 0.8)), w = (u1 - u0) / m; if (k.lite) S.rect('vertex', u0, u1, 6.7, 8.2, D - 0.08, col('#7f8b90')); else for (let i = 0; i < m; i++) { const c = u0 + (i + 0.5) * w, q = i % 4; S.image('room', c - 0.24, c + 0.24, 6.7, 8.2, D - 0.08, [q / 4 + 0.004, 0.504, (q + 1) / 4 - 0.004, 0.996]); for (const s of [-1, 1]) for (const [y, h] of [[6.7, 0.2], [8.0, 0.2]]) S.rect('vertex', c + s * 0.24 - 0.09, c + s * 0.24 + 0.09, y, y + h, D - 0.07, col('#a08a6c')); } };
  // Rambla: eight columns of panes, deep cream reveals between them
  { const S = flat(k, b, base, 6, 5), L = S.L, m = 8, w = L / m; low(S); S.rect('trim', 0, L, B - 0.05, T, 0.15, CR); for (let r = 0; r <= n; r++) S.box('trim', 0, L, B + r * f - 0.13, B + r * f + 0.13, 0.15, D - 0.1, CR); for (let c = 0; c < m; c++) { const u0 = c * w + 0.5, u1 = (c + 1) * w - 0.5; if (k.lite) { S.rect('vertex', u0, u1, B, T, D, col('#8f8471')); continue; } for (const u of [u0, u1]) S.box('vertex', u - 0.07, u + 0.07, B, T, 0.15, D + 0.1, BR); for (let r = 0; r < n; r++) ribbon(S, u0 + 0.07, u1 - 0.07, B + r * f + 0.13, B + (r + 1) * f - 0.13, 0.8, BL, BR, r * 3 + c, D); } if (k.lite) for (let r = 0; r < n; r++) S.rect('vertex', 0, L, B + r * f - 0.13, B + r * f + 0.13, D + 0.03, CR); for (const u of [0.06, L - 0.06]) S.box('trim', u - 0.06, u + 0.06, B, T, 0, D, CR); S.flat('trim', 0, L, B - 0.05, 0, D, -1, CR); }
  // the glass ends: a white strip under every row of panes
  for (const [i, j] of [[7, 6], [8, 7], [5, 4], [4, 3], [3, 2]]) { const S = flat(k, b, base, i, j), L = S.L, V = out(S, D); low(S); for (let r = 0; r < n; r++) { const y = B + r * f; V.rect('trim', 0, L, y - 0.05, y + 0.12, 0.02, CR); V.rect('trim', 0, L, y + 0.12, y + 0.95, 0, col('#eef0ec', 1.12)); ribbon(V, 0, L, y + 0.95, y + f - 0.05, 1.05, BL, BR, r * 2 + i, 0); if (!k.lite) { const m = Math.max(1, Math.round(L / 1.05)); for (let q = 0; q <= m; q++) V.rect('vertex', Math.max(0, (q * L) / m - 0.05), Math.min(L, (q * L) / m + 0.05), y - 0.05, y + 0.95, 0.03, BR); } } V.flat('trim', 0, L, B - 0.05, -D, 0, -1, CR); closeEnds(V, 0, L, B, T, D, 'trim', CR); }
  // orange bank front at the north corner, the overhanging roof
  { const S = flat(k, b, base, 4, 3); S.box('vertex', 0.1, S.L - 0.1, 3.4, 4.3, 0, 0.12, OR); }
  { const p = pairs(b.p), c = [0, 1].map((i) => p.reduce((a, q) => a + q[i], 0) / p.length), g = p.map((q) => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]), s = (d + 1.9) / d; return [c[0] + (q[0] - c[0]) * s, c[1] + (q[1] - c[1]) * s]; }), ROOF = col('#b98d6c', 1.05), m = p.length; k.polygon('plaster', g, base + T + 0.75, ROOF); for (let q = 0; q < m; q++) { const S = new Wall(k, { a: g[(q + 1) % m], b: g[q] }, base); if (S.L > 0.3) { S.rect('plaster', 0, S.L, T + 0.2, T + 0.75, 0, ROOF); S.flat('plaster', 0, S.L, T + 0.2, -2.2, 0, -1, ROOF); } } }
  rest(k, b, base, [2, 3, 4, 5, 6, 7], T + 0.2, col('#d9c9a8'));
}

// ---------- Torre de los Representantes (1963, Miguel López): twenty-three storeys of white balconies over a yellow base ----------
function representantes(k, b, base) {
  const WH = col('#f6f2ea', 1.22), YE = col('#ecd49a', 1.12), OC = col('#e6bf85', 1.12), LAT = col('#8f745c'), BE = col('#eadcc2', 1.12), BL = col('#c9bda9'), BAR = col('#e6e4dd'), G = 4.2, B = 8.6, f = 2.92, n = 23, T = B + n * f, D = 12.5, p = pairs(b.p), N = p.length;
  // the base along every street
  for (let q = 0; q < N; q++) { const S = flat(k, b, base, (q + 1) % N, q), L = S.L, F = new Front(S); if (L > 2.5) spread(0.2, L - 0.2, 3.9).forEach((u, i) => shop(k, F, u, Math.min(3.0, L - 1), 3.5, i + q)); F.lay(0, L, [[0, G, 'stone', col('#4c4a48', 1.1)]]); S.rect('stone', 0, L, -5, 0, 0, col('#4c4a48')); S.rect('plaster', 0, L, G, 5.5, 0, YE); S.rect('plaster', 0, L, 7.4, B, 0, YE); ribbon(S, 0, L, 5.5, 7.4, 1.3, col('#d9d4c6'), BAR, q); }
  k.polygon('stone', p, base + B - 0.1, col('#b8a988'));
  const S = flat(k, b, base, 0, 21), L = S.L, at = (u, z) => { const v = S.P(u, 0, z); return [v[0], v[2]]; }, wall = (a, c) => new Wall(k, { a, b: c }, base), END = [wall(at(0, -D), at(0, 0.6)), wall(at(L, 0.6), at(L, -D))], V = out(S, 0.6), R = wall(at(L, -D), at(0, -D));
  // balcony storeys: a leaning parapet, panes behind it, an open loggia here and there
  const row = (Q, a, c, y, seed) => { Q.rect('plaster', a, c, y, y + 1.12, 0, WH); Q.flat('plaster', a, c, y + 1.12, -0.75, 0, 1, WH); Q.flat('plaster', a, c, y, -1.6, 0, -1, OC); const m = Math.max(1, Math.round((c - a) / 5.8)), w = (c - a) / m; for (let i = 0; i < m; i++) { const u = a + i * w, open = (i * 5 + seed * 3) % 7 < 2, z = open ? -1.5 : -0.75; if (open && !k.lite) { Q.rect('plaster', u, u + w, y + 1.1, y + f, z, OC); Q.window({ u0: u + 0.7, u1: u + w - 1.6, y0: y + 0.3, y1: y + 2.4, d: -z + -0.03 }, { frame: BAR, shutter: BL, seed: i + seed }); for (const [x, s] of [[u, 1], [u + w, -1]]) Q.side('plaster', x, y + 1.1, y + f, z, -0.75, s, OC); } else ribbon(Q, u, u + w, y + 1.12, y + f, 1.45, open ? OC : BL, BAR, i + seed, z); } };
  for (let i = 0; i < n; i++) { const y = B + i * f; row(V, 0, L, y, i); if (!k.lite) for (let u = 1.2; u < L; u += 1.45) V.rect('vertex', u, u + 0.025, y, y + 1.12, 0.006, col('#b9b3a4')); row(END[0], END[0].L - 6.2, END[0].L, y, i + 2); row(END[1], 0, 6.2, y, i + 4); }
  for (const [i, Q] of END.entries()) { const E = Q.L, a = i ? 6.2 : 0, c = i ? E : E - 6.2, l0 = i ? a : c - 3.0, l1 = i ? a + 3.0 : c; Q.side('plaster', i ? a : c, B, T, -1.6, 0, i ? -1 : 1, BE); Q.rect('plaster', a, c, B - 0.1, T, 0, BE); Q.rect('plaster', l0, l1, B, T - 1.5, 0.02, LAT); if (!k.lite) for (let r = 0; r < n; r++) { const y = B + r * f; Q.rect('plaster', l0, l1, y - 0.1, y + 0.12, 0.03, BE); for (let u = l0 + 0.15; u < l1 - 0.1; u += 0.3) Q.rect('vertex', u, u + 0.1, y + 0.12, y + f - 0.1, 0.03, BE); for (let v = 0.45; v < f - 0.2; v += 0.4) Q.rect('vertex', l0, l1, y + v, y + v + 0.09, 0.032, BE); Q.rect('vertex', l0 + 0.5, l0 + 1.5, y + 1.0, y + 2.2, 0.05, col('#4f565a')); Q.rect('vertex', l0 + 0.5, l0 + 1.5, y + 1.6, y + 2.2, 0.055, col('#dcd8cd')); } }
  // the back: lattice screens and small windows
  R.rect('plaster', 0, R.L, B - 0.1, T, 0, BE); for (let c = 0; c < 6; c++) { const u = (c + 0.25) * (R.L / 6); R.rect('plaster', u, u + 3.6, B, T - 1, 0.02, LAT); if (!k.lite) for (let r = 0; r < n; r++) { const y = B + r * f; R.rect('vertex', u, u + 3.6, y - 0.1, y + 0.2, 0.03, BE); R.rect('vertex', u + 4.3, u + 5.5, y + 0.9, y + 2.1, 0.02, col('#4a5257')); } }
  for (const Q of [V, END[0], END[1], R]) Q.rect('plaster', 0, Q.L, T, T + 0.9, 0, WH); k.polygon('stone', [at(0, 0.6), at(L, 0.6), at(L, -D), at(0, -D)], base + T + 0.6, col('#bdb09a')); if (!k.lite) for (let u = 0.4; u < L; u += 1.7) V.box('vertex', u - 0.05, u + 0.05, T + 0.9, T + 2.1, -0.05, 0.25, col('#9c3f33'));
}

export const AVENUE_BUILD = { [CS11]: sotelo11, [CS12]: sotelo12, [CS13]: sotelo13, [CS14]: sotelo14, [STORE]: galerias, [SABIO]: sabio, [TOWER]: representantes };
// signs of the real shops: over the shop windows of the walls that have them
export function avenueBays(b, base, k) {
  const res = [], put = (W, u, h, w = 2.4) => { const n = W.N(u), q = W.P(u, 0, 0.06); res.push({ x: q[0], z: q[2], y: base, nx: n[0], nz: n[2], dx: n[2], dz: -n[0], w, h, key: `av|${b.id}|${res.length}` }); }, all = (i, j, a, pitch, h) => { const S = flat(k, b, base, i, j); for (const u of spread(a, S.L - a, pitch)) put(S, u, h); };
  if (b.id === CS11) { all(1, 0, 0.6, 4.1, 3.35); all(2, 1, 0.6, 4.1, 3.35); } if (b.id === CS14) { all(3, 2, 0.4, 3.8, 3.55); all(2, 1, 0.4, 3.8, 3.55); } if (b.id === SABIO) for (const [i, j] of [[4, 3], [6, 5], [8, 7]]) all(i, j, 0.2, 3.4, 3.4); if (b.id === TOWER) all(0, 21, 0.2, 3.9, 3.55);
  if (b.id === STORE) { const W = STORE_WALL(k, b, base); for (const u of spread(0.5, W.L - 0.5, 5.4)) put(W, u, 3.4, 3.4); } return res;
}
