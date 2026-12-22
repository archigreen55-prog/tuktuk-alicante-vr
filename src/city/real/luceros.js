// Plaza de los Luceros: the Fuente de Levante (Daniel Bañuls, 1930) and the garden round it, drawn after open photos.
// The square is a cross turned to the four avenues: niches and statues look down the avenues, the horses stand between them.
import * as THREE from 'three';
import { Kit, col } from './kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sculpt, place } from './sculpt.js';

const CX = -409, CZ = -28.3, TURN = 1.17, FLAT = 24, EDGE = 31;   // TURN: the direction of Avinguda de Federico Soto
const POOL = 11.4, BOWL = 4.75, RIM = 1.75;
export const inLuceros = (x, z, r = 29.5) => Math.hypot(x - CX, z - CZ) < r;

// the height data has a mound where the fountain stands: the garden is level, its edge meets the street
export function levelLuceros(terrain) {
  let y = 0, n = 0; for (let a = 0; a < 6.28; a += 0.1) { y += terrain.height(CX + Math.cos(a) * EDGE, CZ + Math.sin(a) * EDGE); n++; } y /= n;
  for (let j = 0; j < terrain.rows; j++) for (let i = 0; i < terrain.cols; i++) {
    const x = terrain.x0 + i * terrain.dx - CX, z = terrain.z0 + j * terrain.dz - CZ, r = Math.hypot(x, z); if (r > EDGE + 1) continue;
    const e = r > 1 ? terrain.height(CX + x / r * (EDGE + 6), CZ + z / r * (EDGE + 6)) : y, t = Math.max(0, Math.min(1, (r - FLAT) / (EDGE + 6 - FLAT))); terrain.set(i, j, y + (e - y) * t);
  }
}

const STONE = col('#e6d2a8', 0.92), PALE = col('#eedfbd', 0.95), OCHRE = col('#cfa566', 0.9), RED = col('#7a2f22', 0.8), DARK = col('#54170f', 1.0), HOLE = col('#2a1c14'), WATER = col('#7fc9c4', 1.15), SAND = col('#f2d3a4', 1.2);

// ---------- figures: x looks out, y up ----------
const L = (a, ra, b, rb, k) => [...a, ra, ...b, rb, k], ball = (p, r, k = 0.03) => [...p, r, p[0], p[1] + 0.001, p[2], r, k];
function curl(c, r, n, w, a0, dir, z = 0) { const l = []; for (let i = 0; i < n; i++) { const t = i / n, a = a0 + dir * t * 6.6, q = r * (1 - t * 0.85), u = (i + 1) / n, b = a0 + dir * u * 6.6, s = r * (1 - u * 0.85); l.push(L([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2] + z * t], w * (1 - t * 0.5), [c[0] + Math.cos(b) * s, c[1] + Math.sin(b) * s, c[2] + z * u], w * (1 - u * 0.5), 0.03)); } return l; }
function cone(p, r, h) { return Array.from({ length: 5 }, (_, i) => ball([p[0], p[1] + h * i / 5, p[2]], r * (1 - i / 5.6), 0.02)); }
function horse() {
  const q = [
    L([-0.75, 2.15, 0], 0.4, [0.0, 2.12, 0], 0.37, 0.05), L([0, 2.12, 0], 0.37, [0.5, 2.3, 0], 0.42, 0.15), L([0.5, 2.4, 0], 0.4, [0.72, 3.1, 0], 0.27, 0.2), L([0.72, 3.1, 0], 0.27, [0.5, 3.62, 0], 0.2, 0.15),   // body, chest, neck
    L([0.45, 3.62, 0.04], 0.2, [0.12, 3.18, 0.1], 0.13, 0.08), L([0.12, 3.18, 0.1], 0.13, [-0.02, 2.98, 0.12], 0.1, 0.05), L([0.36, 3.75, -0.12], 0.06, [0.28, 3.95, -0.13], 0.02, 0.03), L([0.36, 3.75, 0.18], 0.06, [0.28, 3.95, 0.19], 0.02, 0.03),   // the head turned back
    ball([-0.72, 2.12, 0.18], 0.36, 0.15), ball([-0.72, 2.12, -0.18], 0.36, 0.15),
  ];
  for (const [s, x, kx] of [[1, 0.5, 0.12], [-1, 0.42, -0.02]]) q.push(L([x, 2.2, s * 0.2], 0.22, [x + kx, 1.35, s * 0.22], 0.12, 0.1), L([x + kx, 1.35, s * 0.22], 0.12, [x, 0.75, s * 0.22], 0.075, 0.04), L([x, 0.75, s * 0.22], 0.08, [x + 0.1, 0.6, s * 0.22], 0.12, 0.03));
  for (const [s, x] of [[1, -0.78], [-1, -0.62]]) q.push(L([x, 2.05, s * 0.2], 0.3, [x + 0.12, 1.5, s * 0.23], 0.15, 0.12), L([x + 0.12, 1.5, s * 0.23], 0.14, [x - 0.14, 1.15, s * 0.23], 0.085, 0.04), L([x - 0.14, 1.15, s * 0.23], 0.085, [x - 0.02, 0.72, s * 0.23], 0.07, 0.03), L([x - 0.02, 0.72, s * 0.23], 0.08, [x + 0.08, 0.6, s * 0.23], 0.12, 0.03));
  // the mane in curls down the outer side of the neck, a cone on the head, the tail
  for (let i = 0; i < 8; i++) { const t = i / 7, x = 0.55 + 0.5 * Math.sin(0.5 + t * 2.0), y = 3.92 - t * 1.75; for (const s of [-1, 0, 1]) q.push(ball([x - Math.abs(s) * 0.1, y + (s ? 0.1 : 0), s * 0.2], 0.17 - 0.02 * t, 0.025)); }
  q.push(...cone([0.42, 3.98, 0.02], 0.16, 0.62), L([-1.08, 2.35, 0], 0.13, [-1.25, 1.7, 0.05], 0.17, 0.05), L([-1.25, 1.7, 0.05], 0.17, [-1.1, 1.15, 0.08], 0.09, 0.04));
  // the child on its back, whispering
  q.push(L([-0.38, 2.62, 0.02], 0.15, [-0.3, 3.0, 0.02], 0.15, 0.05), ball([-0.24, 3.29, 0.03], 0.15, 0.05), L([-0.34, 3.02, 0.15], 0.065, [0.0, 3.2, 0.2], 0.05, 0.03), L([-0.34, 3.02, -0.12], 0.065, [0.1, 3.35, -0.14], 0.05, 0.03), L([-0.32, 2.6, 0.14], 0.11, [-0.05, 2.35, 0.42], 0.08, 0.04), L([-0.32, 2.6, -0.12], 0.11, [-0.05, 2.35, -0.42], 0.08, 0.04), L([-0.05, 2.35, 0.42], 0.075, [-0.05, 1.95, 0.44], 0.05, 0.03), L([-0.05, 2.35, -0.42], 0.075, [-0.05, 1.95, -0.44], 0.05, 0.03));
  // the merchild in front with fruit and shells, its tail in a curl
  q.push(L([0.98, 1.05, 0], 0.17, [1.0, 1.55, 0], 0.17, 0.06), ball([1.0, 1.9, 0], 0.16, 0.05), L([0.98, 1.6, 0.14], 0.07, [0.75, 1.9, 0.3], 0.055, 0.03), L([0.98, 1.6, -0.14], 0.07, [0.75, 1.9, -0.3], 0.055, 0.03), ...cone([1.0, 2.04, 0], 0.13, 0.34), L([0.98, 1.05, 0], 0.17, [1.0, 0.7, 0.05], 0.14, 0.05), ...curl([0.98, 0.52, 0.06], 0.22, 9, 0.12, 1.4, -1));
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) q.push(ball([0.95 - i * 0.02, 0.95 + i * 0.26, s * (0.27 + 0.05 * Math.sin(i * 2))], 0.1, 0.02));
  // waves
  for (const s of [-1, 1]) q.push(...curl([0.25, 0.36, s * 0.24], 0.27, 10, 0.17, s > 0 ? 2.6 : 0.4, s > 0 ? -1 : 1), ...curl([-0.62, 0.36, s * 0.24], 0.26, 10, 0.17, 0.6, 1));
  q.push(L([-0.95, 0.1, 0], 0.3, [1.0, 0.1, 0], 0.3, 0.12)); return q;
}
// a woman in front of the wall: `fish` has a scaled skirt and baskets, the other one lets her hair fall over her raised arms
function woman(fish) {
  const q = [L([0, 1.62, 0], 0.19, [0, 2.05, 0], 0.15, 0.05), L([0, 2.05, 0], 0.15, [0, 2.42, 0], 0.2, 0.06), L([0, 2.42, -0.2], 0.1, [0, 2.42, 0.2], 0.1, 0.05), ball([0.13, 2.34, 0.1], 0.09, 0.04), ball([0.13, 2.34, -0.1], 0.09, 0.04), L([0, 2.45, 0], 0.09, [0.03, 2.66, 0], 0.08, 0.04), ball([0.05, 2.82, 0], 0.145, 0.04)];
  if (fish) { q.push(L([0, 1.6, 0], 0.24, [0.02, 0.35, 0], 0.15, 0.1), L([0.02, 0.35, 0], 0.15, [0.06, 0.1, 0], 0.26, 0.06)); for (let j = 0; j < 9; j++) for (let i = -2; i <= 2; i++) { const a = (i + (j % 2) / 2) * 0.55, r = 0.25 - j * 0.009; q.push(ball([Math.cos(a) * r, 1.5 - j * 0.14, Math.sin(a) * r], 0.045, 0.015)); } }
  else for (const s of [-1, 1]) q.push(L([0, 1.6, s * 0.1], 0.17, [0.03, 0.95, s * 0.09], 0.105, 0.07), L([0.03, 0.95, s * 0.09], 0.105, [0.0, 0.28, s * 0.08], 0.065, 0.03), L([0, 0.25, s * 0.08], 0.06, [0.14, 0.2, s * 0.1], 0.05, 0.02));
  if (fish) { q.push(L([0, 2.42, 0.22], 0.08, [0.08, 2.75, 0.42], 0.06, 0.03), L([0.08, 2.75, 0.42], 0.06, [0.08, 3.02, 0.2], 0.05, 0.03), L([0, 2.42, -0.22], 0.08, [0.1, 2.12, -0.42], 0.06, 0.03), L([0.1, 2.12, -0.42], 0.06, [0.12, 2.42, -0.52], 0.05, 0.03)); for (const [y, z] of [[2.55, -0.52], [1.75, 0.45], [1.75, -0.45]]) for (let i = 0; i < 6; i++) q.push(ball([0.08 + 0.08 * Math.cos(i * 1.05), y + (i % 2) * 0.08, z + 0.12 * Math.sin(i * 1.05)], 0.085, 0.02)); q.push(...cone([0.02, 2.98, 0], 0.12, 0.35)); }
  else { for (const s of [-1, 1]) q.push(L([0, 2.45, s * 0.22], 0.08, [0.02, 2.88, s * 0.4], 0.062, 0.03), L([0.02, 2.88, s * 0.4], 0.062, [0.06, 3.1, s * 0.05], 0.052, 0.03)); }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const y = 0.45 + i * (fish ? 0.17 : 0.2); q.push(ball([-0.12, y, s * (0.4 + 0.07 * Math.sin(i * 1.9))], 0.115, 0.03)); if (!fish && i > 6) q.push(ball([0.0, y, s * 0.3], 0.09, 0.03)); }
  for (let i = -3; i <= 3; i++) q.push(L([-0.05, -0.12, i * 0.05], 0.07, [0.02, 0.28, i * 0.16], 0.09, 0.02));   // the shell under her feet
  q.push(L([-0.2, 0.2, 0], 0.16, [-0.2, 2.9, 0], 0.16, 0.05)); return q;
}

let made = null;
function fountain(lite, low) {
  const k = new Kit(lite), cell = lite ? 0.2 : low ? 0.085 : 0.055; made ||= {}; const F = made[cell] ||= { horse: sculpt(horse(), cell), a: lite ? null : sculpt(woman(false), cell * 0.8), b: sculpt(woman(true), lite ? 0.17 : cell * 0.8) };
  const rev = (mat, pts, seg, c, o) => k.revolve(mat, CX, CZ, 0, pts, seg, c, o), four = (a) => 1 + 0.035 * Math.cos(4 * (a - TURN));
  const dirs = [0, 1, 2, 3].map((i) => TURN + i * Math.PI / 2), at = (a, r, s = 0) => [CX + Math.cos(a) * r - Math.sin(a) * s, CZ + Math.sin(a) * r + Math.cos(a) * s];
  // the wide pool, the raised bowl with its rope edge
  rev('trim', [[POOL + 0.35, -0.3], [POOL + 0.35, 0.36], [POOL + 0.42, 0.4], [POOL + 0.42, 0.52], [POOL, 0.52], [POOL, -0.1]], 48, PALE);
  rev('trim', [[BOWL - 0.55, 0], [BOWL - 0.15, 0.25], [BOWL, 0.6], [BOWL - 0.02, 1.2], [BOWL - 0.16, 1.48]], 40, STONE, { smooth: true, twist: four });
  const beads = lite ? 0 : low ? 40 : 60; for (let i = 0; i < beads; i++) { const a = (i / beads) * 6.2832, r = BOWL * four(a), w = Math.PI * BOWL / beads, seg = 5; for (let j = 0; j < seg; j++) { const t0 = -1.2 + j * 3.2 / seg, t1 = t0 + 3.2 / seg, P = (t, s) => { const q = 0.17 * Math.cos(t) * (1 - 0.35 * Math.abs(s)), y = RIM - 0.13 + 0.17 * Math.sin(t) * (1 - 0.35 * Math.abs(s)), [x, z] = at(a, r + q, s * w); return [x, y, z]; }, N = (t, s) => { const c = Math.cos(t), e = 0.45 * s; return [Math.cos(a) * c - Math.sin(a) * e, Math.sin(t), Math.sin(a) * c + Math.cos(a) * e]; }; for (const [s0, s1] of [[-1, 0], [0, 1]]) k.quad('trim', [P(t0, s0), P(t0, s1), P(t1, s1), P(t1, s0)], [N(t0, s0), N(t0, s1), N(t1, s1), N(t1, s0)], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1], OCHRE); } }
  if (lite) rev('trim', [[BOWL, RIM - 0.25], [BOWL + 0.15, RIM - 0.1], [BOWL, RIM + 0.03]], 20, OCHRE);
  rev('trim', [[BOWL + 0.02, RIM + 0.02], [BOWL - 0.35, RIM + 0.02], [BOWL - 0.35, RIM - 0.3]], 32, OCHRE, { twist: four });
  rev('trim', [[3.75, RIM - 0.2], [3.75, RIM + 0.12], [3.6, RIM + 0.2], [0.5, RIM + 0.2]], 8, OCHRE, { a0: TURN + Math.PI / 8 });
  const y0 = RIM + 0.2;
  // the base: four arms with a niche of red tiles, between them blocks for the horses
  const face = (a, r, w, ya, yb, mat, c, r1 = r, w1 = w) => { const [p, q, s, t] = [[...at(a, r, -w), ya], [...at(a, r, w), ya], [...at(a, r1, w1), yb], [...at(a, r1, -w1), yb]].map(([x, z, y]) => [x, y, z]), n = [Math.cos(a), 0, Math.sin(a)]; k.quad(mat, [p, q, s, t], [n, n, n, n], [0, ya / 3, w * 2 / 3, ya / 3, w * 2 / 3, yb / 3, 0, yb / 3], c); };
  const block = (a, r0, r1, w, ya, yb, c, mat = 'trim') => { face(a, r1, w, ya, yb, mat, c); for (const s of [-1, 1]) { const n = [-Math.sin(a) * s, 0, Math.cos(a) * s], p = [at(a, r0, w * s), at(a, r1, w * s)]; k.quad(mat, [[p[0][0], ya, p[0][1]], [p[1][0], ya, p[1][1]], [p[1][0], yb, p[1][1]], [p[0][0], yb, p[0][1]]], [n, n, n, n], [0, ya / 3, (r1 - r0) / 3, ya / 3, (r1 - r0) / 3, yb / 3, 0, yb / 3], c); } const q = [at(a, r0, -w), at(a, r1, -w), at(a, r1, w), at(a, r0, w)]; for (const [y, u] of [[yb, 1], [ya, -1]]) k.quad(mat, q.map(([x, z]) => [x, y, z]), Array(4).fill([0, u, 0]), [0, 0, 0.5, 0, 0.5, 0.5, 0, 0.5], c); };
  const B0 = 2.15, B1 = 5.1;   // height of the arms, of the foot of the tower
  dirs.forEach((a, i) => {
    block(a, 0, B0, 0.95, y0, B1 - 0.55, STONE); block(a, 0, B0 + 0.14, 1.07, B1 - 0.75, B1 - 0.62, PALE); block(a, 0, B0 + 0.24, 1.16, B1 - 0.62, B1 - 0.45, PALE); block(a, 0, B0 + 0.1, 1.05, y0, y0 + 0.3, OCHRE);
    // the niche: red tiles, a stepped relief, a cup below and an urn above
    face(a, B0 + 0.02, 0.62, y0 + 1.0, B1 - 0.8, 'trim', DARK);
    for (const [w, h, d] of [[0.42, 0.3, 0.16], [0.3, 0.55, 0.12], [0.18, 0.8, 0.09]]) block(a, B0, B0 + d, w, y0 + 1.0, y0 + 1.0 + h, STONE);
    const [ux, uz] = at(a, B0 + 0.12), cup = (pts, c) => k.revolve('trim', ux, uz, 0, pts, low ? 12 : 18, c, { smooth: true }); cup([[0.1, y0 + 0.2], [0.24, y0 + 0.45], [0.62, y0 + 0.72], [0.74, y0 + 0.9], [0.74, y0 + 0.98], [0.6, y0 + 0.98], [0.45, y0 + 0.86]], OCHRE);
    const [vx, vz] = at(a, B0 - 0.35), urn = (pts) => k.revolve('trim', vx, vz, B1 - 0.45, pts, low ? 10 : 14, PALE, { smooth: true }); urn([[0.27, 0], [0.27, 0.1], [0.14, 0.22], [0.25, 0.55], [0.27, 0.8], [0.18, 0.95]]); urn([[0.15, 0.95], [0.2, 1.0], [0.17, 1.4], [0.34, 1.5], [0.36, 1.62], [0.0, 1.62]]);
    const d = a + Math.PI / 4; block(d, 0, 1.9, 0.62, y0, B1 - 0.55, STONE); block(d, 0, 2.02, 0.74, B1 - 0.62, B1 - 0.45, PALE); for (const s of [-1, 1]) { const [px, pz] = at(d, 1.7, s * 0.35); if (!lite) k.revolve('trim', px, pz, B1 - 0.45, [[0.16, 0], [0.08, 0.1], [0.19, 0.3], [0.13, 0.5], [0.03, 0.75]], 8, OCHRE, { smooth: true }); }
    if (!lite) block(d, 1.9, 1.925, 0.09, y0 + 0.7, B1 - 1.0, RED);
    const [hx, hz] = at(d, 3.05); place(k, 'trim', F.horse, [hx, y0 + 0.02, hz], d, 0.92, PALE);
  });
  // ---- the tower
  const T0 = B1 - 0.5, T1 = 13.6, half = (y) => 1.22 - 0.2 * (y - T0) / (T1 - T0), corner = 0.36;
  dirs.forEach((a, i) => {
    const w = (y) => half(y) - corner, wall = (ya, yb, out, c, mat = 'trim', s = 1) => face(a, half(ya) + out, w(ya) * s, ya, yb, mat, c, half(yb) + out, w(yb) * s);
    wall(T0, T1, 0, STONE);
    for (const s of [-1, 1]) { const u1 = 0.1, out = 0.06, p = [at(a, half(T0) + out, s * w(T0)), at(a, half(T1) + out, s * w(T1)), at(a, half(T1) + out, s * (w(T1) - u1)), at(a, half(T0) + out, s * (w(T0) - u1))], n = [Math.cos(a), 0, Math.sin(a)]; k.quad('trim', [[p[0][0], T0, p[0][1]], [p[1][0], T1, p[1][1]], [p[2][0], T1, p[2][1]], [p[3][0], T0, p[3][1]]], [n, n, n, n], [0, 0, 0, 3, 0.05, 3, 0.05, 0], PALE); }
    // the bevelled corner: two stone ribs and a strip of red tiles
    const d = a + Math.PI / 4, cr = (y) => Math.hypot(half(y), w(y)) * Math.cos(Math.PI / 4 - Math.atan2(w(y), half(y))), cw = corner * Math.SQRT1_2; face(d, cr(T0), cw, T0, T1, 'trim', STONE, cr(T1), cw);
    const n = lite ? 1 : 15; for (let j = 0; j < n; j++) { const ya = T0 + 0.9 + (T1 - T0 - 1.3) * j / n, yb = ya + (T1 - T0 - 1.3) / n - (lite ? 0 : 0.07); face(d, cr(ya) + 0.02, 0.13, ya, yb, 'trim', j % 3 ? RED : DARK, cr(yb) + 0.02, 0.13); if (!lite && j % 3 === 0) block(d, cr(ya) - 0.1, cr(ya) + 0.09, 0.17, ya - 0.1, ya - 0.02, PALE); }
    // window under a pointed arch, bracket, statue, star, scrolls
    if (!lite) {
      block(a, 1, half(6.4) + 0.05, 0.27, 5.95, 6.75, PALE); face(a, half(6.4) + 0.06, 0.16, 6.05, 6.62, 'trim', HOLE);
      for (const s of [-1, 1]) { const A = at(a, half(6.8) + 0.07, s * 0.62), B = at(a, half(7.6) + 0.07, 0), C = at(a, half(7.6) + 0.07, 0), D = at(a, half(6.8) + 0.07, s * 0.46), n = [Math.cos(a), 0, Math.sin(a)]; k.quad('trim', [[A[0], 6.5, A[1]], [B[0], 7.62, B[1]], [C[0], 7.42, C[1]], [D[0], 6.5, D[1]]], [n, n, n, n], [0, 0, 0.3, 0, 0.3, 0.1, 0, 0.1], PALE); }
      const [bx, bz] = at(a, half(7.8) + 0.05); k.revolve('trim', bx, bz, 0, [[0.03, 7.3], [0.12, 7.42], [0.17, 7.6], [0.09, 7.72], [0.2, 7.8]], 10, PALE, { smooth: true }); block(a, 1, half(8) + 0.4, 0.38, 7.8, 8.05, PALE); block(a, 1, half(8) + 0.46, 0.44, 8.05, 8.13, PALE);
      face(a, half(12.4) + 0.05, 0.3, 11.35, 12.95, 'trim', PALE, half(12.9) + 0.05, 0.16);
      for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const [x, z] = at(a, half(12.2) - 0.04, s * (0.42 + (j % 2) * 0.07)); k.revolve('trim', x, z, 11.35 + j * 0.42, [[0.0, 0], [0.13, 0.08], [0.15, 0.2], [0.13, 0.32], [0, 0.4]], 7, OCHRE, { smooth: true }); }
      const S = [], r = half(12) + 0.075, c0 = at(a, r); for (let j = 0; j < 16; j++) { const t = j / 16 * 6.2832 + 0.2, q = j % 2 ? 0.09 : 0.27, [x, z] = at(a, r, Math.sin(t) * q); S.push([x, 11.95 + Math.cos(t) * q, z]); } const n = [Math.cos(a), 0, Math.sin(a)]; for (let j = 0; j < 16; j++) { const A = S[j], B = S[(j + 1) % 16], C = [c0[0], 11.95, c0[1]]; k.quad('trim', [C, A, B, B], [n, n, n, n], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1], RED); }
    }
    const [sx, sz] = at(a, half(9.5) + 0.2); place(k, 'trim', (i % 2 || lite) ? F.b : F.a, [sx, 8.25, sz], a, 0.98, PALE);
    const [px, pz] = at(a + Math.PI / 4, 1.22); if (!lite) k.revolve('trim', px, pz, 14.15, [[0.2, 0], [0.12, 0.12], [0.2, 0.35], [0.22, 0.6], [0.12, 0.75], [0.17, 0.85], [0.09, 1.05], [0.12, 1.12], [0.02, 1.55]], 9, PALE, { smooth: true });
  });
  const oct = { a0: TURN + Math.PI / 8 }; rev('trim', [[1.12, T1 - 0.15], [1.22, T1], [1.22, T1 + 0.12], [1.4, T1 + 0.3], [1.4, T1 + 0.5], [1.5, T1 + 0.58], [1.5, T1 + 0.68], [0.6, T1 + 0.74]], 8, PALE, oct);
  rev('trim', [[1.0, 14.3], [1.08, 14.5], [1.02, 14.8], [0.75, 15.1], [0.5, 15.25]], low ? 12 : 20, STONE, { smooth: true, twist: (a) => 1 + (lite ? 0 : 0.05 * Math.cos(8 * a)) });
  rev('trim', [[0.5, 15.25], [0.78, 15.4], [0.8, 15.52], [0.4, 15.62], [0.28, 15.9], [0.42, 16.05], [0.44, 16.15], [0.22, 16.3], [0.34, 16.55], [0.32, 16.8], [0.17, 16.95], [0.24, 17.15], [0.2, 17.35], [0.1, 17.5], [0.14, 17.62], [0.02, 18.2]], low ? 10 : 16, STONE, { smooth: true });
  return k;
}

export function buildLuceros({ H, mats, low, city }) {
  const group = new THREE.Group(); group.name = 'real luceros'; const Y = H(CX, CZ) + 0.05;
  const near = fountain(false, low).build(mats, 'real luceros fountain'), far = fountain(true, low).build(mats, 'real luceros far', true);
  // the shadow comes from the light version
  for (const m of near.children) m.castShadow = false; for (const m of far.children) if (m.castShadow) { const c = new THREE.Mesh(m.geometry, m.material); c.visible = false; c.castShadow = true; c.userData.shadowOnly = true; c.matrixAutoUpdate = false; group.add(c); c.position.y = Y; c.updateMatrix(); m.castShadow = false; }
  // ---- the paths: a ring of sand round the pool and four ways to the crossings
  const p = new Kit(false), UP = Array(4).fill([0, 1, 0]), pt = (a, r, s = 0) => { const x = CX + Math.cos(a) * r - Math.sin(a) * s, z = CZ + Math.sin(a) * r + Math.cos(a) * s; return [x, H(x, z) - Y + 0.1, z]; }, lay = (q) => p.quad('paving', q, UP, q.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), SAND), W = 2.6;
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832, b = (i + 1) / 64 * 6.2832; for (const [r0, r1] of [[POOL + 0.3, 14], [14, 16.4]]) lay([pt(a, r0), pt(b, r0), pt(b, r1), pt(a, r1)]); }
  for (let i = 0; i < 4; i++) { const a = TURN + i * Math.PI / 2; for (let r = 16; r < 29; r += 2.2) for (const s of [-1, 1]) lay([pt(a, r), pt(a, r + 2.2), pt(a, r + 2.2, s * W), pt(a, r, s * W)]); }
  const paths = p.build(mats, 'real luceros paths'); for (const m of paths.children) m.castShadow = false;
  // ---- water: two still sheets with moving ripples, arcs and foaming jets
  const time = { value: 0 }, sheet = new THREE.MeshLambertMaterial({ color: WATER }); sheet.onBeforeCompile = (sh) => { sh.uniforms.uT = time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; uniform float uT;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat q = sin(vW.x * 3.1 + uT * 1.7 + 1.3 * sin(vW.y * 2.3 - uT)) * sin(vW.y * 3.7 - uT * 1.3 + 1.1 * sin(vW.x * 1.9 + uT * 0.7)); diffuseColor.rgb *= 0.9 + 0.22 * q + 0.55 * smoothstep(0.72, 1.0, abs(q)); totalEmissiveRadiance += diffuseColor.rgb * 0.28;'); };
  const disc = (r0, r1, y) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 48, 1).rotateX(-Math.PI / 2).translate(CX, y, CZ), sheet); m.name = 'real luceros water'; m.receiveShadow = true; return m; };
  const v = [], uv = [], kind = [], strip = (pts, w, side, k) => { const n = pts.length - 1; for (let i = 0; i < n; i++) { const A = pts[i], B = pts[i + 1], wa = w(i / n), wb = w((i + 1) / n), a = [A[0] - side[0] * wa, A[1], A[2] - side[1] * wa], b = [A[0] + side[0] * wa, A[1], A[2] + side[1] * wa], c = [B[0] + side[0] * wb, B[1], B[2] + side[1] * wb], d = [B[0] - side[0] * wb, B[1], B[2] - side[1] * wb]; v.push(...a, ...b, ...c, ...a, ...c, ...d); uv.push(0, i / n, 1, i / n, 1, (i + 1) / n, 0, i / n, 1, (i + 1) / n, 0, (i + 1) / n); for (let j = 0; j < 6; j++) kind.push(k); } };
  const arc = (a, r0, y0, r1, y1, h, w, s0 = 0, s1 = 0) => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, r = r0 + (r1 - r0) * t, s = s0 + (s1 - s0) * t; pts.push([CX + Math.cos(a) * r - Math.sin(a) * s, y0 + (y1 - y0) * t + 4 * h * t * (1 - t), CZ + Math.sin(a) * r + Math.cos(a) * s]); } const f = (t) => w * (0.5 + 1.2 * t); strip(pts, f, [-Math.sin(a), Math.cos(a)], r1 * 0.37 % 1); strip(pts, f, [Math.cos(a), Math.sin(a)], r1 * 0.71 % 1); };
  for (let i = 0; i < 16; i++) { const a = TURN + (i + 0.5) * Math.PI / 8; arc(a, 10.6, 0.3, 5.6, 0.35, 1.7, 0.05); arc(a, 10.6, 0.3, 7.4, 0.35, 1.0, 0.05); }
  for (let i = 0; i < 4; i++) { const a = TURN + i * Math.PI / 2, d = a + Math.PI / 4; for (const s of [-1, 0, 1]) arc(a, 2.95, RIM + 1.15, 5.3 + (s ? 0 : 0.4), 0.35, 0.25, 0.06, s * 0.3, s * 0.9); for (const s of [-1, 1]) arc(d, 4.0, RIM + 1.9, 6.3, 0.35, 0.35, 0.045, s * 0.12, s * 1.1);
    const [x, z] = [CX + Math.cos(d) * 8.6, CZ + Math.sin(d) * 8.6], pts = Array.from({ length: 7 }, (_, j) => [x, 0.3 + j * 0.42, z]), f = (t) => 0.3 - 0.2 * t; for (const s of [[1, 0], [0, 1], [0.7, 0.7]]) strip(pts, f, s, 0.3 + i * 0.13); }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); wg.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1));
  const jets = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: { uT: time }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float kind; varying vec2 vU; varying float vK; void main() { vU = uv; vK = kind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; varying vec2 vU; varying float vK; float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } void main() { float s = vU.y * 34.0 - uT * 26.0 + vK * 31.0; vec2 c = vec2(floor(vU.x * 5.0), floor(s)); float n = mix(h(c), h(c + vec2(0.0, 1.0)), fract(s)); float e = 1.0 - abs(vU.x * 2.0 - 1.0); float a = smoothstep(0.0, 0.6, e) * (0.35 + 0.65 * n) * 0.85; gl_FragColor = vec4(vec3(1.0, 0.96, 0.9) * 0.92, a);\n#include <colorspace_fragment>\n}' })); jets.name = 'real luceros jets'; jets.renderOrder = 6;
  near.add(jets); near.position.y = far.position.y = paths.position.y = Y; const water = new THREE.Group(); water.add(disc(BOWL - 0.6, POOL + 0.05, 0.36), disc(3.2, BOWL - 0.3, RIM - 0.12)); water.position.y = Y; group.add(near, far, paths, water); for (const o of [near, far, paths, water]) for (const m of o.children) m.matrixAutoUpdate = false;
  far.visible = false; group.updateMatrixWorld(true); const D = low ? 70 : 130; let on = true;
  const ring = (r, n) => Array.from({ length: n }, (_, i) => [CX + Math.cos(i / n * 6.2832) * r, CZ + Math.sin(i / n * 6.2832) * r]).flat();
  return { group, tick: (dt) => { time.value = (time.value + dt) % 600; }, update: (eye) => { const d = Math.hypot(eye.x - CX, eye.z - CZ); on = d < D + (on ? 6 : 0); near.visible = on; far.visible = !on; paths.visible = d < 260; }, fences: [{ p: ring(POOL + 0.45, 24), closed: true }], footprints: [ring(BOWL + 0.15, 16)], tris: [near.userData.tris, far.userData.tris], figures: Object.keys(made).length };
}
// what grows there: clipped hedges along the ways, cones, sago palms by the pool, small trees and date palms; put(layer, x, z, turn, scale)
export function plantLuceros({ put }) {
  const at = (a, r, s = 0) => [CX + Math.cos(a) * r - Math.sin(a) * s, CZ + Math.sin(a) * r + Math.cos(a) * s];
  for (let i = 0; i < 4; i++) {
    const a = TURN + i * Math.PI / 2, d = a + Math.PI / 4;
    for (const s of [-1, 1]) { for (let r = 18; r < 27.5; r += 1.6) { const [x, z] = at(a, r, s * 3.2); put('hedge', x, z, -a, 0.75); } for (const r of [18.5, 22.5, 26.5]) { const [x, z] = at(a, r, s * 4.6); put('topiary', x, z, r, 1); } }
    for (let j = -3; j <= 3; j++) { const t = d + j * 0.155; const [x, z] = at(t, 27.6); put('hedge', x, z, -t + Math.PI / 2, 0.75); if (j % 3) { const [u, v] = at(d + j * 0.19, 17.6); put('shrub', u, v, -d + Math.PI / 2, 1); } }
    for (const j of [-0.42, 0, 0.42]) { const [x, z] = at(d + j, 18.4); put('cycas', x, z, j * 9 + i, 1); } for (const j of [-0.3, 0.3]) { const [x, z] = at(d + j, 24.2); for (const l of ['palm', 'palmFar']) put(l, x, z, i + j, 1.05); put('bush', x, z, i, 1.1); } const [x, z] = at(d, 22.2); put('tree', x, z, i * 2, 0.66);
  }
}
// a clipped cone: leaf texture over a dark core; the sago palm is a palm's crown on the ground
export function lucerosGeometry(palm) {
  const cone = (r, h, seg, hue) => { const g = new THREE.ConeGeometry(r, h, seg, 2, true).translate(0, h / 2, 0), n = g.attributes.position.count, c = new Float32Array(n * 3), uv = g.attributes.uv; for (let i = 0; i < n; i++) { const t = 0.55 + 0.45 * g.attributes.position.getY(i) / h; c.set(hue.map((v) => v * t), i * 3); uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 2); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g.toNonIndexed(); };
  return { topiary: mergeGeometries([cone(0.78, 1.95, 11, [1.7, 1.6, 1.5]), cone(0.7, 1.8, 9, [1.3, 1.2, 1.1]).rotateY(0.4)]), topiaryCore: cone(0.64, 1.7, 9, [0.05, 0.1, 0.03]), cycas: palm.clone().translate(0, -7.35, 0).scale(0.52, 0.5, 0.52) };
}
