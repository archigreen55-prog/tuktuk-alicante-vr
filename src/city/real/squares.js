// Seven more houses of the centre redrawn by eye after open photos (docs/report-real-look.md): Casa de Socorro (Constitución 1), Casa Gomis-Iborra
// (Alfonso el Sabio 9, two outlines of the map), Colegio de Arquitectos (Gabriel Miró 2), Colegio de Farmacéuticos (Jorge Juan and Bendicho),
// Sede Universitaria (Canalejas), the block of the Militares (Teatro 40) and Conde de Casa Rojas (Girona and Bailén).
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { CornerWall, Front, hole, spread, crossing, shop, slab } from './rambla.js';
import { flat, out, rest, frame } from './corners.js';

const SOC = 'way/265486433', GOM = 'way/265997337', GOM2 = 'way/265997350', ARQ = 'way/46431597', FAR = 'way/269121313', SED = 'way/20929388', MIL = 'relation/3585062', ROJ = 'way/265182119';
export const SQUARES_IDS = [SOC, GOM, GOM2, ARQ, FAR, SED, MIL, ROJ];
export const SQUARES_FRONTS = { [SOC]: [[3, 2], [0, 3]], [GOM]: [[10, 9], [9, 8]], [GOM2]: [[7, 6]], [ARQ]: [[1, 0], [0, 5]], [FAR]: [[3, 2], [0, 3]], [SED]: [[1, 0], [2, 1], [3, 2]], [MIL]: [[5, 4], [4, 3], [0, 5], [1, 0], [2, 1], [3, 2]], [ROJ]: [[2, 1], [4, 3]] };
const IRON = col('#25282b'), DARK = col('#1b1c1e'), WHITE = col('#f6f2e8', 1.18), TILE = col('#a8694a', 1.1), WOOD = col('#4a3222');
const unit = (a, c) => { const x = c[0] - a[0], z = c[1] - a[1], l = Math.hypot(x, z); return [x / l, z / l]; };
const roofline = (k, b, base, y, c = col('#bfae94')) => k.polygon('stone', pairs(b.p), base + y, c);
// a projecting body with a flat face and two slanted cheeks: [cheek, face, cheek]
const bow = (S, u0, u1, z, s) => { const q = (u, d) => { const v = S.P(u, 0, d); return [v[0], v[2]]; }, P = [q(u0, 0), q(u0 + s, z), q(u1 - s, z), q(u1, 0)]; return { P, walls: [0, 1, 2].map((i) => new Wall(S.k, { a: P[i], b: P[i + 1], seed: i * 0.4 }, S.base)) }; };
const lid = (k, base, P, y, c, up = true) => k.plate('trim', [P[0], P[1], P[2], P[3]].map((v) => [v[0], base + y, v[1]]), c, [0, 0, 1, 0, 1, 1, 0, 1], up);

// ---------- Casa de Socorro: arches below, a gallery under a deep eave, the clockless tower on the corner with its glass canopy ----------
function socorro(k, b, base) {
  const BE = col('#eed3ac', 1.15), ST = col('#cdbda4', 1.08), o = { frame: col('#6a4632'), shutter: col('#6a4632'), leaves: null }, G = 5.1, M = 8.5, T = 11.6, w = 4.5, p = pairs(b.p);
  for (const [i, j] of [[0, 3], [3, 2]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), a = i ? w : 0, c = i ? L : L - w;
    spread(a + 0.3, c - 0.3, 3.5).forEach((u, q) => { const h = F.window(u, 2.1, 1.1, 4.3, { ...o, rise: 1.05, seed: q }); if (!k.lite) S.arch('trim', h, 0.22, 0.09, BE); });
    spread(a + 0.4, c - 0.4, 4.4).forEach((u, q) => { const h = F.window(u, 0.95, 5.9, 7.6, { ...o, seed: q + 5 }); frame(S, h, 0.14, 0.06, WHITE); });
    for (const u of spread(a + 0.3, c - 0.3, 1.6)) { const h = F.window(u, 1.05, 8.8, 10.95, { ...o, rise: 0.52, seed: u }); if (!k.lite) { S.arch('trim', h, 0.14, 0.05, WHITE); for (const s of [-0.8, 0.8]) S.box('trim', u + s - 0.1, u + s + 0.1, 8.8, 10.45, 0, 0.1, WHITE); } }
    F.lay(a, c, [[0, 1.1, 'stone', ST], [1.1, G, 'plaster', BE], [G, M, 'plaster', BE], [M, T, 'plaster', BE]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.box('stone', a, c, 0, 1.0, 0, 0.1, ST); for (const y of [G, M]) S.box('trim', a, c, y - 0.12, y + 0.08, 0, 0.14, WHITE); if (!k.lite && i) S.art('coat', (a + c) / 2, 6.8, 1.0, 1.4, 0.08);
    // the eave on wooden brackets and the tiled slope behind it
    slab(S, a, c, T + 0.2, 1.05, 0.2, WOOD, 'wood'); if (!k.lite) for (const u of spread(a, c, 0.75)) S.box('wood', u - 0.07, u + 0.07, T - 0.3, T, 0, 0.9, WOOD); S.strip('tile', i ? a - 2 : 0, i ? L : c + 2, T + 0.22, 1.1, T + 1.9, -5.2, 0.965, 0.26, TILE);
  }
  // the tower
  const dl = unit(p[3], p[0]), dr = unit(p[3], p[2]), nl = flat(k, b, base, 0, 3).n, nr = flat(k, b, base, 3, 2).n, z = 0.35, at = (l, r, a, c) => [p[3][0] + dl[0] * l + dr[0] * r + nl[0] * a + nr[0] * c, p[3][1] + dl[1] * l + dr[1] * r + nl[1] * a + nr[1] * c], Q = [at(w, 0, z, 0), at(0, 0, z, z), at(0, w, 0, z), at(w, w, 0, 0)], H = 15.0;
  for (let i = 0; i < 4; i++) {
    const S = new Wall(k, { a: Q[i], b: Q[(i + 1) % 4], seed: i }, base), L = S.L, m = L / 2, F = new Front(S), front = i < 2;
    if (!front) { S.rect('plaster', 0, L, T - 1, H, 0, BE); } else {
      const d = F.open(hole(m, 2.7, 0, 4.4, 1.35, 0.5)); S.rect('vertex', d.u0, d.u1, 0, 4.4 - (k.lite ? 0.5 : 0), k.lite ? 0.03 : -0.48, DARK); if (!k.lite) { S.arch('trim', d, 0.3, 0.1, BE); for (const u of spread(d.u0, d.u1, 0.3)) S.rect('vertex', u - 0.02, u + 0.02, 0, 3.0, -0.3, IRON); S.rect('vertex', d.u0, d.u1, 2.95, 3.05, -0.29, IRON); }
      const h = F.window(m, 1.1, 5.95, 7.95, { ...o, seed: i }); frame(S, h, 0.22, 0.12, WHITE); if (!k.lite) S.art('crest', m, 8.2, 1.7, 0.5, 0.14); for (const u of [m - 0.72, m + 0.72]) { const g = F.window(u, 1.0, 8.95, 11.2, { ...o, rise: 0.5, seed: u }); if (!k.lite) S.arch('trim', g, 0.16, 0.08, WHITE); }
      F.lay(0, L, [[0, G, 'stone', col('#e2caa4', 1.1)], [G, M, 'plaster', BE], [M, H, 'plaster', BE]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.box('stone', 0, d.u0, 0, 1.1, 0, 0.08, ST); S.box('stone', d.u1, L, 0, 1.1, 0, 0.08, ST);
      for (const y of [G, M]) S.box('trim', -0.05, L + 0.05, y - 0.12, y + 0.12, 0, 0.16, WHITE); if (!k.lite) S.art('medal', m, 13.2, 1.9, 2.4, 0.1); S.box('vertex', m - 0.36, m + 0.36, 13.0, 13.8, 0, 0.13, DARK);
      // the glass canopy
      S.flat('vertex', i ? 0 : -1.4, i ? L + 1.4 : L, 5.3, 0, 1.8, 1, col('#a9bcb8')); S.flat('vertex', i ? 0 : -1.4, i ? L + 1.4 : L, 5.28, 0, 1.8, -1, col('#93a5a2')); S.box('vertex', i ? -1.8 : -1.4, i ? L + 1.4 : L + 1.8, 5.18, 5.45, 1.72, 1.8, IRON); if (!k.lite) for (const u of spread(i ? 0 : -1.4, i ? L + 1.4 : L, 0.45)) S.box('vertex', u - 0.02, u + 0.02, 5.3, 5.35, 0, 1.75, IRON);
    }
    for (const [a, c] of [[0, 0.55], [L - 0.55, L]]) S.box('trim', a, c, front ? G : T, H + 0.7, 0, 0.12, WHITE);
    // the stepped crown
    for (const [r, y0, y1] of [[L / 2, H, H + 0.7], [1.6, H + 0.7, H + 1.35], [0.95, H + 1.35, H + 1.85]]) { S.box('plaster', m - r, m + r, y0, y1, -0.4, 0, BE); S.box('trim', m - r - 0.06, m + r + 0.06, y1 - 0.02, y1 + 0.16, -0.45, 0.12, WHITE); }
    k.revolve('trim', Q[i][0], Q[i][1], base, [[0.34, H + 0.7], [0.34, H + 1.3], [0.2, H + 1.4], [0.3, H + 1.7], [0.18, H + 2.0], [0.02, H + 2.4]], k.lite ? 5 : 10, WHITE);
  }
  k.polygon('stone', Q, base + H + 0.3, col('#bfae94')); rest(k, b, base, [2, 3], T, BE); roofline(k, b, base, T + 0.15);
}

// ---------- Casa Gomis-Iborra: a bowed corner, slanted bays next to it, balconies and arched windows on top ----------
const GG = 5.4, GF = 3.15, gomBay = (S, end) => end === 'R' ? [S.L - 3.4, S.L - 0.4] : [0.4, 3.4], gomCols = (S, end) => end === 'R' ? spread(0.4, S.L - 3.7, 2.75) : spread(3.7, S.L - 0.4, 2.75);
function gomis(k, b, base) {
  const CR = col('#f4dfb4', 1.15), TR = col('#f7e6c4', 1.16), o = { frame: col('#eef0ee'), shutter: col('#c9bda2'), leaves: null }, T = GG + 5 * GF, top = (S, a, c) => { S.profile('trim', a, c, [[0, T - 0.35], [0.25, T - 0.2], [0.5, T], [0.5, T + 0.12], [0, T + 0.15]], TR); S.box('plaster', a, c, T, T + 0.5, -0.3, 0, CR); S.rail(a, c, T + 0.5, -0.1, 0.7, col('#3f7fae'), false); };
  const body = (S, B, n, seed) => {   // a slanted bay or the bow of the corner, n storeys high from the first floor
    const H = GG + n * GF; B.walls.forEach((V, i) => { const F = new Front(V), m = V.L / 2; for (let r = 0; r < n; r++) { const y = GG + r * GF; if (i === 1) F.window(m, Math.min(2.1, V.L - 0.3), y + 0.6, y + 2.6, { ...o, seed: seed + r }); else if (!k.lite) F.window(m, Math.min(0.45, V.L - 0.3), y + 0.8, y + 2.5, { ...o, seed: seed + r + i }); if (!k.lite && i === 1) V.art('swag', m, y + 0.28, 1.3, 0.4, 0.05, TR); } F.lay(0, V.L, [[GG - 0.3, H, 'plaster', CR]]); if (!k.lite) for (let r = 1; r <= n; r++) V.box('trim', 0, V.L, GG + r * GF - 0.12, GG + r * GF, 0, 0.07, TR); }); lid(k, base, B.P, H, TR); lid(k, base, B.P, GG - 0.3, TR, false);
  };
  const front = (i, j, end) => {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = gomCols(S, end), [a, c] = gomBay(S, end), x0 = end === 'R' ? 0 : c, x1 = end === 'R' ? a : L; [...us, (a + c) / 2].forEach((u, q) => shop(k, F, u, 1.75, 4.6, q + i));
    us.forEach((u, q) => { for (let r = 0; r < 5; r++) { const y = GG + r * GF, h = F.window(u, 1.1, y + 0.1, y + 2.55, { ...o, rise: r === 4 ? 0.55 : 0, seed: q * 3 + r }); if (r === 4 && !k.lite) S.arch('trim', h, 0.14, 0.06, TR); if (r > 2) S.balcony(u - 0.85, u + 0.85, y, 0.55, TR, IRON); } });
    F.window((a + c) / 2, 1.8, GG + 4 * GF + 0.1, GG + 4 * GF + 2.5, { ...o, rise: 0.4 }); F.lay(0, L, [[0, GG, 'stone', CR], [GG, T, 'plaster', CR]]); S.rect('stone', 0, L, -5, 0, 0, CR); slab(S, 0, L, GG, 0.5, 0.35, TR); S.balustrade(x0, x1, GG, 0.5, 0.8, TR); if (!k.lite) for (const y of [0.9, 1.7, 2.5, 3.3, 4.1]) for (let q = 1; q < us.length; q++) S.rect('vertex', us[q - 1] + 0.9, us[q] - 0.9, y, y + 0.03, 0.006, CR.clone().multiplyScalar(0.72));
    for (const r of [1, 2]) for (let q = 0; q < us.length; q += 2) { const e = us[Math.min(q + 1, us.length - 1)]; S.balcony(us[q] - 0.9, e + 0.9, GG + r * GF, 0.65, TR, IRON); }
    body(S, bow(S, a, c, 0.75, 0.55), 4, i); S.rail(a + 0.5, c - 0.5, GG + 4 * GF, 0.7, 0.9, IRON); top(S, 0, L);
  };
  if (b.id === GOM) {
    front(10, 9, 'R'); const S = flat(k, b, base, 9, 8), L = S.L, m = L / 2, F = new Front(S), y5 = GG + 4 * GF; shop(k, F, m, 3.0, 4.6, 1); F.window(m, 2.2, y5 + 0.9, y5 + 2.4, o); F.lay(0, L, [[0, GG, 'stone', CR], [GG, T + 0.9, 'plaster', CR]]); S.rect('stone', 0, L, -5, 0, 0, CR); slab(S, 0, L, GG, 0.75, 0.35, TR);
    const B = bow(S, 0.35, L - 0.35, 0.65, 0.85); body(S, B, 4, 9); S.balustrade(0.2, L - 0.2, GG, 0.95, 0.8, TR, { piers: 2 }); for (const r of [1, 2, 3]) { const V = B.walls[1]; V.balcony(-0.2, V.L + 0.2, GG + r * GF, 0.4, TR, IRON); } S.balustrade(0.9, L - 0.9, y5, 0.6, 0.75, TR, { piers: 1 }); if (!k.lite) S.art('crest', m, y5 + 2.75, 2.4, 0.5, 0.08, TR); S.box('trim', -0.1, L + 0.1, T + 0.8, T + 1.0, -0.3, 0.25, TR); S.rail(0, L, T + 1.0, 0, 0.7, col('#3f7fae'), false);
    const E = flat(k, b, base, 8, 7); E.rect('plaster', 0, E.L, -5, T, 0, CR); rest(k, b, base, [7, 8, 9], T, CR);
  } else { front(7, 6, 'L'); rest(k, b, base, [6], T, CR); }
  roofline(k, b, base, T + 0.1);
}

// ---------- Colegio de Arquitectos: grey-white stone, a balcony at every window, pilasters on the corner ----------
function arquitectos(k, b, base) {
  const ST = col('#ebe5d8', 1.12), SH = col('#d8cfbd', 1.08), BR = col('#6b4a34'), o = { frame: BR, shutter: BR, leaves: null }, G = 4.9, ys = [[4.9, 3.0], [8.9, 2.85], [12.7, 2.6]], T = 16.3;
  for (const [i, j] of [[1, 0], [0, 5]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), a = i ? 0.3 : 1.9, c = i ? L - 1.9 : L - 0.3, us = spread(a, c, i ? 2.85 : 2.45);
    us.forEach((u, q) => { shop(k, F, u, 1.55, 4.1, q + i, BR); ys.forEach(([y, h], r) => { F.window(u, 1.2, y + 0.06, y + h, { ...o, seed: q * 3 + r }); if (r || i) S.balcony(u - 1.0, u + 1.0, y, 0.6 - r * 0.05, ST, IRON); if (!k.lite && (r || i)) for (const s of [-0.7, 0.7]) S.console(u + s, 0.2, y - 0.75, y - 0.2, 0.42, ST); }); }); if (!i) S.balcony(a - 0.4, c, G, 0.65, ST, IRON, { brackets: 2.4 });
    F.lay(0, L, [[0, G, 'plaster', SH], [G, T, 'plaster', ST]]); S.rect('stone', 0, L, -5, 0, 0, SH); S.box('trim', 0, L, G - 0.3, G - 0.12, 0, 0.12, ST);
    if (!k.lite) for (const y of [0.8, 1.6, 2.4, 3.2, 4.0]) for (let q = 1; q < us.length; q++) S.rect('vertex', us[q - 1] + 0.8, us[q] - 0.8, y, y + 0.03, 0.006, SH.clone().multiplyScalar(0.72));
    const u = i ? L - 0.85 : 0.85; S.box('stone', u - 0.85, u + 0.85, 0, G, 0, 0.08, SH); S.pilaster(u, 1.05, G + 1.5, T - 0.5, 0.14, ST); if (!k.lite) S.art('crest', u, T - 1.0, 1.0, 0.8, 0.2, ST); S.profile('trim', -0.1, L + 0.1, [[0, T - 0.45], [0.15, T - 0.4], [0.5, T - 0.05], [0.55, T + 0.15], [0, T + 0.2]], ST); S.box('stone', 0, L, T + 0.1, T + 0.5, -0.3, 0.02, SH);
  }
  rest(k, b, base, [0, 5], T, ST); roofline(k, b, base, T + 0.1);
}

// ---------- Colegio de Farmacéuticos: sandstone, a row of tall windows over blind bays, flags, a gallery under the tiled eave ----------
function farma(k, b, base) {
  const ST = col('#f3e2c8', 1.22), D = col('#e6cfab', 1.14), o = { frame: col('#5a3a28'), shutter: col('#5a3a28'), leaves: null }, G = 4.0, M = 7.3, f = 3.0, Z = M + 3 * f, T = Z + 2.9;
  for (const [i, j] of [[0, 3], [3, 2]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), five = spread(0.8, L - 0.8, i ? 3.6 : 3.7), ten = i ? spread(0.8, L - 0.8, 1.9) : five, n = five.length, mid = (n - 1) / 2;
    five.forEach((u, q) => { if (i && q === mid) { const h = F.open(hole(u, 2.1, 0, 3.3, 0, 0.5)); S.rect('vertex', h.u0, h.u1, 0, 3.3, k.lite ? 0.03 : -0.45, col('#6f7c80')); } else { const h = F.window(u, 1.3, 0.8, 3.2, { ...o, seed: q }); if (!k.lite) for (const x of spread(h.u0, h.u1, 0.2)) S.rect('vertex', x - 0.018, x + 0.018, h.y0, h.y1, -0.08, IRON); }
      for (let r = 0; r < 3; r++) { const y = M + r * f, big = r === 0 || (q + r) % 2 === 0; if (i && q === mid && r === 1) { if (!k.lite) S.art('coat', u, y + 1.4, 1.2, 1.4, 0.1, ST); continue; } const h = F.window(u, big ? 1.2 : 1.1, y + (big ? 0.08 : 0.9), y + 2.4, { ...o, seed: q * 5 + r }); frame(S, h, 0.16, 0.08, ST, !big); if (big && r) S.balcony(u - 1.0, u + 1.0, y, 0.55, ST, IRON); else if (!big && !k.lite) S.box('trim', u - 0.95, u + 0.95, y + 0.35, y + 0.6, 0, 0.3, ST); }
      F.window(u, 1.3, Z + 0.08, Z + 2.3, { ...o, seed: q, d: 0.5 }); });
    ten.forEach((u, q) => { const h = F.window(u, 1.05, G + 0.3, M - 0.6, { ...o, seed: q }); frame(S, h, 0.14, 0.09, ST); S.rail(h.u0, h.u1, h.y0, 0.06, 0.95, IRON, false); });
    F.lay(0, L, [[0, G, 'stone', ST], [G, M, 'stone', ST], [M, Z, 'stone', ST], [Z, T, 'stone', D]]); S.rect('stone', 0, L, -5, 0, 0, D); S.box('stone', 0, L, 0, 0.6, 0, 0.06, D); S.box('trim', 0, L, G - 0.12, G + 0.05, 0, 0.1, ST); S.balcony(i ? 0.3 : 0.6, i ? L - 0.3 : L - 0.3, M, 0.7, ST, IRON); S.balcony(0.1, L - 0.1, Z, 0.7, ST, IRON);
    slab(S, -0.1, L + 0.1, T + 0.15, 0.95, 0.22, ST); S.strip('tile', 0, L, T + 0.17, 1.0, T + 0.9, -1.8, 0.97, 0.25, TILE); if (!k.lite) for (const u of spread(0, L, 3.4)) S.box('trim', u - 0.18, u + 0.18, T + 0.5, T + 2.6, -2.2, -1.85, ST); S.box('trim', 0, L, T + 2.6, T + 2.9, -2.25, -1.8, ST);
    { const V = out(S, -4.6); V.rect('plaster', 1, L - 4, T, T + 2.7, 0, ST); }
    if (i && !k.lite) { const u = five[mid]; [['#3f7cc4', -0.9], ['#d8a51f', 0], ['#c8372d', 0.9]].forEach(([c, s]) => { S.box('vertex', u + s - 0.03, u + s + 0.03, M + 0.6, M + 3.0, 0.75, 0.8, col('#d8d8d4')); S.rect('vertex', u + s, u + s + 0.55, M + 1.1, M + 2.9, 0.82, col(c)); }); S.box('vertex', u - 4.6, u + 4.6, G - 0.5, G - 0.42, 0, 0.03, col('#6a5238')); }
  }
  rest(k, b, base, [2, 3], T, ST); roofline(k, b, base, T + 0.1);
}

// ---------- Sede Universitaria: ochre over a stone ground floor with segmental arches ----------
function sede(k, b, base) {
  const OC = col('#f0b04a', 1.12), ST = col('#eadbc6', 1.2), o = { frame: col('#8b979c'), shutter: col('#a9a493'), leaves: null }, G = 5.0, M = 9.2, T = 13.2, IR = col('#6d6a62');
  for (const [i, j] of [[1, 0], [2, 1], [3, 2]]) {
    const S = flat(k, b, base, i, j), L = S.L, F = new Front(S), us = L > 9 ? spread(0.9, L - 0.9, 3.9) : spread(0.6, L - 0.6, 3), n = us.length;
    us.forEach((u, q) => { const wide = L > 9 && (q === 1 || q === n - 2), door = L > 9 && q === (n - 1) / 2, h = F.open(hole(u, wide ? 2.7 : door ? 2.2 : 1.35, wide || door ? 0.15 : 0.9, 3.9, 0.5, 0.35)); if (wide || door) S.rect('vertex', h.u0, h.u1, 0.15, h.y1 - (k.lite ? 0.3 : 0), k.lite ? 0.03 : -0.33, door ? DARK : col('#33424a')); else F.win.push([h, { ...o, seed: q }]); if (!k.lite) S.arch('trim', h, 0.25, 0.1, ST);
      for (const [r, y, e] of [[0, G + 0.35, 2.75], [1, M + 0.1, 2.45]]) { const g = F.window(u, 1.25, y, y + e, { ...o, seed: q * 2 + r, leaves: (q * 3 + r) % 5 === 1 ? 'closed' : null }); frame(S, g, 0.22, 0.08, ST, false); S.balcony(u - 1.0, u + 1.0, y - 0.02, 0.5, ST, IR); if (!k.lite && !r) S.box('trim', u - 0.95, u + 0.95, y + e + 0.3, y + e + 0.45, 0, 0.2, ST); } });
    F.lay(0, L, [[0, G, 'stone', ST], [G, M, 'vertex', OC], [M, T, 'vertex', OC]]); S.rect('stone', 0, L, -5, 0, 0, ST); S.box('trim', 0, L, G - 0.2, G + 0.12, 0, 0.18, ST); S.box('trim', 0, L, M - 0.25, M - 0.1, 0, 0.1, ST); for (const [a, c] of [[0, 0.6], [L - 0.6, L]]) S.box('stone', a, c, G, T, 0, 0.1, ST);
    S.profile('trim', -0.05, L + 0.05, [[0, T - 0.4], [0.15, T - 0.35], [0.5, T], [0.5, T + 0.15], [0, T + 0.2]], ST); S.box('vertex', 0, L, T + 0.15, T + 0.9, -0.35, 0, OC); if (i === 1) S.box('vertex', L * 0.48, L, T + 0.9, T + 2.3, -5, -0.6, OC); if (i === 1 && !k.lite) ['#d8a51f', '#4d86c6', '#c8372d'].forEach((c, q) => { const u = us[(n - 1) / 2] + (q - 1) * 0.6; S.box('vertex', u - 0.02, u + 0.02, G + 0.4, G + 2.6, 0.55, 0.6, IRON); S.rect('vertex', u, u + 0.4, G + 0.9, G + 2.5, 0.61, col(c)); });
  }
  rest(k, b, base, [0, 1, 2], T + 0.8, OC); roofline(k, b, base, T + 0.1);
}

// ---------- the block of the Militares: arched windows on a stone foot, balconies with brick lattice, a brick storey under the eave ----------
function militares(k, b, base) {
  const CR = col('#f3e3c4', 1.15), SA = col('#e6cc9c', 1.1), BK = col('#d69c78', 1.12), FO = col('#b99876'), o = { frame: col('#ece6d8'), shutter: col('#6b4a3a') }, F0 = 1.2, G = 4.6, f = 3.1, B = G + 2 * f, T = B + 3.0, LAT = col('#a8583c'), p = pairs(b.p), n = p.length;
  const tower = (Q) => { for (let i = 0; i < 4; i++) { const S = new Wall(k, { a: Q[i], b: Q[(i + 1) % 4] }, base), L = S.L, F = new Front(S); for (const u of spread(L / 2 - 2.1, L / 2 + 2.1, 1.4)) { const h = F.window(u, 0.85, T + 1.3, T + 2.9, { ...o, rise: 0.42, seed: i + u }); if (!k.lite) S.arch('trim', h, 0.14, 0.05, SA); } F.lay(0, L, [[T, T + 3.7, 'plaster', CR]]); S.box('trim', 0, L, T + 0.5, T + 0.7, 0, 0.15, SA); slab(S, -0.45, L + 0.45, T + 3.85, 0.55, 0.18, SA); } const c = [0, 1].map((i) => Q.reduce((a, q) => a + q[i], 0) / 4); Q.forEach((q, i) => { const r = Q[(i + 1) % 4], e = (v) => [c[0] + (v[0] - c[0]) * 1.12, base + T + 3.87, c[1] + (v[1] - c[1]) * 1.12], t = [c[0], base + T + 5.0, c[1]]; k.plate('tile', [e(q), e(r), t, t], TILE); }); };
  for (let e = 0; e < n; e++) {
    const S = flat(k, b, base, (e + 1) % n, e), L = S.L, F = new Front(S), cut = L < 6, us = cut ? [L / 2 - 1.15, L / 2 + 1.15] : spread(0.6, L - 0.6, 2.35), group = (q) => !cut && q % 7 >= 3 && q % 7 <= 5;
    if (cut) { const d = F.open(hole(L / 2, 2.5, 0, 3.9, 1.25, 0.5)); S.rect('vertex', d.u0, d.u1, 0, 3.9 - (k.lite ? 0.5 : 0), k.lite ? 0.03 : -0.48, DARK); if (!k.lite) S.arch('trim', d, 0.35, 0.1, SA); }
    us.forEach((u, q) => { const g = group(q); if (!cut) { const h = F.window(u, 1.05, 1.9, 3.75, { ...o, rise: 0.52, seed: q, leaves: q % 3 ? 'closed' : null }); if (!k.lite && e > 2) S.arch('trim', h, 0.2, 0.06, SA); }
      for (let r = 0; r < 3; r++) { const y = G + r * f, arch = r === 2 || g, h = F.window(u, 1.0, y + (g ? 0.1 : 0.85), y + 2.35, { ...o, rise: arch ? 0.5 : 0, seed: q * 5 + r, leaves: (q * 3 + r * 5) % (e > 2 ? 4 : 7) ? 'closed' : null }); if (!arch && e > 2) frame(S, h, 0.16, 0.06, SA); else if (!k.lite && e > 2) S.arch('trim', h, 0.16, 0.05, r === 2 ? BK : SA); } });
    F.lay(0, L, [...(cut ? [[0, G, 'plaster', SA]] : [[0, F0, 'stone', FO], [F0, G, 'plaster', SA]]), [G, B, 'plaster', CR], [B, T, 'plaster', BK]]); S.rect('stone', 0, L, -6, 0, 0, FO); if (!cut) S.box('stone', 0, L, 0, F0, 0, 0.12, FO); S.box('trim', 0, L, G - 0.1, G + 0.08, 0, 0.1, SA); S.box('trim', 0, L, B - 0.08, B + 0.1, 0, 0.1, CR);
    us.forEach((u, q) => { if (!group(q) || q % 7 !== 3) return; const v = us[Math.min(q + 2, us.length - 1)]; for (let r = 0; r < 3; r++) { const y = G + r * f, a = u - 0.95, c = v + 0.95; slab(S, a, c, y, 0.95, 0.25, SA); const V = out(S, 0.92); V.rect('brick', a + 0.1, c - 0.1, y + 0.12, y + 0.72, 0, LAT); if (!k.lite) for (const x of spread(a + 0.1, c - 0.1, 0.42)) V.rect('vertex', x - 0.1, x + 0.1, y + 0.26, y + 0.58, 0.01, DARK); V.box('trim', a, c, y + 0.72, y + 0.88, -0.14, 0.05, SA); V.box('trim', a, a + 0.2, y, y + 0.75, -0.1, 0.03, SA); V.box('trim', c - 0.2, c, y, y + 0.75, -0.1, 0.03, SA); for (const [x, s] of [[a, -1], [c, 1]]) S.side('brick', x, y, y + 0.72, 0, 0.92, s, LAT); } });
    slab(S, -0.2, L + 0.2, T + 0.12, 0.55, 0.18, SA);
  }
  // the roof: two tiled slopes round the courtyard
  const E = [1, 2, 3, 5].map((e) => { const S = flat(k, b, base, (e + 1) % n, e); return (d) => [0, S.L].map((u) => { const v = S.P(u, 0, -d); return [v[0], v[2]]; }); }), ring = (d) => E.map((q, i) => crossing(...E[(i + 3) % 4](d), ...q(d))), R0 = ring(-0.6), R1 = ring(5.2), R2 = ring(10.8), v = (q, y) => [q[0], base + y, q[1]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.plate('tile', [v(R0[i], T + 0.14), v(R0[j], T + 0.14), v(R1[j], T + 1.7), v(R1[i], T + 1.7)], TILE, [0, 0, 20, 0, 18, 2.2, 1, 2.2]); k.plate('tile', [v(R1[i], T + 1.7), v(R1[j], T + 1.7), v(R2[j], T + 0.2), v(R2[i], T + 0.2)], TILE, [0, 0, 18, 0, 16, 2.2, 1, 2.2]); const W = new Wall(k, { a: R2[i], b: R2[j] }, base), V = new Wall(k, { a: R2[j], b: R2[i] }, base); for (const S of [W, V]) S.rect('plaster', 0, S.L, 0, T + 0.2, 0, CR); }
  k.polygon('stone', R2, base + 0.3, col('#c9bca4'));
  // the towers over the cut corner of the photo and at the far end of the same street
  for (const [c, w] of [[4, 5.4], [3, 4.6]]) { const S = c === 4 ? flat(k, b, base, 5, 4) : flat(k, b, base, 4, 3), L = S.L, q = (u, d) => { const a = S.P(u, 0, d); return [a[0], a[2]]; }, a = c === 4 ? L / 2 - w / 2 : L - w; tower([q(a, -0.1), q(a + w, -0.1), q(a + w, -0.1 - w), q(a, -0.1 - w)]); }
}

// ---------- Conde de Casa Rojas: red, white frames, a rounded corner with wide windows ----------
const rojas = (k, b, base) => { const p = pairs(b.p); return new CornerWall(k, p[4], crossing(p[4], p[3], p[2], p[1]), p[1], 2.9, base); };
function casaRojas(k, b, base) {
  const W = rojas(k, b, base), L = W.L, RE = col('#b5383a', 1.02), F = new Front(W), o = { frame: col('#f3f1ec'), shutter: col('#cbb9a8') }, G = 3.9, M = 6.4, f = 3.05, T = M + 4 * f, us = [...spread(0.5, W.c0 - 0.3, 3.0), ...spread(W.c1 + 0.9, L - 0.5, 3.0)];
  shop(k, F, W.mid, 2.8, 3.1, 1); us.forEach((u, q) => { shop(k, F, u, 2.0, 3.1, q); const h = F.window(u, 1.9, G + 0.6, G + 1.6, { ...o, frame: DARK, shutter: col('#3a3634'), leaves: 'closed' }); frame(W, h, 0.14, 0.05, WHITE); });
  for (let r = 0; r < 4; r++) { const y = M + r * f; { const h = F.window(W.mid, 2.7, y + 0.85, y + 2.4, { ...o, seed: r, leaves: r === 3 ? null : 'closed' }); frame(W, h, 0.18, 0.08, WHITE); } us.forEach((u, q) => { const wide = u > W.mid && q === us.findIndex((x) => x > W.mid), h = F.window(u, wide ? 1.7 : 1.15, y + (wide ? 0.85 : 0.08), y + 2.4, { ...o, seed: q * 3 + r, leaves: (q + r) % 3 === 1 ? 'closed' : null }); frame(W, h, 0.16, 0.06, WHITE, wide); if (!wide) W.balcony(u - 0.8, u + 0.8, y, 0.5, WHITE, IRON); }); }
  F.lay(0, L, [[0, G, 'vertex', DARK], [G, M, 'plaster', RE], [M, T, 'plaster', RE]]); W.rect('stone', 0, L, -5, 0, 0, DARK); slab(W, 0, L, M, 0.3, 0.25, WHITE); W.profile('trim', 0, L, [[0, T - 0.35], [0.2, T - 0.25], [0.55, T], [0.55, T + 0.15], [0, T + 0.2]], WHITE); W.box('plaster', 0, L, T + 0.15, T + 0.7, -0.3, 0, RE);
  rest(k, b, base, [1, 2, 3], T, col('#d9c2ac')); roofline(k, b, base, T + 0.1);
}

export const SQUARES_BUILD = { [SOC]: socorro, [GOM]: gomis, [GOM2]: gomis, [ARQ]: arquitectos, [FAR]: farma, [SED]: sede, [MIL]: militares, [ROJ]: casaRojas };
export function squaresBays(b, base, k) {
  const res = [], put = (W, u, h, w = 1.9) => { const n = W.N(u), q = W.P(u, 0, 0.06); res.push({ x: q[0], z: q[2], y: base, nx: n[0], nz: n[2], dx: n[2], dz: -n[0], w, h, key: `sq|${b.id}|${res.length}` }); };
  if (b.id === ROJ) { const W = rojas(k, b, base); for (const u of [W.mid, ...spread(0.5, W.c0 - 0.3, 3.0), ...spread(W.c1 + 0.9, W.L - 0.5, 3.0)]) put(W, u, 3.15, 2.6); }
  if (b.id === GOM) { put(flat(k, b, base, 9, 8), flat(k, b, base, 9, 8).L / 2, 4.65, 2.8); const S = flat(k, b, base, 10, 9); for (const u of [S.L - 1.9, ...gomCols(S, 'R')]) put(S, u, 4.65); }
  if (b.id === GOM2) { const S = flat(k, b, base, 7, 6); for (const u of [1.9, ...gomCols(S, 'L')]) put(S, u, 4.65); }
  return res;
}
