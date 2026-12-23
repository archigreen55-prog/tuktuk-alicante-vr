// Alacant Terminal, the railway station: grey granite wings, two mirror-glass boxes over the entrances and the big clock between them. Redrawn by eye
// after open photos (docs/report-real-look.md); the sides are on none of them and carry on the granite. The operator's logo is left out.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { PANEL, GLASS, tiled } from './civic.js';

export const STATION = 'way/20987191', STATION_FRONT = [[4, 3]];
export const STATION_PALMS = [[-774.5, 170.5], [-771.8, 161.5], [-769.6, 152.6], [-767.4, 143.6], [-765.6, 134.8], [-764.6, 126]].flat();
const GRANITE = col('#d8cdbd', 1.05), EDGE = col('#8f867a'), BLACK = col('#17191b'), MIRROR = col('#e3eef8', 2.5), ROOF = col('#9d9a94'), STEP = col('#c9bda8'), LEAF = col('#4f6b2f'), METAL = col('#c9cbc8');
const WING = 7.4, TOP = 12.3, FLOOR = 1.4, CUT = 4.3, HALL = 11.6;
const inside = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };

export function station(k, b, base, H) {
  const p = pairs(b.p), n = p.length, wall = (a, c, ring = p) => { const W = new Wall(k, { a, b: c }, base), m = W.P(W.L / 2, 0, 0.3); return inside(ring, m[0], m[2]) ? new Wall(k, { a: c, b: a }, base) : W; };
  const clad = (W, u0, u1, y0, y1, z = 0) => tiled(W, PANEL, u0, u1, y0, y1, z, 12.8, 7.7, GRANITE), glass = (W, u0, u1, y0, y1, z) => tiled(W, GLASS, u0, u1, y0, y1, z, 10.4, 12.6, MIRROR);
  const cornice = (W) => { W.box('vertex', 0, W.L, 6.0, 6.3, 0, 0.35, BLACK); clad(W, 0, W.L, 6.3, WING, 0.12); };
  const window = (W, u, w, y0, y1) => { W.rect('vertex', u - w / 2 - 0.1, u + w / 2 + 0.1, y0 - 0.1, y1 + 0.1, 0.02, BLACK); glass(W, u - w / 2, u + w / 2, y0, y1, 0.035); };

  for (let i = 0; i < n; i++) {
    if (i >= 1 && i <= 5) continue; const W = wall(p[i], p[(i + 1) % n]), front = i === 7 || i === 53;
    clad(W, 0, W.L, -6, 6.3); if (W.L > 3) cornice(W); else clad(W, 0, W.L, 6.3, WING);
    if (W.L > 5) { const m = front ? 3 : Math.max(1, Math.round(W.L / 5)); for (let j = 0; j < m; j++) window(W, front ? W.L / 2 + (j - 1) * 3.7 : W.L * (j + 0.5) / m, front ? 2.2 : 1.9, 2.5, 4.6); }
  }
  k.polygon('stone', p, base + WING - 0.1, ROOF, 4);

  // the high part: clock wall in the middle, a glass box on either side, each over a deep entrance with steps
  const C = wall(p[3], p[4]), d = C.dir, o = C.n, mid = C.P(C.L / 2, 0, 0), at = (u, z) => [mid[0] + d[0] * u + o[0] * z, mid[2] + d[1] * u + o[1] * z];
  const half = C.L / 2 + 7.3, box = [at(-half, 0), at(half, 0), at(half, -13), at(-half, -13)];
  for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) { const W = wall(box[i], box[j], box); clad(W, 0, W.L, WING - 0.2, TOP); } k.polygon('stone', box, base + TOP - 0.05, ROOF, 4);
  clad(C, 0, C.L, -6, TOP + 0.35, 0.02); for (const [u, s] of [[0, -1], [C.L, 1]]) C.side('vertex', u, -6, TOP + 0.35, -3.8, 0.02, s, EDGE);
  { const u = C.L / 2 + 0.7, y = 9.3, R = 1.25, hand = (a, l, w) => { const s = Math.sin(a), c = Math.cos(a), q = [[-w, -0.25], [w, -0.25], [w, l], [-w, l]].map(([e, f]) => C.P(u + e * c + f * s, y - e * s + f * c, 0.14)), N = C.N(0); k.quad('vertex', q, [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], BLACK); };
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = Math.sin(a), c = Math.cos(a), w = i % 3 ? 0.05 : 0.075, q = [[-w, R - 0.42], [w, R - 0.42], [w, R], [-w, R]].map(([e, f]) => C.P(u + e * c + f * s, y - e * s + f * c, 0.1)), N = C.N(0); k.quad('vertex', q, [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], BLACK); } hand(1.0, 0.65, 0.05); hand(-0.3, 1.0, 0.035); }
  if (!k.lite) { C.image('marqart', 0.35, C.L - 0.35, 4.5, 5.15, 0.05, [0.003, 0.53, 0.62, 0.635]); C.rect('vertex', 0.9, C.L - 0.6, 1.95, 3.35, 0.04, BLACK); C.image('marqart', 0.95, C.L - 0.65, 2.95, 3.32, 0.06, [0.003, 0.44, 0.62, 0.52]); }
  C.box('stone', 0, C.L, -3, 1.35, 0, 1.3, STEP); if (!k.lite) for (let i = 0; i < 5; i++) { const q = C.P(0.7 + i * 1.25, 0, 0.7); k.revolve('vertex', q[0], q[2], base + 1.25, [[0.3, 0], [0.55, 0.3], [0.5, 0.65], [0.05, 0.9 + (i % 2) * 0.3]], 7, LEAF, { smooth: true }); }
  for (const [a, c] of [[1, 2], [5, 6]]) {
    const W = wall(p[a], p[c]), D = 3.75, L = W.L; W.rect('vertex', 0, L, FLOOR, CUT, 0, BLACK); glass(W, 0.3, L - 0.3, FLOOR + 0.1, 3.4, 0.03); W.rect('vertex', L / 2 - 0.06, L / 2 + 0.06, FLOOR, 3.4, 0.05, METAL); W.box('vertex', L / 2 - 1.8, L / 2 + 1.8, 3.4, 3.55, 0, 0.3, METAL);
    W.flat('stone', 0, L, FLOOR, 0, D - 1.2, 1, STEP); const m = k.lite ? 4 : 8; for (let i = 0; i < m; i++) W.box('stone', 0, L, -3, FLOOR * (m - i) / m - 0.01, D - 1.2 + i * 2.6 / m, D - 1.2 + (i + 1) * 2.6 / m, STEP);
    for (const [u, s] of [[0, 1], [L, -1]]) W.side('vertex', u, -3, CUT, 0, D, s, EDGE);
    const z = D + 0.35; glass(W, 0, L, CUT, TOP, z); W.flat('vertex', 0, L, CUT, 0, z, -1, BLACK); W.flat('vertex', 0, L, TOP, -1, z, 1, BLACK); for (const [u, s] of [[0, -1], [L, 1]]) { const A = W.P(u, 0, z), B = W.P(u, 0, 0), S = new Wall(k, s > 0 ? { a: [A[0], A[2]], b: [B[0], B[2]] } : { a: [B[0], B[2]], b: [A[0], A[2]] }, base); glass(S, 0, S.L, CUT, TOP, 0); }
    if (!k.lite) for (const q of [0.33, 0.66]) { const u = L * q; W.box('vertex', u - 0.03, u + 0.03, FLOOR + 0.9, FLOOR + 0.96, D - 1.2, D - 1.1, METAL); }
  }

  // the long hall behind, under a pitched roof with a strip of roof lights
  { const A = -13, B = -88, w = 11, q = (u, z, y) => { const [x, v] = at(u, z); return [x, base + y, v]; }; for (const s of [-1, 1]) { k.plate('metal', [q(s * w, A, 8.6), q(s * w, B, 8.6), q(s * 1.8, B, HALL - 0.45), q(s * 1.8, A, HALL - 0.45)], col('#8f979c')); k.plate('vertex', [q(s * 1.8, A, HALL - 0.45), q(s * 1.8, B, HALL - 0.45), q(0, B, HALL), q(0, A, HALL)], col('#b9cbd2')); const W = wall(at(s * w, A), at(s * w, B), [at(-w, A), at(w, A), at(w, B), at(-w, B)]); clad(W, 0, W.L, WING - 0.2, 8.6); }
    for (const z of [A, B]) { const N = [o[0] * (z === A ? 1 : -1), 0, o[1] * (z === A ? 1 : -1)]; k.quad('vertex', [q(-w, z, WING - 0.2), q(w, z, WING - 0.2), q(w, z, 8.6), q(-w, z, 8.6)], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], EDGE); k.quad('vertex', [q(-w, z, 8.6), q(w, z, 8.6), q(0, z, HALL), q(0, z, HALL)], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], EDGE); } }
}
