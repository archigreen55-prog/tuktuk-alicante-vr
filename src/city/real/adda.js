// ADDA, the concert hall of the Diputación (Juan Antonio García Solera): white stone bands above a black foot, a tall box over the stage, long louvres
// towards the square and a glazed foyer under stepped boxes at the yard. Redrawn by eye after two open photos (docs/report-real-look.md); the south and
// the east side are not on them and carry on the bands of the north corner.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { PANEL, GLASS, tiled } from './civic.js';

export const ADDA = 'way/138298706', ADDA_FRONT = [[8, 7]];
const SUNNY = col('#ffffff', 1.42), SHADY = col('#fff4e6', 2.05), SLAT = col('#efece4', 1.12), BLACK = col('#1b1c1f'), SLOT = col('#101215'), ROOF = col('#b5b2aa'), ASPHALT = col('#8d8d90'), LINE = col('#d6a63c', 1.15);
const TOP = 15, HALL = 21.5, FOOT = 2.3;
const inside = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };

export function adda(k, b, base, H) {
  let WHITE = SHADY;   // only the side of the square and the hall above it see the sun
  const p = pairs(b.p);
  // the wall between two corners; `x` below runs from corner i whichever way the wall itself runs
  const wall = (ring, i, j) => { let W = new Wall(k, { a: ring[i], b: ring[j] }, base); const m = W.P(W.L / 2, 0, 0.3), turn = inside(ring, m[0], m[2]); if (turn) W = new Wall(k, { a: ring[j], b: ring[i] }, base); W.seg = (x0, x1) => (turn ? [W.L - x1, W.L - x0] : [x0, x1]); W.left = !turn; return W; };
  const clad = (W, x0, x1, y0, y1, z = 0) => { const [u, v] = W.seg(x0, x1); tiled(W, PANEL, u, v, y0, y1, z, 19.2, 10.4, WHITE); };
  const glass = (W, x0, x1, y0, y1, z) => { const [u, v] = W.seg(x0, x1); tiled(W, GLASS, u, v, y0, y1, z, 12.8, 12.8); };
  // a stone box in front of the wall: its face, both ends, the soffit and the ledge
  const block = (W, x0, x1, y0, y1, z0, z1) => { clad(W, x0, x1, y0, y1, z1); const [u, v] = W.seg(x0, x1); W.side('vertex', u, y0, y1, z0, z1, -1, SLAT); W.side('vertex', v, y0, y1, z0, z1, 1, SLAT); W.flat('vertex', u, v, y0, z0, z1, -1, SLAT); W.flat('vertex', u, v, y1, z0, z1, 1, SLAT); };
  const foot = (W, x0, x1, y, z = -0.9) => { const [u, v] = W.seg(x0, x1); W.rect('vertex', u, v, -6, y, z, BLACK); W.flat('vertex', u, v, y, z, 0, -1, BLACK); };
  // bands of stone with deep dark slots of windows between them
  const banded = (W, x0, x1, y0, y1, slots) => { let y = y0; for (const [s, t] of [...slots, [y1, y1]]) { clad(W, x0, x1, y, s); if (t > s) { const [u, v] = W.seg(x0, x1); glass(W, x0, x1, s, t, -0.14); W.flat('vertex', u, v, s, -0.14, 0, 1, SLAT); W.flat('vertex', u, v, t, -0.14, 0, -1, SLOT); } y = t; } };
  const SLOTS = [[5.2, 5.95], [8.3, 9], [11.7, 12.3]];

  // the yard: white wing, a glass slit from the ground to the roof, three stepped boxes over the long window of the foyer
  const Y = wall(p, 8, 7);
  banded(Y, 0, 2.4, FOOT, TOP, SLOTS); clad(Y, 2.4, 8.1, FOOT, TOP); glass(Y, 8.1, 11, 0.9, TOP - 0.1, -0.35); foot(Y, 0, Y.L, FOOT);
  if (!k.lite) for (const x of [8.1, 9.05, 10, 10.95]) { const [u, v] = Y.seg(x, x + 0.08); Y.box('vertex', u, v, 0.9, TOP - 0.1, -0.35, -0.2, BLACK); }
  clad(Y, 11, Y.L, FOOT, 3.5); clad(Y, 11, 12.1, 3.5, 6.9); clad(Y, Y.L - 0.3, Y.L, 3.5, 6.9); glass(Y, 12.1, Y.L - 0.3, 3.5, 6.9, -0.3); clad(Y, 11, Y.L, 6.9, 9);
  for (const [x0, x1, y, t, out] of [[11, 19.5, 9.9, 15.4, 0.9], [19.5, 27.5, 9.2, 14.6, 0.45], [27.5, 34.2, 11.9, 14.1, 0.05]]) { const m = 12.5; clad(Y, x0, x1, 9, y, 0); if (y < m) block(Y, x0, x1, y, m - 0.1, -1.5, out); block(Y, x0, x1, m + 0.5, t, -1.5, out); glass(Y, x0 + (x0 === 11 ? 2.4 : 0), x1, m - 0.1, m + 0.5, -0.1); if (x0 === 11) block(Y, x0, x0 + 2.4, m - 0.1, m + 0.5, -1.5, out); glass(Y, x0 + (x0 === 11 ? 2.4 : 0), x1, y - 0.55, y, 0.03); }
  block(Y, 34.2, 36.2, 9, 11.8, -1.5, 0.05);
  // the wing at the avenue and the sides that no photo shows
  for (const [i, j] of [[8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 0], [0, 1]]) { const W = wall(p, i, j); banded(W, 0, W.L, FOOT, TOP, SLOTS); foot(W, 0, W.L, FOOT); }
  for (const [i, j] of [[4, 5], [5, 6], [6, 7]]) { const W = wall(p, i, j); banded(W, 0, W.L, FOOT, 9, [[5.2, 5.95]]); foot(W, 0, W.L, FOOT); }

  // the square: a black foot, a white lip, louvres; the box of the hall stands flush over the middle
  WHITE = SUNNY; const LOW = 5.4;
  const louvre = (W, x0, x1, y0, y1) => { const [u, v] = W.seg(x0, x1); W.rect('vertex', u, v, y0, y1, -0.18, SLOT); const n = Math.round((y1 - y0) / (k.lite ? 1.1 : 0.55)), s = (y1 - y0) / n; for (let i = 0; i < n; i++) W.box('vertex', u, v, y0 + (i + 0.28) * s, y0 + (i + 0.86) * s, -0.16, 0.04, SLAT); };
  for (const [i, j, top, lo, hi, hall] of [[1, 2, TOP, 6.8, 13.1, 0], [2, 3, HALL, 6.1, 9.9, 1], [3, 4, TOP - 1.5, 6.6, 11.4, 0]]) { const W = wall(p, i, j); foot(W, 0, W.L, LOW, -0.7); clad(W, 0, W.L, LOW, lo); if (hall) { louvre(W, 0, W.L, lo, hi); clad(W, 0, W.L, hi, TOP); } else { louvre(W, 0, W.L, lo, hi); clad(W, 0, W.L, hi, top); } if (i === 1) { const [u, v] = W.seg(1.2, 8); W.box('vertex', u, v, 8.6, 10.3, -0.1, 0.12, SLOT); glass(W, 1.4, 7.8, 8.75, 10.15, 0.13); } if (i === 1) { const [u, v] = W.seg(9, 11.6); W.box('vertex', u - 0.3, v + 0.3, 3.1, 3.4, -0.7, 0.9, SLAT); glass(W, 9, 11.6, -1, 3.1, -0.66); } }

  // the roof, and the hall above it: white to the square and to the sides, black to the avenue
  k.polygon('stone', p.slice(0, 4).concat(p.slice(8)), base + TOP - 0.5, ROOF); k.polygon('stone', [p[3], p[4], p[5], p[6], p[7], p[8]], base + 8.6, ROOF);
  const d = [(p[3][0] - p[2][0]) / 41.6, (p[3][1] - p[2][1]) / 41.6], e = [-d[1], d[0]], A = p[2], B = [A[0] + d[0] * 36, A[1] + d[1] * 36], C = [B[0] + e[0] * 31, B[1] + e[1] * 31], D = [A[0] + e[0] * 31, A[1] + e[1] * 31], ring = [A, B, C, D];
  for (const [i, j, y] of [[0, 1, TOP], [1, 2, 8], [3, 0, TOP - 1]]) { const W = wall(ring, i, j); clad(W, 0, W.L, y, HALL); } const E = wall(ring, 2, 3); E.rect('vertex', 0, E.L, TOP - 1, HALL, 0, BLACK); k.polygon('stone', ring, base + HALL - 0.2, ROOF);
  // the wall between the high southern part and the low northern one
  const S = new Wall(k, { a: p[8], b: p[3] }, base), m = S.n[1] < 0 ? S : new Wall(k, { a: p[3], b: p[8] }, base); tiled(m, PANEL, 0, m.L, 8, TOP, 0, 19.2, 10.4, WHITE);

  // the yellow lattice of the yard
  if (!k.lite) { const o = p[8], a = [p[7][0] - o[0], p[7][1] - o[1]].map((v) => v / Y.L), n = [Y.n[0], Y.n[1]], at = (x, z, y = 0.03) => { const X = o[0] + a[0] * x + n[0] * z, Z = o[1] + a[1] * x + n[1] * z; return [X, Math.max(H(X, Z), H(X + 1, Z), H(X, Z + 1), H(X - 1, Z), H(X, Z - 1)) + 0.12 + y, Z]; }, bar = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), c = Math.max(1, Math.round(l / 4)), s = [-(z1 - z0) / l * 0.07, (x1 - x0) / l * 0.07]; for (let i = 0; i < c; i++) { const q = i / c, t = (i + 1) / c, A = [x0 + (x1 - x0) * q, z0 + (z1 - z0) * q], B = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]; k.plate('vertex', [at(A[0] - s[0], A[1] - s[1]), at(B[0] - s[0], B[1] - s[1]), at(B[0] + s[0], B[1] + s[1]), at(A[0] + s[0], A[1] + s[1])], LINE); } };
    const X0 = 2, X1 = 26, Z0 = 3, Z1 = 17, w = X1 - X0, h = Z1 - Z0; for (let c = -h; c < w; c += 2.6) { for (const s of [0, 1]) { const q = Math.max(0, -c), r = Math.min(h, w - c); if (r - q < 0.5) continue; bar(X0 + c + q, s ? Z1 - q : Z0 + q, X0 + c + r, s ? Z1 - r : Z0 + r); } } bar(X0, Z0, X1, Z0); bar(X0, Z1, X1, Z1); bar(X0, Z0, X0, Z1); bar(X1, Z0, X1, Z1);
    for (let x = X0 - 1; x < X1 + 1; x += 2) for (let z = Z0 - 1; z < Z1 + 1; z += 2) k.plate('asphalt', [at(x, z, 0), at(x + 2, z, 0), at(x + 2, z + 2, 0), at(x, z + 2, 0)], ASPHALT, [x / 4, z / 4, (x + 2) / 4, z / 4, (x + 2) / 4, (z + 2) / 4, x / 4, (z + 2) / 4]); }
}
