// The two bronzes of Puerta del Mar, drawn by eye.
// "Santos Ángeles Custodios" (Juan José Quirós Illán, 2022): an angel with folded wings shelters a girl in the dress of the Hogueras, on a block of
// red marble; after the photos of the unveiling (alicante.es) and open street photos (Panoramax, 2026), about 3 m to the raised hand.
// "Al Soldado de Reemplazo" (Martín de Vidales, 2001): three conscripts and the signs of the three forces; after "Puerta del Mar, Alicante 04"
// (Varondán, CC BY-SA 4.0). OpenStreetMap calls it a memorial to the fallen of the Air Force.
import { sculpt, place } from './sculpt.js';
import { man } from './figures.js';
import { col } from './kit.js';

const L = (a, ra, b, rb, k = 0.05) => [...a, ra, ...b, rb, k], ball = (p, r, k = 0.03) => [...p, r, p[0], p[1] + 0.001, p[2], r, k], around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.2832, i)), SIDES = [1, -1];
const ROBE = col('#76827f', 1.04), SKIN = col('#7f5d45', 1.1), HAIR = col('#42362c', 1), GOLD = col('#a08355', 1.05), LEATHER = col('#6a5645', 1), LACE = col('#8c8773', 1.04), MARBLE = col('#b1836f', 1.05), VEIN = col('#e0cdc0', 1), SLAB = col('#24272a', 1);

// ---- the angel, 1.85 m: x looks forward, y is up, s > 0 is the figure's own right hand
const skirt = () => [L([0, -0.05, 0.02], 0.2, [0, 1.1, 0], 0.11, 0.05), ...around(9, (a, i) => L([Math.cos(a) * 0.055, 1.13, Math.sin(a) * 0.095], 0.075, [0.03 + Math.cos(a) * 0.2, -0.05, 0.03 + Math.sin(a) * 0.215], 0.064 + (i % 3) * 0.01, 0.028)), L([-0.09, -0.04, 0.29], 0.06, [-0.03, 0.66, 0.17], 0.05, 0.05),
  L([0.15, 1.1, 0.02], 0.028, [0.255, -0.04, 0.11], 0.038, 0.025), L([0.14, 1.1, -0.05], 0.026, [0.25, -0.04, -0.06], 0.036, 0.025), L([0.1, 1.1, 0.12], 0.028, [0.16, -0.04, 0.26], 0.04, 0.025)];
const blouse = () => [L([0, 1.16, -0.07], 0.106, [0, 1.16, 0.07], 0.106, 0.03), L([0.015, 1.29, -0.085], 0.125, [0.015, 1.29, 0.085], 0.125, 0.025), L([0.015, 1.4, -0.09], 0.12, [0.015, 1.4, 0.09], 0.12, 0.06), L([-0.01, 1.475, -0.165], 0.07, [-0.01, 1.475, 0.165], 0.07, 0.06),
  // the arm that is raised: the wide sleeve hangs open below the wrist
  L([0, 1.47, 0.18], 0.085, [0.33, 1.56, 0.37], 0.1, 0.06), L([0.33, 1.56, 0.37], 0.1, [0.46, 1.7, 0.365], 0.088, 0.05), L([0.38, 1.56, 0.375], 0.06, [0.56, 1.6, 0.36], 0.032, 0.05), L([0.44, 1.7, 0.365], 0.07, [0.485, 1.84, 0.35], 0.05, 0.03),
  // the arm that lies round the girl, folds
  L([-0.01, 1.46, -0.18], 0.085, [-0.03, 1.21, -0.29], 0.085, 0.05), L([-0.03, 1.21, -0.29], 0.082, [0.07, 1.0, -0.37], 0.055, 0.04), ...SIDES.map((s) => L([0.1, 1.44, s * 0.13], 0.03, [0.13, 1.24, s * 0.05], 0.022, 0.03))];
// a folded wing: long feathers side by side, the outer ones reach lowest
const wing = (s) => [L([-0.17, 1.6, s * 0.13], 0.075, [-0.235, 1.4, s * 0.24], 0.085, 0.05), L([-0.17, 1.45, s * 0.1], 0.07, [-0.22, 1.2, s * 0.2], 0.075, 0.05), ...[0, 1, 2, 3, 4, 5, 6].map((i) => L([-0.2 - 0.012 * i, 1.42 - 0.02 * i, s * (0.09 + 0.045 * i)], 0.042, [-0.185 + 0.006 * i, 0.98 - 0.075 * i, s * (0.13 + 0.045 * i)], 0.024, 0.012)), ...[0, 1, 2, 3].map((i) => L([-0.225 - 0.012 * i, 1.5 - 0.03 * i, s * (0.12 + 0.06 * i)], 0.045, [-0.245, 1.12 - 0.05 * i, s * (0.14 + 0.066 * i)], 0.028, 0.012))];
const neck = () => [L([0.02, 1.5, -0.045], 0.062, [0.02, 1.5, 0.045], 0.062, 0.05), L([0.06, 1.475, 0], 0.075, [0.03, 1.52, 0], 0.07, 0.04), L([0.015, 1.52, 0], 0.056, [0.03, 1.66, 0], 0.05, 0.03)];
// a calm face without the back of the head, which is under the hair; the eyes look down
const face = () => [L([0.012, 0.035, 0], 0.077, [0.034, -0.066, 0], 0.05, 0.03), ball([0.061, -0.096, 0], 0.021, 0.025), L([0.083, 0.02, 0], 0.0085, [0.1, -0.021, 0], 0.0115, 0.014), ball([0.09, -0.024, 0], 0.013, 0.01),
  ...SIDES.flatMap((s) => [ball([0.047, -0.026, s * 0.036], 0.032, 0.03), L([0.079, 0.032, s * 0.016], 0.0105, [0.067, 0.033, s * 0.046], 0.009, 0.014), ball([0.0745, 0.008, s * 0.031], 0.0125, 0.006)]), L([0.082, -0.05, -0.014], 0.0065, [0.082, -0.05, 0.014], 0.0065, 0.007), L([0.0795, -0.061, -0.01], 0.0075, [0.0795, -0.061, 0.01], 0.0075, 0.007)];
const curls = () => [L([-0.035, 0.045, 0], 0.096, [0.008, 0.08, 0], 0.077, 0.02), ...SIDES.flatMap((s) => [0, 1, 2, 3, 4].map((i) => ball([0.03 - 0.016 * i + 0.012 * (i % 2), 0.105 - 0.052 * i, s * (0.07 + 0.018 * i - 0.003 * i * i + 0.008 * (i % 2))], 0.036, 0.016))), ...around(9, (a) => ball([-0.07 + 0.035 * Math.cos(a), -0.02 + 0.08 * Math.sin(a), 0.06 * Math.cos(a * 2 + 1)], 0.045, 0.016)), ...[-1, 0, 1].map((s) => ball([0.045, 0.128, s * 0.042], 0.03, 0.014))];
// an open hand held upright, 19 cm from the wrist; k: its size
const hand = (k = 1) => [L([0, 0, 0], 0.026, [0.012, 0.06, 0], 0.027, 0.02), L([0.014, 0.065, -0.018], 0.02, [0.02, 0.115, -0.022], 0.018, 0.015), L([0.014, 0.065, 0.016], 0.02, [0.02, 0.115, 0.022], 0.018, 0.015), ...[-0.031, -0.01, 0.011, 0.031].map((s, i) => L([0.02, 0.118, s], 0.0115, [0.028 - 0.01 * (i % 2), [0.182, 0.2, 0.197, 0.172][i], s * 1.35], 0.0085, 0.005)), L([0.016, 0.06, -0.03], 0.013, [0.035, 0.112, -0.064], 0.0095, 0.008)].map((v) => v.map((n) => n * k));

// ---- the girl, 1.1 m: a narrow waist, puffed sleeves, one hand waving, the other one at the waist
const bodice = () => [L([0, 0.6, 0], 0.078, [0, 0.8, 0], 0.08, 0.04), L([0.03, 0.78, -0.03], 0.05, [0.03, 0.78, 0.03], 0.05, 0.03), L([0, 0.85, -0.085], 0.045, [0, 0.85, 0.085], 0.045, 0.04), ...SIDES.map((s) => L([0.045, 0.87, s * 0.07], 0.024, [0.09, 0.66, s * 0.012], 0.02, 0.012)),
  L([0, 0.84, 0.1], 0.055, [0.04, 0.73, 0.175], 0.06, 0.03), L([0.04, 0.73, 0.175], 0.055, [0.08, 0.74, 0.17], 0.047, 0.02), L([0, 0.84, -0.1], 0.055, [0.03, 0.72, -0.165], 0.06, 0.03), L([0.03, 0.72, -0.165], 0.055, [0.085, 0.695, -0.11], 0.042, 0.02)];
const veil = () => [L([-0.035, 0.045, 0], 0.083, [-0.012, 0.078, 0], 0.074, 0.02), L([-0.05, 0.128, -0.04], 0.028, [-0.05, 0.128, 0.04], 0.028, 0.02), L([-0.07, 0.05, 0], 0.07, [-0.085, -0.22, 0], 0.075, 0.04), ...SIDES.flatMap((s) => [L([-0.01, 0.06, s * 0.075], 0.026, [-0.02, -0.12, s * 0.095], 0.032, 0.02), L([-0.02, -0.12, s * 0.095], 0.032, [0.0, -0.26, s * 0.1], 0.026, 0.02)])];
const BELL = [[0.31, -0.02], [0.308, 0.04], [0.3, 0.1], [0.291, 0.16], [0.281, 0.22], [0.27, 0.28], [0.257, 0.34], [0.242, 0.4], [0.223, 0.46], [0.198, 0.52], [0.168, 0.57], [0.13, 0.61], [0.085, 0.645]];   // her skirt: radius and height
const bellAt = (y) => { let i = 1; while (i < BELL.length - 1 && BELL[i][1] < y) i++; const [r0, y0] = BELL[i - 1], [r1, y1] = BELL[i]; return r0 + (r1 - r0) * Math.min(1, Math.max(0, (y - y0) / (y1 - y0))); };

export function guardian(q) {
  const k = q.k, far = k.lite, cell = q.cell, fine = cell > 0.06 ? 1.25 : 1, TOP = 0.93, Y = TOP + 0.07, A = [-0.1, 0.09], G = [0.18, -0.2], HEAD = [A[0] + 0.045, Y + 1.735, A[1]], KID = [G[0] + 0.03, Y + 0.985, G[1]];   // the angel and the girl on the block
  const put = (limbs, [x, y, s], c, size, turn = 0, scale = 1, mat = 'vertex') => place(k, mat, sculpt(limbs, size), q.P(x, y, s), q.turn + turn, scale, c), a0 = [A[0], Y, A[1]], g0 = [G[0], Y, G[1]], brown = far ? 'vertex' : 'metal';
  q.box('trim', -0.53, 0.53, -0.5, 0.5, -0.3, TOP, MARBLE); q.box('vertex', -0.51, 0.51, -0.48, 0.48, TOP, Y, SLAB);
  const from = (k.bufs.get('vertex') || { c: [] }).c.length;
  put(skirt(), a0, ROBE, far ? 0.1 : cell * 0.55); put(blouse(), a0, ROBE, far ? 0.1 : cell * 0.5); for (const s of SIDES) put(wing(s), a0, ROBE, far ? 0.1 : cell * 0.44);
  put(bodice(), g0, ROBE, far ? 0.09 : cell * 0.38); q.turn3('vertex', G[0], G[1], Y, far ? [BELL[0], BELL[7], BELL[12]] : BELL, far ? 12 : 30, ROBE, { smooth: true }); put(veil(), [KID[0] - 0.015, KID[1], KID[2]], ROBE, far ? 0.09 : cell * 0.36, 0, 0.95);
  weather(k.bufs.get('vertex'), from, Y + q.y);
  put(curls(), [HEAD[0] - 0.012, HEAD[1], HEAD[2]], HAIR, far ? 0.08 : 0.02 * fine, -0.3);
  if (far) { for (const [p, r] of [[[HEAD[0] + 0.04, HEAD[1], HEAD[2]], 0.09], [[A[0] + 0.5, Y + 1.94, A[1] + 0.35], 0.07], [KID, 0.09]]) put([ball([0, 0, 0], r)], p, SKIN, 0.07); return; }
  // ---- polished bronze: faces, hands, jewels
  const warm = (limbs, p, c, size, turn, scale) => put(limbs, p, c, size, turn, scale, brown), arm = (a, b) => [L(a, 0.026, b, 0.021, 0.02)];
  warm(face(), HEAD, SKIN, 0.0092 * fine, -0.3, 0.97); warm(neck(), a0, SKIN, 0.024 * fine); warm([L([0.45, 1.74, 0.355], 0.024, [0.48, 1.86, 0.345], 0.022, 0.02)], a0, SKIN, 0.02); warm(hand(), [A[0] + 0.482, Y + 1.85, A[1] + 0.345], SKIN, 0.0105 * fine, 0.1);
  warm([ball([0.12, 0.93, -0.385], 0.036, 0.02), L([0.14, 0.95, -0.385], 0.02, [0.15, 0.91, -0.355], 0.014, 0.02)], a0, SKIN, 0.017);   // his hand on her shoulder
  warm(face(), KID, SKIN, 0.0105 * fine, 0.05, 0.8); warm([L([0, 0.8, 0], 0.036, [0.02, 0.93, 0], 0.034, 0.02)], g0, SKIN, 0.022); warm(arm([0.07, 0.735, 0.17], [0.15, 0.8, 0.125]), g0, SKIN, 0.018); warm(hand(0.62), [G[0] + 0.152, Y + 0.795, G[1] + 0.122], SKIN, 0.0068); warm([...arm([0.07, 0.7, -0.12], [0.125, 0.685, -0.045]), ball([0.13, 0.69, -0.03], 0.027, 0.02), ball([0.12, 0.7, 0.01], 0.024, 0.02)], g0, SKIN, 0.017);
  const N = 20, e = (a) => [0.142 * Math.cos(a), 0.2 * Math.sin(a)]; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, [x0, s0] = e(a), [x1, s1] = e(b), n = (t) => { const v = [Math.cos(t) / 0.142, Math.sin(t) / 0.2], l = Math.hypot(...v); return [(q.c * v[0] - q.s * v[1]) / l, 0, (q.s * v[0] + q.c * v[1]) / l]; }; k.quad(brown, [q.P(A[0] + x0, Y + 1.14, A[1] + s0), q.P(A[0] + x1, Y + 1.14, A[1] + s1), q.P(A[0] + x1, Y + 1.205, A[1] + s1), q.P(A[0] + x0, Y + 1.205, A[1] + s0)], [n(a), n(b), n(b), n(a)], [0, 0, 1, 0, 1, 1, 0, 1], LEATHER); }
  q.box(brown, A[0] + 0.12, A[0] + 0.155, A[1] - 0.05, A[1] + 0.05, Y + 1.132, Y + 1.213, GOLD); q.box(brown, A[0] + 0.14, A[0] + 0.159, A[1] - 0.026, A[1] + 0.026, Y + 1.152, Y + 1.193, LEATHER);
  warm([...SIDES.flatMap((s) => [0, 1, 2, 3].map((i) => ball([0.1 + 0.014 * i, 1.505 - 0.028 * i, s * (0.062 - 0.016 * i)], 0.0115, 0.008))), L([0.142, 1.405, 0], 0.03, [0.142, 1.36, 0], 0.024, 0.012), ball([0.15, 1.325, 0], 0.015, 0.008)], a0, GOLD, 0.0125);
  warm([...[[0.05, 0.088, 0.035], [0.066, 0.064, 0.048], [0.035, 0.1, 0.05], [0.058, 0.09, 0.01], [0.045, 0.074, -0.045]].map((p) => ball(p, 0.018, 0.006)), ...[[0.095, -0.13, 0.03], [0.102, -0.14, 0.005], [0.095, -0.13, -0.025], [0.11, -0.165, -0.008]].map((p) => ball(p, 0.013, 0.006))], [G[0] + 0.02, KID[1], G[1]], GOLD, 0.0105);
  apron(q, G, Y, brown); plaque(q, TOP);
}
// green and grey in soft patches, paler where the rain runs, darker towards the feet
function weather({ p, c }, from, y0) {
  for (let i = from; i < c.length; i += 3) { const x = p[i], y = p[i + 1] - y0, z = p[i + 2], w = 0.5 + 0.22 * Math.sin(x * 23 + y * 5) * Math.sin(z * 19 - y * 3) + 0.16 * Math.sin(x * 61 + z * 47 + y * 9) + 0.12 * Math.sin(y * 31 + x * 17), m = 0.8 + 0.12 * Math.min(1, Math.max(0, y / 1.4)) + 0.24 * (w - 0.5); c[i] *= m * (1.02 - 0.12 * w); c[i + 1] *= m * (0.96 + 0.08 * w); c[i + 2] *= m; }
}
// the embroidered apron hangs from the waist over her skirt: a rim of lace, a worn golden flower in the middle
const APRON = [[0, 0.318], [0.045, 0.322], [0.09, 0.336], [0.125, 0.362], [0.146, 0.4], [0.152, 0.45], [0.15, 0.5], [0.141, 0.545], [0.122, 0.585], [0.09, 0.612]], FLOWER = [[0, 0.52, 0.02], [0.028, 0.495, 0.019], [-0.027, 0.49, 0.02], [0.002, 0.47, 0.023], [0.024, 0.445, 0.017], [-0.022, 0.44, 0.018], [0.004, 0.41, 0.016]];   // half of its outline: sideways, height; the flower: sideways, height, radius
function apron(q, G, Y, brown) {
  const half = APRON.slice(1), O = [...APRON, [0, 0.62], ...half.reverse().map(([u, y]) => [-u, y])], M = [0, 0.47], n = O.length, flower = FLOWER.map(([u, y, r]) => { const R = bellAt(y) + 0.004, a = -u / R; return ball([Math.cos(a) * R, y, Math.sin(a) * R], r, 0.02); });
  const at = (i, r) => { const [u, y] = O[i % n].map((v, j) => M[j] + (v - M[j]) * r), R = bellAt(y) + 0.008 + 0.01 * r, a = -u / R; return { p: q.P(G[0] + Math.cos(a) * R, Y + y, G[1] + Math.sin(a) * R), n: [q.c * Math.cos(a) - q.s * Math.sin(a), 0.35, q.s * Math.cos(a) + q.c * Math.sin(a)] }; };
  place(q.k, brown, sculpt(flower, 0.0095), q.P(G[0], Y, G[1]), q.turn, 1, GOLD);
  for (const [r0, r1, c, shade, wave, lift] of [[0, 0.8, col('#86928d', 1.04), 0.97, 0, 0], [0.74, 1.02, LACE, 0.86, 0.05, 0.004]]) for (let i = 0; i < n; i++) { const w = (j) => r1 * (j % 2 ? 1 - wave : 1), v = [at(i, r0), at(i + 1, r0), at(i + 1, w((i + 1) % n)), at(i, w(i))]; q.k.quad('vertex', v.map((e) => e.p.map((x, j) => x + e.n[j] * lift)), v.map((e) => e.n), [0, 0, 1, 0, 1, 1, 0, 1], i % 2 ? c : c.clone().multiplyScalar(shade)); }
}
// the black plaque with its lines of text, pale veins in the marble
function plaque(q, TOP) {
  const X = 0.53, plate = (y0, y1, s0, s1, d, c) => q.k.quad('vertex', [q.P(X + d, y0, s0), q.P(X + d, y0, s1), q.P(X + d, y1, s1), q.P(X + d, y1, s0)], Array(4).fill([q.c, 0, q.s]), [0, 0, 1, 0, 1, 1, 0, 1], c);
  plate(0.53, 0.87, -0.27, 0.29, 0.008, LEATHER); plate(0.537, 0.863, -0.263, 0.283, 0.011, SLAB); plate(0.755, 0.83, 0.215, 0.26, 0.014, GOLD); [0.17, 0.12, 0.13, 0.1, 0.18, 0.09, 0.17, 0.15, 0.17].forEach((w, i) => plate(0.825 - i * 0.03, 0.831 - i * 0.03, -w, w, 0.014, GOLD));
  const vein = (pts, w, at) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [d, e] = pts[i], l = Math.hypot(d - a, e - b) || 1, u = -(e - b) / l * w, v = (d - a) / l * w; q.k.quad('vertex', [at(a - u, b - v), at(d - u, e - v), at(d + u, e + v), at(a + u, b + v)], Array(4).fill(at.n), [0, 0, 1, 0, 1, 1, 0, 1], VEIN); } };
  const front = (s, y) => q.P(X + 0.006, y, s), side = (m) => { const f = (x, y) => q.P(x, y, m * 0.506); f.n = [-q.s * m, 0, q.c * m]; return f; }, back = (s, y) => q.P(-X - 0.006, y, s); front.n = [q.c, 0, q.s]; back.n = [-q.c, 0, -q.s];
  vein([[0.49, 0.13], [0.42, 0.125], [0.3, 0.15], [0.25, 0.2], [0.2, 0.225], [0.13, 0.2], [0.06, 0.205], [-0.01, 0.17], [-0.06, 0.15], [-0.11, 0.09], [-0.17, 0.04], [-0.21, 0]], 0.004, front); vein([[0.2, 0.225], [0.12, 0.31], [0.09, 0.38], [0.06, 0.44], [0.1, 0.53]], 0.0026, front); vein([[-0.06, 0.15], [-0.13, 0.155], [-0.2, 0.13], [-0.34, 0.14]], 0.0024, front); vein([[-0.38, 0.92], [-0.42, 0.7], [-0.36, 0.52], [-0.46, 0.36]], 0.0022, front); vein([[0.49, 0.52], [0.36, 0.5], [0.33, 0.44]], 0.0022, front);
  for (const m of SIDES) { vein([[-0.5, 0.3 + m * 0.1], [-0.36, 0.35], [-0.22, 0.42], [-0.1, 0.38], [0.05, 0.36 + m * 0.08], [0.18, 0.42], [0.3, 0.5], [0.5, 0.46]], 0.0036, side(m)); vein([[0.05, 0.36 + m * 0.08], [0.12, 0.15], [0.3, 0]], 0.0024, side(m)); vein([[-0.3, 0.92], [-0.18, 0.7], [-0.22, 0.42]], 0.0024, side(m)); } vein([[-0.49, 0.6], [-0.3, 0.55], [-0.1, 0.46], [0.2, 0.55], [0.49, 0.3]], 0.0036, back);
}

// ---- the conscripts: a sailor, a soldier and an airman behind a hedge; behind them the signs of the three forces: an eagle with a sword, a sail, a winged disc
const eagle = () => [L([0.38, 1.7, -0.03], 0.12, [0.4, 2.3, -0.02], 0.17, 0.06), L([0.4, 2.3, -0.02], 0.17, [0.42, 2.8, -0.09], 0.13, 0.06), L([0.43, 2.8, -0.09], 0.12, [0.48, 2.98, -0.07], 0.078, 0.04), L([0.53, 3.0, -0.05], 0.042, [0.59, 2.95, 0.02], 0.018, 0.02),
  // the wings hang folded: broad at the elbow, narrow at the foot, with rows of feathers on them
  ...SIDES.flatMap((s) => [L([0.42, 2.84, s * 0.09 - 0.08], 0.1, [0.4, 2.36, s * 0.25 - 0.03], 0.1, 0.05), L([0.4, 2.36, s * 0.25 - 0.03], 0.1, [0.39, 1.72, s * 0.13 - 0.02], 0.055, 0.05), L([0.4, 2.3, s * 0.3 - 0.02], 0.055, [0.43, 2.42, s * 0.4], 0.028, 0.03),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const y = 2.84 - i * 0.14, w = 0.17 + 0.05 * i - 0.0085 * i * i; return L([0.56 - 0.006 * i, y, s * 0.05 - 0.05], 0.036, [0.505 - 0.008 * i, y - 0.075, s * w - 0.04], 0.034, 0.008); })]),
  L([0.585, 1.85, -0.03], 0.03, [0.585, 2.66, -0.05], 0.032, 0.006), L([0.585, 2.42, -0.15], 0.028, [0.585, 2.42, 0.07], 0.028, 0.006)];
const crown = () => [...around(8, (a) => L([Math.cos(a) * 0.075, 0, Math.sin(a) * 0.075], 0.024, [Math.cos(a + 0.785) * 0.075, 0, Math.sin(a + 0.785) * 0.075], 0.024, 0.008)), ...around(6, (a) => L([Math.cos(a) * 0.085, 0.02, Math.sin(a) * 0.085], 0.02, [Math.cos(a) * 0.062, 0.1, Math.sin(a) * 0.062], 0.03, 0.01)), ball([0, 0.13, 0], 0.038, 0.02)];
const recruit = (hair) => [L([-0.022, 0.045, 0], 0.086, [-0.004, 0.05, 0], 0.081, 0.02), L([-0.05, 0.02, 0], 0.072, [-0.045, -0.05, 0], 0.055, 0.02), ...face(), ...SIDES.map((s) => L([-0.006, 0.02, s * 0.086], 0.012, [0, -0.022, s * 0.081], 0.009, 0.008)), ...(hair ? [L([-0.035, 0.08, 0], 0.085, [0.02, 0.1, 0], 0.062, 0.012), ...[-2, -1, 0, 1, 2].map((i) => ball([0.062 - 0.008 * Math.abs(i), 0.112 - 0.006 * Math.abs(i), i * 0.026], 0.024, 0.01))] : [])];
// what makes a uniform: a belt, a collar and straps, pockets; the sailor has a square collar on his back and a knotted scarf
const belt = () => around(14, (a) => L([0.01 + Math.cos(a) * 0.158, 1.03, Math.sin(a) * 0.212], 0.02, [0.01 + Math.cos(a + 0.449) * 0.158, 1.03, Math.sin(a + 0.449) * 0.212], 0.02, 0.01)), lapels = () => SIDES.flatMap((s) => [L([0.035, 1.55, s * 0.075], 0.036, [0.112, 1.47, s * 0.08], 0.04, 0.012), L([0.112, 1.47, s * 0.08], 0.04, [0.162, 1.35, s * 0.022], 0.03, 0.012), L([0.0, 1.503, s * 0.1], 0.018, [0, 1.492, s * 0.2], 0.018, 0.008)]);
const pockets = () => SIDES.flatMap((s) => [0, 1, 2, 3].map((i) => L([0.163 + 0.004 * i, 1.31 - i * 0.032, s * 0.05], i ? 0.018 : 0.023, [0.124 + 0.006 * i, 1.312 - i * 0.032, s * 0.14], i ? 0.019 : 0.024, 0.016)));
const scarf = () => [L([-0.08, 1.5, -0.1], 0.03, [-0.165, 1.34, -0.13], 0.022, 0.03), L([-0.08, 1.5, 0.1], 0.03, [-0.165, 1.34, 0.13], 0.022, 0.03), L([-0.165, 1.34, -0.13], 0.022, [-0.165, 1.34, 0.13], 0.022, 0.03), L([-0.1, 1.48, 0], 0.05, [-0.165, 1.38, 0], 0.03, 0.05), ...SIDES.map((s) => L([0.035, 1.55, s * 0.08], 0.036, [0.158, 1.33, s * 0.01], 0.032, 0.02)), L([0.172, 1.33, 0], 0.032, [0.174, 1.2, 0.012], 0.022, 0.02)];
const CAPS = { sailor: [[0.09, -0.012], [0.094, 0.034], [0.124, 0.05], [0.126, 0.068], [0.11, 0.08], [0, 0.084]], soldier: [[0.09, -0.012], [0.094, 0.07], [0.09, 0.09], [0, 0.098]] };
const MEN = [   // where they stand, which way they look, what they wear, elbows and hands
  [1.35, -0.35, 0.12, 'airman', [[[-0.05, 1.17, 0.34], [0.1, 0.99, 0.22]], [[-0.05, 1.17, -0.34], [0.1, 0.97, -0.23]]]], [1.2, 0.66, 0.5, 'soldier', [[[0.02, 1.15, 0.31], [0.21, 1.29, 0.07]], [[-0.02, 1.15, -0.29], [0.06, 0.88, -0.27]]]], [0.95, 1.2, 1.15, 'sailor', [[[-0.02, 1.15, 0.28], [0.06, 0.88, 0.26]], [[-0.02, 1.15, -0.28], [0.06, 0.88, -0.26]]]]];
export function conscripts(q) {
  const k = q.k, far = k.lite, cell = q.cell, fine = cell > 0.06 ? 1.25 : 1, PALE = col('#efe4d2', 1), ROUGH = col('#e0c5a1', 0.98), BRONZE = col('#6e6454', 1), DULL = col('#737870', 1), DARK = col('#636861', 1), H = 7.1;
  const put = (limbs, [x, y, s], c, size, turn = 0, scale = 1) => place(k, 'vertex', sculpt(limbs, size), q.P(x, y, s), q.turn + turn, scale, c), F = (n) => [q.c * n[0] - q.s * n[2], n[1], q.s * n[0] + q.c * n[2]], plate = (p, n, c) => k.quad('vertex', p.map((v) => q.P(...v)), Array(4).fill(F(n)), [0, 0, 1, 0, 1, 1, 0, 1], c);
  // stone: a foot, a smooth block, the tall pillar that widens below, a rough one beside it
  q.box('stone', -1.15, 1.0, -1.85, 0.75, -0.3, 0.45, ROUGH); q.box('trim', -0.75, 0.62, -1.25, 0.32, 0.45, 1.65, PALE); q.box('trim', -0.62, 0.02, -1.42, -0.78, 1.65, 2.95, PALE, 0.02); q.box('trim', -0.6, 0, -1.4, -0.8, 2.95, 3.6, PALE, 0.07, 0.08); q.box('trim', -0.53, -0.07, -1.32, -0.88, 3.6, H, PALE, 0.03); q.box('stone', -0.95, -0.2, -1.85, -1.42, 0.45, 2.95, ROUGH, 0.06); q.box('stone', -0.6, 0.07, -1.0, -0.76, 1.65, 4.1, ROUGH, 0.05, 0.02);
  // the sail: a sheet of bronze that swells a little
  const at = (u, v) => { const y = 2.85 + v * 3.2, r = -0.86 + 0.3 * v, l = v < 0.26 ? r + (v / 0.26) * 0.79 + 0.01 : -0.08 - 0.55 * (v - 0.26) / 0.74; return [0.12 + 0.13 * Math.sin(u * 3.1416) * (1 - v * 0.6), y, r + (l - r) * u]; }, V = far ? [0, 0.26, 1] : [0, 0.13, 0.26, 0.45, 0.65, 0.85, 1], U = far ? [0, 1] : [0, 0.33, 0.66, 1];
  for (let i = 1; i < V.length; i++) for (let j = 1; j < U.length; j++) { const p = [at(U[j - 1], V[i - 1]), at(U[j], V[i - 1]), at(U[j], V[i]), at(U[j - 1], V[i])], b = (U[j - 1] + U[j]) / 2 - 0.5; for (const m of SIDES) plate(p.map((v) => [v[0] + m * 0.012, v[1], v[2]]), [m, 0.05 * m, b * 0.7 * m], DULL); }
  // the sign of the air force: four rows of feathers either side of a disc, below them long plates that meet at the foot
  const O = [0.46, 2.5, -0.84], edge = (h) => 0.17 + 0.46 * (h + 0.85) / 1.05, wing = (m, t, h, d = 0) => [O[0] + d, O[1] + h, O[2] + m * t];
  for (const m of SIDES) {
    for (let i = 0; i < (far ? 1 : 4); i++) for (const [a, b, d] of far ? [[0.05, 1, 0.02]] : [[0.05, 0.42, 0.05], [0.42, 0.74, 0.03], [0.74, 1, 0.01]]) { const top = (t) => 0.05 + 0.22 * t * edge(0.2) - i * 0.082, low = far ? 0.33 : 0.078, w = (t, h) => wing(m, t * edge(h), h, 0), e = (t, up) => { const h = top(t) - (up ? 0 : low), v = w(t, h); v[0] += d - i * 0.014 + (up ? 0.014 : 0.03); return v; }; plate([e(a, 0), e(b, 0), e(b, 1), e(a, 1)], [0.95, 0.24, 0.1 * m], (i + (a > 0.4)) % 2 ? DARK : DULL); if (!far) plate([e(a, 0), e(b, 0), ...[b, a].map((t) => { const v = e(t, 0); v[0] -= 0.03; return v; })], [0, -1, 0], DARK); }
    for (const [a, b, d] of far ? [[0, 1, 0]] : [[0, 0.36, 0.05], [0.36, 0.7, 0.025], [0.7, 1, 0]]) plate([wing(m, a * 0.17, -0.85, d + 0.04), wing(m, b * 0.17, -0.85, d + 0.04), wing(m, b * edge(-0.2), -0.2, d), wing(m, a * edge(-0.2), -0.2, d)], [0.96, -0.05, 0.27 * m], b < 1 ? DULL : DARK);
    for (const n of SIDES) plate([wing(m, 0, -0.85, -0.05 - n * 0.02), wing(m, 0.17, -0.85, -0.05 - n * 0.02), wing(m, edge(0.2), 0.2, -0.04 - n * 0.01), wing(m, 0, 0.05, -0.04 - n * 0.01)], [-n, 0, 0], DARK); plate([wing(m, 0.17, -0.85, -0.07), wing(m, 0.17, -0.85, 0.05), wing(m, edge(0.2), 0.2, 0.03), wing(m, edge(0.2), 0.2, -0.05)], [0, -0.4, 0.9 * m], DARK);
  }
  put([L([O[0] + 0.02, O[1], O[2]], 0.13, [O[0] + 0.045, O[1], O[2]], 0.125, 0.02)], [0, 0, 0], BRONZE, far ? 0.09 : 0.03); put(crown(), [O[0] + 0.03, O[1] + 0.17, O[2]], BRONZE, far ? 0.08 : 0.022, 0, 1.2); put(eagle(), [0, 0, 0], DULL, far ? 0.11 : fine > 1 ? 0.036 : 0.025); put(crown(), [0.46, 3.07, -0.07], DARK, far ? 0.08 : 0.024, 0, 0.95);
  // the three of them, a little over life size
  for (const [x, s, turn, who, arms] of MEN) {
    const S = 1.1, a = Math.cos(turn), b = Math.sin(turn), hat = CAPS[who], at = [x + a * 0.03, 1.69 * S, s + b * 0.03], more = (limbs, size = 0.016) => put(limbs, [x, 0, s], BRONZE, size * fine, turn, S);
    put(man({ jacket: 1, face: 1, arms }), [x, 0, s], BRONZE, far ? 0.16 : Math.min(0.0485, cell * 0.7), turn, S); if (far) { put([ball([0, 0.01, 0], 0.11)], at, BRONZE, 0.08); continue; }
    put(recruit(!hat), at, BRONZE, 0.0115 * fine, turn, S * 1.04); if (hat) q.turn3('vertex', at[0] - a * 0.012, at[2] - b * 0.012, at[1] + 0.085, hat.map(([r, y]) => [r * 1.12, y * 1.1]), 18, BRONZE);
    if (who === 'soldier') put([L([0.085, 0, -0.045], 0.014, [0.085, 0, 0.045], 0.014, 0.02), L([0.135, -0.014, -0.028], 0.01, [0.135, -0.014, 0.028], 0.01, 0.05)], [at[0], at[1] + 0.082, at[2]], BRONZE, 0.012, turn, 1.1);
    if (who === 'sailor') more(scarf(), 0.018); else { more(fine > 1 ? lapels() : [...lapels(), ...pockets()]); more(belt(), 0.02); }
  }
}
