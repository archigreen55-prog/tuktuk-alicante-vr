// The bullring of Alicante on Plaza de España, redrawn by eye after open photos (docs/report-real-look.md). The rings, the sand and the
// gate block follow the OpenStreetMap outline; heights are read from the photos.
import { Wall, col } from './kit.js';

export const ARENA = 'relation/3585366', ARENA_FRONT = [[28, 27]];
const C = [129.7, -759.3], R = { sand: 21.5, stand: 24, gallery: 36.3, wall: 45.0 }, EAVE = 15.6, SECTORS = 24;
const OCHRE = col('#f3dcc0', 1.1), STONE = col('#e9dcc0', 1.1), DARK = col('#241c17'), WOOD = col('#6b4a34', 0.8), IRON = col('#1d1f20'), YELLOW = col('#c9982f'), PLANK = col('#6b5a48');
const shade = (c, k) => c.clone().multiplyScalar(k), hole = (u, w, y0, y1, rise = 0, d = 0.35) => ({ u0: u - w / 2, u1: u + w / 2, y0, y1, rise, d });
const BAL = [0.004, 0.754, 0.246, 0.996];

// an opening with the dark behind it; `rail`: a balustrade in its lower part
function dark(W, h, rail) { W.rect('vertex', h.u0, h.u1, h.y0, h.y1 - (W.k.lite ? h.rise * 0.35 : 0), W.k.lite ? 0.03 : -h.d + 0.01, DARK); if (W.k.lite) return; if (h.rise) W.arch('trim', h, 0.16, 0.05, STONE); if (rail) { W.image('lm', h.u0, h.u1, h.y0, h.y0 + 0.75, -0.08, BAL, STONE); W.box('trim', h.u0, h.u1, h.y0 + 0.75, h.y0 + 0.85, -0.14, 0, STONE); } }
// a wooden gate under a fan light
function gate(W, h) {
  const spring = h.y1 - h.rise; if (W.k.lite) { W.rect('vertex', h.u0, h.u1, h.y0, h.y1 - h.rise * 0.35, 0.03, shade(WOOD, 0.8)); return; }
  const w = h.u1 - h.u0, z = -h.d + 0.02; W.rect('vertex', h.u0, h.u1, spring, h.y1, z, DARK); W.rect('wood', h.u0, h.u1, 0, spring, z, WOOD); W.arch('trim', h, 0.3, 0.07, STONE); W.box('wood', h.u0, h.u1, spring - 0.1, spring + 0.08, z, z + 0.1, WOOD);
  for (const s of [0.05, 0.53]) for (const [a, b] of [[0.3, 1.5], [1.7, 2.9], [3.1, spring - 0.3]]) if (b - a > 0.3) W.box('wood', h.u0 + w * s, h.u0 + w * (s + 0.42), a, b, z, z + 0.06, shade(WOOD, 1.25)); for (const q of [0.25, 0.5, 0.75]) W.box('wood', h.u0 + w * q - 0.04, h.u0 + w * q + 0.04, spring, h.y1 - Math.abs(q - 0.5) * h.rise * 0.9, z, z + 0.05, WOOD);
}

function ring(k, base) {   // the outer wall, flat from pillar to pillar: groups of three arched openings over a gate
  const P = (i) => { const a = Math.PI * 1.5 - i / SECTORS * Math.PI * 2, r = R.wall + 0.2; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; };
  for (let i = 0; i < SECTORS; i++) {
    const W = new Wall(k, { a: P(i), b: P(i + 1), seed: i * 0.37 }, base), m = W.L / 2, hs = [], [nx, nz] = W.n;
    if (!(nx < -0.36 && nx > -0.84 && nz > 0)) {   // not behind the gate block
      const g = i % 3 ? hole(m, 3.1, 0, 5.9, 1.5) : hole(m, 2.2, 0, 4.4, 1.05); hs.push(g); gate(W, g); for (const d of [-2.15, 0, 2.15]) for (const [y0, y1] of [[8.6, 11.0], [12.2, 14.6]]) { const h = hole(m + d, 1.15, y0, y1, 0.57); hs.push(h); dark(W, h, true); }
    }
    W.rect('plaster', 0, W.L, -5, 0, 0, shade(OCHRE, 0.9)); W.holes('plaster', 0, W.L, 0, EAVE, hs, OCHRE); W.box('plaster', -0.35, 0.45, 0, EAVE - 0.3, 0, 0.14, shade(OCHRE, 1.04)); W.box('plaster', W.L - 0.45, W.L + 0.35, 0, EAVE - 0.3, 0, 0.14, shade(OCHRE, 1.04));
    W.profile('trim', 0, W.L, [[0, EAVE - 0.35], [0.2, EAVE - 0.28], [0.35, EAVE - 0.05], [0, EAVE]], STONE);
  }
}
function inside(k, base) {
  const T = (mat, pts, seg, c, o) => k.revolve(mat, C[0], C[1], base, pts, seg, c, o), disc = (r) => Array.from({ length: 40 }, (_, i) => [C[0] + Math.cos(i * Math.PI / 20) * r, C[1] + Math.sin(i * Math.PI / 20) * r]);
  k.polygon('vertex', disc(R.sand), base + 0.12, col('#dc9a24')); T('vertex', [[R.stand, 0.12], [R.sand, 0.12]], 40, col('#c79a4a'));
  // the red fence, the passage behind it, the wall of the stands
  const red = col('#7c2119'); T('vertex', [[R.sand, 0.12], [R.sand, 1.45], [R.sand - 0.12, 1.45], [R.sand - 0.12, 0.12]], 40, red); if (!k.lite) { T('vertex', [[R.sand - 0.13, 0.62], [R.sand - 0.2, 0.62], [R.sand - 0.2, 0.5], [R.sand - 0.13, 0.5]], 40, col('#e8e2d2')); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2, W = new Wall(k, { a: [C[0] + Math.cos(a) * (R.sand - 0.35) - Math.sin(a) * -0.45, C[1] + Math.sin(a) * (R.sand - 0.35) + Math.cos(a) * -0.45], b: [C[0] + Math.cos(a) * (R.sand - 0.35) - Math.sin(a) * 0.45, C[1] + Math.sin(a) * (R.sand - 0.35) + Math.cos(a) * 0.45] }, base); W.box('vertex', 0, W.L, 0.1, 1.55, -0.12, 0.12, col('#eee8da')); } }
  // stone steps
  const n = 15, step = (R.gallery - R.stand) / n, y0 = 2.1, rise = 0.47, tread = col('#d9cdb4'), riser = col('#a89a7f'), top = y0 + n * rise;
  if (k.lite) T('vertex', [[R.gallery, top], [R.stand, y0], [R.stand, 0]], 40, col('#c3b79f')); else for (let i = 0; i < n; i++) { const r = R.stand + i * step, y = y0 + (i + 1) * rise; T('vertex', [[r + step, y], [r, y]], 60, tread); T('vertex', [[r, y], [r, y - rise]], 60, riser); } if (!k.lite) T('stone', [[R.stand, y0], [R.stand, 0]], 40, col('#d8cbb0'));
  const at = (a, r, s) => [C[0] + Math.cos(a) * r - Math.sin(a) * s, C[1] + Math.sin(a) * r + Math.cos(a) * s];
  for (let i = 0; i < 8; i++) {   // white stairs and the dark mouths of the passages between them
    const a = (i + 0.3) * Math.PI / 4, w = 0.45, q = [[R.stand + 0.1, -w], [R.stand + 0.1, w], [R.gallery, w], [R.gallery, -w]].map(([r, s]) => { const [x, z] = at(a, r, s); return [x, base + y0 + 0.52 + (r - R.stand) / step * rise, z]; }); k.plate('vertex', q, col('#efeadd'));
    const b = a + Math.PI / 8, r = R.stand + 4.5, y = y0 + 4.5 / step * rise, W = new Wall(k, { a: at(b, r, 1.6), b: at(b, r, -1.6) }, base); W.box('vertex', 0, W.L, y - 1.6, y + 1.05, -2.9, 0, col('#efe9db')); W.rect('vertex', 0.25, W.L - 0.25, y - 1.0, y + 0.85, 0.02, DARK); if (!k.lite) W.flat('vertex', 0.25, W.L - 0.25, y + 1.065, -1.6, -0.2, 1, DARK);
  }
  // two storeys of covered galleries: floors, benches, iron posts, rails
  const g1 = top + 0.15, g2 = g1 + 3.1, in2 = 15.1; T('vertex', [[R.wall - 0.2, in2 + 1], [R.wall - 0.6, g1]], 32, col('#4a3c30')); for (const y of [g1, g2]) { T('vertex', [[R.wall - 0.6, y + (y === g1 ? 2.2 : 1.9)], [R.gallery + 1, y + 0.3]], 32, PLANK); T('vertex', [[R.gallery + 1, y + 0.02], [R.gallery, y + 0.02], [R.gallery, y - 0.35]], 48, col(y === g2 ? '#e9e6da' : '#cbbd9f')); }
  if (!k.lite) for (const y of [g1, g2]) { const W = new Wall(k, { c: C, r: R.gallery, a0: 0 }, base), m = 96; for (let i = 0; i < m; i++) { const u = W.L * i / m; W.image('rail', u, u + W.L / m, y, y + 0.9, 0, [0, 0, 2, 1]); } T('vertex', [[R.gallery - 0.03, y + 0.95], [R.gallery - 0.03, y + 0.88]], 48, YELLOW); }
  for (let i = 0; i < 72; i++) { const u = [i, i + 1].map((q) => q / 72 * Math.PI * 2), c = ['#e9eef0', '#e9eef0', '#5aa6c4', '#e9eef0', '#d9b54a', '#e9eef0', '#7fb58a', '#e9eef0'][i % 8], [a, b] = u.map((t) => at(t, R.gallery - 0.06, 0)), W = new Wall(k, { a: b, b: a }, base), m = W.P(W.L / 2, 0, 1), inward = Math.hypot(m[0] - C[0], m[2] - C[1]) < R.gallery ? W : new Wall(k, { a, b }, base); if (!k.lite || i % 2 === 0) inward.rect('vertex', 0, W.L, g2 - 0.62, g2 - 0.02, 0, col(c)); }   // the coloured cloth under the upper rail
  const posts = k.lite ? 0 : 48; for (let i = 0; i < posts; i++) { const [x, z] = at(i * Math.PI / 24, R.gallery - 0.05, 0); k.revolve('vertex', x, z, base, [[0.14, g1], [0.09, g1 + 0.6], [0.08, g2 - 0.5], [0.16, g2 - 0.3], [0.1, g2 + 0.5], [0.08, in2 - 0.5], [0.18, in2 - 0.05]], 5, YELLOW); }
  // the tiled ring roof, its boards from below
  const tiles = [0.755, 0.755, 0.995, 0.995]; T('lm', [[R.wall + 1, EAVE - 0.02], [R.wall - 4, EAVE + 1.75]], 48, col('#d2ecee', 1.75), { region: tiles, around: 96 }); T('lm', [[R.wall - 4, EAVE + 1.75], [R.gallery - 0.5, in2 + 0.1]], 48, col('#d2ecee', 1.75), { region: tiles, around: 84 }); T('vertex', [[R.gallery - 0.5, in2 + 0.1], [R.gallery - 0.5, in2 - 0.08]], 48, YELLOW);
  if (!k.lite) { T('wood', [[R.gallery - 0.5, in2 - 0.02], [R.wall - 4, EAVE + 1.6]], 48, col('#c7a578')); T('vertex', [[R.wall, EAVE - 0.12], [R.wall + 1, EAVE - 0.05]], 48, shade(WOOD, 0.7)); }
}

function gateBlock(k, base) {   // the block on the square: two wings and the portal with its stepped gable
  const L = new Wall(k, { a: [90.4, -728.1], b: [97.4, -722.8], seed: 0.2 }, base), M = new Wall(k, { a: [96.5, -721.4], b: [104.3, -715.8], seed: 0.5 }, base), Q = new Wall(k, { a: [105.3, -716.9], b: [112.1, -711.9], seed: 0.8 }, base), TOP = 16.2, PT = 17.4;
  const face = shade(OCHRE, 0.94), pale = STONE;
  for (const W of [L, Q]) {
    const hs = [], c = W.L / 2 + (W === L ? -0.3 : 0.3); for (const d of [-2.0, 0, 2.0]) {
      const n = hole(c + d * 1.12, 1.2, 1.0, 4.4, 0.6, 0.18), a = hole(c + d, 1.2, 5.6, 8.2, 0, 0.14), b = hole(c + d, 1.2, 9.2, 12.0, 0, 0.14), t = hole(c + d, 1.2, 13.0, 14.9, 0, 0.6); hs.push(n, a, b, t);
      if (!k.lite) { for (const h of [n, a, b]) W.rect('plaster', h.u0, h.u1, h.y0, h.y1, -h.d, shade(face, 0.86)); W.arch('trim', n, 0.16, 0.04, pale); if (d) W.rect('vertex', n.u0 + 0.2, n.u1 - 0.2, 1.1, 1.7, -0.16, DARK); W.rail(t.u0, t.u1, t.y0, -0.1, 0.7, IRON, false); for (const h of [a, b, t]) for (const [u0, u1, y0, y1] of [[h.u0 - 0.16, h.u0, h.y0, h.y1], [h.u1, h.u1 + 0.16, h.y0, h.y1], [h.u0 - 0.16, h.u1 + 0.16, h.y1, h.y1 + 0.16], [h.u0 - 0.16, h.u1 + 0.16, h.y0 - 0.16, h.y0]]) W.box('trim', u0, u1, y0, y1, 0, 0.05, pale); } dark(W, t);
    }
    W.rect('plaster', 0, W.L, -5, 0, 0, shade(face, 0.85)); W.holes('plaster', 0, W.L, 0, TOP, hs, face); W.rect('plaster', 0, W.L, -1, 0.9, 0.03, shade(face, 0.82));
    if (!k.lite) for (const [d, n] of W === L ? [[0, 0]] : [[-2, 1], [0, 2], [2, 3]]) { const x = n * 160 / 1024; W.box('vertex', c + d - 0.66, c + d + 0.66, 11.95, 12.03, 0, 0.16, IRON); W.image('marqart', c + d - 0.62, c + d + 0.62, 5.1, 11.95, 0.14, [x + 0.002, 0.003, x + 0.152, 0.425]); }
  }
  { const W = M, c = W.L / 2, door = hole(c, 3.3, 0, 7.6, 1.65, 0.7), hs = [door], low = [door]; gate(W, door);
    for (const d of [-1.95, 0, 1.95]) for (const [y0, y1, r] of [[9.5, 12.3, 0.52], [13.7, 16.1, 0]]) { const h = hole(c + d, 1.05, y0, y1, r, 0.3); hs.push(h); W.window(h, { frame: col('#8a5a26'), leaves: null, seed: d + y0, lit: 0 }); if (!k.lite) { W.rail(h.u0, h.u1, y0, -0.05, 0.85, IRON, false); if (r) W.arch('trim', h, 0.18, 0.05, pale); else for (const [u0, u1, a, b] of [[h.u0 - 0.2, h.u0, y0, y1 + 0.2], [h.u1, h.u1 + 0.2, y0, y1 + 0.2], [h.u0, h.u1, y1, y1 + 0.2]]) W.box('trim', u0, u1, a, b, 0, 0.05, pale); } }
    W.rect('stone', 0, W.L, -5, 0, 0, pale); W.holes('stone', 0, W.L, 0, 9.0, low, pale); W.holes('plaster', 0, W.L, 9.0, PT, hs.slice(1), face);
    if (!k.lite) { for (let y = 0.7; y < 9; y += 0.68) for (const [u0, u1] of y < 7.4 ? [[0, door.u0 - 0.35], [door.u1 + 0.35, W.L]] : [[0, W.L]]) W.rect('vertex', u0, u1, y, y + 0.035, 0.012, shade(pale, 0.5)); W.art('crest', c, 8.4, 0.9, 0.8, 0.12, pale); for (const s of [-1, 1]) { const P = W.P(c + s * 3.5, 0, 0.55); W.box('vertex', c + s * 3.5 - 0.04, c + s * 3.5 + 0.04, 5.2, 5.3, 0, 0.55, IRON); k.revolve('vertex', P[0], P[2], base, [[0.02, 5.25], [0.12, 5.4], [0.2, 6.0], [0.05, 6.25]], 6, col('#e9dcb8')); } }
    for (const u of [0, W.L - 1.0]) W.box('stone', u, u + 1.0, 0, PT - 0.5, 0, 0.18, pale);
    W.profile('trim', -0.15, W.L + 0.15, [[0, PT - 0.5], [0.15, PT - 0.42], [0.5, PT - 0.1], [0.5, PT + 0.08], [0, PT + 0.14]], pale);
    // the gable: a low wall with a raised middle, the arms and the tiled letters
    const V = new Wall(k, { a: [W.P(0, 0, -1.1)[0], W.P(0, 0, -1.1)[2]], b: [W.P(W.L, 0, -1.1)[0], W.P(W.L, 0, -1.1)[2]] }, base), B = new Wall(k, { a: V.o.b, b: V.o.a }, base);
    for (const [u0, u1, y0, y1] of [[0.2, W.L - 0.2, PT, 19.5], [c - 1.75, c + 1.75, 19.5, 20.7]]) { W.rect('plaster', u0, u1, y0, y1, 0.02, face); B.rect('plaster', W.L - u1, W.L - u0, y0, y1, 0, face); W.side('plaster', u0, y0, y1, -1.1, 0.02, -1, face); W.side('plaster', u1, y0, y1, -1.1, 0.02, 1, face); W.box('trim', u0 - 0.15, u1 + 0.15, y1, y1 + 0.18, -1.2, 0.22, pale); }
    const e = 0.002; W.image('civic', c - 3.3, c - 1.35, 18.2, 18.85, 0.08, [0.5 + e, e, 0.705 - e, 0.125 - e]); W.image('civic', c + 1.35, c + 3.3, 18.2, 18.85, 0.08, [0.705 + e, e, 0.91 - e, 0.125 - e]); W.image('civic', c - 0.42, c + 0.42, 17.62, 18.05, 0.08, [0.91 + e, e, 1 - e, 0.125 - e]); W.art('coat', c, 19.2, 1.3, 1.5, 0.06, shade(pale, 0.95));
  }
  for (const W of [L, Q]) { W.profile('trim', 0, W.L, [[0, TOP - 0.3], [0.12, TOP - 0.25], [0.35, TOP], [0.35, TOP + 0.15], [0, TOP + 0.2]], pale); }
  for (const [a, b, t] of [[[93.4, -732.2], [90.4, -728.1], TOP], [[112.1, -711.9], [115, -715.9], TOP], [[97.4, -722.8], [96.5, -721.4], PT], [[104.3, -715.8], [105.3, -716.9], PT], [[115, -715.9], [106.6, -720.2], TOP], [[106.6, -720.2], [99.8, -724.9], TOP], [[99.8, -724.9], [93.4, -732.2], TOP]]) { const W = new Wall(k, { a, b }, base); W.rect('plaster', 0, W.L, -5, t, 0, face); }
  k.polygon('stone', [[93.4, -732.2], [90.4, -728.1], [97.4, -722.8], [96.5, -721.4], [104.3, -715.8], [105.3, -716.9], [112.1, -711.9], [115, -715.9], [106.6, -720.2], [99.8, -724.9]], base + TOP + 0.02, col('#c9b39a'));
  // low annexes against the round wall
  for (const [p, h] of [[[[89.5, -779.9], [76.8, -779.4], [78.2, -773.1], [80.9, -765.9], [84.6, -765.6], [86.6, -774]], 4.4], [[[84.6, -765.6], [80.9, -765.6], [80.4, -755.9], [84.6, -755.9]], 6.2], [[[140.6, -715.2], [142.1, -711.5], [151.6, -715.3], [150, -719]], 11]]) { const m = [0, 1].map((i) => p.reduce((a, q) => a + q[i], 0) / p.length); p.forEach((a, i) => { const b = p[(i + 1) % p.length], W = new Wall(k, { a, b }, base), q = W.P(W.L / 2, 0, 0.2), r = W.P(W.L / 2, 0, -0.2), out = Math.hypot(q[0] - m[0], q[2] - m[1]) > Math.hypot(r[0] - m[0], r[2] - m[1]) ? W : new Wall(k, { a: b, b: a }, base); out.rect('plaster', 0, out.L, -5, h, 0, shade(OCHRE, 1.02)); out.box('trim', 0, out.L, h - 0.1, h + 0.12, -0.2, 0.1, STONE); }); k.polygon('stone', p, base + h, col('#c9b39a')); }
}
export const arena = (k, b, base) => { ring(k, base); inside(k, base); gateBlock(k, base); };
