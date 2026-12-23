// Six more houses redrawn by eye after open photos (docs/report-real-look.md): Casa de las Brujas (Doctor Gadea), the former Hotel Carlton
// (Rambla and Explanada), Hostal Les Monges Palace, Casa Lamaignere (Explanada), San Fernando 15 and Miguel Soler 12.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { CornerWall, Front, hole, spread, crossing, shop, slab } from './rambla.js';
import { flat, out, rest, frame } from './corners.js';

const BRU = 'way/22780079', CAR = 'way/53270808', MON = 'way/269125014', LAM = 'relation/21057400', SF15 = 'relation/21063191', MIG = 'way/265435393';
export const BRUJAS_IDS = [BRU, CAR, MON, LAM, SF15, MIG];
export const BRUJAS_FRONTS = { [BRU]: [[5, 4], [6, 5], [14, 13], [15, 14]], [CAR]: [[7, 6], [10, 9], [2, 1]], [MON]: [[0, 6], [1, 0]], [LAM]: [[16, 10], [0, 18], [18, 17]], [SF15]: [[5, 4], [2, 1]], [MIG]: [[4, 3], [5, 4]] };
const IRON = col('#25282b'), DARK = col('#1b1c1e'), WHITE = col('#f6f2e8', 1.18), WOOD = col('#4a3222'), TILE = col('#a8694a', 1.1);
const roofline = (k, b, base, y, c = col('#bfae94')) => k.polygon('stone', pairs(b.p), base + y, c);
const door = (k, F, u, w, y1, c, rise = 0) => { const h = F.open(hole(u, w, 0, y1, rise, 0.35)); F.W.rect('wood', h.u0, h.u1, 0, y1 - (k.lite ? rise * 0.4 : 0), k.lite ? 0.03 : -0.33, c); return h; };

// ---------- Casa de las Brujas: pale green stucco lace, two towers with steep scaled roofs and urns ----------
function brujas(k, b, base) {
  const WA = col('#f3e8da', 1.16), GR = col('#cfd6b0', 1.14), ST = col('#cdbda8', 1.08), RF = col('#a9a3a6', 1.12), o = { frame: col('#5a2f28'), shutter: col('#5a2f28'), leaves: null }, G = 4.5, M = 8.1, T = 11.4;
  const lace = (S, h) => { if (k.lite) return; frame(S, h, 0.16, 0.08, GR, false); S.art('crest', (h.u0 + h.u1) / 2, h.y1 + 0.32, h.u1 - h.u0 + 0.7, 0.62, 0.12, GR); };
  for (const [i, j] of [[5, 4], [6, 5], [14, 13], [15, 14]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = L < 6 ? spread(0.3, L - 0.6, 1.7) : spread(0.9, L - 0.6, 3.1);
    us.forEach((u, q) => { const h = F.window(u, 1.15, 1.1, 3.6, { ...o, seed: q }); frame(S, h, 0.16, 0.08, GR); if (!k.lite) for (const x of spread(h.u0, h.u1, 0.17)) S.rect('vertex', x - 0.015, x + 0.015, h.y0, h.y1, -0.06, IRON); for (const [r, y] of [[1, G + 0.3], [2, M + 0.15]]) { lace(S, F.window(u, 1.05, y, y + 2.4, { ...o, seed: q * 3 + r })); if (L > 6) S.balcony(u - 0.85, u + 0.85, y - 0.02, 0.6, GR, IRON); } }); if (L < 6) for (const y of [G + 0.28, M + 0.13]) S.balcony(0.1, L - 0.3, y, 0.7, GR, IRON);
    F.lay(0, L, [[0, 0.8, 'stone', ST], [0.8, G, 'plaster', GR], [G, M, 'plaster', WA], [M, T, 'plaster', WA]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.box('trim', 0, L, G - 0.15, G + 0.08, 0, 0.14, GR); for (const u of [0.3, L - 0.3]) S.pilaster(u, 0.5, G, T - 0.2, 0.12, GR);
    slab(S, -0.2, L + 0.2, T + 0.18, 0.95, 0.16, WOOD, 'wood'); if (!k.lite) for (const u of spread(0, L, 0.6)) S.box('wood', u - 0.05, u + 0.05, T - 0.2, T, 0, 0.85, WOOD); S.strip('tile', 0, L, T + 0.2, 1.0, T + 1.2, -3.2, 0.97, 0.24, TILE);
  }
  // the towers: front from a to c, square, n of storeys with a bowed bay of oval windows
  const tower = (a, c, D, H, R) => {
    const F0 = new Wall(k, { a, b: c }, base), w = F0.L, at = (u, d) => { const q = F0.P(u, 0, d); return [q[0], q[2]]; }, Q = [at(0, 0), at(w, 0), at(w, -D), at(0, -D)];
    for (let i = 0; i < 4; i++) {
      const S = new Wall(k, { a: Q[i], b: Q[(i + 1) % 4], seed: i }, base), L = S.L, m = L / 2, F = new Front(S);
      if (i === 0) { const d = door(k, F, m, 1.9, 3.4, col('#5a2f28'), 0.8); if (!k.lite) S.arch('trim', d, 0.25, 0.12, GR); for (const s of [-1, 1]) F.window(m + s * 1.9, 0.6, 1.2, 3.2, { ...o, rise: 0.3, seed: s }); }
      for (const [u, ww, e] of [[m, 1.35, 0.67], [m - 1.45, 0.72, 0.36], [m + 1.45, 0.72, 0.36]]) if (i !== 2) { const h = F.window(u, ww, H - 3.0, H - 1.0, { ...o, rise: e, seed: u + i }); if (!k.lite) S.arch('trim', h, 0.14, 0.09, GR); if (i && k.lite) break; }
      F.lay(0, L, [[0, G, 'plaster', GR], [G, H, 'plaster', WA]]); S.rect('stone', 0, L, -5, 0, 0.02, ST); for (const u of [0.28, L - 0.28]) { S.box('trim', u - 0.28, u + 0.28, 0, H - 0.6, 0, 0.1, GR); if (!k.lite) S.art('crest', u, H - 0.95, 0.75, 0.6, 0.2, GR); } for (const y of [G, H - 3.4]) S.box('trim', 0, L, y - 0.15, y + 0.1, 0, 0.16, GR);
      S.profile('trim', -0.1, L + 0.1, [[0, H - 0.55], [0.12, H - 0.5], [0.35, H - 0.15], [0.45, H], [0, H + 0.05]], GR); if (!k.lite) for (const u of spread(0.4, L - 0.4, 1.3)) S.art('medal', u, H - 0.68, 0.42, 0.42, 0.06, GR);
      if (i === 0) { const V = out(S, 0.85), E = new Front(V), u0 = 0.75, u1 = L - 0.75, mm = V.L / 2; for (const y of [G + 0.7, M - 0.05]) for (const [u, ww, e] of [[mm, 1.3, 0.65], [mm - 1.35, 0.7, 0.35], [mm + 1.35, 0.7, 0.35]]) { const h = E.window(u, ww, y, y + 2.3, { ...o, rise: e, seed: u + y }); if (!k.lite) V.arch('trim', h, 0.13, 0.07, GR); if (!k.lite) V.rail(h.u0, h.u1, y, 0.1, 0.7, IRON, false); } E.lay(u0, u1, [[G - 0.3, H - 3.6, 'plaster', GR]]); V.side('plaster', u0, G - 0.3, H - 3.6, -0.85, 0, -1, GR); V.side('plaster', u1, G - 0.3, H - 3.6, -0.85, 0, 1, GR); V.flat('trim', u0, u1, H - 3.6, -0.85, 0, 1, GR); V.flat('trim', u0, u1, G - 0.3, -0.85, 0, -1, GR); V.box('trim', u0 - 0.1, u1 + 0.1, H - 3.75, H - 3.5, -0.1, 0.12, GR); if (!k.lite) for (const s of [-1, 1]) V.console(mm + s * 1.5, 0.3, G - 1.2, G - 0.3, -0.05, GR); }
    }
    const e = (u, d, y) => { const q = F0.P(u, y, d); return q; }, tip = e(w / 2, -D / 2, H + R), E = [e(-0.35, 0.35, H + 0.04), e(w + 0.35, 0.35, H + 0.04), e(w + 0.35, -D - 0.35, H + 0.04), e(-0.35, -D - 0.35, H + 0.04)];
    for (let i = 0; i < 4; i++) k.plate('lm', [E[i], E[(i + 1) % 4], tip, tip], RF, [0.01, 0.01, 0.49, 0.01, 0.25, 0.49, 0.25, 0.49]);
    k.revolve('trim', tip[0], tip[2], base + H + R - 0.75, [[0.38, 0], [0.42, 0.2], [0.2, 0.35], [0.22, 0.6], [0.5, 1.0], [0.55, 1.2], [0.35, 1.45], [0.4, 1.55], [0.12, 1.8], [0.12, 2.0], [0.02, 2.2]], k.lite ? 6 : 12, WHITE);
  };
  tower([-143.9, 396.5], [-140.7, 401.9], 6.2, 15.2, 5.6); const p = pairs(b.p); tower(p[3], p[2], 5.2, 14.0, 4.6);
  rest(k, b, base, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], T, WA); roofline(k, b, base, T + 1.1, TILE);
}

// ---------- the former Hotel Carlton: white, two rounded corners of green tile behind curved balconies ----------
const carlton = (k, b, base) => { const p = pairs(b.p), C1 = crossing(p[10], p[9], p[7], p[6]), C2 = crossing(p[7], p[6], p[2], p[1]), m = [(C1[0] + C2[0]) / 2, (C1[1] + C2[1]) / 2]; return [new CornerWall(k, p[10], C1, m, 4.4, base), new CornerWall(k, m, C2, p[1], 4.4, base)]; };
function carltonHotel(k, b, base) {
  const WH = col('#f4f0e2', 1.2), ST = col('#e3dac8', 1.12), GR = col('#2f5242', 0.95), o = { frame: col('#f0efe9'), shutter: col('#e6e1d4') }, B = 7.3, f = 3.0, n = 8, T = B + n * f;
  carlton(k, b, base).forEach((W, s) => {
    const L = W.L, F = new Front(W), a = W.c0 - 0.9, c = W.c1 + 0.9, us = [...spread(s ? 0 : 0.5, a, s ? 3.0 : 3.3), ...spread(c, L - (s ? 0.5 : 0), s ? 3.3 : 3.0)], V = W.shift(-1.05), E = new Front(V);
    for (const u of us) { for (const [y0, y1] of [[0.9, 2.9], [3.9, 6.3]]) { const h = F.window(u, 2.0, y0, y1, { ...o, leaves: null, seed: u + y0 }); frame(W, h, 0.14, 0.05, ST); } for (let r = 0; r < n; r++) { const y = B + r * f, h = F.window(u, 1.55, y + 0.9, y + 2.35, { ...o, seed: r * 3 + u, leaves: (r * 5 + Math.round(u)) % 4 ? 'closed' : null }); frame(W, h, 0.1, 0.06, ST); } }
    F.lay(0, a, [[0, 3.4, 'stone', ST], [3.4, B, 'stone', ST], [B, T, 'plaster', WH]]); F.lay(c, L, [[0, 3.4, 'stone', ST], [3.4, B, 'stone', ST], [B, T, 'plaster', WH]]); W.rect('stone', 0, L, -5, 0, 0, ST);
    // the corner: tall glass below, green tiles and white balconies above
    for (const u of spread(a, c, 2.3)) { const h = F.open(hole(u, 1.7, 0, 6.3, 0, 0.35)); W.rect('vertex', h.u0, h.u1, 0, 6.3, k.lite ? 0.03 : -0.33, col('#27343b')); if (!k.lite) W.box('trim', h.u0, h.u1, 3.1, 3.6, -0.33, -0.1, ST); } F.lay(a, c, [[0, B, 'stone', ST]]);
    for (let r = 0; r < n; r++) { const y = B + r * f; for (const u of spread(a + 0.4, c - 0.4, 2.3)) E.window(u, 1.35, y + 0.05, y + 2.2, { ...o, seed: r + u, leaves: (r + Math.round(u)) % 4 ? 'closed' : null, d: 0.12 }); slab(V, a, c, y, 1.35, 0.42, WH, 'plaster'); W.rail(a, c, y, 0.24, 0.9, WHITE, false); W.rect('plaster', a, c, y + f - 0.62, y + f - 0.4, 0, WH); }
    E.lay(a, c, [[B, T, 'vertex', GR]]); W.side('plaster', a, B, T, -1.05, 0, 1, WH); W.side('plaster', c, B, T, -1.05, 0, -1, WH); if (!k.lite) for (let r = 1; r <= n; r++) for (const [x0, x1] of [[0, a], [c, L]]) W.rect('vertex', x0, x1, B + r * f, B + r * f + 0.03, 0.008, col('#c9c3b2'));
    slab(W, 0, L, B, 0.12, 0.25, WH, 'plaster'); slab(W, 0, L, T, 0.3, 0.3, WH, 'plaster'); W.shift(-1.4).rect('plaster', 0, L, T, T + 1.7, 0, col('#dcd6c6')); { const R = W.shift(-1.4); slab(R, 0, L, T + 2.0, 2.0, 0.3, WH, 'plaster'); }
  });
  rest(k, b, base, [1, 2, 3, 4, 5, 6, 7, 8, 9], T, WH); roofline(k, b, base, T + 1.75);
}

// ---------- Hostal Les Monges Palace: green render, white surrounds with yellow tile, a deep patterned eave ----------
function monges(k, b, base) {
  const GN = col('#a9bfa0', 1.12), YE = col('#d2ab52', 1.05), ST = col('#dcc39a', 1.1), o = { frame: col('#f0efe8'), shutter: col('#cfcabd'), leaves: null }, G = 4.2, f = 3.55, T = G + 2 * f;
  for (const [i, j] of [[1, 0], [0, 6], [2, 1]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), a = i === 0 ? 1.6 : 0.5, c = i === 1 ? L - 1.6 : L - 0.5, us = spread(a, c, i === 0 ? 2.9 : 2.7);
    us.forEach((u, q) => { if (i === 0 && q === 0) door(k, F, u, 1.5, 3.5, col('#5b2f1c')); else { const h = F.window(u, 1.15, 0.8, 3.1, { ...o, seed: q }); if (!k.lite) for (const x of spread(h.u0, h.u1, 0.19)) S.rect('vertex', x - 0.015, x + 0.015, h.y0, h.y1, -0.05, IRON); }
      for (let r = 0; r < 3; r++) { const y = r ? G + (r - 1) * f : 0, hy = r ? y + 2.5 : 3.1; if (r) { F.window(u, 1.1, y + 0.05, hy, { ...o, seed: q * 3 + r }); S.balcony(u - 0.95, u + 0.95, y, 0.6, ST, IRON); } if (!k.lite) { for (const s of [-1, 1]) S.box('trim', u + s * 0.7 - 0.13, u + s * 0.7 + 0.13, r ? y : 0.7, hy + 0.62, 0, 0.06, WHITE); S.rect('vertex', u - 0.57, u + 0.57, hy + 0.2, hy + 0.58, 0.02, YE); S.box('trim', u - 0.57, u + 0.57, hy, hy + 0.2, 0, 0.05, WHITE); S.box('trim', u - 0.9, u + 0.9, hy + 0.6, hy + 0.72, 0, 0.1, WHITE); } } });
    F.lay(0, L, [[0, G, 'plaster', GN], [G, T, 'plaster', GN]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.box('stone', 0, L, 0, 0.6, 0, 0.08, ST); for (const y of [G, G + f]) S.box('trim', 0, L, y - 0.32, y - 0.08, 0, 0.12, ST);
    if (i !== 2) { const u = i ? L - 0.45 : 0.45; S.box('stone', u - 0.45, u + 0.45, 0, G - 0.3, 0, 0.1, ST); S.box('trim', u - 0.42, u + 0.42, G - 0.1, T, 0, 0.08, WHITE); }
    slab(S, i ? 0 : -1, i === 1 ? L + 1 : L, T + 0.25, 1.15, 0.2, col('#9a5c48'), 'wood'); S.flat('vertex', 0, L, T + 0.03, 0, 1.1, -1, col('#c9b27a')); if (!k.lite) for (const u of spread(0, L, 1.2)) S.box('wood', u - 0.07, u + 0.07, T - 0.15, T + 0.02, 0, 1.0, WOOD); S.strip('tile', 0, L, T + 0.27, 1.2, T + 1.4, -3.4, 0.97, 0.24, TILE);
  }
  rest(k, b, base, [0, 1, 6], T, GN); roofline(k, b, base, T + 1.0, TILE);
}

// ---------- Casa Lamaignere: cream and yellow between white pilasters that rise over the roof, the glazed turret on the corner ----------
const lamCols = (S, i) => i === 16 ? spread(0.5, S.L - 1.6, 3.0) : i === 0 ? spread(1.9, S.L - 0.4, 2.9) : spread(0.5, S.L - 0.5, 3.0);
function lamaignere(k, b, base) {
  const CR = col('#fbf6e8', 1.18), YE = col('#efdca4', 1.12), ST = col('#f0dcc2', 1.2), o = { frame: col('#e6e4de'), shutter: col('#d9cba2') }, G = 5.4, M = 8.2, f = 3.2, n = 6, T = M + n * f;
  for (const [i, j] of [[16, 10], [0, 18], [18, 17]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = lamCols(S, i), mid = i === 16 ? (us.length - 1) >> 1 : -1;
    us.forEach((u, q) => { shop(k, F, u, 2.0, 4.4, q + i); F.window(u, 1.7, G + 0.6, M - 0.6, { ...o, seed: q, leaves: null });
      for (let r = 0; r < n; r++) { const y = M + r * f, top = r === n - 1; F.window(u, 1.35, y + (top ? 0.8 : 0.1), y + 2.4, { ...o, seed: q * 5 + r, leaves: (q * 3 + r * 5) % 5 < 3 ? 'closed' : null }); if (!top) S.rect('plaster', u - 1.0, u - 0.7, y, y + f - 0.3, 0.012, YE), S.rect('plaster', u + 0.7, u + 1.0, y, y + f - 0.3, 0.012, YE); if (!k.lite) S.art('swag', u, y + 2.78, 1.7, 0.55, 0.1, CR); if (r && !top && (q === mid || (q + r) % 2 || r === 1)) S.balcony(u - 1.0, u + 1.0, y, q === mid ? 0.95 : 0.6, CR, IRON); } });
    F.lay(0, L, [[0, G, 'stone', ST], [G, M, 'stone', ST], [M, T, 'plaster', CR]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.balcony(0.3, L - 0.3, M, 0.85, CR, IRON); S.profile('trim', 0, L, [[0, T - f - 0.35], [0.12, T - f - 0.3], [0.4, T - f - 0.05], [0.4, T - f + 0.08], [0, T - f + 0.12]], CR); S.box('trim', 0, L, G - 0.2, G + 0.05, 0, 0.14, CR);
    const e = [us[0] - 1.45, ...us.slice(1).map((u, q) => (u + us[q]) / 2), us[us.length - 1] + 1.45]; for (const u of e) { if (u < 0.2 || u > L - 0.2) continue; S.box('plaster', u - 0.27, u + 0.27, M, T + 1.5, 0, 0.16, CR); if (!k.lite) S.box('trim', u - 0.33, u + 0.33, T + 1.4, T + 1.62, -0.2, 0.22, CR); } S.box('plaster', 0, L, T, T + 1.0, -0.3, 0, CR); S.box('trim', 0, L, T + 0.95, T + 1.1, -0.35, 0.08, CR);
  }
  // the corner under the turret, which the outline of the map leaves out
  const p = pairs(b.p), X = crossing(p[16], p[10], p[18], p[0]); for (const [q, r] of [[p[10], X], [X, p[0]]]) { const S = new Wall(k, { a: q, b: r }, base); S.rect('stone', 0, S.L, -5, M, 0, ST); S.rect('plaster', 0, S.L, M, T + 1, 0, CR); S.box('trim', 0, S.L, G - 0.2, G + 0.05, 0, 0.14, CR); } k.polygon('stone', [p[10], X, p[0]], base + T + 0.2, col('#bfae94'));
  // the turret
  const c = [417.15, 165.95], R = 2.15, N = 12, y0 = G + 1.6, H = T + 2.2, at = (i) => { const t = (i / N) * 2 * Math.PI; return [c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R]; };
  k.revolve('trim', c[0], c[1], base, [[0.2, 4.3], [0.5, 4.7], [0.7, 5.2], [1.5, 6.0], [R + 0.1, y0 - 0.2], [R + 0.1, y0]], k.lite ? 10 : 18, CR);
  for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * 2 * Math.PI, S = new Wall(k, { a: at(i + 1), b: at(i) }, base), L = S.L, F = new Front(S), front = Math.cos(t) * 0.75 + Math.sin(t) * 0.75 > -0.35; if (front) for (let r = 0; r < n + 1; r++) { const y = r ? M + (r - 1) * f + 0.6 : y0 + 0.3; F.window(L / 2, L - 0.2, y + (r ? 0.35 : 0), y + (r ? 2.0 : 1.7), { ...o, d: 0.12, seed: i + r, leaves: (i >> 1) % 4 === r % 4 ? 'closed' : null }); if (!k.lite && i % 2 && r) S.art('swag', L / 2, y - 0.1, 0.95, 0.42, 0.06, YE); } F.lay(0, L, [[y0, H, 'plaster', CR]]); if (!k.lite) for (let r = 1; r < n + 1; r++) S.box('trim', 0, L, M + r * f - 0.1, M + r * f + 0.06, 0, 0.08, CR); }
  k.revolve('trim', c[0], c[1], base, [[R, H - 0.2], [R + 0.3, H], [R + 0.3, H + 0.2], [R - 0.3, H + 0.3], [R - 0.3, H + 1.0], [R - 0.1, H + 1.1], [R - 0.2, H + 1.3], [0.05, H + 1.7]], k.lite ? 10 : 18, CR);
  rest(k, b, base, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18], T, CR); roofline(k, b, base, T + 0.2);
}

// ---------- San Fernando 15: orange, four bays with carved white surrounds, a glazed wooden eave ----------
function fernando15(k, b, base) {
  const OR = col('#e9ae5c', 1.12), CR = col('#f0e8d6', 1.16), ST = col('#d9c6a6', 1.1), o = { frame: col('#f3f1ea'), shutter: col('#e6dfcf'), leaves: null }, G = 4.6, ys = [[4.6, 2.9], [8.7, 2.7], [12.3, 2.2]], T = 15.4;
  // the same face on the street and on the Explanada
  for (const [i, j] of [[5, 4], [2, 1]]) { const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = spread(0.35, L - 0.35, 2.8);
  us.forEach((u, q) => { if (q === 1) door(k, F, u, 1.7, 3.8, col('#5b3520'), 0.4); else shop(k, F, u, 1.9, 3.8, q); ys.forEach(([y, h], r) => { const g = F.window(u, 1.2, y + 0.05, y + h, { ...o, seed: q * 3 + r }); frame(S, g, 0.24, 0.08, CR, false); if (!k.lite) { S.art('crest', u, y + h + 0.42, 1.9, 0.6, 0.12, CR); if (r) for (const s of [-0.75, 0.75]) S.console(u + s, 0.24, y - 0.8, y - 0.2, 0.5, CR); } S.balcony(u - (r ? 1.0 : 1.25), u + (r ? 1.0 : 1.25), y, 0.7 - r * 0.05, CR, col('#4c4f52')); }); });
  F.lay(0, L, [[0, G, 'stone', ST], [G, T, 'vertex', OR]]); S.rect('stone', 0, L, -5, 0, 0, ST); for (const y of [G - 0.2, ys[1][0] - 0.12, ys[2][0] - 0.12]) S.box('trim', 0, L, y - 0.12, y + 0.08, 0, 0.12, CR); for (const u of [0.15, L - 0.15]) S.box('trim', u - 0.15, u + 0.15, G, T, 0, 0.08, CR); S.box('trim', 0, L, T - 0.35, T, 0, 0.18, CR); if (!k.lite) for (const u of spread(0, L, 0.8)) S.box('trim', u - 0.12, u + 0.12, T - 0.3, T, 0, 0.45, CR);
  slab(S, -0.1, L + 0.1, T + 0.22, 1.2, 0.2, col('#5d4a3c'), 'wood'); S.strip('tile', 0, L, T + 0.24, 1.2, T + 1.2, -3.5, 0.97, 0.22, TILE); }
  rest(k, b, base, [4, 1], T, OR); roofline(k, b, base, T + 0.2);
}

// ---------- Miguel Soler 12: ochre with cream arched surrounds, fluted corner, a plain attic with orange awnings ----------
const migCols = (S, i) => i === 5 ? spread(0.4, S.L - 1.4, 2.9) : spread(1.4, S.L - 0.4, 3.0);
function soler(k, b, base) {
  const OC = col('#efcd7c', 1.12), CR = col('#f6e8c6', 1.16), ST = col('#d9c39a', 1.1), BR = col('#54281f'), o = { frame: col('#e9e2d2'), shutter: col('#7a4a35'), leaves: null }, G = 4.7, f = 3.3, T = G + 3 * f, A = T + 2.7;
  for (const [i, j] of [[5, 4], [4, 3]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = migCols(S, i);
    us.forEach((u, q) => { shop(k, F, u, 1.7, 3.6, q + i, BR); if (!k.lite) for (const s of [-1, 1]) S.box('wood', u + s * 1.12 - 0.24, u + s * 1.12 + 0.24, 0.1, 3.5, 0, 0.07, BR); for (let r = 0; r < 3; r++) { const y = G + r * f, h = F.window(u, 1.15, y + 0.05, y + 2.55, { ...o, rise: 0.28, seed: q * 3 + r }); frame(S, h, 0.2, 0.06, CR, false); S.balcony(u - 0.95, u + 0.95, y, 0.6, CR, IRON); } const h = F.window(u, 1.0, T + 0.8, T + 1.9, { ...o, seed: q }); S.strip('vertex', h.u0 - 0.15, h.u1 + 0.15, T + 1.25, 0.75, T + 2.0, 0.03, 0.7, 0.7, col('#d98a3a')); });
    F.lay(0, L, [[0, G, 'stone', ST], [G, T, 'plaster', OC], [T, A, 'plaster', CR]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.box('trim', 0, L, G - 0.25, G - 0.05, 0, 0.14, CR); S.profile('trim', 0, L, [[0, T - 0.3], [0.12, T - 0.25], [0.35, T], [0.35, T + 0.1], [0, T + 0.14]], CR); for (const r of [1, 2]) S.box('trim', 0, L, G + r * f - 0.16, G + r * f - 0.04, 0, 0.07, CR);
    const u = i === 5 ? L - 0.55 : 0.55; S.box('plaster', u - 0.55, u + 0.55, G, T - 0.2, 0, 0.1, CR); if (!k.lite) for (const x of spread(u - 0.4, u + 0.4, 0.2)) S.rect('vertex', x - 0.025, x + 0.025, G + 0.8, T - 0.8, 0.105, col('#d8c79c')); slab(S, 0, L, A, 0.15, 0.2, CR);
  }
  rest(k, b, base, [3, 4], A, OC); roofline(k, b, base, A);
}

export const BRUJAS_BUILD = { [BRU]: brujas, [CAR]: carltonHotel, [MON]: monges, [LAM]: lamaignere, [SF15]: fernando15, [MIG]: soler };
export function brujasBays(b, base, k) {
  const res = [], put = (S, u, h, w) => { const n = S.N(u), q = S.P(u, 0, 0.06); res.push({ x: q[0], z: q[2], y: base, nx: n[0], nz: n[2], dx: n[2], dz: -n[0], w, h, key: `br|${b.id}|${res.length}` }); };
  if (b.id === LAM) for (const [i, j] of [[16, 10], [0, 18], [18, 17]]) { const S = flat(k, b, base, i, j); for (const u of lamCols(S, i)) put(S, u, 4.45, 2.2); }
  if (b.id === MIG) for (const [i, j] of [[4, 3], [5, 4]]) { const S = flat(k, b, base, i, j); for (const u of migCols(S, i)) put(S, u, 3.65, 1.9); }
  if (b.id === MON) { const S = flat(k, b, base, 0, 6); put(S, spread(1.6, S.L - 0.5, 2.9)[0], 3.55, 1.7); }
  return res;
}
