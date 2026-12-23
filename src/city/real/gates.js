// Four more houses redrawn by eye after open photos (docs/report-real-look.md): Banco de Vizcaya on the Rambla, López Torregrosa 10,
// Edificio Reyes de Anta-Barrio on the roundabout of the Estrella and the Torre Alicante.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { CornerWall, Front, hole, spread, crossing, shop, closeEnds, slab } from './rambla.js';
import { flat, out, rest, frame, ribbon } from './corners.js';

const VIZ = 'way/83999008', TOR = 'way/265998243', ANT = 'way/270281451', TAL = 'way/270523701';
export const GATES_IDS = [VIZ, TOR, ANT, TAL];
export const GATES_FRONTS = { [VIZ]: [[0, 12], [8, 6]], [TOR]: [[3, 2], [2, 1]], [ANT]: [[3, 2], [2, 1], [1, 0]], [TAL]: [[1, 0], [5, 4], [3, 2]] };
const IRON = col('#25282b'), DARK = col('#1a1a1b'), PANE = col('#8fa3ad'), WHITE = col('#f4f1ea', 1.18);
const viz = (k, b, base) => { const p = pairs(b.p); return new CornerWall(k, p[0], crossing(p[0], p[12], p[8], p[6]), p[6], 4.2, base); };
const roofline = (k, b, base, y, c = col('#bfae94')) => k.polygon('stone', pairs(b.p), base + y, c);

// ---------- Banco de Vizcaya: ochre, glazed bays bending round the corner, two storeys set back above ----------
function vizcaya(k, b, base) {
  const W = viz(k, b, base), L = W.L, OC = col('#efc58c', 1.14), ST = col('#c9b594', 1.1), o = { frame: col('#efece4'), shutter: col('#c9b79a'), sill: true }, F = new Front(W), G = 5.2, M = 7.9, f = 3.1, T = M + 6 * f, a = W.c0 - 0.7, c = W.c1 + 0.7, us = [...spread(0.5, a - 0.2, 2.9), ...spread(c + 0.3, L - 0.5, 3.2)];
  for (const u of us) { const h = F.open(hole(u, 1.9, 0.9, 4.4, 0, 0.35)); W.rect('vertex', h.u0, h.u1, h.y0, h.y1, k.lite ? 0.03 : -0.33, col('#2a3036')); if (!k.lite) for (const q of spread(h.u0, h.u1, 0.24)) W.rect('vertex', q - 0.02, q + 0.02, h.y0, h.y1, -0.1, IRON); F.window(u, 1.6, G + 0.55, G + 1.75, { ...o, seed: u, leaves: null }); }
  shop(k, F, W.mid, 2.8, 4.3, 1, col('#23282c')); F.window(W.mid, 2.8, G + 0.55, G + 1.75, { ...o, leaves: null });
  for (let i = 0; i < 6; i++) for (const u of us) F.window(u, 1.15, M + i * f + 0.95, M + i * f + 2.35, { ...o, seed: i * 7 + u, leaves: (i * 3 + Math.round(u)) % 3 === 1 ? 'closed' : null });
  for (const i of [0, 4, 5]) F.window(W.mid, 2.4, M + i * f + 0.7, M + i * f + 2.35, { ...o, seed: i, leaves: null });
  F.lay(0, L, [[0, G, 'stone', ST], [G, M, 'plaster', OC], [M, T, 'plaster', OC]]); W.rect('stone', 0, L, -5, 0, 0, ST); W.box('stone', 0, L, 0, 0.7, 0, 0.08, col('#a99474')); W.box('trim', 0, L, G - 0.3, G, 0, 0.2, ST); W.box('trim', 0, L, M - 0.22, M, 0, 0.45, OC);
  // the corner bays
  const V = W.shift(0.75); for (const i of [0, 1, 2, 3, 4, 5]) { const y = M + i * f, glazed = i > 0 && i < 4; V.box('plaster', a, c, y - 0.1, y + (glazed ? 0.75 : 0.55), -0.75, 0, OC); if (!glazed) { V.rail(a, c, y + 0.5, -0.05, 0.4, WHITE, false); continue; } ribbon(V, a, c, y + 0.75, y + 2.55, 0.7, PANE, WHITE, i, -0.05); V.box('plaster', a, c, y + 2.55, y + f - 0.1, -0.75, 0, OC); for (const [u, s] of [[a, -1], [c, 1]]) V.side('vertex', u, y + 0.75, y + 2.55, -0.75, -0.05, s, col('#5a666c')); }
  slab(W, 0, L, T, 0.3, 0.25, OC); W.rail(0, L, T, 0.2, 0.95, WHITE, false);
  // the storeys set back
  { const p = pairs(b.p), S = W.shift(-1.5), E = new Front(S), H = T + 6.2; for (const u of us) if (u > 1.2 && u < L - 1.2) for (const i of [0, 1]) E.window(u, 1.1, T + i * 3 + 0.9, T + i * 3 + 2.3, { ...o, seed: u + i, leaves: 'closed' }); for (const i of [0, 1]) E.window(W.mid, 2.2, T + i * 3 + (i ? 0.9 : 0.1), T + i * 3 + 2.3, { ...o, leaves: i ? 'closed' : null }); E.lay(0.6, L - 0.6, [[T, H, 'plaster', OC]]); S.box('trim', 0.6, L - 0.6, H - 0.15, H, 0, 0.06, OC); S.side('plaster', 0.6, T, H, -9, 0, -1, OC); S.side('plaster', L - 0.6, T, H, -9, 0, 1, OC); S.flat('stone', 0.6, L - 0.6, H, -7.5, 0, 1, col('#bfae94')); void p; }
  rest(k, b, base, [6, 7, 8, 9, 10, 11, 12], T, OC); roofline(k, b, base, T);
}

// ---------- López Torregrosa 10: a round turret on the corner, blue under a dark tiled eave ----------
function torregrosa(k, b, base) {
  const CR = col('#f1e3c6', 1.16), BL = col('#8fa6d8', 1.08), TL = col('#4a4644'), o = { frame: col('#4d3a2c'), shutter: col('#5a4636'), leaves: null }, G = 4.7, f = 3.25, A = G + 3 * f, T = A + 3.0, p = pairs(b.p);
  for (const [i, j] of [[3, 2], [2, 1]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = spread(i === 3 ? 0.6 : 2.2, i === 3 ? L - 2.2 : L - 0.6, 2.6);
    us.forEach((u, q) => { shop(k, F, u, 1.6, 3.4, q + i, col('#5a2a1e')); for (let r = 0; r < 3; r++) { const y = G + r * f, h = F.window(u, 1.1, y + 0.08, y + 2.5, { ...o, seed: q + r }); frame(S, h, 0.12, 0.05, CR, false); S.balcony(u - 0.95, u + 0.95, y, 0.6, CR, IRON); } const h = F.window(u, 1.0, A + 0.08, A + 2.2, { ...o, rise: 0.5, seed: q }); if (!k.lite) S.arch('trim', h, 0.16, 0.06, CR); S.balcony(u - 0.85, u + 0.85, A, 0.55, CR, IRON); });
    F.lay(0, L, [[0, G - 0.1, 'plaster', CR], [G - 0.1, A, 'stone', CR], [A, T, 'plaster', BL]]); S.rect('stone', 0, L, -5, 0, 0, CR); S.box('trim', 0, L, G - 0.3, G - 0.1, 0, 0.12, CR); S.box('trim', 0, L, A - 0.15, A, 0, 0.1, CR);
    const E = out(S, 0.9); E.rect('wood', 0, L, T, T + 0.18, 0, TL); S.flat('wood', 0, L, T, 0, 0.9, -1, TL); E.flat('tile', 0, L, T + 0.18, -1.4, 0, 1, col('#8a7f7a')); closeEnds(E, 0, L, T, T + 0.18, 0.9, 'wood', TL); if (!k.lite) for (const u of spread(0, L, 0.6)) S.box('wood', u - 0.05, u + 0.05, T - 0.18, T, 0, 0.8, TL);
  }
  // the turret
  const n1 = flat(k, b, base, 3, 2).N(0), n2 = flat(k, b, base, 2, 1).N(0), c = [p[2][0] - (n1[0] + n2[0]) * 0.35, p[2][1] - (n1[2] + n2[2]) * 0.35], R = 2.05, N = 12, H = T + 1.5, at = (i, r = R) => { const t = (i / N) * 2 * Math.PI; return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; };
  k.revolve('trim', c[0], c[1], base, [[0.25, 3.0], [0.4, 3.3], [0.45, G - 1.0], [1.3, G - 0.65], [1.95, G - 0.25], [R + 0.12, G], [R + 0.12, G + 0.2], [R, G + 0.2]], k.lite ? 10 : 20, CR);
  for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * 2 * Math.PI, d = [Math.cos(t), Math.sin(t)]; const S = new Wall(k, { a: at(i + 1), b: at(i) }, base), L = S.L, F = new Front(S), front = d[0] * (n1[0] + n2[0]) + d[1] * (n1[2] + n2[2]) > -0.1; if (front && i % 2 === 0 || (front && !k.lite)) { for (const r of [0, 1]) for (const [y0, y1] of [[0.6, 2.0], [2.05, 2.75]]) { const y = G + 0.1 + r * (f + 0.6); F.window(L / 2, L - 0.22, y + y0, y + y1, { ...o, d: 0.1, seed: i + r }); } F.window(L / 2, L - 0.3, A - 0.35 + 1.2, A - 0.35 + 3.2, { ...o, d: 0.1, rise: 0.36, seed: i }); }
    F.lay(0, L, [[G + 0.2, A + 0.55, 'plaster', CR], [A + 0.55, H - 1.0, 'plaster', CR]]); S.rect('plaster', 0, L, H - 1.0, H, 0, BL); if (!k.lite) S.box('trim', 0, L, A + 0.4, A + 0.6, 0, 0.08, CR); }
  k.revolve('wood', c[0], c[1], base, [[R, H - 0.05], [R + 0.75, H], [R + 0.75, H + 0.2]], k.lite ? 10 : 20, TL); k.revolve('tile', c[0], c[1], base, [[R + 0.75, H + 0.2], [0.05, H + 1.35]], k.lite ? 10 : 20, col('#8a7f7a'));
  rest(k, b, base, [1, 2], T, CR); roofline(k, b, base, T + 0.1);
}

// ---------- Reyes de Anta-Barrio: a glazed gallery on the cut corner, four bays of balconies on both sides ----------
function antaBarrio(k, b, base) {
  const CR = col('#eadfca', 1.18), TA = col('#cdbaa2', 1.14), BR = col('#a58a70', 1.05), o = { frame: col('#ece8de'), shutter: col('#cfc5b0') }, G = 4.8, M = 8.0, f = 3.45, T = M + 4 * f + 0.5;
  for (const [i, j] of [[3, 2], [2, 1], [1, 0]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), mid = i === 2, us = mid ? [1.1, L - 1.1] : spread(0.7, L - 0.7, (L - 1.4) / 4);
    us.forEach((u, q) => { if (mid) F.window(u, 1.1, 1.3, 3.4, { ...o, seed: q }); else shop(k, F, u, 2.2, 3.7, q + i); F.window(u, mid ? 1.1 : 1.9, G + 0.6, M - 0.75, { ...o, seed: q, leaves: null });
      if (!mid) for (let r = 0; r < 4; r++) { const y = M + r * f, top = r === 3, h = F.window(u, 1.15, y + 0.1, y + (top ? 2.6 : 2.55), { ...o, rise: top ? 0.57 : 0, seed: q * 3 + r, leaves: (q + r + i) % 3 ? null : 'closed' }); if (!k.lite) { if (top) S.arch('trim', h, 0.2, 0.08, CR); else frame(S, h, 0.14, 0.06, CR, false); } if (r) { S.balcony(u - 0.95, u + 0.95, y, 0.6, CR, IRON); S.box('trim', u - 0.95, u + 0.95, y - 0.55, y - 0.18, 0, 0.3, TA); } } });
    if (mid) { const d = F.open(hole(L / 2, 2.0, 0.1, 3.7, 0.6, 0.35)); S.rect('wood', d.u0, d.u1, d.y0, d.y1 - (k.lite ? 0.3 : 0), k.lite ? 0.03 : -0.33, col('#4a3222')); S.arch('stone', d, 0.4, 0.16, BR); S.art('crest', L / 2, 4.4, 2.2, 0.7, 0.15, BR); for (const u of spread(2.2, L - 2.2, 2.4)) F.window(u, 1.5, M + 3 * f + 0.1, M + 3 * f + 2.6, { ...o, rise: 0.7, seed: u }); }
    F.lay(0, L, [[0, G, 'stone', TA], [G, M, 'plaster', TA], [M, M + 3 * f, 'plaster', CR], [M + 3 * f, T, 'plaster', CR]]); S.rect('stone', 0, L, -5, 0, 0, BR); S.box('stone', 0, L, 0, 0.8, 0, 0.1, BR); S.box('trim', 0, L, G - 0.15, G + 0.05, 0, 0.12, TA); slab(S, 0, L, M, 0.75, 0.3, CR);
    if (!mid) { if (k.lite) S.box('trim', 0, L, M, M + 0.85, 0.6, 0.72, CR); else { for (const u of spread(0.1, L - 0.1, 0.26)) S.box('trim', u - 0.06, u + 0.06, M, M + 0.72, 0.6, 0.72, CR); S.box('trim', 0, L, M + 0.72, M + 0.87, 0.56, 0.76, CR); } for (const u of [0.25, ...us.slice(1).map((v, q) => (v + us[q]) / 2), L - 0.25]) { S.box('plaster', u - 0.2, u + 0.2, M + 0.1, T - 0.8, 0, 0.1, CR); if (!k.lite) S.art('crest', u, M + 3 * f - 0.2, 0.5, 0.9, 0.12, BR); } }
    // the cornice and the parapet with its posts
    S.profile('trim', 0, L, [[0, T - 0.7], [0.25, T - 0.5], [0.6, T - 0.1], [0.6, T + 0.1], [0, T + 0.15]], CR); if (!k.lite) for (const u of spread(0, L, 0.7)) S.box('trim', u - 0.1, u + 0.1, T - 0.55, T - 0.15, 0, 0.42, CR);
    S.box('plaster', 0, L, T + 0.1, T + 1.3, -0.35, 0, TA); for (const u of [0.3, L / 4, (3 * L) / 4, L - 0.3]) S.box('plaster', u - 0.28, u + 0.28, T + 0.1, T + 2.0, -0.4, 0.05, CR);
    if (mid) { S.box('plaster', L / 2 - 2.2, L / 2 + 2.2, T + 1.3, T + 2.4, -0.35, 0.02, CR); S.box('trim', L / 2 - 2.4, L / 2 + 2.4, T + 2.4, T + 2.6, -0.4, 0.15, CR); S.art('crest', L / 2, T + 1.7, 3.0, 1.3, 0.2, BR); S.box('plaster', L / 2 - 1.1, L / 2 + 1.1, T + 2.6, T + 3.0, -0.35, 0.02, CR); }
    if (mid) { const V = out(S, 1.1), a = 1.9, c = L - 1.9, y1 = M + 3 * f; for (let r = 0; r < 3; r++) { const y = M + r * f; V.rect('plaster', a, c, y - (r ? 0 : 0.35), y + 0.85, 0, CR); ribbon(V, a, c, y + 0.85, y + 2.75, 1.05, PANE, WHITE, r, -0.12); V.rect('plaster', a, c, y + 2.75, y + f, 0, CR); for (const [u, s] of [[a, -1], [c, 1]]) { V.side('plaster', u, y - (r ? 0 : 0.35), y + 0.85, -1.1, 0, s, CR); V.side('vertex', u, y + 0.85, y + 2.75, -1.1, -0.1, s, col('#6a757a')); V.side('plaster', u, y + 2.75, y + f, -1.1, 0, s, CR); } if (!k.lite) for (const u of spread(a, c, (c - a) / 6)) V.box('trim', u - 0.35, u + 0.35, y + 0.12, y + 0.65, 0, 0.05, TA); }
      for (const u of [a + 0.15, (a * 2 + c) / 3, (a + 2 * c) / 3, c - 0.15]) V.box('plaster', u - 0.17, u + 0.17, M - 0.35, y1, 0, 0.1, CR); V.flat('plaster', a, c, M - 0.35, -1.1, 0, -1, CR); slab(V, a - 0.1, c + 0.1, y1, 0.15, 0.2, CR); V.flat('trim', a, c, y1, -1.1, 0, 1, CR); if (k.lite) V.box('trim', a, c, y1, y1 + 0.8, -0.12, 0, CR); else { for (const u of spread(a, c, 0.26)) V.box('trim', u - 0.06, u + 0.06, y1, y1 + 0.7, -0.12, 0, CR); V.box('trim', a, c, y1 + 0.7, y1 + 0.85, -0.16, 0.04, CR); } }
  }
  rest(k, b, base, [0, 1, 2], T + 1.0, CR); roofline(k, b, base, T + 0.2);
}

// ---------- Torre Alicante: a slab of twenty-four storeys, open balconies along it, travertine at the ends ----------
function torreAlicante(k, b, base) {
  const TR = col('#e9ddcf', 1.18), PK = col('#b98f84', 1.08), BA = col('#6a5f58'), GL = col('#56636b'), p = pairs(b.p), P = 6.4, n = 24, f = 2.95, y0 = P + 1.6, T = y0 + n * f;
  p.forEach((q, i) => { const S = new Wall(k, { a: p[(i + 1) % p.length], b: q }, base); if (S.L < 0.5) return; S.rect('stone', 0, S.L, -5, P, 0, PK); if (S.L > 9) for (const u of spread(0.6, S.L - 0.6, 3.6)) S.rect('vertex', u - 1.4, u + 1.4, 0.5, 3.3, 0.02, GL); S.box('trim', 0, S.L, P - 0.2, P + 0.9, -0.25, 0.05, PK); }); k.polygon('stone', p, base + P, col('#b7a698'));
  // the tower stands on the middle of it
  const mid = (a, c, t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], A = p[0], B = p[1], C = p[4], D = p[5], w = 0.16, q = [mid(mid(A, D, w), mid(B, C, w), 0.05), mid(mid(A, D, w), mid(B, C, w), 0.97), mid(mid(A, D, 1 - w), mid(B, C, 1 - w), 0.97), mid(mid(A, D, 1 - w), mid(B, C, 1 - w), 0.05)];
  for (let i = 0; i < 4; i++) {
    const S = new Wall(k, { a: q[(i + 1) % 4], b: q[i] }, base), L = S.L; S.rect('vertex', 0, L, P, y0, -0.8, DARK); S.box('trim', 0, L, y0 - 0.9, y0, 0, 0.35, TR);
    if (i % 2 === 0) {   // the long sides
      S.rect('vertex', 0, L, y0, T, -1.5, GL); if (!k.lite) for (let r = 0; r < n; r++) for (const u of spread(0, L, 6.2)) if ((r * 5 + Math.round(u) * 3 + i) % 4 !== 1) ribbon(out(S, -0.35), u - 3.0, u + 3.0, y0 + r * f + 1.1, y0 + r * f + 2.55, 1.5, PANE, WHITE, r + u, 0);
      for (let r = 0; r <= n; r++) { const y = y0 + r * f; S.box('trim', 0, L, y - 0.4, y, -1.5, 0.05, TR); if (r < n) S.rect('vertex', 0, L, y + 0.08, y + 1.0, 0, BA); } for (const u of spread(0, L, 6.2)) S.box('trim', u - 3.1, u - 2.92, y0, T, -1.5, 0.02, TR); S.box('trim', L - 0.2, L, y0, T, -1.5, 0.02, TR);
    } else {   // the ends: balconies turn the corner on one side, windows in rows on the other
      const F = new Front(S), a = i === 1 ? 0 : L - 4.2, c = i === 1 ? 4.2 : L, u0 = i === 1 ? 4.2 : 0, u1 = i === 1 ? L : L - 4.2; for (let r = 0; r < n; r++) { const y = y0 + r * f; for (const u of spread(u0 + 1.4, u1 - 0.5, 3.0)) F.window(u, 1.5, y + 0.95, y + 2.3, { frame: WHITE, shutter: col('#cfc4b0'), seed: r * 3 + u, leaves: (r * 7 + Math.round(u)) % 3 ? null : 'closed', d: 0.2 }); S.box('trim', a, c, y - 0.4, y, -1.5, 0.05, TR); S.rect('vertex', a, c, y + 0.08, y + 1.0, 0, BA); }
      S.rect('vertex', a, c, y0, T, -1.5, GL); F.lay(u0, u1, [[y0, T, 'stone', TR]]); S.side('stone', i === 1 ? u0 : u1, y0, T, -1.5, 0, i === 1 ? -1 : 1, TR);
    }
    S.box('trim', -0.3, L + 0.3, T, T + 1.9, -0.4, 0.5, TR); S.flat('trim', 0, L, T, -1.5, 0.5, -1, TR);
  }
  k.polygon('stone', q, base + T + 1.2, col('#b7a698'));
}

export const GATES_BUILD = { [VIZ]: vizcaya, [TOR]: torregrosa, [ANT]: antaBarrio, [TAL]: torreAlicante };
export function gatesBays(b, base, k) {
  const res = [], put = (W, u, h, w = 2.0) => { const n = W.N(u), q = W.P(u, 0, 0.06); res.push({ x: q[0], z: q[2], y: base, nx: n[0], nz: n[2], dx: n[2], dz: -n[0], w, h, key: `gt|${b.id}|${res.length}` }); };
  if (b.id === VIZ) { const W = viz(k, b, base); put(W, W.mid, 4.35, 2.4); return res; }
  for (const [i, j] of GATES_FRONTS[b.id]) { if (b.id === ANT && i === 2) continue; const S = flat(k, b, base, i, j), L = S.L; for (const u of b.id === TOR ? spread(i === 3 ? 0.6 : 2.2, i === 3 ? L - 2.2 : L - 0.6, 2.6) : b.id === ANT ? spread(0.7, L - 0.7, (L - 1.4) / 4) : spread(0.6, L - 0.6, 3.6)) put(S, u, b.id === TOR ? 3.45 : b.id === ANT ? 3.8 : 3.4, b.id === TOR ? 1.7 : 2.2); } return res;
}
