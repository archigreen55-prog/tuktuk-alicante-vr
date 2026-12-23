// Monuments and sculptures of the town at their places in OpenStreetMap, modelled by eye after open photos (docs/report-real-look.md). Heights are estimates.
import { CRUZ } from './santaCruzArt.js';
import * as THREE from 'three';
import { Kit, col } from './kit.js';
import { sculpt, place } from './sculpt.js';
import * as F from './figures.js';
import { STATUES } from './statues.js';
import { CARTELS } from './kiosk.js';

export const STONE = col('#e2c6a0', 0.95), PALE = col('#e9ddc6', 0.98), WHITE = col('#f1ede4', 1), GREY = col('#a8a297', 0.9), BRONZE = col('#4b4a40', 0.75), DARK = col('#35342f', 0.7), RUST = col('#6e3b26', 0.8), GRANITE = col('#c9bba6', 0.95);
const ROSE = col('#d8b49c', 0.95), WATER = col('#6fa9a6', 0.9);

// drawing in a frame of its own: x forward (the way the figure looks), y up, s to its left; turn: the angle of x in the ground plane
export class Spot {
  constructor(k, x, z, turn, y, cell) { Object.assign(this, { k, x, z, turn, y, cell }); this.c = Math.cos(turn); this.s = Math.sin(turn); }
  P(x, y, s) { return [this.x + this.c * x - this.s * s, this.y + y, this.z + this.s * x + this.c * s]; }
  // a block whose upper face may be smaller: x0, x1, s0, s1 at y0 and the inset of the top at y1
  box(mat, x0, x1, s0, s1, y0, y1, c, i = 0, is = i) {
    const b = [[x0, s0], [x1, s0], [x1, s1], [x0, s1]], t = [[x0 + i, s0 + is], [x1 - i, s0 + is], [x1 - i, s1 - is], [x0 + i, s1 - is]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (let j = 0; j < 4; j++) { const a = b[j], d = b[(j + 1) % 4], e = t[(j + 1) % 4], f = t[j], n = [this.c * N[j][0] - this.s * N[j][1], 0, this.s * N[j][0] + this.c * N[j][1]], w = Math.hypot(d[0] - a[0], d[1] - a[1]) / 2.6; this.k.quad(mat, [this.P(a[0], y0, a[1]), this.P(d[0], y0, d[1]), this.P(e[0], y1, e[1]), this.P(f[0], y1, f[1])], [n, n, n, n], [0, y0 / 2.6, w, y0 / 2.6, w, y1 / 2.6, 0, y1 / 2.6], c); }
    this.k.quad(mat, t.map(([x, s]) => this.P(x, y1, s)), Array(4).fill([0, 1, 0]), [0, 0, 0.4, 0, 0.4, 0.4, 0, 0.4], c);
  }
  square(mat, r, y0, y1, c, i = 0) { this.box(mat, -r, r, -r, r, y0, y1, c, i); }
  turn3(mat, x, s, y, pts, seg, c, o) { const [a, b, d] = this.P(x, y, s); this.k.revolve(mat, a, d, b, pts, seg, c, o); }
  figure(name, mat, x, y, s, turn, scale, c, args, fine = 1) { const key = name + JSON.stringify(args || 0) + (this.k.lite ? 'far' : 'near'), m = (made[key] ||= sculpt(F[name](args), this.cell * fine)); place(this.k, mat, m, this.P(x, y, s), this.turn + turn, scale, c); }
  // a person: the body coarse, the head apart and much finer, a hat turned on the lathe
  person(mat, x, y, s, turn, scale, c, o = {}) {
    if (this.k.lite) return this.figure('man', mat, x, y, s, turn, scale, c, o); const a = Math.cos(turn), b = Math.sin(turn), f = 0.03 * scale, { arms, coat, jacket, stride, ...look } = o; this.figure('man', mat, x, y, s, turn, scale, c, { arms, coat, jacket, stride, face: 1 }, 0.8);
    this.figure('head', mat, x + a * f, y + 1.69 * scale, s + b * f, turn, scale * 1.06, c, look, 0.3); if (o.hat) this.turn3(mat, x + a * f, s + b * f, y + 1.745 * scale, [[0.19, 0], [0.2, 0.012], [0.11, 0.02], [0.1, 0.1], [0.075, 0.125], [0, 0.115]].map(([r, h]) => [r * scale, h * scale]), 14, c);
  }
  // a bed of plants: painted cards standing round the foot
  plants(r1, h, n, cells, r0 = 0.5) { if (this.k.lite) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = i * 2.39996, r = r0 + (r1 - r0) * Math.sqrt((i + 0.5) / n), x = Math.cos(a) * r, s = Math.sin(a) * r, H = h * (0.75 + ((i * 0.618) % 1) * 0.5), w = H * 0.62, [u0, v0, u1, v1] = CRUZ[cells[i % cells.length]]; for (const t of [a, a + 1.57]) this.k.quad('cruz', [this.P(x - Math.cos(t) * w, 0, s - Math.sin(t) * w), this.P(x + Math.cos(t) * w, 0, s + Math.sin(t) * w), this.P(x + Math.cos(t) * w, H, s + Math.sin(t) * w), this.P(x - Math.cos(t) * w, H, s - Math.sin(t) * w)], Array(4).fill([0, 0.85, 0.5]), [u0, v0, u1, v0, u1, v1, u0, v1], col('#ffffff', 1.2)); } }
  ring(mat, r, y0, y1, w, c, seg = 32) { this.turn3(mat, 0, 0, 0, [[r, y0], [r, y1], [r - w, y1], [r - w, y0]], seg, c); }
}
const made = {};

// José Canalejas (Vicente Bañuls, 1916): a shaft on a broad foot, groups below and above, the bronze statesman in front of it
function canalejas(q) {
  q.ring('trim', 7.2, -0.3, 0.55, 0.5, GRANITE, 40); q.turn3('trim', 0, 0, 0, [[3.9, -0.2], [3.9, 0.5], [3.7, 0.55], [3.7, 0.95], [0, 0.95]], 8, PALE, { a0: Math.PI / 8 });
  q.box('trim', -2.6, 2.2, -2.1, 2.1, 0.9, 2.1, STONE, 0.45); q.box('trim', -2.1, 1.4, -1.6, 1.6, 2.1, 2.9, STONE, 0.35, 0.3); q.box('trim', -1.7, 0.6, -1.15, 1.15, 2.9, 9.4, STONE, 0.28, 0.3); for (const s of [-1, 1]) q.box('trim', -1.35, 0.25, s * 1.12 - 0.2, s * 1.12 + 0.2, 2.9, 7.4, PALE, 0.12, 0.1);
  q.box('trim', -1.55, 0.45, -1.0, 1.0, 9.3, 9.65, PALE, -0.12); q.box('trim', -1.4, 0.3, -0.85, 0.85, 9.65, 10.7, STONE, 0.2);
  for (const [x, s, t, y, m] of [[0.35, 0.55, 0.3, 8.5, 0.95], [0.35, -0.55, -0.4, 8.55, 0.95], [-0.6, 0.95, 1.5, 8.5, 1], [-0.6, -0.95, -1.5, 8.5, 1], [-1.4, 0, 3.1, 8.5, 1]]) q.figure('mourner', 'trim', x, y, s, t, m, PALE);
  q.figure('mourner', 'trim', -0.45, 10.6, 0, 0.6, 1.75, PALE); for (const s of [-1, 1]) { q.figure('mourner', 'trim', -0.7, 2.75, s * 1.35, s * 1.3, 1.35, PALE); q.figure('mourner', 'trim', 0.35, 2.3, s * 1.5, s * 0.9, 1.1, PALE); }
  q.box('trim', 0.5, 2.0, -0.75, 0.75, 0.9, 5.0, GREY, 0.12); q.box('trim', 0.45, 2.0, -0.8, 0.8, 5.0, 5.2, PALE, 0.05); q.person( 'vertex', 1.3, 5.2, 0, 0, 1.55, BRONZE, { coat: 1, beard: 1, arms: [[[0.05, 1.15, 0.27], [0.3, 1.22, 0.16]], [[-0.06, 1.13, -0.27], [0.05, 0.86, -0.27]]] });
  q.box('trim', 1.6, 3.4, 0.5, 2.2, 0.9, 1.35, STONE, 0.1); q.figure('lyingLion', 'trim', 2.35, 1.3, 1.35, 0, 1.25, PALE);
}
// a dog or a lion on a stone foot
const footed = (name, w, h, scale, c) => (q) => { q.box('stone', -w - 0.12, w + 0.12, -w * 0.72 - 0.12, w * 0.72 + 0.12, -0.3, 0.22, c, 0); q.box('trim', -w, w, -w * 0.72, w * 0.72, 0.22, h - 0.2, c, 0.04); q.box('trim', -w - 0.1, w + 0.1, -w * 0.72 - 0.1, w * 0.72 + 0.1, h - 0.2, h, c, 0.03); q.figure(name, 'trim', 0, h, 0, 0, scale, PALE, 0, 0.8); };
// the fountain of the boy with the flute (Vicente Bañuls, 1911): an eight-sided pool, a carved basin, a fence of iron hoops
function flautist(q) {
  const o = { a0: Math.PI / 8 }; q.turn3('stone', 0, 0, 0, [[3.75, -0.3], [3.75, 0.16], [3.5, 0.16]], 8, PALE, o); q.turn3('vertex', 0, 0, 0, [[3.5, 0.15], [2.5, 0.2]], 8, col('#6b5233'), o);
  q.turn3('trim', 0, 0, 0, [[2.62, 0], [2.5, 0.22], [2.36, 0.34], [2.6, 0.5], [2.62, 0.66], [2.2, 0.7], [2.15, 0.4]], 8, WHITE, o); q.turn3('vertex', 0, 0, 0, [[2.2, 0.52], [0, 0.521]], 8, WATER, o);
  q.turn3('trim', 0, 0, 0.35, [[0.52, 0], [0.58, 0.3], [0.68, 0.7], [0.8, 0.78], [0.8, 0.88], [0.3, 0.9]], 12, WHITE); q.figure('flautist', 'trim', 0, 1.2, 0, 0, 0.95, WHITE, 0, 0.75);
  if (q.k.lite) return; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, r = 3.58 * Math.cos(Math.PI / 8) / Math.cos(((a + Math.PI / 8 + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8) , x = Math.cos(a) * r, s = Math.sin(a) * r; q.turn3('iron', x, s, 0.16, [[0.016, 0], [0.016, 0.6]], 3, DARK); }
  for (const y of [0.3, 0.72]) q.turn3('iron', 0, 0, 0, [[3.6, y], [3.6, y + 0.03], [3.56, y + 0.03]], 8, DARK, o);
}
// Eleuterio Maisonnave (Vicente Bañuls, 1895)
function maisonnave(q) {
  q.square('stone', 1.6, -0.3, 0.3, GREY); q.square('trim', 1.42, 0.3, 1.35, PALE, 0.04); q.square('trim', 1.5, 1.35, 1.5, PALE, 0.1); for (const a of [-1, 1]) for (const b of [-1, 1]) q.turn3('trim', a * 1.18, b * 1.18, 1.5, [[0.3, 0], [0.34, 0.14], [0.26, 0.3], [0, 0.34]], 10, PALE);
  q.square('trim', 1.12, 1.5, 4.6, PALE, 0.22); q.square('trim', 0.98, 4.55, 4.75, PALE, -0.16); q.square('trim', 1.22, 4.75, 4.98, PALE, 0.02); for (const a of [-1, 1]) for (const b of [-1, 1]) q.turn3('trim', a * 0.86, b * 0.86, 3.95, [[0.1, 0], [0.2, 0.2], [0.17, 0.4], [0.24, 0.6]], 8, STONE);
  q.square('trim', 0.72, 4.98, 5.3, PALE, 0.15); q.person( 'vertex', 0, 5.3, 0, 0, 1.5, BRONZE, { coat: 1, beard: 1, arms: [[[-0.1, 1.15, 0.36], [0.06, 1.02, 0.18]], [[0.06, 1.13, -0.3], [0.24, 0.98, -0.3]]] });
}
// the water carrier in the round pool of the Plaza de Gabriel Miró (Vicente Bañuls, 1918)
function waterCarrier(q) {
  q.turn3('stone', 0, 0, 0, [[5.6, -0.3], [5.6, 0.25], [5.4, 0.45], [5.0, 0.48], [4.85, 0.3], [4.85, 0]], 40, ROSE); q.turn3('vertex', 0, 0, 0, [[4.9, 0.3], [0, 0.301]], 32, WATER); q.turn3('trim', 0, 0, 0, [[1.1, 0], [1.05, 0.6], [0.8, 0.9], [0.95, 1.0], [0.55, 1.3], [0.45, 2.0], [0.6, 2.15], [0.35, 2.4], [0, 2.45]], 12, col('#d6a564', 0.95), { twist: (a) => 1 + 0.08 * Math.cos(a * 4) });
  for (let i = 0; i < 4; i++) q.figure('waterGirl', 'trim', Math.cos(i * 1.571) * 0.55, 1.25, Math.sin(i * 1.571) * 0.55, i * 1.571, 0.75, col('#d9b27a', 0.95), 0, 1.3); q.figure('waterGirl', 'trim', 0, 2.4, 0, 0, 1.05, STONE);
  if (!q.k.lite) for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; for (let j = 0; j < 5; j++) { const t = j / 5, u = (j + 1) / 5, r = (v) => 4.6 - 3.1 * v, y = (v) => 0.35 + 1.6 * 4 * v * (1 - v), A = [Math.cos(a) * r(t), Math.sin(a) * r(t)], B = [Math.cos(a) * r(u), Math.sin(a) * r(u)], w = 0.03; q.k.quad('cloth', [q.P(A[0] - Math.sin(a) * w, y(t), A[1] + Math.cos(a) * w), q.P(A[0] + Math.sin(a) * w, y(t), A[1] - Math.cos(a) * w), q.P(B[0] + Math.sin(a) * w, y(u), B[1] - Math.cos(a) * w), q.P(B[0] - Math.sin(a) * w, y(u), B[1] + Math.cos(a) * w)], Array(4).fill([0, 1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], col('#ffffff', 1.3)); } }
}
const bustOn = (h, w, c, o = {}, m = 'trim', b = WHITE) => (q) => { q.square('stone', w * 1.35, -0.3, 0.5, c, 0); q.square('trim', w, 0.5, h, c, 0.02); if (!q.k.lite && o.plate !== 0) q.box('vertex', w - 0.02, w + 0.015, -w * 0.8, w * 0.8, h - 0.95, h - 0.3, DARK); if (o.herm) { q.box(m, -0.2, 0.2, -0.38, 0.38, h, h + 0.44, b, 0.01); q.box(m, -0.2, 0.2, -0.38, 0.38, h + 0.44, h + 0.56, b, 0.08, 0.2); } else q.square('trim', w * 0.8, h, h + 0.22, b); q.figure('bust', m, 0, h + 0.22, 0, 0, 1.15, b, o, 0.36); };
// Ramón de Campoamor: a stepped stone pillar with scrolls and a garland
function campoamor(q) { q.square('stone', 0.85, -0.3, 0.35, GREY); q.square('trim', 0.72, 0.35, 2.3, WHITE, 0.03); q.square('trim', 0.8, 2.3, 2.5, WHITE, 0.03); for (const s of [-1, 1]) q.turn3('trim', 0.62, s * 0.72, 2.5, [[0.16, 0], [0.18, 0.1], [0.12, 0.2], [0, 0.22]], 8, WHITE); q.square('trim', 0.62, 2.5, 3.3, WHITE, 0.02); q.square('trim', 0.5, 3.3, 3.6, WHITE, 0.04); q.figure('bust', 'trim', 0, 3.6, 0, 0, 1.35, WHITE, { hair: 1, beard: 1 }, 0.36); }
// the cross and its arch on Avinguda del Doctor Gadea
function cross(q) { q.plants(2.5, 1.7, 26, ['agave', 'agave', 'agave', 'bush'], 0.7);
  const c = col('#e6cf9e', 0.95); q.box('trim', -0.28, 0.28, -0.28, 0.28, 0, 10.4, c); q.box('trim', -0.28, 0.28, -1.7, 1.7, 8.2, 8.75, c); for (const s of [-1, 1]) q.box('trim', -0.22, 0.22, s * 1.9 - 0.22, s * 1.9 + 0.22, 0, 4.4, c);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI, R = (t, r) => [Math.cos(t) * r, 4.4 + Math.sin(t) * r]; const [p, r, s, t] = [R(a, 1.68), R(b, 1.68), R(b, 2.12), R(a, 2.12)]; for (const x of [-0.22, 0.22]) q.k.quad('trim', [p, r, s, t].map(([u, y]) => q.P(x, y, u)), Array(4).fill([Math.sign(x) * q.c, 0, Math.sign(x) * q.s]), [0, 0, 0.2, 0, 0.2, 0.2, 0, 0.2], c); q.k.quad('trim', [q.P(-0.22, t[1], t[0]), q.P(0.22, t[1], t[0]), q.P(0.22, s[1], s[0]), q.P(-0.22, s[1], s[0])], Array(4).fill([0, 1, 0]), [0, 0, 0.2, 0, 0.2, 0.2, 0, 0.2], c); q.k.quad('trim', [q.P(-0.22, p[1], p[0]), q.P(0.22, p[1], p[0]), q.P(0.22, r[1], r[0]), q.P(-0.22, r[1], r[0])], Array(4).fill([0, -1, 0]), [0, 0, 0.2, 0, 0.2, 0.2, 0, 0.2], c); }
}
// Icarus comes back with his surfboard: he stands on a plank just above the water of the marina
function icarus(q) {
  q.box('wood', -1.1, 1.1, -0.65, 0.65, 0.25, 0.42, col('#7a5236')); for (const a of [-0.8, 0.8]) q.turn3('iron', a, 0, -2.5, [[0.09, 0], [0.09, 2.8]], 6, DARK); q.figure('icarus', 'vertex', 0, 0.42, 0, 0, 1.35, DARK);
  const n = 14, r = (t) => [Math.cos(t) * 0.42, Math.sin(t) * 1.15]; for (let i = 0; i < n; i++) { const [a, b] = r(i / n * 6.2832), [d, e] = r((i + 1) / n * 6.2832); for (const w of [0.28, 0.2]) q.k.quad('vertex', [[0, 0], [a, b], [d, e], [d, e]].map(([u, v]) => q.P(w + u * 0.1, 1.85 + u, 0.15 + v)), Array(4).fill([q.c * (w > 0.25 ? 1 : -1), 0.1, q.s * (w > 0.25 ? 1 : -1)]), [0, 0, 1, 0, 1, 1, 0, 1], w > 0.25 ? col('#8d8a80') : DARK); }
}
// a flat bar of bronze along a line in the plane across the view: the letters and numbers of the diviner
function ribbon(q, pts, w, t, c) {
  const F = (n) => [q.c * n[0] - q.s * n[2], n[1], q.s * n[0] + q.c * n[2]]; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w], e = [(b[0] - a[0]) / l * w * 0.35, (b[1] - a[1]) / l * w * 0.35], C = [[a[0] - e[0] - n[0], a[1] - e[1] - n[1]], [b[0] + e[0] - n[0], b[1] + e[1] - n[1]], [b[0] + e[0] + n[0], b[1] + e[1] + n[1]], [a[0] - e[0] + n[0], a[1] - e[1] + n[1]]];
    for (const s of [1, -1]) q.k.quad('vertex', C.map(([u, y]) => q.P(s * t, y, u)), Array(4).fill(F([s, 0, 0])), [0, 0, 1, 0, 1, 1, 0, 1], c); for (let j = 0; j < 4; j++) { const g = C[j], h = C[(j + 1) % 4], m = [h[1] - g[1], -(h[0] - g[0])], o = Math.hypot(...m) || 1; q.k.quad('vertex', [q.P(-t, g[1], g[0]), q.P(t, g[1], g[0]), q.P(t, h[1], h[0]), q.P(-t, h[1], h[0])], Array(4).fill(F([0, m[1] / o, m[0] / o])), [0, 0, 1, 0, 1, 1, 0, 1], c); } }
}
const SIGNS = [[[285, 90], [280, 68], [262, 58], [240, 66], [231, 90], [240, 112], [262, 120], [283, 108]], [[285, 80], [300, 200]], [[352, 45], [336, 72], [352, 92], [380, 84], [366, 104], [340, 106], [326, 124], [340, 140], [376, 126]], [[330, 120], [322, 200]], [[440, 112], [362, 192]], [[412, 122], [404, 176], [398, 204], [372, 218], [344, 210]], [[190, 106], [272, 200]], [[184, 134], [218, 114], [252, 128], [270, 160], [282, 200]], [[240, 164], [226, 186], [240, 208], [272, 206]]].map((l) => l.map(([x, y]) => [(305 - x) / 84, (600 - y) / 84]));
function divine(q) { q.y += 1.45; for (const l of SIGNS) ribbon(q, l, 0.1, 0.17, col('#7d8b7a', 1.05)); q.y -= 1.45; q.square('vertex', 1.05, -0.3, 1.45, RUST); q.figure('diviner', 'vertex', 0, 1.45, 0, 0, 1, col('#7d8b7a', 1.1), 0, 1.4); }
// the bull run on Plaza de España: oxen and bulls, a rider with his pole, a low fence
function bulls(q) {
  const oval = (m) => Array.from({ length: 32 }, (_, i) => { const a = i / 32 * 6.2832; return [Math.cos(a) * 9.2 * m, Math.sin(a) * 4.6 * m]; }), O = oval(1), c = col('#d9cbb2', 0.9);
  O.forEach((a, i) => { const b = O[(i + 1) % 32]; q.k.quad('fortEarth', [q.P(0, 0.13, 0), q.P(a[0], 0.12, a[1]), q.P(b[0], 0.12, b[1]), q.P(b[0], 0.12, b[1])], Array(4).fill([0, 1, 0]), [0, 0, a[0] / 3, a[1] / 3, b[0] / 3, b[1] / 3, b[0] / 3, b[1] / 3], c); const n = [q.c * a[0] / 9 - q.s * a[1] / 4.6, 0, q.s * a[0] / 9 + q.c * a[1] / 4.6]; q.k.quad('stone', [q.P(a[0], -0.3, a[1]), q.P(b[0], -0.3, b[1]), q.P(b[0], 0.14, b[1]), q.P(a[0], 0.14, a[1])], [n, n, n, n], [0, 0, 0.6, 0, 0.6, 0.2, 0, 0.2], GRANITE); if (!q.k.lite) { q.turn3('iron', a[0] * 0.98, a[1] * 0.98, 0.1, [[0.03, 0], [0.03, 0.95]], 4, DARK); for (const y of [0.35, 1.0]) q.k.quad('iron', [q.P(a[0] * 0.98, y, a[1] * 0.98), q.P(b[0] * 0.98, y, b[1] * 0.98), q.P(b[0] * 0.98, y + 0.05, b[1] * 0.98), q.P(a[0] * 0.98, y + 0.05, a[1] * 0.98)], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], DARK); for (let j = 1; j < 7; j++) { const f = j / 7, e = f + 0.02, x = (t) => (a[0] + (b[0] - a[0]) * t) * 0.98, s = (t) => (a[1] + (b[1] - a[1]) * t) * 0.98; for (const m of [1, -1]) q.k.quad('iron', [q.P(x(f), 0.35, s(f)), q.P(x(e), 0.35, s(e)), q.P(x(e), 1, s(e)), q.P(x(f), 1, s(f))], Array(4).fill(n.map((v) => v * m)), [0, 0, 1, 0, 1, 1, 0, 1], DARK); } } });
  for (const [x, s, t, ox] of [[4.6, 0.9, 0.05, 0], [3.9, -0.9, -0.05, 1], [1.4, 0.5, 0.02, 0], [0.7, -1.3, 0.04, 1], [-1.6, 0.9, -0.06, 0]]) q.figure('bull', 'vertex', x, 0.12, s, t, 1.05, BRONZE, ox, 1.1); q.figure('rider', 'vertex', -4.9, 0.12, 1.1, -0.06, 1.05, BRONZE, 0, 1.1); q.figure('rider', 'vertex', -4.4, 0.12, -1.7, 0.08, 1.05, BRONZE, 0, 1.1);
}
// Monument to the Foguerer (José Gutiérrez Carbonell): a flame of stone, a couple in bronze in front of a curved wall
function foguerer(q) {
  q.turn3('stone', 0, 0, 0, [[4.4, -0.3], [4.4, 0.32], [4.05, 0.34], [4.05, 0.2], [0, 0.21]], 32, PALE); q.box('trim', 0.7, 1.3, -1.9, 1.9, 0.2, 3.4, ROSE, 0.04, 0); q.box('stone', -1.3, 0.2, 1.0, 1.9, 0.2, 2.2, STONE, 0.1); q.box('stone', -1.6, -0.9, 1.9, 3.0, 0.2, 3.1, ROSE); 
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; const w = [[1.0, 0.42], [2.8, 0.5], [4.6, 1.05], [6.4, 0.78], [8.4, 0.42], [11.2 - (i % 3) * 0.8, 0.1]]; for (let j = 1; j < w.length; j++) { const [y0, r0] = w[j - 1], [y1, r1] = w[j], A = [Math.cos(a), Math.sin(a) * 0.7], B = [Math.cos(a + 1.05), Math.sin(a + 1.05) * 0.7], n = [q.c * (A[0] + B[0]) / 2 - q.s * (A[1] + B[1]) / 2, 0.1, q.s * (A[0] + B[0]) / 2 + q.c * (A[1] + B[1]) / 2]; q.k.quad('trim', [q.P(A[0] * r0 - 0.2, y0, A[1] * r0), q.P(B[0] * r0 - 0.2, y0, B[1] * r0), q.P(B[0] * r1 - 0.2, y1, B[1] * r1), q.P(A[0] * r1 - 0.2, y1, A[1] * r1)], [n, n, n, n], [0, 0, 0.4, 0, 0.4, 0.7, 0, 0.7], i % 2 ? ROSE : STONE); } }
  q.person( 'vertex', 1.55, 0.75, 0.35, 0, 1.5, BRONZE, { arms: [[[0.05, 1.2, 0.27], [0.2, 1.35, 0.12]], [[0, 1.25, -0.3], [0.1, 1.3, -0.42]]] }); q.figure('waterGirl', 'vertex', 1.55, 0.75, -0.55, 0, 1.45, BRONZE);
}
// Alicante to the Constitution (Arcadi Blasco): brown ceramic walls with round openings in the grass
// five sculptures of brown concrete on pale slabs: broken outlines, one big eye, a row of small ones, the skin set with little blocks
function constitution(q) {
  const c = col('#a98460', 1.35), W = [col('#94704f', 1.3), col('#b8946c', 1.35), col('#7d5d40', 1.25), col('#a98460', 1.35)], hole = col('#241c16'), F = (n) => [q.c * n[0] - q.s * n[2], n[1], q.s * n[0] + q.c * n[2]];
  const A = [[-1, 0], [1, 0], [0.92, 0.5], [0.72, 1], [0.5, 0.96], [-1, 0.34]], B = [[-1, 0], [1, 0], [1, 0.86], [0.6, 1], [0.1, 0.93], [-0.55, 1], [-1, 0.8]];
  for (const [x, s, w, h, T, eye] of [[0, 0, 3.0, 2.6, A, [1.55, 1.45, 0.34]], [-4.1, 1.5, 1.0, 2.5, B, [0, 1.7, 0.25]], [-4.4, -1.6, 0.8, 1.9, B, [0, 1.3, 0.2]], [-7.8, 0.2, 2.1, 2.4, A.map(([a, b]) => [-a, b]).reverse(), [-0.9, 1.3, 0.28]]]) {
    const z = 0.36, P = T.map(([a, b]) => [a * w, b * h + 0.22]), inP = (u, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && u < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
    q.box('trim', x - w - 0.35, x + w + 0.35, s - z - 0.3, s + z + 0.3, -0.3, 0.22, PALE);
    const m = [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length]; P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; if (n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) < 0) n = n.map((v) => -v); q.k.quad('stone', [q.P(x + a[0], a[1], s - z), q.P(x + a[0], a[1], s + z), q.P(x + b[0], b[1], s + z), q.P(x + b[0], b[1], s - z)], Array(4).fill(F([n[0], n[1], 0])), [0, 0, 0.3, 0, 0.3, l / 2.6, 0, l / 2.6], c); for (const e of [-1, 1]) q.k.quad('stone', [m, a, b, b].map(([u, y]) => q.P(x + u, y, s + e * z)), Array(4).fill(F([0, 0, e])), [m, a, b, b].flatMap(([u, y]) => [u / 2.6, y / 2.6]), c); });
    const eyes = [eye, ...(T === A ? [0, 1, 2, 3, 4].map((i) => [-w * 0.72 + i * 0.42, 0.62, 0.11]) : [])]; const disc = (u, y, r0, r1, d, k) => { for (const e of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i * 0.5236, b = a + 0.5236, R = (t, r) => q.P(x + u + Math.cos(t) * r, y + Math.sin(t) * r, s + e * d); q.k.quad('vertex', [R(a, r0), R(b, r0), R(b, r1), R(a, r1)], Array(4).fill(F([0, 0, e])), [0, 0, 1, 0, 1, 1, 0, 1], k); } };
    for (const [u, y, r] of eyes) { disc(u, y, 0, r, z + 0.012, hole); if (!q.k.lite) disc(u, y, r, r * 1.35, z + 0.05, W[1]); }
    if (q.k.lite) continue; let n = 0; for (let y = 0.3; y < h + 0.1; y += 0.2) for (let u = -w; u < w; u += 0.3) { n++; const r = (n * 0.618034 + y * 3.1) % 1, r2 = (n * 0.7548 + u * 1.7 + 9) % 1; if (r < 0.34 || !inP(u, y) || !inP(u + 0.3, y + 0.2) || !inP(u, y + 0.2) || !inP(u + 0.3, y) || eyes.some((v) => Math.hypot(u + 0.15 - v[0], y + 0.1 - v[1]) < v[2] * 1.35 + 0.18)) continue; const d = z + 0.02 + r2 * 0.07; q.box('vertex', x + u + 0.01, x + u + 0.28 - r2 * 0.1, s - d, s + d, y + 0.01, y + 0.17 - r * 0.05, W[Math.floor(r2 * 4)], 0.012); }
  }
}
// Guardian Angels, patrons of the police: three officers in front of an emblem and a tall fin
function angels(q) {
  q.box('trim', -1.5, 0, -1.3, 1.3, -0.3, 1.8, WHITE); q.box('trim', -1.3, -0.5, -0.9, 0.9, 1.8, 2.4, WHITE); q.box('trim', -1.3, -0.9, 0.7, 1.3, 1.8, 11, WHITE); for (const [s, t] of [[1.35, 0.25], [0, 0], [-1.35, -0.25]]) q.person( 'vertex', 0.8, 0.35, s, t, 1.25, BRONZE, { arms: [[[0.05, 1.15, 0.27], [0.22, 1.2, 0.08]], [[-0.02, 1.15, -0.27], [0.08, 0.9, -0.27]]] }); q.box('stone', 0.4, 1.2, -1.9, 1.9, -0.3, 0.35, GREY);
  const c = col('#77786f', 0.8), n = Array(4).fill([q.c, 0, q.s]); q.k.quad('vertex', [q.P(-0.4, 2.4, -0.3), q.P(-0.4, 2.4, 0.3), q.P(-0.4, 4.3, 2.1), q.P(-0.4, 4.6, 0.4)], n, [0, 0, 1, 0, 1, 1, 0, 1], c); q.k.quad('vertex', [q.P(-0.4, 2.4, -0.3), q.P(-0.4, 2.4, 0.3), q.P(-0.4, 4.6, -0.4), q.P(-0.4, 4.3, -2.1)], n, [0, 0, 1, 0, 1, 1, 0, 1], c); q.k.quad('vertex', [q.P(-0.5, 4.2, -0.9), q.P(-0.5, 4.0, 0.7), q.P(-0.5, 9.6, 0.2), q.P(-0.5, 9.6, 0.15)], n, [0, 0, 1, 0, 1, 1, 0, 1], col('#6a6b63', 0.8));
}
const statue = (h, scale, o, c = BRONZE) => (q) => { if (h > 0.3) { q.square('stone', 0.65, -0.3, h, PALE, 0.04); } else q.square('stone', 0.5, -0.2, h, GREY); (o.name ? q.figure(o.name, 'vertex', 0, h, 0, 0, scale, c, o) : q.person('vertex', 0, h, 0, 0, scale, c, o)); };

// [name, x, z, turn, draw, radius that stops a car]; the names are those of OpenStreetMap
export const MONUMENTS = [
  ['canalejas', -15.2, 418.2, -0.55, canalejas, 7.3], ['dog a', -32.3, 436.1, 2.0, footed('dog', 0.75, 1.35, 1.1, GREY), 1], ['dog b', -21.4, 443.3, 1.2, footed('dog', 0.75, 1.35, 1.1, GREY), 1], ['dog c', -38.3, 469.7, 2.2, footed('dog', 0.75, 1.35, 1.1, GREY), 1],
  ['lion a', -96.8, 522.2, -2.56, footed('lion', 0.95, 1.7, 1.05, PALE), 1.2], ['lion b', -103.9, 533.1, -2.56, footed('lion', 0.95, 1.7, 1.05, PALE), 1.2],   // at the gate to Carrer de Bilbao, from street photos
  ['flautist', -59.7, 487.7, 0.6, flautist, 3.8], ['maisonnave', -254.1, 245.9, 1.05, maisonnave, 1.8], ['aguadora', 89, 262, 2.6, waterCarrier, 5.7], ['miro', 96, 277, 2.6, bustOn(2.6, 0.45, WHITE, { herm: 1 }), 0.7], ['cross', -237, 272.6, 1.05, cross, 2.4],
  ['icarus', 459, 246, 1.9, icarus, 0], ['adivinador', 514, 189, 0.4, divine, 1.3], ['bulls', 75.5, -700, 0.5, bulls, 9.3], ['foguerer', 83, -648, 1.2, foguerer, 4.5], ['campoamor', -18, -864, 0.3, campoamor, 0.9], ['constitution', 133, -95, -1.2, constitution, 0],
  ['angels', 571, 162, 0.9, angels, 2.2], ['varela', 213.4, 291.6, 2.6, statue(0.05, 1.05, { hat: 1, glasses: 1, moustache: 1, jacket: 1, arms: [[[0.02, 1.14, 0.3], [0.28, 1.1, 0.12]], [[0.0, 1.14, -0.3], [0.26, 1.02, -0.22]]] }), 0.6], ['jorge juan', 38, 456, -2.5, bustOn(1.7, 0.4, GREY, { hair: 1 }, 'vertex', BRONZE), 0.6], ['dickson', 489, 243, 2.2, bustOn(1.5, 0.35, GREY, {}, 'vertex', BRONZE), 0.6], ['dario', 660, -16, 0.8, bustOn(1.95, 0.36, WHITE, { hair: 1 }, 'vertex', BRONZE), 0.6],
  ...STATUES, ...CARTELS,
];
export function buildMonuments({ H, mats, low, sea = 0 }) {
  const group = new THREE.Group(); group.name = 'real monuments'; const list = [], prints = []; let tris = 0;
  for (const [name, x, z, turn, draw, r] of MONUMENTS) {
    const y = name === 'icarus' ? sea : Math.min(H(x, z), H(x + 1, z), H(x, z + 1)) + 0.06, near = new Kit(false), far = new Kit(true); draw(new Spot(near, x, z, turn, y, low ? 0.075 : 0.05)); draw(new Spot(far, x, z, turn, y, 0.17));
    const a = near.build(mats, 'real monument ' + name), b = far.build(mats, 'real monument far ' + name, true); for (const m of a.children) if (m.name.endsWith(' vertex')) m.castShadow = true; tris += a.userData.tris; group.add(a, b); list.push({ x, z, a, b, on: true });
    if (r) prints.push(Array.from({ length: r > 3 ? 14 : 8 }, (_, i, l = r > 3 ? 14 : 8) => name === 'bulls' ? [Math.cos(i / l * 6.2832) * 9.3, Math.sin(i / l * 6.2832) * 4.7] : [Math.cos(i / l * 6.2832) * r, Math.sin(i / l * 6.2832) * r]).flatMap(([u, v]) => [x + Math.cos(turn) * u - Math.sin(turn) * v, z + Math.sin(turn) * u + Math.cos(turn) * v]));
  }
  const D = low ? 45 : 85, FAR = low ? 230 : 380; group.updateMatrixWorld(true);
  return { group, footprints: prints, tris, count: list.length, update(eye) { for (const o of list) { const d = Math.hypot(eye.x - o.x, eye.z - o.z); o.on = d < D + (o.on ? 5 : 0); o.a.visible = o.on; o.b.visible = !o.on && d < FAR; } } };
}
