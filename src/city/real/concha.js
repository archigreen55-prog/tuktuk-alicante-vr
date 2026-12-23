// La Concha, the music stage on the Explanada (OpenStreetMap way/515871894; Miguel López González, 1954). A thin curved slab on three bent beams that
// hangs some eight metres out over a round stage without a single column, eight metres above the ground (Docomomo Ibérico). Its straight back looks at
// the sea, the round front at the promenade. The map gives no height, so the city builder used to put a house of four floors with balconies here.
// Drawn by eye after open photos and videos of concerts: the depth of the curve and the lattices in the plinth are a guess.
import * as THREE from 'three';
import { pairs } from '../geo.js';
import { Kit, CELL, col } from './kit.js';

export const CONCHA = 'way/515871894';
const DECK = 1.4;   // the stage above the pavement, as in data/facades.json
// the slab from its foot to the rim: forward from the back wall, height above the stage, half width, how much the sides hang down and how far they stay back
const CURVE = [[0.3, 0, 3.72, 0, -0.5], [0.16, 1.5, 3.68, 0, -0.42], [0.3, 3.0, 3.8, 0.04, -0.25], [0.95, 4.4, 4.3, 0.25, 0], [2.3, 5.55, 5.0, 0.65, 0.12], [4.2, 6.25, 5.55, 1.1, 0.4], [6.3, 6.6, 5.7, 1.5, 1.0], [8.15, 6.7, 5.35, 1.75, 2.1]];
const spline = (t) => { const n = CURVE.length - 1, i = Math.min(n - 1, Math.floor(t)), f = t - i, P = (j) => CURVE[Math.max(0, Math.min(n, j))], [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return b.map((v, q) => 0.5 * (2 * v + (c[q] - a[q]) * f + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * f * f + (3 * v - a[q] - 3 * c[q] + d[q]) * f * f * f)); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };

export function buildConcha({ city, H, mats, low }) {
  const group = new THREE.Group(), b = city.buildings.find((q) => q.id === CONCHA); if (!b) return { group, tris: 0 };
  const p = pairs(b.p), far = p.map((q, i) => [q, p[(i + 1) % p.length]]).sort((s, t) => Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]) - Math.hypot(s[0][0] - s[1][0], s[0][1] - s[1][1])), ends = [far[0], far[1]].flat();
  // the two long edges are the straight back: its outer corners give the axes of the stage
  let A = ends[0], B = ends[1]; for (const s of ends) for (const t of ends) if (Math.hypot(s[0] - t[0], s[1] - t[1]) > Math.hypot(A[0] - B[0], A[1] - B[1])) { A = s; B = t; }
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length, L = Math.hypot(B[0] - A[0], B[1] - A[1]), r = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], O = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  let f = [-r[1], r[0]]; if (f[0] * (cx - O[0]) + f[1] * (cz - O[1]) < 0) f = [r[1], -r[0]];
  const base = Math.max(...p.map((q) => H(...q))), at = (u, d, y) => [O[0] + r[0] * u + f[0] * d, base + y, O[1] + r[1] * u + f[1] * d], dir = (u, d, y) => [r[0] * u + f[0] * d, y, r[1] * u + f[1] * d], k = new Kit(false);
  const INNER = col('#e3bb78', 1.18), OUTER = col('#ecd7aa', 1.12), WALL = col('#ead5a4', 1.12), LIP = col('#f4e7c6', 1.12), WOOD = col('#8f6a48'), GRILLE = col('#6d4429'), DARK = col('#2f1e14'), PALE = col('#fff4d8', 1.05), STONE = col('#b99f78');

  // ---- the shell: one surface for the inside, the same moved outwards for the outside, a strip round the rim
  const N = low ? 14 : 28, M = low ? 10 : 20, T = CURVE.length - 1, S = (u, t) => { const [d, y, w, hang, back] = spline(t); return [u * w, d - back * u * u, DECK + y - hang * Math.abs(u) ** 2.3]; };
  const normal = (u, t) => { const e = 0.01, u0 = Math.max(-1, u - e), u1 = Math.min(1, u + e), t0 = Math.max(0, t - e), t1 = Math.min(T, t + e), a = S(u1, t), c = S(u0, t), g = S(u, t1), h = S(u, t0); return unit(cross([a[0] - c[0], a[2] - c[2], a[1] - c[1]], [g[0] - h[0], g[2] - h[2], g[1] - h[1]])); };   // in (across, up, forward)
  const grid = []; for (let i = 0; i <= N; i++) { const row = []; for (let j = 0; j <= M; j++) { const u = -1 + 2 * i / N, t = T * j / M, q = S(u, t); let n = normal(u, t); if (n[1] * 1 - n[2] * 1 > 0) n = n.map((v) => -v); const th = 0.26 - 0.12 * j / M; row.push({ q, n, i: at(q[0], q[1], q[2]), o: at(q[0] - n[0] * th, q[1] - n[2] * th, q[2] - n[1] * th), ni: dir(n[0], n[2], n[1]), no: dir(-n[0], -n[2], -n[1]), uv: [q[0] / 3, (q[2] + q[1]) / 3] }); } grid.push(row); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]], uv = q.flatMap((e) => e.uv); k.quad('trim', q.map((e) => e.i), q.map((e) => e.ni), uv, INNER); k.quad('trim', q.map((e) => e.o), q.map((e) => e.no), uv, OUTER); }
  const edge = (a, c, n) => k.quad('trim', [a.i, c.i, c.o, a.o], [n, n, n, n], [0, 0, 0.2, 0, 0.2, 0.05, 0, 0.05], LIP);
  for (let j = 0; j < M; j++) for (const [i, s] of [[0, -1], [N, 1]]) edge(grid[i][j], grid[i][j + 1], dir(s, 0, 0)); for (let i = 0; i < N; i++) edge(grid[i][M], grid[i + 1][M], unit(dir((grid[i][M].q[0] + grid[i + 1][M].q[0]) * 0.05, 1, 0)));
  // the three beams on its back, deep at the foot and gone before the rim
  const back = new Kit(false), beams = [];   // [-0.64, 0, 0.64]: left out for now, they shine through the thin slab as bright dots
  for (const u of beams) for (let j = 0; j < M - 1; j++) {
    const w = 0.17, cut = (m) => { const t = T * m / M, h = 0.62 * (1 - m / M) + 0.02, n0 = normal(u, t), n = n0[1] - n0[2] > 0 ? n0.map((v) => -v) : n0, q = S(u, t), P = (s, z) => at(q[0] + s - n[0] * z, q[1] - n[2] * z, q[2] - n[1] * z); return { a: P(-w, 0.255 - 0.12 * m / M), b: P(-w, h + 0.2), c: P(w, h + 0.2), d: P(w, 0.255 - 0.12 * m / M), n: dir(-n[0], -n[2], -n[1]) }; }, s = cut(j), e = cut(j + 1), l = dir(-1, 0, 0), g = dir(1, 0, 0), uv = [0, 0, 0.1, 0, 0.1, 0.2, 0, 0.2];
    back.quad('trim', [s.b, s.c, e.c, e.b], [s.n, s.n, e.n, e.n], uv, OUTER); back.quad('trim', [s.a, s.b, e.b, e.a], [l, l, l, l], uv, OUTER); back.quad('trim', [s.d, s.c, e.c, e.d], [g, g, g, g], uv, OUTER);
  }
  // rows of small round lights in the ceiling
  const disc = (u, t, R) => { const q = S(u, t), n0 = normal(u, t), n = n0[1] - n0[2] > 0 ? n0.map((v) => -v) : n0, a = unit(cross(n, [0, 0, 1])), c = cross(n, a), m = low ? 6 : 10, P = (s, z) => { const v = [0, 1, 2].map((e) => a[e] * Math.cos(s) * z + c[e] * Math.sin(s) * z + n[e] * 0.02); return at(q[0] + v[0], q[1] + v[2], q[2] + v[1]); }, nn = dir(n[0], n[2], n[1]); for (let i = 0; i < m; i += 2) { const s = (e) => e / m * Math.PI * 2; k.quad('vertex', [P(0, 0), P(s(i), R), P(s(i + 1), R), P(s(i + 2), R)], [nn, nn, nn, nn], [0, 0, 1, 0, 1, 1, 0, 1], (i / 2 + Math.round(u * 9)) % 5 ? PALE : LIP); } };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) disc(-0.68 + (i + (j % 2) * 0.5) * 0.182, 3.75 + j * 0.62, 0.15);

  // ---- the stage: a drum with a straight back, a lip round the boards, the conductor's desk in the middle of the front
  const C = [cx, cz], c2 = [(cx - O[0]) * f[0] + (cz - O[1]) * f[1] + 0.12, 5.85], a1 = Math.acos(Math.min(1, c2[0] / c2[1])), n = low ? 20 : 44, ring = Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI + a1 + (i / n) * (2 * Math.PI - 2 * a1); return [Math.sin(a) * c2[1], c2[0] + Math.cos(a) * c2[1], Math.sin(a), Math.cos(a)]; });
  const band = (y0, y1, z, c, mat = 'trim') => ring.slice(1).forEach((q, i) => { const o = ring[i], n0 = dir(o[2], o[3], 0), n1 = dir(q[2], q[3], 0); k.quad(mat, [at(o[0] + o[2] * z, o[1] + o[3] * z, y0), at(q[0] + q[2] * z, q[1] + q[3] * z, y0), at(q[0] + q[2] * z, q[1] + q[3] * z, y1), at(o[0] + o[2] * z, o[1] + o[3] * z, y1)], [n0, n1, n1, n0], [i * 0.27, y0 / 3, i * 0.27 + 0.27, y0 / 3, i * 0.27 + 0.27, y1 / 3, i * 0.27, y1 / 3], c); });
  band(-1.2, DECK - 0.26, 0, WALL); band(-1.2, 0.16, 0.07, STONE); band(DECK - 0.26, DECK, 0.2, LIP); ring.slice(1).forEach((q, i) => { const o = ring[i], d = [0, -1, 0]; k.quad('trim', [at(o[0], o[1], DECK - 0.26), at(q[0], q[1], DECK - 0.26), at(q[0] + q[2] * 0.2, q[1] + q[3] * 0.2, DECK - 0.26), at(o[0] + o[2] * 0.2, o[1] + o[3] * 0.2, DECK - 0.26)], [d, d, d, d], [0, 0, 1, 0, 1, 0.1, 0, 0.1], WALL); });
  const g0 = ring[0], g1 = ring[n], bk = dir(0, -1, 0); k.quad('trim', [at(g0[0], g0[1], -1.2), at(g1[0], g1[1], -1.2), at(g1[0], g1[1], DECK), at(g0[0], g0[1], DECK)], [bk, bk, bk, bk], [0, 0, 2.5, 0, 2.5, 0.8, 0, 0.8], WALL);
  const flat = ring.map((q) => { const w = at(q[0] + q[2] * 0.2, q[1] + q[3] * 0.2, 0); return [w[0], w[2]]; }); k.polygon('vertex', flat, base + DECK, WOOD);
  const F = c2[0] + c2[1], box = (u0, u1, d0, d1, y0, y1, c) => { const q = (u, d, y) => at(u, d, y), face = (P, m) => k.quad('trim', P, [m, m, m, m], [0, 0, 0.7, 0, 0.7, 0.4, 0, 0.4], c); face([q(u0, d1, y0), q(u1, d1, y0), q(u1, d1, y1), q(u0, d1, y1)], dir(0, 1, 0)); face([q(u0, d0, y0), q(u0, d1, y0), q(u0, d1, y1), q(u0, d0, y1)], dir(-1, 0, 0)); face([q(u1, d0, y0), q(u1, d1, y0), q(u1, d1, y1), q(u1, d0, y1)], dir(1, 0, 0)); face([q(u0, d0, y1), q(u1, d0, y1), q(u1, d1, y1), q(u0, d1, y1)], [0, 1, 0]); };
  box(-1.15, 1.15, F - 0.5, F + 0.75, -1.2, DECK + 0.03, WALL); box(-0.92, 0.92, F + 0.7, F + 0.8, 0.22, DECK - 0.16, LIP);
  // lattices of brown brick in the drum
  for (const g of [-61, -43, -25, 25, 43, 61]) { const a = g * Math.PI / 180, s = 0.66 / c2[1], q = (e, z, y) => at(Math.sin(a + e) * (c2[1] + z), c2[0] + Math.cos(a + e) * (c2[1] + z), y), m = dir(Math.sin(a), Math.cos(a), 0), put = (e0, e1, y0, y1, z, c) => k.quad('vertex', [q(e0, z, y0), q(e1, z, y0), q(e1, z, y1), q(e0, z, y1)], [m, m, m, m], [0, 0, 1, 0, 1, 1, 0, 1], c); put(-s, s, 0.34, 0.86, 0.02, DARK); for (let i = 0; i <= 8; i++) put(-s + i * s / 4 - 0.004, -s + i * s / 4 + 0.004, 0.34, 0.86, 0.035, GRILLE); for (let i = 0; i <= 3; i++) put(-s, s, 0.33 + i * 0.17, 0.37 + i * 0.17, 0.04, GRILLE); }
  // the city arms in stone on the back wall
  const coat = (y, h, w, z, mat, c, uv) => { const t = 1.55, d = spline(t)[0] + z; k.quad(mat, [at(-w, d, DECK + y), at(w, d, DECK + y), at(w, d, DECK + y + h), at(-w, d, DECK + y + h)].map((e) => e), [0, 1, 2, 3].map(() => dir(0, 1, 0)), uv, c); };
  const cell = CELL.coat; coat(1.72, 0.95, 0.4, 0.05, 'trim', STONE, [0, 0, 0.3, 0, 0.3, 0.3, 0, 0.3]); coat(1.8, 0.8, 0.33, 0.07, 'lm', STONE, [cell[2], cell[1], cell[0], cell[1], cell[0], cell[3], cell[2], cell[3]]);

  const g = k.build(mats, 'real concha'); for (const m of g.children) if (m.name.endsWith('trim')) m.castShadow = true; const g2 = back.build(mats, 'real concha beams'); for (const m of g2.children) m.castShadow = false; group.add(g, g2); group.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = false; o.updateMatrixWorld(true); } }); return { group, tris: g.userData.tris, centre: C };
}
