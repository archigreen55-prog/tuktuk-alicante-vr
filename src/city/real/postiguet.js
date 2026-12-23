// The seafront over the Postiguet beach, west to east, redrawn by eye after open street photos (Đuro Jiří, Panoramax; docs/report-real-look.md):
// the houses of the Avenida Juan Bautista Lafora, the public library, the towers on the cliff of the Virgen del Socorro, the house with the arches.
// The photos look along the shore, so backs and party walls are plain and the ground floors of the towers are a guess.
import { pairs } from '../geo.js';
import { col as tint } from './kit.js';
import { Front, spread, slab } from './rambla.js';
import { rest, frame, ribbon, bars } from './corners.js';
import { BentWall, bentHouses, glassy, awning, roofline } from './estels.js';
import { body, caps, glazed, tray, cornice } from './firstline.js';

const col = (h, k = 1) => tint(h, k * 1.14);   // these fronts look away from the sun most of the day
const w = (n) => 'way/' + n;
const DARK = w(269160706), GLASS = w(269160707), GREY = w(269160704), BAHIA = w(269160709), PINK = w(269160708), LIBRARY = w(22560736);
const BANDS = w(269839029), BLACK = w(269840508), ANGLES = w(269840518), REDS = w(269840506), SLABS = w(269840526), NET = w(269840528), GREEN = w(269840523), CURVED = w(269840515), LOGGIA = w(269840503), PEACH = w(269840511), ORANGE = w(269840520);
const FRAMES = w(269840501), WHITES = w(269840500), NEWEST = w(269858014), NAVY = w(269858016), ARCADE1 = w(269858020), ARCADE2 = w(732906981);
// the corners of the outline each front runs along, left to right from outside; the pitch and the height of the shops
const PLAN = {
  [DARK]: [[3, 2, 1, 0], 3.6, 3.5], [GLASS]: [[4, 3], 3.8, 3.5], [GREY]: [[4, 3, 2], 3.7, 3.4], [BAHIA]: [[4, 3], 3.9, 3.3], [PINK]: [[5, 4, 3, 2, 1], 3, 3.2], [LIBRARY]: [[8, 7, 6, 5], 4, 3],
  [BANDS]: [[4, 3, 2], 3.8, 3.2], [BLACK]: [[3, 2, 1], 3.6, 3.2], [ANGLES]: [[7, 6], 3.8, 3.2], [REDS]: [[3, 2], 3.8, 3.2], [SLABS]: [[8, 7], 3.8, 3.2], [NET]: [[6, 5], 3.8, 3.2], [GREEN]: [[7, 6], 3.8, 3.2], [CURVED]: [[5, 4], 3.8, 3.2],
  [LOGGIA]: [[3, 2], 3.8, 3.2], [PEACH]: [[3, 2], 3.8, 3.2], [ORANGE]: [[6, 5], 3.6, 3.2], [FRAMES]: [[16, 15], 4.2, 3.3], [WHITES]: [[15, 14], 4.2, 3.3], [NEWEST]: [[1, 0, 10, 9], 3.8, 3.3], [NAVY]: [[11, 10], 3.8, 3.3],
  [ARCADE1]: [[1, 0, 3], 3, 3], [ARCADE2]: [[3, 2, 1], 3, 3],
};
const NOSHOPS = new Set([LIBRARY, PINK, ARCADE1, ARCADE2]), { fronts, start, bays } = bentHouses(PLAN);
export const POSTIGUET_IDS = Object.keys(PLAN), POSTIGUET_FRONTS = fronts, postiguetBays = (b, base, k) => (NOSHOPS.has(b.id) ? [] : bays(b, base, k));
const IRON = col('#25282b'), STEEL = col('#8c9296'), WHITE = col('#f4f1ea', 1.18), BARK = col('#3b2c26'), CONCRETE = col('#d9cbb0', 1.14), SHADE = col('#3a3530'), YELLOW = col('#e6bf3a', 1.05), RED = col('#c9503f', 1.05), PALE = col('#dbd3c2');

// a front without shops: the wall along the edges of the plan, the other sides plain
const wallOf = (k, b, base, T, side) => { const p = pairs(b.p), n = p.length, q = PLAN[b.id][0], W = new BentWall(k, q.map((i) => p[i]), base); rest(k, b, base, q.slice(1).map((j, i) => (j === (q[i] + n - 1) % n ? j : q[i])), T, side); return W; };
const crown = (W, T, c, h = 0.9) => W.rect('plaster', 0, W.L, T, T + h, 0, c);
// deep terraces, floor by floor: some glazed in, some shaded, some open
// o: G, f, n, wall, tray (colours), z depth, h parapet, cols (number of flats), rail: 'solid' | 'iron' | 'glass', glazed: one in how many stays open, awn: colours, cut: slanted ends
// soffit: the colour of the underside; begin: the start() of the table the house belongs to
export function terraces(k, b, base, o, begin = start) {
  const { G = 4.4, f = 2.95, n, wall, band = wall, z = 1.3, h = 0.95, cols = 2, rail = 'solid', open = 3, awn = [], cut = 0.04, gap = 0, top = 0.9, bar = PALE } = o, T = G + n * f, [W, F] = begin(k, b, base, G, o.ground || wall, T + top, o.side || wall), L = W.L, cw = L / cols;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of spread(0.2, L - 0.2, 2.9)) F.window(u, Math.min(2.4, L / Math.round(L / 2.9) - 0.4), y + 0.08, y + 2.4, { frame: bar, shutter: col('#b7a88f'), seed: r * 5 + u, leaves: (r * 3 + Math.round(u)) % 5 ? null : 'closed' }); }
  F.lay(0, L, [[G, T, 'plaster', wall]]); crown(W, T, wall, top);
  for (let r = 0; r < n; r++) for (let q = 0; q < cols; q++) {
    const y = G + r * f, u = cw * (q + 0.5), wd = cw - gap, B = body(W, u, wd, z, cut), M = B.L, v = (r * 5 + q * 7 + (o.seed || 0)) % 11, hp = rail === 'solid' ? h : 0.12, a = cut + 0.05, c = M - a;
    B.rect('plaster', 0, M, y - 0.24, y + hp, 0, band); W.flat('plaster', u - wd / 2 + cut, u + wd / 2 - cut, y - 0.24, 0, z, -1, o.soffit || band.clone().multiplyScalar(0.7)); W.flat('plaster', u - wd / 2 + cut, u + wd / 2 - cut, y + 0.02, 0, z, 1, band);
    if (rail === 'iron') B.rail(0, M, y + 0.12, -0.03, 0.85, o.iron || STEEL, false); else if (rail === 'glass') { B.rect('vertex', 0, M, y + 0.12, y + 0.95, -0.03, o.pane || col('#8ea3a8')); B.rect('vertex', 0, M, y + 0.95, y + 1.02, -0.01, o.iron || STEEL); } else if (o.iron && !k.lite) B.box('vertex', 0, M, y + h + 0.12, y + h + 0.18, -0.08, -0.03, o.iron);
    if (v % open !== 0) ribbon(B, a, a + (c - a) * (v % 2 ? 1 : 0.55), y + (rail === 'solid' ? h : 0.98), y + f - 0.26, 1.0, o.blind || PALE, bar, r + q, -0.09);
    else if (awn.length && v % 3 !== 1) awning(B, a, c, y + f - 0.3, awn[(r + q) % awn.length], 0.55);
  }
  slab(W, 0, L, T + 0.1, z * 0.8, 0.28, o.cap || band, 'plaster'); roofline(k, b, base, T + 0.15); return [W, T, L];
}

const TOWERS = {
  [DARK]: { G: 4.8, n: 9, f: 2.85, wall: col('#6b5a4a', 1.05), band: col('#7e7868', 1.05), rail: 'iron', iron: col('#38513f'), z: 1.1, cols: 6, bar: col('#4a3d33'), blind: col('#6d5a48'), open: 2, awn: [col('#c9b98f')], ground: col('#5d554b') },
  [GLASS]: { G: 4.6, n: 9, f: 2.95, wall: col('#e8e8e4', 1.12), rail: 'iron', z: 1.35, cols: 1, open: 6, awn: [col('#6f6a62'), col('#33508c')], ground: SHADE },
  [BANDS]: { n: 11, wall: WHITE, band: WHITE, z: 1.35, cols: 3, cut: 0.9, open: 5, iron: STEEL, awn: [PALE] },
  [BLACK]: { n: 9, f: 3.05, wall: col('#4a4038'), band: col('#45403b'), rail: 'iron', iron: IRON, z: 1.7, cols: 3, open: 2, awn: [], bar: BARK, blind: col('#5a4a3c'), side: col('#b9ab96', 1.08), cap: col('#2e2a27') },
  [ANGLES]: { n: 9, wall: col('#cfc2ab', 1.1), band: col('#ece4d3', 1.14), z: 1.6, cols: 4, cut: 0.9, open: 2, awn: [col('#d9b45a'), col('#e8e2d2')] },
  [REDS]: { n: 9, wall: CONCRETE, band: col('#e2d5bb', 1.14), rail: 'iron', iron: IRON, z: 1.2, cols: 4, open: 2, awn: [RED, RED, col('#d86a52')], seed: 2 },
  [SLABS]: { n: 11, wall: col('#8a7560', 1.05), band: col('#dcceb4', 1.14), rail: 'iron', z: 1.6, cols: 1, cut: 1.1, open: 2, awn: [col('#a48e70')] },
  [NET]: { n: 11, wall: CONCRETE, band: col('#e9e2d2', 1.14), rail: 'iron', z: 1.3, cols: 4, cut: 0.35, open: 2, awn: [col('#e0783a'), col('#d9614f'), col('#e8e2d2')] },
  [GREEN]: { n: 11, wall: col('#6e6d62', 1.05), band: col('#85877c', 1.06), rail: 'glass', pane: col('#5e7076'), z: 1.4, cols: 2, gap: 0.5, open: 2, awn: [YELLOW], bar: col('#3b4142'), blind: col('#9a9684') },
  [CURVED]: { n: 11, wall: col('#8b7660', 1.05), band: col('#a08a72', 1.08), z: 1.5, cols: 1, cut: 1.4, open: 3, awn: [YELLOW], bar: BARK, blind: col('#d9d2bf'), iron: IRON },
  [LOGGIA]: { n: 11, wall: col('#6a5442', 1.02), band: col('#d9c7a8', 1.12), z: 1.5, cols: 1, open: 2, awn: [col('#e07a32')], bar: BARK, blind: col('#8d7458'), side: WHITE },
  [PEACH]: { n: 7, wall: col('#e8b58c', 1.14), band: col('#e8b58c', 1.14), z: 0.9, cols: 1, cut: 0.9, open: 8, bar: col('#3f9a90'), blind: col('#8fc2b8') },
  [ORANGE]: { n: 8, wall: col('#6b4128', 1.05), band: col('#c98a45', 1.12), z: 1.4, cols: 1, cut: 1.0, open: 2, awn: [col('#e58d72'), YELLOW], bar: BARK, blind: col('#7a553a'), iron: IRON },
  [NEWEST]: { n: 7, f: 3.1, wall: col('#c9c6bf', 1.12), band: WHITE, rail: 'glass', pane: col('#b9cfcf'), z: 1.7, cols: 2, open: 1, awn: [], side: col('#3a4148') },
  [NAVY]: { n: 11, wall: col('#59626a', 1.05), band: col('#4a5663', 1.08), rail: 'glass', pane: col('#5d7383'), z: 1.4, cols: 2, cut: 0.6, open: 2, awn: [col('#2f9a8a')], bar: col('#cfd6d8'), blind: col('#a9b4ba'), side: col('#efeadf', 1.14) },
};
const tower = (k, b, base) => terraces(k, b, base, TOWERS[b.id]);

// ---------- grey concrete: four stacks of slanted terraces with little pointed oriels, an open frame on the roof ----------
function grey(k, b, base) {
  const G = 6.4, f = 2.95, n = 8, T = G + n * f, C = col('#8d9287', 1.1), C2 = col('#9ba094', 1.1), o = { frame: BARK, shutter: col('#6b4a35') }, [W, F] = start(k, b, base, G, col('#77756c'), T + 1.2, C), L = W.L, cw = L / 4;
  for (let r = 0; r < n; r++) for (let q = 0; q < 4; q++) F.window(cw * (q + 0.62), cw * 0.62, G + r * f + 0.1, G + r * f + 2.45, { ...o, d: 0.6, seed: r + q * 3, leaves: (r * 3 + q) % 4 ? null : 'closed' });
  F.lay(0, L, [[G, T + 1.2, 'plaster', C]]);
  for (let q = 0; q < 4; q++) for (let r = 0; r < n; r++) { const y = G + r * f, u = cw * (q + 0.62), wd = cw * 0.72, B = body(W, u, wd, 1.5, 0.95), M = B.L, v = (r * 3 + q * 5) % 7;
    B.rect('plaster', 0, M, y - 0.3, y + 0.8, 0, C2); W.flat('plaster', u - wd / 2 + 0.6, u + wd / 2 - 0.6, y - 0.3, 0, 1.5, -1, col('#5d6058')); W.flat('plaster', u - wd / 2 + 0.6, u + wd / 2 - 0.6, y + 0.02, 0, 1.5, 1, C2); if (!k.lite) for (const t of [0.12, 0.3]) B.box('vertex', 0, M, y + 0.78 + t, y + 0.84 + t, -0.08, -0.02, t > 0.2 ? col('#8a6a48') : PALE);
    if (v < 2) ribbon(B, 1.3, M - 1.3, y + 0.8, y + f - 0.3, 0.9, PALE, IRON, r + q, -0.1); else if (v < 4) awning(B, 1.3, M - 1.3, y + f - 0.35, [col('#e08a3c'), col('#e0a088'), col('#e0a83c')][(r + q) % 3], 0.5);
    if (!k.lite) { const O = body(W, cw * (q + 0.13), 0.95, 0.5, 0.45); O.rect('slats', 0, O.L, y + 0.7, y + 2.0, 0, col('#6b4a35')); O.strip('plaster', 0, O.L, y + 2.0, 0, y + 2.45, -0.4, 0.6, 0.7, PALE); O.strip('plaster', 0, O.L, y + 0.3, -0.4, y + 0.7, 0, -0.6, 0.7, PALE); } }
  for (const u of [0.15, cw, cw * 2, cw * 3, L - 0.15]) W.box('plaster', u - 0.15, u + 0.15, T + 1.2, T + 2.9, -0.35, 0, C); W.box('plaster', 0, L, T + 2.6, T + 3.0, -0.4, 0.05, C2);
  W.box('vertex', 0.3, L * 0.55, 3.6, 4.4, 0, 0.14, col('#e8e6e0')); W.box('vertex', L * 0.58, L * 0.84, 3.6, 4.4, 0, 0.14, col('#4a8cc4')); W.box('vertex', L * 0.85, L - 0.2, 3.5, 4.4, 0, 0.16, col('#6e1f2a')); ribbon(W, 0.4, L - 0.4, 4.6, 5.9, 1.3, PALE, IRON, 3, 0.03); roofline(k, b, base, T + 0.4);
}

// ---------- the yellow house of the Hotel Bahía: two stacks of canted terraces, white frames between them ----------
function bahia(k, b, base) {
  const G = 6.6, f = 3.0, n = 5, T = G + n * f, Y = col('#e9b04a', 1.16), Y2 = col('#dda243', 1.14), TE = col('#1f7a74'), o = { frame: PALE, shutter: col('#b9ab92') }, [W, F] = start(k, b, base, 4.0, Y, T + 2.7, Y), L = W.L, m = [L * 0.17, L * 0.83], wd = L * 0.26;
  for (const u of spread(0.6, L - 0.6, 2.7)) frame(W, F.window(u, 1.1, 4.8, 6.0, { ...o, seed: u, leaves: null }), 0.12, 0.05, WHITE);
  for (let r = 0; r < n; r++) { const y = G + r * f; for (const u of m) F.window(u, wd - 0.9, y + 0.12, y + 2.35, { ...o, frame: IRON, d: 0.8, seed: r + u, leaves: null }); spread(L * 0.36, L * 0.64, 2.1).forEach((u, q) => { const h = F.window(u, 1.35, y + 0.55, y + 2.35, { ...o, seed: r * 3 + q, leaves: (r + q) % 3 ? null : 'closed' }); frame(W, h, 0.16, 0.07, WHITE); W.rail(h.u0, h.u1, y + 0.55, 0.1, 0.5, IRON, false); }); }
  spread(0.5, L - 0.5, 2.4).forEach((u, q) => { const h = F.window(u, 1.7, T + 0.6, T + 2.0, { ...o, seed: q, leaves: q % 3 ? null : 'closed' }); frame(W, h, 0.14, 0.05, WHITE); });
  F.lay(0, L, [[4.0, T + 2.7, 'plaster', Y]]); if (!k.lite) for (let y = 7; y < T; y += 0.75) W.rect('vertex', 0, L, y, y + 0.035, 0.012, Y2.clone().multiplyScalar(0.8));
  for (const u of m) for (let r = 0; r < n; r++) { const y = G + r * f, B = body(W, u, wd, 1.1, 0.7); B.rect('plaster', 0, B.L, y - 0.4, y + 0.35, 0, Y); B.profile('trim', 0, B.L, [[0, y - 0.42], [0.08, y - 0.36], [0.08, y - 0.26], [0, y - 0.22]], WHITE); W.flat('plaster', u - wd / 2 + 0.4, u + wd / 2 - 0.4, y - 0.4, 0, 1.1, -1, Y2); W.flat('plaster', u - wd / 2 + 0.4, u + wd / 2 - 0.4, y + 0.1, 0, 1.1, 1, Y2); B.rail(0.05, B.L - 0.05, y + 0.35, -0.03, 0.55, IRON, false); if ((r * 2 + Math.round(u)) % 3) awning(W, u - wd / 2 + 0.5, u + wd / 2 - 0.5, y + 2.5, TE, 0.9); }
  slab(W, 0, L, T + 0.25, 0.4, 0.35, WHITE); cornice(W, T + 2.7, 0.4, WHITE); W.box('trim', 0, L, 4.05, 4.5, 0, 0.18, Y2); W.box('vertex', 0.6, L * 0.33, 3.45, 3.95, 0, 0.1, col('#d9d5c8')); W.box('vertex', 0.05, 0.75, 3.9, 6.6, 0.05, 0.4, col('#3c4a78')); roofline(k, b, base, T + 2.4);
}

// ---------- the pink corner house: cream middle, stone balustrade, a round-shouldered stack of bays on the corner ----------
function pink(k, b, base) {
  const G = 4.6, f = [3.4, 3.9, 3.5, 3.2, 3.2], P = col('#d98f86', 1.14), P2 = col('#c27a72', 1.1), C = col('#efdfb4', 1.18), ys = f.reduce((a, h) => [...a, a[a.length - 1] + h], [G]), T = ys[5], W = wallOf(k, b, base, T, C), F = new Front(W), L = W.L, c0 = W.at[2], c1 = W.at[3], o = { frame: WHITE, shutter: col('#d9d5ca') };
  const front = spread(0.5, c0 - 0.6, 2.35), side = spread(c1 + 0.8, L - 0.5, 2.7);
  for (const u of [...front, ...side]) { const h = F.window(u, 1.15, 0.6, 3.3, { ...o, rise: 0.3, frame: IRON, seed: u, leaves: null }); if (!k.lite) for (const x of [0.25, 0.5, 0.75]) W.rect('vertex', h.u0 + 1.15 * x - 0.02, h.u0 + 1.15 * x + 0.02, 0.6, 3.1, 0.02, IRON);
    f.forEach((_, r) => { const y = ys[r], h2 = F.window(u, 1.15, y + (r > 2 ? 0.9 : 0.15), y + 2.65, { ...o, rise: r === 1 ? 0.25 : 0, seed: r * 3 + u, leaves: (r + Math.round(u)) % 3 ? null : 'closed' }); if (r === 1 || (r === 3 && Math.round(u) % 2)) W.balcony(u - 0.95, u + 0.95, y + 0.1, 0.6, C, IRON); if (r > 2) frame(W, h2, 0.1, 0.04, C); }); }
  const seams = [[0, front.length > 3 ? 1.9 : 0.8, P], [front.length > 3 ? 1.9 : 0.8, c0 - 2.2, C], [c0 - 2.2, c1 + 0.3, P], [c1 + 0.3, L - 2, C], [L - 2, L, P]];
  F.lay(0, L, [[0, G, 'plaster', C], [G, T, 'plaster', C]]); for (const [a, c, q] of seams) if (q === P && !k.lite) { const cut = [...front, ...side].filter((u) => u + 0.75 > a && u - 0.75 < c); let x = a; for (const u of [...cut, null]) { const e = u === null ? c : u - 0.72; if (e - x > 0.05) W.rect('plaster', x, e, G, T, 0.02, P); x = u === null ? c : u + 0.72; } for (const u of cut) { let y = G; f.forEach((h, r) => { W.rect('plaster', Math.max(a, u - 0.72), Math.min(c, u + 0.72), ys[r] + 2.8, ys[r + 1] + (r > 1 && r < 4 ? 0.7 : 0), 0.02, P); y += h; }); } } else if (q === P) W.rect('plaster', a, c, G, T, 0.015, P);
  // the stack of bays on the cut corner
  const q0 = W.P(c0 - 0.5, 0, 0), q1 = W.P(c1 + 0.5, 0, 0), S = new BentWall(k, [[q0[0], q0[2]], [q1[0], q1[2]]], base), B = body(S, S.L / 2, S.L, 0.95, 0.9), M = B.L;
  f.forEach((h, r) => { const y = ys[r]; B.rect('plaster', 0, M, y, y + 0.8, 0, P); B.rect('plaster', 0, M, y + 2.7, y + h, 0, P); for (const v of [M * 0.14, M * 0.5, M * 0.86]) { const t = v === M * 0.5 ? 1.3 : 0.8; ribbon(B, v - t / 2, v + t / 2, y + 0.8, y + 2.7, 0.65, col('#d9d5ca'), WHITE, r + Math.round(v)); } for (const [a, c] of [[0, M * 0.14 - 0.4], [M * 0.14 + 0.4, M * 0.5 - 0.65], [M * 0.5 + 0.65, M * 0.86 - 0.4], [M * 0.86 + 0.4, M]]) B.rect('plaster', a, c, y + 0.8, y + 2.7, 0, P); B.profile('trim', 0, M, [[0, y - 0.15], [0.16, y - 0.05], [0.16, y + 0.1], [0, y + 0.2]], C); });
  caps(S, S.L / 2, S.L, 0.95, G - 0.1, T + 0.1, P); B.rail(0, M, T + 0.1, -0.05, 0.9, IRON, false);
  slab(W, 0.1, c0 - 0.5, G, 0.95, 0.3, C); W.balustrade(0.1, c0 - 0.5, G, 0.95, 0.9, C, { piers: 4 }); if (!k.lite) for (const u of spread(0.4, c0 - 0.8, 1.7)) W.box('vertex', u - 0.05, u + 0.05, G - 0.85, G - 0.28, 0, 0.6, IRON);
  slab(W, 0.6, c0 - 0.5, ys[2] + 0.08, 0.7, 0.25, C); W.rail(0.7, c0 - 0.6, ys[2] + 0.1, 0.64, 0.95, IRON); if (!k.lite) for (let y = G + 0.6; y < T; y += 0.62) for (const [a, c, q] of seams) if (q === P) W.rect('vertex', a, c, y, y + 0.03, 0.028, P2);
  cornice(W, ys[4] + 0.1, 0.5, C); cornice(W, T + 0.3, 0.6, col('#b9694a')); W.rect('stone', 0, L, -5, 0, 0, C); roofline(k, b, base, T + 0.2);
}

// ---------- the public library: a long screen of glass and dark panels, blank ends, a green rail along the roof ----------
function library(k, b, base) {
  const p = pairs(b.p), C = col('#dfc9a4', 1.16), GR = col('#2f7a55', 1.05), BAR = col('#c9bf98', 1.05), PAN = col('#3d3f42'), GLZ = col('#7f8a92', 1.05), LOW = 9.5, B0 = 3.2, f = 2.85, n = 6, T = B0 + n * f + 0.5;
  for (let i = 0; i < p.length; i++) { const S = new BentWall(k, [p[(i + 1) % p.length], p[i]], base); S.rect('plaster', 0, S.L, -5, LOW, 0, C); if (i >= 8 && i < 13) S.rect('plaster', 0, S.L, -5, 2.8, 0.05, col('#8a4a34')); }
  k.polygon('stone', p, base + LOW, col('#c9b795')); b.h = base + T - (b.y || 0);
  const W = new BentWall(k, [8, 7, 6, 5].map((i) => p[i]), base), L = W.L, e = W.at[2], D = 8.8, g0 = 1.4;
  W.rect('plaster', 0, L, 0, B0, 0.01, C); W.rect('plaster', 0, g0, B0, T, 0, C); W.rect('plaster', e, L, B0, T, 0, C); [[0, -1], [L, 1]].forEach(([u, s]) => W.side('plaster', u, LOW - 0.1, T, -D, 0, s, C)); const Bk = new BentWall(k, [...W.pts.keys()].map((i) => { const u = W.at[i], q = W.P(Math.min(L, Math.max(0, u)), 0, -D); return [q[0], q[2]]; }).reverse(), base); Bk.rect('plaster', 0, Bk.L, LOW - 0.1, T, 0, C);
  for (let i = 1; i < W.at.length; i++) { const a = W.P(W.at[i - 1], T), c = W.P(W.at[i], T), d = W.P(W.at[i], T, -D), g = W.P(W.at[i - 1], T, -D); k.plate('stone', [a, c, d, g], col('#c9b795')); }
  const z = 0.55; W.flat('vertex', g0, e, B0, 0, z, -1, PAN); W.side('vertex', g0, B0, T, 0, z, -1, BAR); W.side('vertex', e, B0, T, 0, z, 1, BAR); W.flat('vertex', g0, e, T, 0, z, 1, BAR);
  const N = Math.round((e - g0) / 1.35), pw = (e - g0) / N;
  for (let r = 0; r < n; r++) { const y = B0 + r * f; W.rect('vertex', g0, e, y, y + 1.05, z, PAN, PAN.clone().multiplyScalar(1.35)); W.rect('vertex', g0, e, y + 1.05, y + f, z, GLZ.clone().multiplyScalar(0.8), GLZ.clone().multiplyScalar(1.15)); if (k.lite) continue;
    for (let i = 0; i < N; i++) { const q = (i * 7 + r * 5) % 9; if (q < 3) W.rect('vertex', g0 + i * pw, g0 + (i + 1) * pw, y + 1.08, y + f - 0.04, z + 0.01, [col('#a9b4ba'), col('#5f6a70'), col('#c4cbcd')][q]); } for (const t of [0.04, 0.52, 1.05]) W.rect('vertex', g0, e, y + t - 0.03, y + t + 0.03, z + 0.03, BAR); }
  if (!k.lite) for (let i = 0; i <= N; i++) W.box('vertex', g0 + i * pw - 0.05, g0 + i * pw + 0.05, B0 - 0.2, T + 0.1, z, z + (i % 3 ? 0.06 : 0.18), BAR);
  W.rect('vertex', g0, e, T - 0.5, T, z, PAN); for (const u of spread(0, L, k.lite ? 14 : 4.2)) W.box('vertex', u - 0.14, u + 0.14, T, T + 0.95, -0.35, -0.1, C); W.box('vertex', 0, L, T + 0.85, T + 1.15, -0.4, 0.15, GR); W.shift(-D + 0.4).box('vertex', 0, L, T + 0.85, T + 1.15, -0.2, 0.1, GR); for (const u of spread(e + 1, L - 1, 3.2)) W.box('vertex', u - 0.55, u + 0.55, 1.7, 2.8, 0, 0.04, IRON);
}

// ---------- the beige tower: a grid of raised frames, stacks of little terraces at both ends ----------
function frames(k, b, base) {
  const G = 4.8, f = 2.92, n = 15, T = G + n * f, C = col('#dcc6a2', 1.15), C2 = col('#e6d3b2', 1.16), o = { frame: PALE, shutter: col('#d9cdb4') }, [W, F] = start(k, b, base, G, C, T + 1.4, WHITE), L = W.L, a = 2.5, N = 12, pw = (L - 2 * a) / N;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (let i = 0; i < N; i++) { const wide = i % 4 === 2; if (i % 4 === 3) continue; F.window(a + pw * (i + (wide ? 1 : 0.5)), wide ? pw * 1.7 : pw * 0.6, y + (wide ? 0.25 : 0.8), y + 2.4, { ...o, d: wide ? 0.6 : 0.28, seed: r * 3 + i, leaves: (r * 5 + i * 3) % 5 ? null : 'closed' }); if (wide) { const u = a + pw * (i + 1); W.rail(u - pw * 0.85, u + pw * 0.85, y + 0.25, 0.05, 0.9, STEEL, false); } } for (const u of [a / 2, L - a / 2]) F.window(u, 1.5, y + 0.15, y + 2.4, { ...o, frame: IRON, seed: r + u, leaves: null }); }
  F.lay(0, L, [[G, T + 1.4, 'plaster', C]]);
  for (let i = 0; i <= N; i++) if (i % 4 !== 3) W.box('plaster', a + i * pw - 0.12, a + i * pw + 0.12, G - 0.2, T + 0.5, 0, 0.32, C2); for (let r = 0; r <= n; r++) W.box('plaster', a, L - a, G + r * f - 0.14, G + r * f + 0.14, 0, 0.24, C2);
  for (let r = 0; r < n; r++) for (const u of [a / 2, L - a / 2]) { const y = G + r * f, B = body(W, u, a - 0.1, 1.35, 0.55); B.rect('plaster', 0, B.L, y - 0.3, y + 0.35, 0, C2); W.flat('plaster', u - 0.9, u + 0.9, y - 0.3, 0, 1.35, -1, C); W.flat('plaster', u - 0.9, u + 0.9, y + 0.05, 0, 1.35, 1, C); bars(B, 0, B.L, y + 0.2, -0.02, STEEL, 3); }
  cornice(W, T + 1.4, 0.45, C2); roofline(k, b, base, T + 1.0);
}

// ---------- the tall white tower: a grid of glazed terraces with yellow awnings, a round stack on the left ----------
function whites(k, b, base) {
  const G = 4.8, f = 2.92, n = 15, T = G + n * f, C = col('#f1eee6', 1.17), o = { frame: PALE, shutter: col('#e6e1d4') }, [W, F] = start(k, b, base, G, C, T + 2.4, C), L = W.L, a = 2.6, N = 8, pw = (L - a) / N;
  for (let r = 0; r < n; r++) { const y = G + r * f; for (let i = 0; i < N; i++) { const u = a + pw * (i + 0.5), v = (r * 5 + i * 7) % 9, h = F.window(u, pw - 0.55, y + 0.3, y + 2.6, { ...o, d: v < 3 ? 1.0 : 0.2, frame: v < 3 ? BARK : PALE, seed: r * 7 + i, leaves: v === 5 ? 'closed' : null }); W.rail(h.u0, h.u1, y + 0.3, 0.05, 0.75, STEEL, false); if (v === 1 || v === 4 || (v === 7 && r % 2)) awning(W, h.u0, h.u1, y + 2.65, YELLOW, 1.0); } }
  F.lay(0, L, [[G, T + 2.4, 'plaster', C]]); for (let i = 0; i <= N; i++) W.box('plaster', a + i * pw - 0.16, Math.min(L, a + i * pw + 0.16), G - 0.2, T + 0.2, 0, 0.35, C); for (let r = 0; r <= n; r++) W.box('plaster', a, L, G + r * f - 0.1, G + r * f + 0.22, 0, 0.28, C);
  const B = body(W, a / 2, a, 1.2, 0.8); for (let r = 0; r < n; r++) glazed(B, G + r * f, f, 0.85, 2.55, C, PALE, WHITE, r + 1, 0.62); caps(W, a / 2, a, 1.2, G - 0.1, T + 0.1, C); W.box('plaster', 0, L, T + 2.2, T + 2.45, -0.3, 0.1, C); roofline(k, b, base, T + 1.6);
}

const STREET = 3;   // both halves stand on the level of the avenue
// ---------- the stone-coloured house with arches at street level and a tiled roof ----------
function arcade(k, b, base) {
  base = Math.min(base, STREET);
  const G = 4.4, f = 3.15, n = 4, T = G + n * f, C = col('#dcc3a0', 1.14), C2 = col('#ead9bd', 1.16), o = { frame: IRON, shutter: WHITE }, W = wallOf(k, b, base, T, C), F = new Front(W), L = W.L, edges = [0, ...W.at.slice(1)];
  for (let e = 1; e < edges.length; e++) for (const u of spread(edges[e - 1] + 0.35, edges[e] - 0.35, 2.15)) { const h = F.window(u, 1.35, 0.15, 3.3, { ...o, rise: 0.66, seed: u, leaves: null }); if (!k.lite) for (const x of [0.3, 0.6, 0.9, 1.05]) W.rect('vertex', h.u0 + x - 0.015, h.u0 + x + 0.015, 0.15, 2.4, 0.01, IRON); for (let r = 0; r < n; r++) { const y = G + r * f, h2 = F.window(u, 1.1, y + 0.15, y + 2.45, { ...o, seed: r * 3 + u, leaves: (r * 2 + Math.round(u)) % 3 ? 'closed' : null }); frame(W, h2, 0.16, 0.05, C2, false); if (!k.lite) W.box('trim', u - 0.14, u + 0.14, y + 2.45, y + 2.8, 0, 0.1, C2); W.balcony(u - 0.85, u + 0.85, y + 0.12, 0.55, C2, IRON); } }
  F.lay(0, L, [[0, G, 'plaster', C], [G, T, 'plaster', C]]); W.rect('stone', 0, L, -5, 0, 0, C); slab(W, 0, L, G - 0.25, 0.12, 0.2, C2); roofline(k, b, base, T);
  const p = pairs(b.p), m = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]), out = (q, s) => [m[0] + (q[0] - m[0]) * s, m[1] + (q[1] - m[1]) * s], TI = col('#ffffff'); p.forEach((q, i) => { const r = p[(i + 1) % p.length], a = out(q, 1.09), c = out(r, 1.09), d = out(r, 0.25), g = out(q, 0.25), l = Math.hypot(c[0] - a[0], c[1] - a[1]); k.plate('tile', [[a[0], base + T + 0.1, a[1]], [c[0], base + T + 0.1, c[1]], [d[0], base + T + 2.2, d[1]], [g[0], base + T + 2.2, g[1]]], TI, [0, 0, l / 2, 0, l * 0.3, 2.4, l * 0.2, 2.4]); }); k.polygon('vertex', p.map((q) => out(q, 0.25)), base + T + 2.2, col('#a8694a')); k.polygon('vertex', p.map((q) => out(q, 1.09)), base + T + 0.08, col('#b79a78'));
}

export const POSTIGUET_BUILD = { ...Object.fromEntries(Object.keys(TOWERS).map((id) => [id, tower])), [GREY]: grey, [BAHIA]: bahia, [PINK]: pink, [LIBRARY]: library, [FRAMES]: frames, [WHITES]: whites, [ARCADE1]: arcade, [ARCADE2]: arcade };
