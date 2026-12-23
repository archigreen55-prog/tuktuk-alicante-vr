// Calle San Francisco, the street of the mushrooms: giant fly agarics with insects on their caps, small mushroom houses and the
// yellow brick paving with green pools. Shapes and colours after street photos (credit.base); the places along the street are approximate.
import * as THREE from 'three';
import { rand } from '../geo.js';

const LINE = [[100.7, 197.2], [98.6, 197.5], [21.1, 211.4], [-1.3, 216.6], [-42.1, 226]], HALF = 3.7;   // from Calle Castaños west to Calle Valdés
const C = (h, k = 1) => new THREE.Color(h).multiplyScalar(k);
const YELLOW = C('#f2cd7a', 1.35), GREEN = C('#86ada0', 1.2), CREAM = C('#efe2b4'), GILL = C('#c9ba86'), BROWN = C('#8a5230'), RED = C('#c2202a'), WHITE = C('#f4efe2'), PAD = C('#4d6a5e'), BLACK = C('#17171b'), GRASS = [C('#3f7a2c'), C('#5b9a35')];
const len = [0]; for (let i = 1; i < LINE.length; i++) len.push(len[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]));
export const STREET_LENGTH = len[len.length - 1];
// s metres along, o metres to the north side -> x, z
function at(s, o) { let i = 1; while (i < LINE.length - 1 && s > len[i]) i++; const [ax, az] = LINE[i - 1], [bx, bz] = LINE[i], L = len[i] - len[i - 1], dx = (bx - ax) / L, dz = (bz - az) / L, t = s - len[i - 1]; return [ax + dx * t - dz * o, az + dz * t + dx * o]; }
export function cutMushrooms(g) { g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = HALF * 2 - 0.7; g.beginPath(); LINE.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.restore(); }
export const onMushrooms = (x, z, d = HALF) => { for (let s = 0; s < STREET_LENGTH; s += 2) { const [a, b] = at(s, 0); if (Math.hypot(a - x, b - z) < d) return true; } return false; };

class Solid {   // coloured triangles with smooth normals
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.q = new THREE.Matrix3(); }
  set(x, y, z, turn = 0, s = 1) { this.m.makeRotationY(turn).scale(this.v.set(s, s, s)).setPosition(x, y, z); this.q.getNormalMatrix(this.m); return this; }
  vert(p, n, c) { this.v.set(...p).applyMatrix4(this.m); this.p.push(this.v.x, this.v.y, this.v.z); this.v.set(...n).applyMatrix3(this.q).normalize(); this.n.push(this.v.x, this.v.y, this.v.z); this.c.push(c.r, c.g, c.b); }
  // rows of [radius, height, colour] turned around the axis; wave: ripples of the radius; lean: shift of the axis by height
  lathe(rows, seg, { wave = 0, folds = 0, lean = null, shade = 0, down = false } = {}) {
    const P = (r, k) => { const a = k / seg * 6.2832, f = folds && k % 2 ? 1 - wave : 1, l = lean ? lean(r[1]) : [0, 0]; return [Math.cos(a) * r[0] * f + l[0], r[1], Math.sin(a) * r[0] * f + l[1]]; };
    for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i], dr = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dr, dy) || 1, s = down ? -1 : 1, N = (k) => { const w = k / seg * 6.2832; return [Math.cos(w) * dy / L * s, -dr / L * s, Math.sin(w) * dy / L * s]; };
      for (let k = 0; k < seg; k++) { const q = [[a, k], [a, k + 1], [b, k + 1], [b, k]], dark = (r, j) => (shade && j % 2 ? r[2].clone().multiplyScalar(1 - shade) : r[2]); for (const j of [0, 2, 1, 0, 3, 2]) { const [r, u] = q[j]; this.vert(P(r, u), N(u), dark(r, u)); } } }
  }
  ball(x, y, z, rx, ry, rz, c, seg = 8) { const rows = seg >> 1, V = (i, k) => { const t = Math.PI * i / rows, a = k / seg * 6.2832; return [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; }; for (let i = 0; i < rows; i++) for (let k = 0; k < seg; k++) for (const [u, w] of [[i, k], [i, k + 1], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i + 1, k]]) { const q = V(u, w); this.vert([x + q[0] * rx, y + q[1] * ry, z + q[2] * rz], [q[0] / rx, q[1] / ry, q[2] / rz], c); } }
  limb(a, b, r, c) { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = new THREE.Vector3(-d.z, 0.01, d.x).normalize(), w = d.clone().cross(u).normalize(); for (let k = 0; k < 4; k++) { const n = [k, k + 1].map((j) => { const t = j * 1.5708; return [u.x * Math.cos(t) + w.x * Math.sin(t), u.y * Math.cos(t) + w.y * Math.sin(t), u.z * Math.cos(t) + w.z * Math.sin(t)]; }), p = (e, m) => e.map((v, i) => v + m[i] * r); for (const [e, m] of [[a, n[0]], [b, n[1]], [a, n[1]], [a, n[0]], [b, n[0]], [b, n[1]]]) this.vert(p(e, m), m, c); } }
  flat(ring, y, c) { for (let i = 1; i < ring.length - 1; i++) for (const q of [ring[0], ring[i + 1], ring[i]]) this.vert([q[0], y, q[1]], [0, 1, 0], c); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.p.length / 3 * 2), 2)); g.computeBoundingSphere(); return g; }
}
// the cap: a low cone with a rounded brim, pale gills below, white warts on top
function cap(b, y, R, h, color, seed, lite) {
  const top = (t) => [R * t, y + h * (1 - Math.pow(t, 1.45)) + (t > 0.93 ? -h * 0.12 * (t - 0.93) / 0.07 : 0)], n = lite ? 5 : 9, rows = []; for (let i = 0; i <= n; i++) { const t = Math.pow(1 - i / n, 0.8); rows.push([...top(Math.max(0.001, t)), color]); }
  const seg = lite ? 14 : 28; b.lathe(rows, seg); b.lathe([[0.15, y + h * 0.14, GILL], [R * 0.55, y + h * 0.06, GILL], [R * 0.93, y - h * 0.1, CREAM], [R, y - h * 0.12, CREAM]], seg, { shade: 0.3 });   // from the stalk outwards: seen from below
  const spots = lite ? 9 : 17; for (let i = 0; i < spots; i++) { const t = i ? 0.24 + 0.64 * Math.sqrt((i - 0.5) / spots) : 0.05, a = i * 2.39996 + seed, r = R * (0.075 + 0.055 * rand(seed * 3 + i)), P = (u, v) => { const x = Math.cos(a) * R * t - Math.sin(a) * v + Math.cos(a) * u, z = Math.sin(a) * R * t + Math.cos(a) * v + Math.sin(a) * u, d = Math.min(0.97, Math.hypot(x, z) / R); return [x, top(d)[1] + 0.018, z]; }, e = 0.02, c0 = P(0, 0), cu = P(e, 0), cv = P(0, e), N = [(cv[1] - c0[1]) * (cu[2] - c0[2]) - (cv[2] - c0[2]) * (cu[1] - c0[1]), (cv[2] - c0[2]) * (cu[0] - c0[0]) - (cv[0] - c0[0]) * (cu[2] - c0[2]), (cv[0] - c0[0]) * (cu[1] - c0[1]) - (cv[1] - c0[1]) * (cu[0] - c0[0])], s = N[1] < 0 ? -1 : 1, nn = N.map((v) => v * s), k = lite ? 6 : 10; c0[1] += r * 0.16;
    for (let j = 0; j < k; j++) { const p = (w) => P(Math.cos(w / k * 6.2832) * r * (0.8 + 0.3 * rand(seed + i + w % k)), Math.sin(w / k * 6.2832) * r); for (const q of [c0, p(j + 1), p(j)]) b.vert(q, nn, WHITE); } }
}
const critters = {
  fly(b, y) { b.ball(0, y + 0.16, 0, 0.2, 0.15, 0.26, BLACK); b.ball(0, y + 0.24, 0.3, 0.14, 0.13, 0.13, BLACK); for (const s of [-1, 1]) { b.ball(s * 0.08, y + 0.3, 0.38, 0.05, 0.05, 0.04, WHITE, 6); b.ball(s * 0.17, y + 0.3, -0.12, 0.1, 0.02, 0.3, C('#aeb9c4'), 6); for (const z of [-0.12, 0.05, 0.2]) b.limb([s * 0.14, y + 0.14, z], [s * 0.42, y - 0.08, z * 1.7], 0.018, BLACK); } },
  snail(b, y) { b.ball(0, y + 0.3, -0.1, 0.17, 0.3, 0.3, C('#8f9a97'), 10); for (const s of [-1, 1]) for (const [r, c] of [[0.2, C('#d8cfa8')], [0.12, C('#8a5f3a')], [0.06, C('#e6dcc0')]]) b.ball(s * (0.13 + (0.2 - r) * 0.35), y + 0.3, -0.1, 0.05, r, r, c, 8); b.ball(0, y + 0.06, 0.1, 0.13, 0.09, 0.42, C('#b9b08c')); b.ball(0, y + 0.26, 0.44, 0.1, 0.16, 0.1, C('#b9b08c')); for (const s of [-1, 1]) { b.limb([s * 0.05, y + 0.36, 0.44], [s * 0.11, y + 0.52, 0.48], 0.018, CREAM); b.ball(s * 0.11, y + 0.55, 0.48, 0.07, 0.07, 0.07, WHITE, 6); b.ball(s * 0.11, y + 0.55, 0.54, 0.03, 0.035, 0.02, BLACK, 6); } },
  ladybird(b, y) { b.ball(0, y + 0.1, 0, 0.3, 0.27, 0.36, C('#a3202c'), 12); b.ball(0, y + 0.13, 0.33, 0.17, 0.15, 0.13, BLACK); b.limb([0, y + 0.375, 0.1], [0, y + 0.3, -0.28], 0.012, BLACK); for (const s of [-1, 1]) for (const [a, z] of [[0.13, 0.14], [0.2, -0.05], [0.12, -0.2]]) b.ball(s * a, y + 0.1 + 0.265 * Math.sqrt(Math.max(0, 1 - (a / 0.3) ** 2 - (z / 0.36) ** 2)), z, 0.055, 0.02, 0.055, BLACK, 6); },
  butterfly(b, y) { b.ball(0, y + 0.22, 0, 0.05, 0.06, 0.24, BLACK, 6); for (const s of [-1, 1]) { b.ball(s * 0.2, y + 0.42, 0.1, 0.18, 0.2, 0.16, C('#e3a93a'), 8); b.ball(s * 0.17, y + 0.32, -0.15, 0.14, 0.13, 0.13, C('#d2762c'), 8); b.limb([s * 0.02, y + 0.26, 0.22], [s * 0.1, y + 0.44, 0.34], 0.01, BLACK); } },
};
function tall(b, seed, kind, lite) {
  const lean = (y) => [Math.sin(y * 0.55 + seed) * 0.05, Math.cos(y * 0.6 + seed) * 0.05], mid = CREAM.clone().lerp(BROWN, 0.35), top = 2.95 + 0.35 * rand(seed), R = 1.0 + 0.12 * rand(seed + 1);
  b.lathe([[0.34, 0.05, BROWN.clone().multiplyScalar(0.8)], [0.29, 0.5, BROWN], [0.26, 1.15, mid], [0.235, 1.9, CREAM], [0.23, 2.5, CREAM], [0.25, top - 0.2, CREAM], [0.3, top + 0.12, CREAM]], lite ? 8 : 14, { folds: 1, wave: lite ? 0 : 0.12, lean });
  cap(b, top, R, 0.74, seed % 5 === 3 ? C('#c9552a') : RED, seed, lite);
  b.flat(Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785 + 0.39) * 0.75, Math.sin(i * 0.785 + 0.39) * 0.75]), 0.05, PAD);
  if (!lite) { const m = b.m.clone(), q = b.q.clone(); b.m.multiply(new THREE.Matrix4().makeRotationY(seed * 1.7).scale(new THREE.Vector3(1.5, 1.5, 1.5)).setPosition(0.25, -(top + 0.56) * 0.5, 0.1)); b.q.getNormalMatrix(b.m); critters[kind](b, top + 0.56); b.m = m; b.q = q; }
}
function house(b, seed, lite) {   // a child-high mushroom to sit by: thick stalk, door, windows, grass
  b.lathe([[0.62, 0, CREAM], [0.56, 0.5, CREAM], [0.5, 1.32, CREAM]], lite ? 10 : 18); cap(b, 1.25, 0.98, 0.62, RED, seed, lite); if (lite) return;
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.2832 + rand(i) * 0.1, r = 0.66, h = 0.28 + 0.3 * rand(i * 3 + seed), n = [Math.cos(a), 0.3, Math.sin(a)], w = 0.055; for (const q of [[Math.cos(a - w) * r, 0, Math.sin(a - w) * r], [Math.cos(a) * (r + 0.03), h, Math.sin(a) * (r + 0.03)], [Math.cos(a + w) * r, 0, Math.sin(a + w) * r]]) b.vert(q, n, GRASS[i & 1]); }
  for (const [a, w, y0, y1, c] of [[0, 0.3, 0.02, 0.86, C('#6b3f22')], [1.5, 0.2, 0.55, 0.9, C('#2d4d66')], [-1.5, 0.2, 0.55, 0.9, C('#2d4d66')], [3.1, 0.2, 0.55, 0.9, C('#2d4d66')]]) for (let k = 0; k < 4; k++) { const A = (u) => a + (u - 0.5) * w / 0.6 * 1.4, r = 0.645, p = (u, y) => [Math.cos(A(u)) * (r - y * 0.06), y, Math.sin(A(u)) * (r - y * 0.06)], u0 = k / 4, u1 = (k + 1) / 4, n = [Math.cos(A(u0)), 0.1, Math.sin(A(u0))]; for (const q of [p(u0, y0), p(u1, y1), p(u1, y0), p(u0, y0), p(u0, y1), p(u1, y1)]) b.vert(q, n, c); }
}
function bricks() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#8f8b82'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 20; r++) for (let k = 0; k < 10; k++) { const v = 220 + 35 * rand(r * 17 + k * 3.7) | 0; g.fillStyle = `rgb(${v},${v},${v})`; const x = (k * 51.2 + (r % 2 ? 25.6 : 0)) % 512, y = r * 25.6; g.fillRect(x + 1.5, y + 1.5, 48.2, 22.6); if (x > 460) g.fillRect(x - 512 + 1.5, y + 1.5, 48.2, 22.6); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(60,50,40,${0.05 + 0.12 * rand(i)})`; const r = 1 + 7 * rand(i + 0.5); g.beginPath(); g.arc(rand(i * 3.3) * 512, rand(i * 5.1) * 512, r, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function buildMushrooms({ H, mats, low }) {
  const group = new THREE.Group(); group.name = 'real mushrooms'; const p = [], u = [], c = [], n = [];
  const put = (s, o, lift, k) => { const [x, z] = at(s, o); p.push(x, H(x, z) + lift, z); u.push(s / 2, o / 2); c.push(k.r, k.g, k.b); n.push(0, 1, 0); };
  for (let s = 0; s < STREET_LENGTH - 0.01; s += 2) { const e = Math.min(STREET_LENGTH, s + 2), O = [-HALF, -1.6, 0, 1.6, HALF]; for (let i = 0; i < 4; i++) for (const [a, o] of [[s, O[i]], [e, O[i + 1]], [e, O[i]], [s, O[i]], [s, O[i + 1]], [e, O[i + 1]]]) put(a, o, 0.075, YELLOW); }
  const edge = p.length / 3;
  // the green pools: smooth closed shapes, cut off at the walls
  for (let s = 2.5, i = 0; s < STREET_LENGTH - 3; i++) { const side = i % 2 ? 1 : -1, w = 2.6 + 2.2 * rand(i * 5), h = 1.2 + 0.9 * rand(i * 7), oc = side * (1.1 + 1.1 * rand(i * 11)), N = 26, R = (a) => 1 + 0.16 * Math.sin(2 * a + i) + 0.1 * Math.sin(3 * a + i * 2), E = (a, t) => [Math.max(0, Math.min(STREET_LENGTH, s + Math.cos(a) * w * R(a) * t)), Math.max(-HALF, Math.min(HALF, oc + Math.sin(a) * h * R(a) * t))];
    for (let k = 0; k < N; k++) { const a = k / N * 6.2832, b = (k + 1) / N * 6.2832; for (const [t0, t1] of [[0, 0.5], [0.5, 1]]) for (const [f, t] of [[a, t0], [b, t1], [a, t1], [a, t0], [b, t0], [b, t1]]) { const q = E(f, t); put(q[0], q[1], 0.1, GREEN); } }
    s += w + 1.6 + 2.4 * rand(i * 13); }
  const pave = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) pave.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); pave.computeBoundingSphere();
  const Mat = low ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial, map = bricks(); pave.addGroup(0, edge, 0); pave.addGroup(edge, p.length / 3 - edge, 1);
  const paint = (k) => new Mat({ map, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k * 12, ...(low ? {} : { roughness: 0.8 }) });   // the pools lie on the yellow
  const floor = new THREE.Mesh(pave, [paint(6), paint(14)]); floor.name = 'mushroom paving'; floor.receiveShadow = true; group.add(floor);
  // ---- the mushrooms: a passage of more than three metres stays free beside each
  const near = new Solid(), far = new Solid(), footprints = [], KIND = ['fly', 'snail', 'ladybird', 'butterfly'], spots = []; let i = 0;
  for (let s = 9; s < STREET_LENGTH - 5; s += 13.5, i++) { const o = (i % 2 ? 1 : -1) * 1.75, hut = i % 4 === 2, [x, z] = at(s, o * (hut ? 1.08 : 1)), y = H(x, z) + 0.08, r = hut ? 0.6 : 0.34; spots.push([x, z, hut]); for (const [b, lite] of [[near, false], [far, true]]) { b.set(x, y, z, rand(i) * 6.28); if (hut) house(b, i + 2, lite); else tall(b, i + 1, KIND[i % 4], lite); } footprints.push([x - r, z - r, x + r, z - r, x + r, z + r, x - r, z + r]); }
  const mesh = [near, far].map((b, k) => { const m = new THREE.Mesh(b.done(), mats.vertex); m.name = 'mushrooms ' + (k ? 'far' : 'near'); m.castShadow = !k; m.receiveShadow = !k; group.add(m); return m; });
  for (const m of group.children) m.matrixAutoUpdate = false; const mid = at(STREET_LENGTH / 2, 0);
  return { group, footprints, spots, update: (e) => { let d = 1e9; for (let s = 0; s <= STREET_LENGTH; s += 12) { const [x, z] = at(s, 0); d = Math.min(d, Math.hypot(x - e.x, z - e.z, e.y - H(...mid) - 3)); } group.visible = d < 420; mesh[0].visible = d < 45; mesh[1].visible = !mesh[0].visible; }, stats: { near: near.p.length / 9, far: far.p.length / 9, n: spots.length } };
}
