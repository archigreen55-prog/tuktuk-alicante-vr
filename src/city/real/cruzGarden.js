// The garden beside the top of Carrer de Sant Rafael, by eye after an open photo of the stairs from above by Varondán (Wikimedia Commons, CC BY-SA 4.0): a
// wall of rough stones holds it over the steps, shrubs hang down over the wall, an iron handrail runs along it in pieces, a palm and a bent tree stand behind.
// cruzWays.js has where it lies and how high its earth is.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { Wall, col } from './kit.js';
import { cruzWays, GARDEN } from './cruzWays.js';
import { cards } from './cruzParts.js';
import { CRUZ } from './santaCruzArt.js';

const STONE = col('#ffffff', 1.12), CAP = col('#e6cda3', 1.2), EARTHS = ['#66703a', '#717641', '#5c6834', '#7a7a48'].map((c) => col(c, 0.8)), IRON = col('#1d2023'), LEAF = col('#ffffff', 1.1), STEP = 0.9, UP = [0, 1, 0];   // m: the length of a piece of the wall

// the foot of the wall in pieces: { x, z, top, nx, nz: to the stairs }
function pieces() {
  const w = GARDEN.wall, out = []; for (let i = 1; i < w.length; i++) { const [a, b] = [w[i - 1], w[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / STEP); for (let j = i === 1 ? 0 : 1; j <= n; j++) { const q = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * j / n); out.push({ x: q[0], z: q[1], top: q[2] + (rand(i * 17 + j * 5) - 0.5) * 0.14, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l }); } } return out;
}
// a grid of points over the garden, each moved a little: f(x, z, metres to the wall, height, a random number)
function scatter(W, step, f) {
  let n = 0; for (let x = 330; x < 349; x += step) for (let z = -255; z < -235; z += step) { n++; const X = x + rand(n) * step, Z = z + rand(n + 5000) * step, y = W.garden(X, Z); if (y !== null) f(X, Z, W.earth(X, Z).d, y, rand(n + 9000)); }
}
// g: { bin(x, z) -> { k: drawn near, far: drawn far } }
export function drawGarden({ bin }) {
  const W = cruzWays(); if (!W) return; const P = pieces(), level = (q) => { const v = W.on(q.x + q.nx * 0.2, q.z + q.nz * 0.2); return v ? v.f.level(v.s) : q.top - 1.5; };
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], B = bin(a.x, a.z), y0 = level(a) - 0.4, y1 = level(b) - 0.4, N = Array(4).fill([a.nx, 0, a.nz]), s0 = (i - 1) * STEP / 2, s1 = i * STEP / 2;
    B.far.quad('rubble', [[a.x, y0, a.z], [b.x, y1, b.z], [b.x, b.top, b.z], [a.x, a.top, a.z]], N, [s0, y0 / 2, s1, y1 / 2, s1, b.top / 2, s0, a.top / 2], STONE);
    B.far.quad('rubble', [[a.x, a.top, a.z], [b.x, b.top, b.z], [b.x - b.nx * 0.35, b.top, b.z - b.nz * 0.35], [a.x - a.nx * 0.35, a.top, a.z - a.nz * 0.35]], Array(4).fill(UP), [s0, 0, s1, 0, s1, 0.18, s0, 0.18], CAP);
    const F = new Wall(B.k, { a: [a.x, a.z], b: [b.x, b.z] }, 0), r = rand(i * 7 + 2), h = 0.35 + r * r * 0.9, t = (a.top + b.top) / 2;   // what hangs down over the edge
    if (r > 0.25) { const z = 0.07 + (i % 3) * 0.05; F.strip('cruz', -0.3, STEP + 0.3, t - h, z, t + 0.3, z, 0.8, 0.6, LEAF, CRUZ.vine); }
    if (Math.floor(i / 3) % 2 === 0) { const y = (q) => level(q) + 0.92, R = (q, o, d) => [q.x + q.nx * o, y(q) + d, q.z + q.nz * o]; B.k.quad('vertex', [R(a, 0.11, 0), R(b, 0.11, 0), R(b, 0.11, 0.05), R(a, 0.11, 0.05)], N, [0, 0, 1, 0, 1, 1, 0, 1], IRON); B.k.quad('vertex', [R(a, 0.11, 0.05), R(b, 0.11, 0.05), R(b, 0.02, 0.05), R(a, 0.02, 0.05)], Array(4).fill(UP), [0, 0, 1, 0, 1, 1, 0, 1], IRON); }
  }
  // shrubs of small leaves along the edge, an aloe here and there
  P.forEach((q, i) => { for (const e of [0.1, 0.5]) { const r = rand(i * 11 + e * 7), x = q.x - q.nx * (0.3 + r * 0.25) + q.nz * e, z = q.z - q.nz * (0.3 + r * 0.25) - q.nx * e, y = W.garden(x, z); if (y !== null) shrub(bin(x, z).k, x, z, y, r); } });
  scatter(W, 0.8, (x, z, d, y, r) => { if (d > 0.5 && d < 2.4) shrub(bin(x, z).k, x, z, y, r); });
  // the earth: the whole garden in small triangles
  const R = GARDEN.ring, far = bin(340, -245).far, tri = (a, b, c, n) => { if (n) { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [d, e, f] = [m(a, b), m(b, c), m(c, a)]; tri(a, d, f, n - 1); tri(d, b, e, n - 1); tri(f, e, c, n - 1); tri(d, e, f, n - 1); return; } const Q = [a, b, c].map(([x, z]) => [x, W.earth(x, z).y + 0.03, z]); far.quad('vertex', [...Q, Q[2]], Array(4).fill(UP), [0, 0, 1, 0, 1, 1, 1, 1], EARTHS[Math.floor(rand(a[0] * 7 + b[1]) * 4)]); };
  for (const t of THREE.ShapeUtils.triangulateShape(R.map(([x, z]) => new THREE.Vector2(x, z)), [])) tri(...t.map((i) => R[i]), 3);
}
const shrub = (k, x, z, y, r) => { const aloe = r < 0.07, h = aloe ? 0.7 : 0.75 + r * 0.55; cards(k, aloe ? 'agave' : r < 0.25 ? 'bush' : 'basil', x, z, y - h * 0.22, h * 0.72, h, r * 9); };
// the bushes farther in, the palm and the tree. put(layer, x, z, turn, size, y): wideProps.js
export function plantGarden({ put }) {
  const W = cruzWays(); if (!W) return; scatter(W, 1.05, (x, z, d, y, r) => { if (d > 2.2 && r < 0.9) put('bush', x, z, r * 6, 0.75 + r * 0.5, y - 0.15); });
  put('tree', 335.6, -243.6, 2, 0.62, W.garden(335.6, -243.6)); for (const l of ['palm', 'palmFar']) put(l, 333.6, -241.4, 1, 0.8, W.garden(333.6, -241.4));
}
