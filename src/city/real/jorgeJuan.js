// Carrer de Jorge Juan below the stairs of the basilica, Carrer de Sant Nicolau with the arch at its end and two houses by the cathedral, redrawn by eye after open photos
// ("Alicante en julio de 2022" 45, 47, 50, 52, 75 and 76 on Wikimedia Commons; docs/report-real-look.md). Backs and hidden parts are guesses.
import { col } from './kit.js';
import { spread, slab } from './rambla.js';
import { frame } from './corners.js';
import { bentHouses, awning, roofline } from './estels.js';

const w = (n) => 'way/' + n, BRICK = w(265207922), OCHRE = w(265207920), STONE = w(268434608), TANDEM = w(268434618), BLUE = w(268452767), ARCHES = w(265273175), SALMON = w(266884876);
const PLAN = { [BRICK]: [[4, 3, 2, 1], 2.9, 2.9], [OCHRE]: [[2, 1, 0], 3.6, 3.1], [STONE]: [[3, 2, 1, 0], 4.0, 3.3], [TANDEM]: [[1, 0, 8, 7], 3.5, 3.8], [BLUE]: [[3, 2], 2.6, 3.0], [ARCHES]: [[4, 3, 2, 1, 0, 5], 4.1, 3.1], [SALMON]: [[2, 1, 0], 3.3, 3.1] };
const { fronts, start, bays } = bentHouses(PLAN);
export const JUAN_IDS = Object.keys(PLAN), JUAN_FRONTS = fronts, juanBays = bays;
const IRON = col('#25282b'), WHITE = col('#f4f1e8', 1.16), ink = (a, c) => (r, u) => (r * a + Math.round(u)) % c;
const axes = (W, pitch, pad = 0.5, min = 2.2) => W.at.slice(1).flatMap((x, i) => { const a = W.at[i] + pad, c = x - pad; if (c - a < min) return []; const m = spread(a, c, pitch); return m.map((u, q) => [u, (c - a) / m.length, i, q]); });

// ---------- the long brick house: ribbed red bricks, dark string courses, a small balcony to every window, a salmon ground floor ----------
function brick(k, b, base) {
  const G = 3.9, f = 3.1, n = 5, T = G + n * f, BR = col('#da9068', 1.13), CR = col('#e6dcc6', 1.14), GY = col('#9a8f84', 1.0), SA = col('#eeb3a6', 1.2), o = { frame: col('#cdb79a'), shutter: col('#b98d52') }, [W, F] = start(k, b, base, G, SA, T, BR), L = W.L, g = ink(3, 4);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u, , i, q] of axes(W, 2.65, 0.9)) { const h = F.window(u, 1.1, y + 0.2, y + 2.45, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); frame(W, h, 0.14, 0.05, CR, false); W.balcony(u - 0.75, u + 0.75, y + 0.12, 0.45, CR, IRON); if (!k.lite && g(r, q + i) === 1 && r % 2) { W.box('vertex', u + 0.85, u + 1.5, y + 1.5, y + 2.0, 0.02, 0.32, WHITE); W.rect('vertex', u + 0.93, u + 1.28, y + 1.57, y + 1.93, 0.33, col('#6d7376')); } } W.box('vertex', 0, L, y - 0.1, y + 0.08, 0, 0.05, GY); }
  F.lay(0, L, [[G, T, 'plaster', BR]]); if (!k.lite) for (let y = G + 0.35; y < T; y += 0.3) W.rect('vertex', 0, L, y, y + 0.025, 0.004, col('#a95f42')); W.box('stone', 0, L, -0.2, 0.45, 0, 0.05, CR);
  if (!k.lite) for (const u of W.at) for (let y = 0.75; y < G - 0.4; y += 0.62) W.rect('vertex', Math.max(0, u - 0.45), Math.min(L, u + 0.45), y, y + 0.035, 0.008, col('#9b554b'));
  W.profile('trim', 0, L, [[0, T - 0.25], [0.12, T - 0.2], [0.4, T], [0.4, T + 0.1], [0, T + 0.3]], col('#b98d6c')); roofline(k, b, base, T + 0.2);
  const R = W.shift(-0.35); if (!k.lite) for (const u of spread(0.4, L - 0.4, 2.7)) R.box('vertex', u - 0.05, u + 0.05, T + 0.2, T + 2.5, -0.1, 0, col('#c5d2dc')); R.rail(0.4, L - 0.4, T + 0.2, 0, 1.0, col('#c5d2dc'), false); R.box('vertex', 0.4, L - 0.4, T + 2.4, T + 2.52, -0.1, 0.02, col('#c5d2dc'));
}

// ---------- the sand-coloured house next to it: small upright windows, a green roof ----------
function ochre(k, b, base) {
  const G = 3.9, f = 3.0, n = 4, T = G + n * f, SA = col('#e2c793', 1.14), ST = col('#d6c8ab', 1.12), o = { frame: WHITE, shutter: col('#c5a873') }, [W, F] = start(k, b, base, G, ST, T + 0.7, SA), L = W.L, g = ink(3, 4);
  for (let r = 0; r < n; r++) for (const [u] of axes(W, 2.5)) { const y = G + r * f, h = F.window(u, 0.95, y + 0.75, y + 2.35, { ...o, seed: r + u, leaves: g(r, u) ? null : 'closed' }); if (!k.lite) W.box('trim', h.u0 - 0.08, h.u1 + 0.08, h.y0 - 0.1, h.y0, 0, 0.1, ST); }
  F.lay(0, L, [[G, T + 0.7, 'plaster', SA]]); W.box('trim', 0, L, G - 0.2, G, 0, 0.12, ST); slab(W, 0, L, T + 0.7, 0.35, 0.18, ST, 'plaster'); if (!k.lite) { const V = W.shift(-0.5); for (let u = 0.5, i = 0; u < L - 0.9; u += 0.8, i++) if (i % 5 !== 3) V.box('vertex', u, u + 0.75, T + 0.7, T + 1.15 + ((i * 7) % 5) * 0.14, -0.6, 0, [col('#46572f'), col('#596b3a'), col('#34462a')][i % 3]); } roofline(k, b, base, T + 0.6);
}

// ---------- the two stone houses at the mouth of Carrer de Sant Nicolau: rusticated ground floors, iron balconies on carved brackets ----------
const stone = (s) => (k, b, base) => {
  const { G, f, n } = s, T = G + n * f, ST = s.wall, TR = col('#ecdfc2', 1.16), o = { frame: s.frame, shutter: s.frame }, [W, F] = start(k, b, base, G, ST, T, ST), L = W.L, m = axes(W, s.pitch, 0.6), bow = s.bow ? m.filter(([, , i, q]) => q % 3 === 1 && i < 3) : [], g = ink(5, 4);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const c of m) { const u = c[0]; if (bow.includes(c) && r > 0) continue; const h = F.window(u, 1.25, y + 0.15, y + f - 0.7, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); frame(W, h, 0.18, 0.07, TR, false); if (!k.lite) W.box('trim', h.u0 - 0.28, h.u1 + 0.28, h.y1 + 0.18, h.y1 + 0.3, 0, 0.16, TR); W.balcony(u - 1.05, u + 1.05, y + 0.1, r === n - 1 ? 0.45 : 0.7, TR, IRON); if (!k.lite && r < n - 1) for (const e of [-0.75, 0.75]) W.console(u + e, 0.2, y - 0.45, y - 0.06, 0.5, TR); } }
  F.lay(0, L, [[G, T, 'stone', ST]]); W.box('trim', 0, L, G - 0.3, G - 0.1, 0, 0.16, TR);
  for (const [u, p] of bow) { const V = W.shift(0.7), a = u - 1.2, d = u + 1.2, y0 = G + f - 0.1, y1 = T - 0.2; V.rect('stone', a, d, y0, y1, 0, TR); for (const [q, e] of [[a, -1], [d, 1]]) W.side('stone', q, y0, y1, 0, 0.7, e, TR); W.flat('stone', a, d, y1, 0, 0.7, 1, TR); W.profile('trim', a, d, [[0, y0 - 0.8], [0.3, y0 - 0.6], [0.45, y0 - 0.25], [0.74, y0 - 0.1], [0.74, y0]], TR); for (let r = 1; r < n; r++) { const y = G + r * f; for (const e of [-0.52, 0.52]) V.image('room', u + e - 0.42, u + e + 0.42, y + 0.85, y + f - 0.7, 0.02, [0.004, 0.504, 0.246, 0.996]); if (!k.lite) for (const e of [-0.98, 0, 0.98]) V.box('trim', u + e - 0.08, u + e + 0.08, y + 0.75, y + f - 0.6, 0, 0.09, TR); V.box('trim', a - 0.04, d + 0.04, y + f - 0.55, y + f - 0.35, 0, 0.1, TR); } }
  W.profile('trim', 0, L, [[0, T - 0.4], [0.12, T - 0.34], [0.5, T - 0.02], [0.5, T + 0.12], [0, T + 0.2]], TR); if (s.parapet) { W.rect('stone', 0, L, T, T + 0.8, 0.02, ST); slab(W, 0, L, T + 0.8, 0.15, 0.12, TR); } roofline(k, b, base, T + (s.parapet ? 0.6 : 0.15));
};

// ---------- the narrow blue house of Carrer Major ----------
function blue(k, b, base) {
  const G = 4.3, f = 3.2, n = 3, T = G + n * f, BL = col('#a9c6d4', 1.12), WH = WHITE, o = { frame: col('#4a4f52'), shutter: col('#8b8178') }, [W, F] = start(k, b, base, G, col('#4a4440'), T + 0.4, BL), L = W.L;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u] of axes(W, 2.2, 0.35, 1.6)) { F.window(u, 0.95, y + 0.15, y + 2.55, { ...o, seed: r + u, leaves: r ? 'closed' : null }); if (r === 0 && !k.lite) k.plate('cloth', [W.P(u - 0.6, y + 2.6, 0.05), W.P(u + 0.6, y + 2.6, 0.05), W.P(u + 0.6, y + 0.7, 0.8), W.P(u - 0.6, y + 0.7, 0.8)], col('#c9b894')); } W.balcony(0.35, L - 0.35, y + 0.1, 0.65, WH, IRON); }
  F.lay(0, L, [[G, T + 0.4, 'plaster', BL]]); if (!k.lite) for (let y = G + 0.5; y < G + f - 0.3; y += 0.55) for (const a of [0, L - 0.55]) W.rect('vertex', a, a + 0.55, y, y + 0.03, 0.006, col('#7f9cab')); slab(W, 0, L, T + 0.4, 0.3, 0.2, WH); roofline(k, b, base, T + 0.3);
}

// ---------- the orange block between the cathedral and Carrer dels Llauradors: pale strips, lunettes with iron fans over the shops ----------
function arches(k, b, base) {
  const G = 5.9, f = 3.1, n = 4, T = G + n * f, OR = col('#e59a5e', 1.12), CR = col('#ecd9ae', 1.15), o = { frame: WHITE, shutter: WHITE }, [W, F] = start(k, b, base, G, CR, T + 0.5, OR), L = W.L, m = axes(W, 3.4, 0.7), g = ink(3, 4);
  for (const [u, p, i, q] of axes(W, 4.1, 0.35)) { const wd = Math.min(3.0, p - 0.8), h = F.window(u, wd, 3.75, 5.25, { ...o, rise: 1.2, seed: u, leaves: null }); frame(W, h, 0.12, 0.05, CR, false); if (!k.lite && (i + q) % 2) for (let a = 1; a < 8; a++) { const t = (a / 8) * Math.PI, r = wd / 2 - 0.08, x = Math.cos(t), z = Math.sin(t); k.plate('vertex', [W.P(u + x * 0.3, 3.85 + z * 0.2, 0.02), W.P(u + x * 0.3 + 0.05, 3.85 + z * 0.2, 0.02), W.P(u + x * r + 0.05, 3.85 + z * 1.3, 0.02), W.P(u + x * r, 3.85 + z * 1.3, 0.02)], CR); } }
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [u] of m) { const h = F.window(u, 1.55, y + 0.15, y + 2.4, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); if (!k.lite) W.box('trim', h.u0 - 0.1, h.u1 + 0.1, h.y1, h.y1 + 0.12, 0, 0.12, CR); W.balcony(u - 1.15, u + 1.15, y + 0.1, 0.55, OR, IRON); } }
  F.lay(0, L, [[G, T + 0.5, 'plaster', OR]]); for (const u of W.at) W.box('plaster', Math.max(0, u - 0.45), Math.min(L, u + 0.45), 0, T + 0.5, 0, 0.1, CR); W.box('trim', 0, L, G - 0.2, G + 0.05, 0, 0.15, CR); slab(W, 0, L, T + 0.5, 0.2, 0.2, CR, 'plaster'); W.rail(0.1, L - 0.1, T + 0.5, 0.05, 0.75, IRON, false); roofline(k, b, base, T + 0.4);
}

// ---------- three fronts in one outline on Carrer de Muñoz: brick pink, straw yellow, and the salmon corner with carved panels and deep red eaves ----------
function salmonCorner(k, b, base) {
  const G = 3.9, f = 3.3, n = 4, T = G + n * f, SA = col('#e8a894', 1.14), YE = col('#e8c07c', 1.13), PK = col('#dd9a86', 1.1), CR = col('#f0e0b8', 1.16), RD = col('#8f3b33', 1.05), o = { frame: WHITE, shutter: WHITE }, [W, F] = start(k, b, base, G, col('#d8c7a0', 1.1), T, SA), L = W.L, e = W.at[1], z1 = 6.2, z2 = e - 9.4, g = ink(3, 5);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const [a, c, q] of [[0.3, z1, 0], [z1, z2, 1], [z2 + 0.6, e - 1.0, 2], [e + 1.0, L - 0.4, 2]]) for (const u of spread(a, c, q === 2 ? 3.8 : 2.7)) { const h = F.window(u, 1.2, y + 0.15, y + 2.4, { ...o, seed: r * 3 + u, leaves: g(r, u) ? null : 'closed' }); frame(W, h, 0.14, 0.05, CR, false); if (q === 2 && r < 3) { W.box('trim', h.u0 - 0.14, h.u1 + 0.14, h.y1 + 0.12, h.y1 + 0.52, 0, 0.09, CR); W.art('swag', u, h.y1 + 0.32, 1.35, 0.34, 0.1, CR); } W.balcony(u - 0.95, u + 0.95, y + 0.1, q === 2 ? 0.65 : 0.5, CR, IRON); } W.box('trim', z2, L, y - 0.2, y - 0.02, 0, 0.12, CR); }
  F.lay(0, z1, [[G, T, 'plaster', PK]]); F.lay(z1, z2, [[G, T, 'plaster', YE]]); F.lay(z2, L, [[G, T, 'plaster', SA]]); W.box('plaster', e - 0.7, e + 0.7, G, T, 0, 0.08, CR); W.box('plaster', z2 - 0.05, z2 + 0.35, G, T, 0, 0.08, CR); awning(W, z2 + 0.4, e - 0.4, 3.75, col('#d9cfbd', 1.1), 1.5);
  W.strip('vertex', 0, L, T - 0.05, 0, T + 0.05, 0.85, -1, 0.1, RD); W.strip('vertex', 0, L, T + 0.05, 0.85, T + 0.2, 0.85, 0, 1, RD); W.strip('vertex', 0, L, T + 0.2, 0.85, T + 0.75, -0.3, 0.9, 0.4, col('#a8674a')); roofline(k, b, base, T + 0.5);
}

export const JUAN_BUILD = {
  [BRICK]: brick, [OCHRE]: ochre, [BLUE]: blue, [ARCHES]: arches, [SALMON]: salmonCorner,
  [STONE]: stone({ G: 4.4, f: 3.35, n: 3, pitch: 3.6, wall: col('#ecdcbc', 1.22), frame: col('#2f4a45') }),
  [TANDEM]: stone({ G: 4.8, f: 3.55, n: 4, pitch: 3.3, wall: col('#efe5d0', 1.22), frame: col('#3a3d3c'), bow: true, parapet: true }),
};
