// The inside of the Basilica of Santa María, modelled after open photos (Wikimedia Commons, CC BY-SA): one nave with ribbed vaults, pointed side chapels, the
// organ on its balcony and the gilded altar. It is a room of its own (src/game/foot.js, `rooms`): the city is not drawn while he is in it. The light is
// worked out in one small shader and needs no lamps of the scene. The high altar and what stands in the chapels are photos of 2024, straightened, cut out and
// given relief (0.58.0, basilicaPanels.js), each in its own chapel after the numbered plan of the church; they load when he comes to the door. The church has
// more chapels than the five bays drawn here, so the Christ of the Souls and the font stand by the entrance. What stories tell about each of them:
// data/stories.json. Local frame: x to the right, y up from the floor, v into the church from the front wall.
import * as THREE from 'three';
import { pairs } from '../geo.js';
import { CHURCH } from './church.js';
import { PANELS } from './basilicaPanels.js';

const A = 5.8, L = 6, BAYS = 5, V0 = 0.6, V1 = V0 + L * BAYS, S = 9.3, R = 6.2, T = 0.9, C = 3.5, APSE = V1 + 1, FLOOR = 0.36;   // half width, bay, bays, first and last bay line, springing, rise, wall, chapel depth
const K = (A * A + R * R) / (2 * A), prof = (s) => Math.sqrt(Math.max(0, K * K - (Math.min(1, Math.abs(s)) * A + K - A) ** 2)) / R;   // the pointed arch: 1 at the crown, 0 at the springing
const rgb = (h, k = 1) => new THREE.Color(h).multiplyScalar(k), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const STONE = rgb('#d9cdb6'), PALE = rgb('#e4dac6'), WOOD = rgb('#86502c'), DARK = rgb('#1d120c'), GOLD = rgb('#e6b54e'), IRON = rgb('#15130f'), CLOTH = rgb('#f2eee6'), PIPE = rgb('#b9b6ab'), RED = rgb('#6d1416'), MARBLE = rgb('#ece8e0'), GATE = rgb('#1d3a33');

// everything of one kind goes into one mesh
class Build {
  constructor() { this.kinds = {}; }
  of(k) { return this.kinds[k] || (this.kinds[k] = { p: [], n: [], uv: [], c: [], i: [] }); }
  quad(k, p, n, uv, c) { const q = this.of(k), b = q.p.length / 3; if (!n) { const m = unit(cross(sub(p[2], p[0]), sub(p[3], p[1]))); n = [m, m, m, m]; } for (let i = 0; i < 4; i++) { q.p.push(p[i][0], p[i][1], -p[i][2]); q.n.push(n[i][0], n[i][1], -n[i][2]); q.uv.push(uv[i][0], uv[i][1]); q.c.push(c.r, c.g, c.b); } q.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  box(k, x0, x1, y0, y1, v0, v1, c) {
    const X = v1 - v0, W = x1 - x0, H = y1 - y0, f = (p, n, w, h) => this.quad(k, p, [n, n, n, n], [[0, 0], [w, 0], [w, h], [0, h]], c);
    f([[x0, y0, v0], [x1, y0, v0], [x1, y1, v0], [x0, y1, v0]], [0, 0, -1], W, H); f([[x0, y0, v1], [x1, y0, v1], [x1, y1, v1], [x0, y1, v1]], [0, 0, 1], W, H);
    f([[x0, y0, v0], [x0, y0, v1], [x0, y1, v1], [x0, y1, v0]], [-1, 0, 0], X, H); f([[x1, y0, v0], [x1, y0, v1], [x1, y1, v1], [x1, y1, v0]], [1, 0, 0], X, H); f([[x0, y1, v0], [x1, y1, v0], [x1, y1, v1], [x0, y1, v1]], [0, 1, 0], W, X); if (y0 > 0.4) f([[x0, y0, v0], [x1, y0, v0], [x1, y0, v1], [x0, y0, v1]], [0, -1, 0], W, X);
  }
  // pts: [[radius, y], ...]; twist(angle, y) bends the radius
  turn(k, x, v, pts, seg, c, twist = null) {
    const at = (i, [r, y]) => { const a = i / seg * Math.PI * 2, q = r * (twist ? twist(a, y) : 1); return [x + Math.cos(a) * q, y, v + Math.sin(a) * q]; };
    for (let j = 0; j + 1 < pts.length; j++) { const dr = pts[j + 1][0] - pts[j][0], dy = pts[j + 1][1] - pts[j][1], l = Math.hypot(dr, dy); if (l < 1e-6) continue; const N = (i) => { const a = i / seg * Math.PI * 2; return [Math.cos(a) * dy / l, -dr / l, Math.sin(a) * dy / l]; }, arc = Math.max(pts[j][0], pts[j + 1][0]) * Math.PI * 2 / seg;
      for (let i = 0; i < seg; i++) this.quad(k, [at(i, pts[j]), at(i + 1, pts[j]), at(i + 1, pts[j + 1]), at(i, pts[j + 1])], twist ? null : [N(i), N(i + 1), N(i + 1), N(i)], [[i * arc, pts[j][1]], [(i + 1) * arc, pts[j][1]], [(i + 1) * arc, pts[j + 1][1]], [i * arc, pts[j + 1][1]]], c); }
  }
  // a bar along a line; r may be a function of 0..1
  bar(k, line, r, c, seg = 6, ref = [0.013, 1, 0.017]) {
    const n = line.length, rings = line.map((p, i) => { const d = unit(sub(line[Math.min(n - 1, i + 1)], line[Math.max(0, i - 1)])); let s = cross(d, ref); if (Math.hypot(...s) < 0.05) s = cross(d, [1, 0, 0]); s = unit(s); const t = cross(s, d), q = typeof r === 'function' ? r(i / (n - 1)) : r; return Array.from({ length: seg + 1 }, (_, j) => { const a = j / seg * Math.PI * 2, m = [0, 1, 2].map((e) => s[e] * Math.cos(a) + t[e] * Math.sin(a)); return [[0, 1, 2].map((e) => p[e] + m[e] * q), m]; }); });
    let at = 0; for (let i = 0; i + 1 < n; i++) { const l = Math.hypot(...sub(line[i + 1], line[i])); for (let j = 0; j < seg; j++) { const [a, b, e, d] = [rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j]]; this.quad(k, [a[0], b[0], e[0], d[0]], [a[1], b[1], e[1], d[1]], [[j * 0.2, at], [j * 0.2 + 0.2, at], [j * 0.2 + 0.2, at + l], [j * 0.2, at + l]], c); } at += l; }
  }
  // a flat wall with openings; ring and holes are [a, y] on it, P(a, y) puts them in the church
  wall(k, ring, holes, P, n, c) {
    const V = (l) => l.map(([a, y]) => new THREE.Vector2(a, y)), all = [...ring, ...holes.flat()], q = this.of(k), b = q.p.length / 3;
    const tri = THREE.ShapeUtils.triangulateShape(V(ring), holes.map(V)); for (const [a, y] of all) { const p = P(a, y); q.p.push(p[0], p[1], -p[2]); q.n.push(n[0], n[1], -n[2]); q.uv.push(a, y); q.c.push(c.r, c.g, c.b); } for (const t of tri) q.i.push(b + t[0], b + t[1], b + t[2]);
  }
  // the reveal of an opening: from the line l0 to the same line moved by d
  reveal(k, l0, d, c) { for (let i = 0; i + 1 < l0.length; i++) { const a = l0[i], b = l0[i + 1], m = (p) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]], w = Math.hypot(...sub(b, a)), t = Math.hypot(...d); this.quad(k, [a, b, m(b), m(a)], null, [[0, i * w], [0, (i + 1) * w], [t, (i + 1) * w], [t, i * w]], c); } }
  group(mats) { const g = new THREE.Group(); let tris = 0; for (const [k, q] of Object.entries(this.kinds)) { const e = new THREE.BufferGeometry(); for (const [a, l, s] of [['position', q.p, 3], ['normal', q.n, 3], ['uv', q.uv, 2], ['color', q.c, 3]]) e.setAttribute(a, new THREE.Float32BufferAttribute(l, s)); e.setIndex(q.i); tris += q.i.length / 3; const m = new THREE.Mesh(e, mats[k]); m.name = 'basilica ' + k; m.frustumCulled = false; if (k === 'shaft') m.renderOrder = 5; g.add(m); } g.userData.tris = tris; return g; }
}
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const arch = (w, y0, ys, rise, n = 9) => { const top = range(n * 2, (t) => { const s = t * 2 - 1; return [s * w, ys + rise * prof(s)]; }); return [[-w, y0], ...top, [w, y0]]; };   // [a, y] from the left foot over the crown to the right one

// a bay of ribbed vault: half sizes hx, hv round (x, v)
function vault(b, x, v, hx, hv, ys, rise, rib, c) {
  const n = 8, m = 5; for (const [end, sx, s2] of [[0, 1, 0], [0, -1, 0], [1, 1, 0], [1, -1, 0]]) for (let i = 0; i < n; i++) for (let j = 0; j < m * 2; j++) {   // four webs, each a fan from the crown
    const P = (s, t) => { const e = s * t, h = ys + rise * prof(e); return end ? [x + e * hx, h, v + sx * s * hv] : [x + sx * s * hx, h, v + e * hv]; }, N = (s, t) => { const e = s * t, d = 0.02, sl = (prof(e + d) - prof(e - d)) / (2 * d) * rise / (end ? hx : hv); return unit(end ? [sl, -1, 0] : [0, -1, sl]); };
    const s0 = i / n, s1 = (i + 1) / n, t0 = j / m - 1, t1 = (j + 1) / m - 1, q = [[s0, t0], [s0, t1], [s1, t1], [s1, t0]]; b.quad('stone', q.map((e) => P(...e)), q.map((e) => N(...e)), q.map(([s, t]) => (end ? [s * hv, s * t * hx * 1.4] : [s * hx, s * t * hv * 1.4])), c);
  }
  for (const q of [-1, 1]) b.bar('stone', range(22, (t) => { const s = t * 2 - 1; return [x + s * hx, ys + rise * prof(s) - rib * 0.4, v + s * q * hv]; }), rib, PALE);
  b.turn('gold', x, v, [[0.02, ys + rise - rib * 3.1], [rib * 1.9, ys + rise - rib * 2.4], [rib * 2.1, ys + rise - rib * 1.2], [rib, ys + rise]], 10, rgb('#a5814a'));
}
const base = (r, y = 0) => [[r * 1.5, y], [r * 1.5, y + 0.55], [r * 1.36, y + 0.62], [r * 1.36, y + 0.95], [r * 1.16, y + 1.05], [r * 1.22, y + 1.14], [r, y + 1.22]], cap = (r, y) => [[r, y - 0.62], [r * 1.12, y - 0.58], [r, y - 0.52], [r * 1.02, y - 0.4], [r * 1.35, y - 0.14], [r * 1.42, y - 0.1], [r * 1.42, y]];
const shaft = (b, x, v, r, y1, seg = 14) => b.turn('stone', x, v, [...base(r), ...cap(r, y1)], seg, PALE);

// ---- gilded carving. F: { o: [x, v], a: along, n: out of the wall }: a flat frame on a wall
const frame = (x, v, ang) => ({ x, v, a: [Math.cos(ang), Math.sin(ang)], n: [-Math.sin(ang), Math.cos(ang)] });
const on = (F, a, y, d) => [F.x + F.a[0] * a + F.n[0] * d, y, F.v + F.a[1] * a + F.n[1] * d];
function slab(b, k, F, a0, a1, y0, y1, d, c, d0 = 0) { const p = (a, y, e) => on(F, a, y, e), Q = (q, w, h) => b.quad(k, q, null, [[0, 0], [w, 0], [w, h], [0, h]], c); Q([p(a0, y0, d), p(a1, y0, d), p(a1, y1, d), p(a0, y1, d)], a1 - a0, y1 - y0); for (const a of [a0, a1]) Q([p(a, y0, d0), p(a, y0, d), p(a, y1, d), p(a, y1, d0)], d, y1 - y0); for (const y of [y0, y1]) Q([p(a0, y, d0), p(a1, y, d0), p(a1, y, d), p(a0, y, d)], a1 - a0, d); }
function leaf(b, F, a, y, d, ang, len, w = 0.3, curl = 0.35, k = 'gold', c = GOLD) {
  const n = 5, dir = [Math.cos(ang), Math.sin(ang)], L1 = (t) => { const e = ang + curl * t * t * 2.6; return [a + dir[0] * len * t * 0.72 + Math.cos(e) * len * t * 0.28, y + dir[1] * len * t * 0.72 + Math.sin(e) * len * t * 0.28, d + 0.04 + len * 0.34 * Math.sin(t * 2.7)]; }, W = [0.1, 0.95, 0.6, 0.85, 0.45, 0.04];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const p = [[i, 0], [i + 1, 0], [i + 1, s], [i, s]].map(([j, e]) => { const q = L1((j - Math.abs(e) * 0.35 * (j > 0 && j < n ? 1 : 0)) / n), h = W[j] * w * len * e; return on(F, q[0] - dir[1] * h, q[1] + dir[0] * h, q[2] + Math.abs(e) * 0.1 * len); }); b.quad(k, p, null, [[0, 0], [1, 0], [1, 1], [0, 1]], c); }
}
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// leaves along a line of [a, y], turned outwards from (ca, cy)
function garland(b, F, line, d, size, rnd, ca, cy) { for (const [a, y] of line) for (const s of [-0.55, 0.55]) leaf(b, F, a, y, d + rnd() * 0.05, Math.atan2(y - cy, a - ca) + s + (rnd() - 0.5) * 0.7, size * (0.7 + rnd() * 0.6), 0.34, s); }
function scroll(b, F, a, y, d, r, s) { b.bar('gold', range(14, (t) => { const q = r * (1 - t * 0.8), e = t * 8.2; return on(F, a + s * Math.cos(e) * q, y + Math.sin(e) * q, d + t * 0.12); }), (t) => r * 0.2 * (1 - t * 0.35), GOLD, 5); }
function twisted(b, F, a, y0, y1, r, d) { const [x, , v] = on(F, a, 0, d); b.turn('gold', x, v, [[r * 1.6, y0], [r * 1.6, y0 + 0.12], [r * 1.1, y0 + 0.2]], 8, GOLD); b.turn('gold', x, v, range(20, (t) => [r, y0 + 0.2 + t * (y1 - y0 - 0.5)]), 9, GOLD, (e, y) => 1 + 0.26 * Math.sin(e - y * 7)); b.turn('gold', x, v, [[r, y1 - 0.3], [r * 1.7, y1 - 0.08], [r * 1.7, y1]], 8, GOLD); }
function angel(b, F, a, y, d, h, s) {   // a small gilded figure with wings
  const [x, , v] = on(F, a, 0, d); b.turn('gold', x, v, [[0.2, 0], [0.24, 0.1], [0.15, 0.45], [0.19, 0.68], [0.06, 0.8], [0.1, 0.86], [0.1, 0.95], [0.01, 1.02]].map(([r, q]) => [r * h, y + q * h]), 9, GOLD); for (const q of [-1, 1]) for (const e of [0.5, 0.85, 1.15]) leaf(b, F, a + q * 0.1 * h, y + 0.6 * h, d - 0.1, q > 0 ? e : Math.PI - e, h * 0.62, 0.22, q * -0.3); b.bar('gold', [on(F, a, y + 0.65 * h, d + 0.05), on(F, a + s * 0.3 * h, y + 0.95 * h, d + 0.12)], 0.05 * h, GOLD, 5);
}
function picture(b, F, w, y0, y1, d, cell, k = 'paint') { const line = arch(w, y0, y1 - w * 0.55, w * 0.55, 6), u = cell % 4 / 4, t = 0.5 - Math.floor(cell / 4) / 2, c = rgb('#ffffff'), U = ([a, y]) => [u + (a / w * 0.5 + 0.5) * 0.25, t + (y - y0) / (y1 - y0) * 0.5]; for (let i = 1; i + 2 < line.length; i++) { const q = [line[0], line[i], line[i + 1], line[line.length - 1]], m = i < line.length / 2 ? [[0, y0], line[i], line[i + 1], [0, y0]] : [[0, y0], line[i], line[i + 1], [0, y0]]; b.quad(k, m.map(([a, y]) => on(F, a, y, d)), [0, 1, 2, 3].map(() => [F.n[0], 0, F.n[1]]), m.map(U), c); void q; } for (const [p, q] of [[line[0], line[1]], [line[line.length - 2], line[line.length - 1]]]) b.quad(k, [[0, y0], p, q, [0, y0]].map(([a, y]) => on(F, a, y, d)), [0, 1, 2, 3].map(() => [F.n[0], 0, F.n[1]]), [[0, y0], p, q, [0, y0]].map(U), c); return line; }

// one part of the high altar on a side of the apse
function altarpiece(b, F, w, mid, cell, rnd) {
  const y = FLOOR; slab(b, 'gold', F, -w, w, y, 8.2, 0.05, rgb('#8a5a1c')); b.wall('gold', arch(w * 0.8, 8.1, 8.7, 2.0, 6), [], (a, q) => on(F, a, q, 0.05), [F.n[0], 0, F.n[1]], rgb('#8a5a1c'));   // the dark gold ground behind the carving
  for (const s of [-1, 1]) { slab(b, 'gold', F, s > 0 ? w - 0.42 : -w, s > 0 ? w : -w + 0.42, y, 3.5, 0.32, GOLD); for (let q = 0.9; q < 3.3; q += 0.5) for (const e of [-0.9, 0.9]) leaf(b, F, s * (w - 0.21), q, 0.32, Math.PI / 2 + e, 0.34, 0.4, e); }
  const lw = mid ? 0.95 : 0.98, low = arch(lw, y + (mid ? 0.9 : 0.8), 2.35, 0.75, 6); b.wall('glow', low.map(([a, q]) => [a, q]), [], (a, q) => on(F, a, q, 0.08), [F.n[0], 0, F.n[1]], mid ? rgb('#5a2c0a', 1.0) : rgb('#b4430f', 0.9)); b.bar('gold', low.map(([a, q]) => on(F, a, q, 0.2)), 0.12, GOLD, 6);
  if (mid) { for (const a of [-0.62, 0.62]) twisted(b, F, a, y + 0.95, 2.9, 0.1, 0.5); const [x, , v] = on(F, 0, 0, 0.5); b.turn('gold', x, v, [[0.42, 1.3], [0.42, 1.45], [0.3, 1.5], [0.32, 2.5], [0.44, 2.6], [0.3, 2.9], [0.12, 3.15], [0.02, 3.5]], 10, GOLD); } else angel(b, F, 0, y + 1.1, 0.4, 1.25, 1);
  // cornice between the storeys
  for (const [a, h, d] of [[3.5, 3.66, 0.5], [3.66, 3.86, 0.62], [4.62, 4.78, 0.5]]) slab(b, 'gold', F, -w, w, a, h, d, GOLD); for (let i = -3; i <= 3; i++) leaf(b, F, i * w / 3.4, 4.2, 0.12, Math.PI / 2 + i * 0.25, 0.46, 0.45, i * 0.2);
  for (const s of [-1, 1]) scroll(b, F, s * w * 0.62, 4.24, 0.2, 0.27, s);
  // the picture (or the Virgin in her glory), its frame, columns and leaves
  const pw = mid ? 0.86 : 0.74, y0 = 5.05, y1 = mid ? 8.15 : 8.2, line = picture(b, F, pw, y0, y1, 0.14, cell, mid ? 'glowpaint' : 'paint'); b.bar('gold', [...line, line[0]].map(([a, q]) => on(F, a, q, 0.22)), 0.1, GOLD, 6); b.bar('gold', line.map(([a, q]) => on(F, a * 1.22, q + (q > 7 ? 0.16 : 0), 0.18)), 0.07, GOLD, 5);
  for (const s of [-1, 1]) { twisted(b, F, s * (w - 0.33), 4.8, 8.0, 0.13, 0.42); if (mid) twisted(b, F, s * (w - 0.62), 4.8, 7.8, 0.1, 0.3); }
  garland(b, F, range(9, (t) => [-(pw + 0.24), y0 + t * 2.7]).concat(range(9, (t) => [pw + 0.24, y0 + t * 2.7])), 0.2, 0.36, rnd, 0, 6.4);
  slab(b, 'gold', F, -w, -w + 0.75, 8.0, 8.24, 0.6, GOLD); slab(b, 'gold', F, w - 0.75, w, 8.0, 8.24, 0.6, GOLD);
  garland(b, F, range(12, (t) => { const e = Math.PI * (0.06 + 0.88 * t); return [Math.cos(e) * (pw + 0.42), 7.75 + Math.sin(e) * 1.15]; }), 0.24, 0.52, rnd, 0, 7.4);
  garland(b, F, range(11, (t) => [-(w - 0.12), 4.9 + t * 3.0]).concat(range(11, (t) => [w - 0.12, 4.9 + t * 3.0])), 0.3, 0.3, rnd, 0, 6.4); garland(b, F, range(12, (t) => [(t * 2 - 1) * w * 0.95, 4.86]), 0.36, 0.26, rnd, 0, 3.6); garland(b, F, range(9, (t) => { const e = Math.PI * t; return [Math.cos(e) * w * 0.82, 8.6 + Math.sin(e) * 1.9]; }), 0.12, 0.46, rnd, 0, 8.4);
  for (const s of [-1, 1]) { scroll(b, F, s * 0.95, 8.75, 0.3, 0.38, s); scroll(b, F, s * 0.48, 9.55, 0.3, 0.3, -s); angel(b, F, s * (w - 0.35), 8.25, 0.35, 0.8, s); }
  // the crest: a medal, rays, leaves up to the point
  const top = mid ? 10.1 : 9.75; b.bar('gold', range(14, (t) => on(F, Math.cos(t * 6.283) * 0.34, top + Math.sin(t * 6.283) * 0.42, 0.3)), 0.08, GOLD, 5); slab(b, 'gold', F, -0.3, 0.3, top - 0.34, top + 0.34, 0.26, rgb('#e8bd5a'));
  for (let i = 0; i < 13; i++) { const e = Math.PI * (i / 12 * 1.3 - 0.15); leaf(b, F, Math.cos(e) * 0.4, top + Math.sin(e) * 0.46, 0.28, e, 0.62 + (i % 2) * 0.22, 0.26, (i - 6) * 0.05); } angel(b, F, 0, top + 0.55, 0.3, mid ? 1.15 : 0.85, 1);
}

function organ(b, v, rnd) {   // on the left wall, over the arch of its bay
  const F = frame(-A, v, -Math.PI / 2), wood = rgb('#5a3017'), n = 'wood'; const sl = (a0, a1, y0, y1, d, c = wood, d0 = 0) => slab(b, n, F, a0, a1, y0, y1, d, c, d0);
  sl(-2.3, 2.3, 5.05, 5.35, 1.75); sl(-2.0, 2.0, 4.75, 5.05, 1.35); sl(-1.5, 1.5, 4.4, 4.75, 0.9); for (const [d, y] of [[1.7, 5.4], [1.7, 6.35]]) b.bar('iron', [on(F, -2.25, y, 0), on(F, -2.25, y, d), on(F, 2.25, y, d), on(F, 2.25, y, 0)], 0.035, IRON, 4);
  for (let i = 0; i <= 26; i++) { const a = -2.25 + i * 4.5 / 26; b.bar('iron', [on(F, a, 5.4, 1.7), on(F, a, 5.75, 1.83), on(F, a, 6.35, 1.7)], 0.017, IRON, 3); } for (const s of [-1, 1]) for (let i = 1; i < 8; i++) b.bar('iron', [on(F, s * 2.25, 5.4, i * 0.21), on(F, s * 2.25, 6.35, i * 0.21)], 0.017, IRON, 3);
  sl(-1.55, 1.55, 5.35, 7.3, 0.75); sl(-1.75, 1.75, 7.3, 7.5, 0.95); for (const [y, d, w] of [[7.4, 0.97, 1.75], [5.2, 1.77, 2.3], [4.9, 1.37, 2.0]]) b.bar('gold', [on(F, -w, y, d), on(F, w, y, d)], 0.035, rgb('#9c6f2a'), 5); for (const s of [-1, 0, 1]) { const top = s ? 10.1 : 11.2, w = s ? 0.42 : 0.5; sl(s * 1.15 - w - 0.1, s * 1.15 + w + 0.1, 7.5, top, 0.45); sl(s * 1.15 - w - 0.2, s * 1.15 + w + 0.2, top, top + 0.22, 0.95); for (let i = 0; i < 7; i++) { const a = s * 1.15 + (i - 3) * w / 3.4, h = top - 0.25 - Math.abs(i - 3) * 0.22, [x, , y] = on(F, a, 0, 0.62 + 0.12 * (1 - Math.abs(i - 3) / 3)); b.turn('gold', x, y, [[0.02, 7.5], [0.06, 7.95], [0.065, h], [0.05, h + 0.02]], 7, PIPE); } for (let i = 0; i < 7; i++) leaf(b, F, s * 1.15 + (i - 3) * 0.13, top + 0.2, 0.6, Math.PI / 2 - (i - 3) * 0.3, 0.7 - Math.abs(i - 3) * 0.09, 0.3, 0.2, 'gold', rgb('#8a6126')); }
  for (let i = 0; i < 26; i++) leaf(b, F, -1.4 + rnd() * 2.8, 5.6 + rnd() * 1.6, 0.75, rnd() * 6.28, 0.32, 0.35, 0.4, 'gold', rgb('#7d5520')); slab(b, 'glow', F, -0.3, 0.3, 5.75, 6.3, 0.8, rgb('#ffb347', 1.3));
}

// ---- the chapels. LEFT and RIGHT: from the entrance to the altar, after the plan; id: its photo in PANELS, up: how high the photo stands, w, h, d: the table under it
const PLASTER = rgb('#cdb89c'), PASS = 0.5;
const LEFT = [
  { id: 'lapaz', up: 1.1, w: 4.0, h: 1.1, d: 0.62, k: 'stone', c: PLASTER }, { id: 'sanjose', up: 1.24, w: 4.3, h: 1.08, d: 1.05, k: 'wood', c: rgb('#2a1911') }, { id: 'carmen', up: 0, d: 0.9 },
  { id: 'medicos', up: 0, w: 3.36, h: 1.2, d: 0.55, k: 'stone', c: PLASTER }, { id: 'soledad', up: 0, w: 3.4, h: 1.06, d: 0.72, k: 'cloth', bowl: true }];
const RIGHT = [
  { id: 'sanantonio', up: 0.58, w: 3.6, h: 1.0, d: 0.76, k: 'cloth', gate: true }, { id: 'animas', up: 1.02, w: 3.7, h: 1.02, d: 1.1, k: 'cloth' }, { pass: true },
  { id: 'fire', up: 0, w: 2.6, h: 1.12, d: 0.62, k: 'wood', c: rgb('#c0ab8a') }, { id: 'socorro', up: 0, d: 0.7 }];
const bowl = (b, x, v, y = 0, k = 1) => b.turn('wood', x, v, [[0.36, 0], [0.36, 0.1], [0.22, 0.18], [0.2, 0.52], [0.28, 0.66], [0.52, 0.76], [0.82, 0.92], [0.88, 1.0], [0.84, 1.04], [0.66, 0.96], [0.02, 0.88]].map(([q, h]) => [q * k, y + h]), 24, MARBLE, (a, h) => (h > y + 0.18 && h < y + 0.6 ? 1 + 0.16 * Math.sin(a * 4) : 1));   // four children carry the bowl
function table(b, solid, q, xb, v, s) {
  if (q.pass) { for (const e of [-1, 1]) b.bar('iron', [[xb - s * 0.1, 0.95, v + e * 0.12], [xb - s * 0.1, 0.95, v + e * 1.7]], 0.03, GOLD, 5); for (let i = -6; i <= 6; i++) if (i) b.bar('iron', [[xb - s * 0.1, 0.03, v + i * 0.27], [xb - s * 0.1, 0.95, v + i * 0.27]], 0.014, IRON, 4); return; }   // a low railing: the Immaculate is seen from here
  const d = q.d, X = (e) => [xb - s * e, xb].sort((a, c) => a - c); solid(...X(d + 0.12), v - (q.w || 3.2) / 2, v + (q.w || 3.2) / 2, 1.3); if (!q.k) return; const [x0, x1] = X(d), w = q.w / 2, front = xb - s * d;
  if (q.k === 'cloth') {
    b.box('wood', x0, x1, 0, q.h - 0.05, v - w + 0.08, v + w - 0.08, rgb('#6e5a3a')); b.box('cloth', ...X(d + 0.03), q.h - 0.05, q.h, v - w, v + w, CLOTH); const F = frame(front - s * 0.03, v, s * Math.PI / 2), n = Math.round(w * 7);   // the cloth hangs in soft folds with a lace edge
    for (let i = 0; i < n; i++) { const a = -w + i * 2 * w / n, e = a + 2 * w / n, f = (t) => 0.012 + 0.014 * Math.sin(t * 11), lo = q.h - 0.42 + (i % 2 ? 0.02 : 0); b.quad('cloth', [on(F, a, lo, f(a)), on(F, e, lo, f(e)), on(F, e, q.h, 0), on(F, a, q.h, 0)], null, [[0, 0], [1, 0], [1, 1], [0, 1]], CLOTH); }
  } else { b.box(q.k, x0, x1, 0, q.h - 0.09, v - w + 0.05, v + w - 0.05, q.c); b.box(q.k, ...X(d + 0.05), q.h - 0.09, q.h, v - w, v + w, q.id === 'fire' ? rgb('#a86f52') : q.c); }
  if (q.bowl) { bowl(b, xb + 2.0, v); solid(xb + 1.3, xb + 2.7, v - 0.7, v + 0.7, 1.05); }
}
// the iron gate of the Communion chapel in the side wall of the first chapel, and the Christ of the Sea behind it (a plain figure: the real one is a work of 1942)
function gate(b, cx, v) {
  const F = frame(cx, v, 0), top = (a) => 2.2 + 1.2 * prof(a / 1.2); for (let i = -7; i <= 7; i++) { const a = i * 0.158; b.bar('iron', [on(F, a, 0.04, -0.12), on(F, a, i % 2 ? 2.2 : top(a), -0.12)], 0.015, GATE, 4); }
  for (const y of [0.1, 1.0, 1.12, 2.2]) b.bar('iron', [on(F, -1.2, y, -0.12), on(F, 1.2, y, -0.12)], y > 2 ? 0.035 : 0.022, GATE, 5); for (let i = -5; i <= 5; i++) for (const e of [-1, 1]) leaf(b, F, i * 0.2, 2.24, -0.09, Math.PI / 2 + e * 1.1, 0.17, 0.4, e); b.bar('gold', [on(F, -1.18, 2.24, -0.09), on(F, 1.18, 2.24, -0.09)], 0.024, GOLD, 5);
  for (const s of [-1, 1]) { scroll(b, F, s * 0.72, 2.55, -0.1, 0.24, s); scroll(b, F, s * 0.36, 2.92, -0.1, 0.18, -s); for (let i = 0; i < 3; i++) scroll(b, F, s * (0.25 + i * 0.38), 0.55, -0.1, 0.15, i % 2 ? s : -s); } b.bar('gold', range(14, (t) => on(F, Math.cos(t * 6.283) * 0.16, 2.95 + Math.sin(t * 6.283) * 0.22, -0.08)), 0.03, GOLD, 5);
  const z = v - 0.62, wood = rgb('#4a2d1b'), skin = rgb('#b98d66'); b.box('wood', cx - 0.05, cx + 0.05, 0.9, 3.15, z - 0.04, z + 0.04, wood); b.box('wood', cx - 0.72, cx + 0.72, 2.58, 2.68, z - 0.04, z + 0.04, wood); b.box('stone', cx - 0.6, cx + 0.6, 0, 0.9, z - 0.2, z + 0.2, PALE);
  b.turn('cloth', cx, z + 0.12, [[0.05, 1.32], [0.075, 1.75], [0.12, 2.0], [0.1, 2.15], [0.14, 2.42], [0.05, 2.54], [0.075, 2.6], [0.08, 2.72], [0.01, 2.8]], 9, skin); b.turn('cloth', cx, z + 0.12, [[0.13, 1.86], [0.15, 1.98], [0.12, 2.12]], 9, CLOTH); for (const s of [-1, 1]) b.bar('cloth', [[cx + s * 0.1, 2.45, z + 0.12], [cx + s * 0.4, 2.52, z + 0.1], [cx + s * 0.64, 2.63, z + 0.07]], (t) => 0.045 - 0.018 * t, skin, 6);
}
// by the entrance: the font, the Christ of the Souls behind a rail, the bench under the portal of the Gothic Virgin, a frame with the name of Francesc Castelló
function entrance(b, solid) {
  const x = -3.7, v = V0 + 4.0; b.turn('stone', x, v, [[1.3, 0], [1.3, 0.09], [1.02, 0.1], [0.98, 0.03]], 28, PALE); bowl(b, x, v, 0.03, 1.08); solid(x - 0.95, x + 0.95, v - 0.95, v + 0.95, 1.1);
  b.box('wood', x - 0.2, x + 0.2, 0.95, 1.14, v - 0.2, v + 0.2, MARBLE); b.box('wood', x - 0.16, x + 0.16, 1.14, 1.62, v - 0.16, v + 0.16, MARBLE); b.box('wood', x - 0.22, x + 0.22, 1.62, 1.68, v - 0.22, v + 0.22, MARBLE); for (const s of [-1, 1]) for (const q of [-1, 1]) b.turn('wood', x + s * 0.17, v + q * 0.17, [[0.035, 1.14], [0.028, 1.2], [0.028, 1.56], [0.036, 1.62]], 6, MARBLE); b.turn('wood', x, v, [[0.21, 1.68], [0.17, 1.82], [0.1, 1.91], [0.01, 1.95]], 12, MARBLE);   // its little temple
  const r = V0 + 1.05, l = [-5.3, -2.15]; b.box('wood', l[0], l[1], 0.94, 1.02, r - 0.05, r + 0.05, rgb('#4a2415')); b.box('wood', l[0], l[1], 0, 0.1, r - 0.06, r + 0.06, rgb('#4a2415')); for (let q = l[0] + 0.1; q < l[1]; q += 0.19) b.turn('gold', q, r, [[0.03, 0.1], [0.022, 0.2], [0.036, 0.42], [0.02, 0.62], [0.03, 0.94]], 6, rgb('#a9812f')); b.box('wood', l[1] - 0.06, l[1] + 0.04, 0, 1.1, r - 0.06, r + 0.06, rgb('#4a2415')); solid(l[0], l[1], V0, r + 0.08, 1.1);
  b.box('stone', 1.95, 5.6, 0, 0.8, V0, V0 + 0.42, PALE); solid(1.95, 5.6, V0, V0 + 0.45, 0.9);
  const F = frame(-1.98, V0, 0), y = 1.42, w = 0.23, h = 0.46; b.quad('paint', [on(F, w, y, 0.04), on(F, -w, y, 0.04), on(F, -w, y + h, 0.04), on(F, w, y + h, 0.04)], [0, 1, 2, 3].map(() => [0, 0, 1]), [[0.75, 0], [1, 0], [1, 0.5], [0.75, 0.5]], rgb('#ffffff', 1.5)); b.bar('wood', [[w, y], [-w, y], [-w, y + h], [w, y + h], [w, y]].map(([a, q]) => on(F, a, q, 0.045)), 0.022, rgb('#3a2012'), 5);
}

// ---- the photos: a net of points over each panel, moved out of the wall by its relief. place(x, y, d) puts a point of the panel into the church
function relief(P, place) {
  const [c, r] = P.n, [x0, x1] = P.x, [y0, y1] = P.y, W = c + 1, D = Array.from(P.d, (q) => parseInt(q, 36) * 0.03), g = new THREE.BufferGeometry(), p = [], uv = [], col = [], id = [], sx = (x1 - x0) / c, sy = (y1 - y0) / r;
  for (let j = 0; j <= r; j++) for (let i = 0; i <= c; i++) {
    const at = (a, b) => D[Math.max(0, Math.min(r, b)) * W + Math.max(0, Math.min(c, a))], q = place(x0 + sx * i, y1 - sy * j, D[j * W + i] + 0.03), steep = Math.hypot((at(i + 1, j) - at(i - 1, j)) / sx, (at(i, j + 1) - at(i, j - 1)) / sy) / 2, k = 1 - 0.3 * Math.min(1, steep * 0.6);
    p.push(q[0], q[1], -q[2]); uv.push(i / c, 1 - j / r); col.push(k, k, k); if (i < c && j < r) { const a = j * W + i; id.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  }
  for (const [k, l, n] of [['position', p, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n)); g.setIndex(id); return g;
}
// the soft shadow of a cut out altar on the wall behind it
function shade(P, place) { const [x0, x1] = P.x, [y0, y1] = P.y, w = x1 - x0, h = y1 - y0, e = 0.35, p = [], uv = []; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const x = x0 - e + (w + 2 * e) * i, y = y0 + (h + e) * j, q = place(x, y, 0.012); p.push(q[0], q[1], -q[2]); uv.push((x - x0) / w, (y + 0.12 - y0) / h); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }
// the chapel of the Immaculate behind the opening: a plain box, and on its sides the photo as the camera saw it. X to the right of the photographer, z away from him, H: the horizon, f: the lens
function chapel(place) {
  const f = 0.722, H = 0.66, p = [], uv = [], id = [], put = (n, m, at) => { const o = p.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [X, Y, z] = at(i / n, j / m), q = place(X, Y, z); p.push(q[0], q[1], -q[2]); uv.push(0.497 + X / z * f / 0.75, 1 - (H - (Y - 1.6) / z * f) / 0.96); if (i < n && j < m) { const a = o + j * (n + 1) + i; id.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } } };
  const w = 1.95, z0 = 6.2, z1 = 9.4, h = 6.3, Z = (t) => z0 + (z1 - z0) * t; put(6, 10, (i, j) => [w * (2 * i - 1), 0, Z(j)]); put(6, 10, (i, j) => [w * (2 * i - 1), h, Z(j)]); for (const s of [-1, 1]) put(10, 8, (i, j) => [s * w, h * j, Z(i)]); put(8, 10, (i, j) => [w * (2 * i - 1), h * j, z1]); put(2, 2, (i, j) => [0.95 * (2 * i - 1), 0.12 + 0.94 * j, 6.65]);
  const g = new THREE.BufferGeometry(), col = new Float32Array(p.length).fill(1); for (const [k, l, n] of [['position', p, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n)); g.setIndex(id); return g;
}
const PHOTO = `varying vec3 vC; varying vec2 vU; uniform sampler2D uMap; uniform float uGain; void main() {
  #ifdef SHADE
  gl_FragColor = vec4(0.0, 0.0, 0.0, 0.5 * texture2D(uMap, vU, 4.5).a);
  #else
  vec4 t = texture2D(uMap, vU); if (t.a < 0.02) discard; gl_FragColor = vec4(t.rgb * vC * uGain, t.a);
  #endif
  #include <colorspace_fragment>
}`;
const APSE_SIDE = [A * Math.cos(Math.PI * 0.4), A * Math.sin(Math.PI * 0.4), A * Math.cos(Math.PI * 0.2), A * Math.sin(Math.PI * 0.2)];   // x and v of the corners of the three middle walls
function photos(group, gain) {
  const out = [], X = A + T + C, V = (i) => V0 + L * (i + 0.5), wall = (F, up) => (x, y, d) => on(F, -x, y + up, d);   // on a wall seen from inside, a runs to the left
  const add = (id, geo, cut) => {
    const map = new THREE.TextureLoader().load(`assets/real/basilica/${id}.webp`, () => { for (const m of list) m.visible = true; }, undefined, () => console.warn(`basilica: ${id} not loaded`)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; out.push(map);
    const mk = (g, d, o) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uMap: { value: map }, uGain: { value: gain } }, vertexShader: VERT, fragmentShader: PHOTO, defines: d, transparent: true, depthWrite: !d.SHADE, side: THREE.DoubleSide })); m.name = `basilica photo ${id}`; m.visible = false; m.frustumCulled = false; m.renderOrder = o; group.add(m); return m; }, list = [mk(geo, {}, 2)]; if (cut) list.push(mk(cut, { SHADE: 1 }, 1));
  };
  const stand = (id, place, cut = true) => add(id, relief(PANELS[id], place), cut && shade(PANELS[id], place)), soft = new Set(['carmen', 'medicos']);
  LEFT.forEach((q, i) => stand(q.id, wall(frame(-X, V(i), -Math.PI / 2), q.up), !soft.has(q.id))); RIGHT.forEach((q, i) => { if (q.id) stand(q.id, wall(frame(X, V(i), Math.PI / 2), q.up)); });
  stand('cristo', wall(frame(-3.72, V0, 0), 0), false); stand('gothicvirgin', wall(frame(3.75, V0, 0), 0), false); stand('juanes', wall(frame(X - C / 2, V(2) - L / 2 + 0.4, 0), 1.15));
  stand('scorcia', (x, y, d) => [X - 1.3 - y, 0.004 + d * 0.3, V(2) - x], false);   // in the floor, to be read on the way in
  const [xa, va, xc, vc] = APSE_SIDE; stand('altar', (x, y, d) => { const e = Math.max(0, (Math.abs(x) - xa) / (xc - xa)); return [x, y, APSE + va - e * (va - vc) - d]; }, false);
  add('inmaculada', chapel((x, y, z) => [X + PASS + z - 6.2, y, V(2) - x]), null); return out;
}

const PAINT = `precision highp float; varying vec3 vP, vN, vC; varying vec2 vU; uniform vec3 uWin, uLamp, uEye; uniform float uSun; uniform sampler2D uMap;
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
vec3 lamp(vec3 p, vec3 n, vec3 at, float r) { vec3 d = at - p; float l = length(d); return vec3(max(dot(n, d / l) * 0.7 + 0.3, 0.0) * r * r / (r * r + l * l * l * 0.55)); }
void main() {
  vec3 n = normalize(vN), p = vP, c = vC, e = normalize(uEye - vP); if (dot(n, e) < 0.0) n = -n; float v = -p.z, x = abs(p.x), A = ${A.toFixed(2)};
  #ifdef STONE
  float row = floor(vU.y / 0.46), off = h2(vec2(row, 7.0)); vec2 b = vec2((vU.x + off) / 0.92, vU.y / 0.46), f = fract(b); float w = max(fwidth(b.y), 0.0001) , j = smoothstep(0.0, 0.03 + w, min(min(f.x * 2.0, (1.0 - f.x) * 2.0), min(f.y, 1.0 - f.y)));
  c *= mix(1.0, 0.90 + 0.10 * j, smoothstep(0.5, 0.08, w)); c *= 0.90 + 0.13 * h2(floor(b)) + 0.10 * (n2(vU * 2.3) - 0.5) + 0.09 * (n2(vU * 11.0) - 0.5); c = mix(c, c * vec3(1.05, 0.96, 0.84), n2(vU * 0.35));
  #endif
  #ifdef TILES
  vec2 t = vU / 0.6, g = floor(t), q = fract(t); float wd = max(fwidth(t.x) + fwidth(t.y), 0.0001), ed = smoothstep(0.0, 0.02 + wd, min(min(q.x, 1.0 - q.x), min(q.y, 1.0 - q.y))); c = mix(vec3(0.42, 0.36, 0.30), vec3(0.66, 0.60, 0.52), mix(mod(g.x + g.y, 2.0), 0.5, smoothstep(0.25, 1.2, wd))); c *= (0.9 + 0.2 * h2(g)) * mix(1.0, 0.7 + 0.3 * ed, smoothstep(0.5, 0.1, wd)) * (0.92 + 0.16 * n2(vU * 6.0));
  #endif
  #ifdef MAPPED
  c *= texture2D(uMap, vU).rgb;
  #endif
  #ifdef GLOW
  gl_FragColor = vec4(c * (0.75 + 0.25 * uLamp.r), 1.0);
  #else
  // daylight from the two rows of high windows, warm lamps above the capitals, in the chapels and at the altar
  float bay = (fract((v - ${V0.toFixed(2)}) / ${L.toFixed(1)}) - 0.5) * ${L.toFixed(1)}, side = sign(p.x), in1 = smoothstep(A + 0.1, A + 1.6, x), low = smoothstep(0.0, 9.0, p.y), chap = in1 * (1.0 - smoothstep(9.0, 9.6, p.y)), ap = smoothstep(${(V1 - 4).toFixed(1)}, ${(V1 + 3).toFixed(1)}, v);
  vec3 dr = vec3(A, 11.4, v + bay * 0.0), dl = vec3(-A, 11.4, v); float wr = max(dot(n, normalize(dr - p)) * 0.8 + 0.2, 0.0) / (1.0 + 0.012 * dot(dr - p, dr - p)), wl = max(dot(n, normalize(dl - p)) * 0.8 + 0.2, 0.0) / (1.0 + 0.012 * dot(dl - p, dl - p)); float near = 0.72 + 0.28 * cos(bay * 1.047);
  vec3 li = uWin * vec3(0.96, 0.98, 1.0) * (0.13 + 0.07 * n.y + (wr * (0.5 + 0.62 * uSun) + wl * 0.7) * near * (0.55 + 0.45 * smoothstep(0.0, 8.0, p.y))) * (1.0 - 0.68 * chap);
  li += uLamp * vec3(1.0, 0.72, 0.44) * (0.13 + 0.55 * exp(-pow((p.y - 11.0) / 4.2, 2.0)) * (0.35 + 0.65 * max(-n.y, 0.0) + 0.3 * abs(n.x)) * (1.0 - in1));   // light thrown up at the vault
  vec3 ch = lamp(vec3(x, p.y, bay), vec3(n.x * side, n.y, -n.z), vec3(A + 1.7, 2.6, 0.0), 2.7) * smoothstep(A - 1.6, A + 1.0, x); li += vec3(1.18, 0.86, 0.56) * ch * (0.75 + 0.45 * uLamp) * (1.0 - ap);
  li += vec3(1.5, 0.95, 0.5) * lamp(p, n, vec3(0.0, 4.6, -${(V1 - 0.6).toFixed(1)}), 4.6) * (0.6 + 0.4 * uLamp);
  li *= 1.0 - 0.38 * exp(-p.y * 1.5) * (1.0 - abs(n.y)) ;   // dirt and shade where a wall meets the floor
  #ifdef METAL
  vec3 r = reflect(-e, n); float sky = smoothstep(-0.2, 0.9, r.y), hot = pow(max(dot(r, normalize(vec3(0.25, 0.35, 0.9))), 0.0), 14.0) + 0.7 * pow(max(dot(r, normalize(vec3(-0.5, 0.75, 0.45))), 0.0), 22.0); c = c * mix(c, vec3(1.0), 0.3) * (0.2 + 0.8 * sky) * 1.5 + c * hot * 1.6 + c * 0.1;
  #endif
  #ifdef SHINY
  vec3 r = reflect(-e, n); li += vec3(0.5, 0.42, 0.34) * pow(1.0 - max(dot(e, n), 0.0), 4.0) + 0.25 * uWin * smoothstep(0.6, 1.0, r.y);
  #endif
  gl_FragColor = vec4(c * li, 1.0);
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERT = 'varying vec3 vP, vN, vC; varying vec2 vU; attribute vec3 color; void main() { vP = position; vN = normal; vC = color; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

// eight small paintings, drawn here: dark old oils with a robed figure; the last is the Virgin in a glory of light
function paintings() {
  const cv = document.createElement('canvas'), W = 256, H = 512; cv.width = W * 4; cv.height = H * 2; const g = cv.getContext('2d'), rnd = seeded(77), robes = ['#7c1f1a', '#1f3a5e', '#5b3a1c', '#6d5a2a', '#27472f', '#7a2b3a', '#d8d2c0', '#e9dfc8'];
  for (let k = 0; k < 8; k++) {
    g.save(); g.translate(k % 4 * W, Math.floor(k / 4) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const glory = k === 7, q = g.createRadialGradient(W / 2, H * 0.36, 8, W / 2, H * 0.4, H * 0.62); if (glory) { q.addColorStop(0, '#fff0b0'); q.addColorStop(0.35, '#f0a02c'); q.addColorStop(1, '#6a2606'); } else { q.addColorStop(0, '#6b5230'); q.addColorStop(0.5, '#2e2114'); q.addColorStop(1, '#0d0906'); } g.fillStyle = q; g.fillRect(0, 0, W, H);
    if (glory) { g.globalAlpha = 0.5; g.strokeStyle = '#ffe9a0'; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; g.lineWidth = i % 2 ? 3 : 7; g.beginPath(); g.moveTo(W / 2, H * 0.4); g.lineTo(W / 2 + Math.cos(a) * 300, H * 0.4 + Math.sin(a) * 300); g.stroke(); } g.globalAlpha = 1; } else for (let i = 0; i < 40; i++) { g.globalAlpha = 0.12; g.fillStyle = i % 2 ? '#8a6a3c' : '#0a0705'; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 20 + rnd() * 60, 8 + rnd() * 24, rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
    const figure = (x, y, s, c, c2) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(-18, 40); g.bezierCurveTo(-60, 90, -70, 220, -80, 300); g.lineTo(80, 300); g.bezierCurveTo(66, 200, 60, 90, 18, 40); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 6; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 5, 60); g.quadraticCurveTo(i * 22, 170, i * 24, 300); g.stroke(); } g.strokeStyle = 'rgba(255,230,180,.35)'; g.lineWidth = 4; for (let i = -2; i <= 3; i++) { g.beginPath(); g.moveTo(i * 5 + 5, 70); g.quadraticCurveTo(i * 22 + 8, 170, i * 24 + 8, 290); g.stroke(); } g.fillStyle = c2; g.beginPath(); g.moveTo(-24, 44); g.quadraticCurveTo(-64, 120, -40, 190); g.quadraticCurveTo(10, 150, 26, 46); g.fill(); g.fillStyle = '#c99a72'; g.beginPath(); g.ellipse(0, 18, 17, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(14, 116, 13, 8, -0.5, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(0, 6, 20, 15, 0, 3.14, 6.28); g.fill(); g.strokeStyle = 'rgba(255,215,120,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 12, 31, 31, 0, 0, 7); g.stroke(); g.restore(); };
    if (glory) figure(W / 2, H * 0.2, 1.0, '#f4ecd6', '#3560a0'); else { figure(W * 0.5, H * 0.2, 1.05, robes[k], robes[(k + 3) % 7]); figure(W * (k % 2 ? 0.2 : 0.8), H * 0.52, 0.55, robes[(k + 2) % 7], robes[(k + 5) % 7]); } g.restore();
  }
  // old varnish: soft edges, brown shade, fine grain
  const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const f = o.getContext('2d'); f.filter = 'blur(2.2px)'; f.drawImage(cv, 0, 0); f.filter = 'none'; f.fillStyle = 'rgba(48,24,6,.34)'; for (let k = 0; k < 7; k++) f.fillRect(k % 4 * W, Math.floor(k / 4) * H, W, H); for (let i = 0; i < 5000; i++) { f.fillStyle = i % 2 ? 'rgba(255,220,160,.05)' : 'rgba(0,0,0,.09)'; f.fillRect(rnd() * o.width, rnd() * o.height, 1 + rnd() * 9, 1 + rnd() * 3); }
  const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const LIGHT = { day: { gain: 1.0, win: [1.25, 1.24, 1.2], lamp: 0.25, sun: 1, glass: ['#f4f8ff', 2.6], ray: 0.13 }, evening: { gain: 0.95, win: [0.95, 0.74, 0.55], lamp: 0.7, sun: 0.8, glass: ['#ffc98a', 2.3], ray: 0.16 }, navidad: { gain: 0.86, win: [0.17, 0.19, 0.32], lamp: 1.45, sun: 0, glass: ['#2c3a78', 0.8], ray: 0 } };

export function buildBasilica(time) {
  const b = new Build(), rnd = seeded(5), T0 = LIGHT[time] || LIGHT.evening, glass = rgb(...T0.glass), solids = [], solid = (x0, x1, v0, v1, h, y = 0) => solids.push({ p: [[x0, v0], [x1, v0], [x1, v1], [x0, v1]], y, h });
  // floor: tiles in the nave and the chapels, two steps up to the altar
  const tile = (x0, x1, v0, v1, y) => b.quad('tiles', [[x0, y, v0], [x1, y, v0], [x1, y, v1], [x0, y, v1]], [0, 1, 2, 3].map(() => [0, 1, 0]), [[x0, v0], [x1, v0], [x1, v1], [x0, v1]], STONE); tile(-A - T - C, A + T + C, 0, V1 + 8, 0);
  const st = V1 - 3.2; for (const [i, y] of [[0, 0.18], [1, FLOOR]]) { b.box('stone', -A + 0.7, A - 0.7, 0, y - 0.004, st + i * 0.4, V1 + 7, PALE); tile(-A + 0.7, A - 0.7, st + i * 0.4, V1 + 7, y); solid(-A + 0.7, A - 0.7, st + i * 0.4, V1 + 7, y); }
  // bays
  for (let i = 0; i < BAYS; i++) {
    const v = V0 + L * (i + 0.5); vault(b, 0, v, A, L / 2, S, R, 0.17, STONE);
    for (const s of [-1, 1]) {
      const P = (x) => (a, y) => [x, y, v + a], x = s * A, open = arch(2.05, 0, 5.7, 2.95), win = range(28, (t) => { const e = t * Math.PI * 2, c = Math.cos(e), d = Math.sin(e); return [0.58 * c * (1 + 0.16 * Math.cos(4 * e)), 11.75 + 1.35 * d * (1 + 0.1 * Math.cos(4 * e))]; }).slice(0, -1);
      const top = range(20, (t) => { const q = 1 - t * 2; return [q * L / 2, S + R * prof(q)]; }), org = s < 0 && i === 3, pass = s > 0 && i === 2;   // pass: through this chapel to the one of the Immaculate
      b.wall('stone', [[-L / 2, 0], ...open, [L / 2, 0], ...top], [win], P(x), [-s, 0, 0], STONE);
      b.reveal('stone', open.map(([a, y]) => [x, y, v + a]), [s * T, 0, 0], PALE); b.wall('glow', win.map(([a, y]) => [a * 1.05, y]), [], P(x + s * 0.4), [-s, 0, 0], glass); b.reveal('stone', [...win, win[0]].map(([a, y]) => [x, y, v + a]), [s * 0.4, 0, 0], PALE);
      b.bar('wood', [...win, win[0], win[1]].map(([a, y]) => [x - s * 0.03, y, v + a * 1.08]), 0.1, rgb('#3a2c20'), 6); for (const y of [10.95, 11.75, 12.55]) b.bar('iron', [[x + s * 0.36, y, v - 0.6], [x + s * 0.36, y, v + 0.6]], 0.02, IRON, 4); b.bar('iron', [[x + s * 0.36, 10.4, v], [x + s * 0.36, 13.1, v]], 0.02, IRON, 4);
      for (let q = -2; q <= 2; q++) { leaf(b, frame(x, v, s > 0 ? Math.PI / 2 : -Math.PI / 2), q * 0.16, 10.3, 0.02, -Math.PI / 2 + q * 0.5, 0.5, 0.3, 0.3, 'wood', rgb('#3a2c20')); leaf(b, frame(x, v, s > 0 ? Math.PI / 2 : -Math.PI / 2), q * 0.14, 13.15, 0.02, Math.PI / 2 - q * 0.5, 0.42, 0.3, 0.3, 'wood', rgb('#3a2c20')); }
      b.bar('stone', open.slice(1, -1).map(([a, y]) => [x - s * 0.02, y, v + a]), 0.17, PALE, 6); b.bar('stone', open.slice(1, -1).map(([a, y]) => [x - s * 0.02, y + 0.12, v + a * 1.14]), 0.09, PALE, 5); for (const q of [-1, 1]) shaft(b, x + s * 0.12, v + q * 2.12, 0.33, 5.7, 12);
      if (T0.ray && s > 0) { const w = 0.55, a = [A - 0.1, 12.9], e = [-4.4, 0.05], f = [-1.6, 0.05], g = [A - 0.1, 10.6]; for (const o of [-w, 0, w]) b.quad('shaft', [[a[0], a[1], v + o], [e[0], e[1], v + o * 2.2 + 1.6], [f[0], f[1], v + o * 2.2 + 1.6], [g[0], g[1], v + o]], null, [[0, 0], [0, 1], [1, 1], [1, 0]], rgb(T0.glass[0], T0.ray)); }
      // the chapel behind the arch
      const cx = s * (A + T + C / 2), hv = L / 2 - 0.4, xb = s * (A + T + C), cy = 5.7, cr = 3.0, half = range(16, (t) => { const q = 1 - t * 2; return [q, cy + cr * prof(q)]; });
      vault(b, cx, v, C / 2, hv, cy, cr, 0.1, STONE); const way = arch(1.7, 0, 3.5, 1.75); b.wall('stone', pass ? [[-hv, 0], ...way, [hv, 0], ...half.map(([q, y]) => [q * hv, y])] : [[-hv, 0], [hv, 0], ...half.map(([q, y]) => [q * hv, y])], [], P(xb), [-s, 0, 0], STONE); if (pass) { b.reveal('stone', way.map(([a, y]) => [xb, y, v + a]), [PASS, 0, 0], PALE); b.bar('stone', way.slice(1, -1).map(([a, y]) => [xb, y, v + a]), 0.12, PALE, 6); } for (const q of [-1, 1]) { const door = s > 0 && !i && q < 0 ? arch(1.2, 0, 2.2, 1.2) : null; b.wall('stone', [[-C / 2, 0], ...(door || []), [C / 2, 0], ...half.map(([e, y]) => [e * C / 2, y])], [], (a, y) => [cx + a, y, v + q * hv], [0, 0, -q], STONE); if (door) { b.reveal('stone', door.map(([a, y]) => [cx + a, y, v - hv]), [0, 0, -1.1], PALE); b.wall('stone', door, [], (a, y) => [cx + a, y, v - hv - 1.1], [0, 0, 1], rgb('#a58a66')); gate(b, cx, v - hv); } }
      b.wall('stone', [[-hv, 0], ...arch(2.05, 0, 5.7, 2.95), [hv, 0], ...half.map(([q, y]) => [q * hv, Math.max(y, 0)])], [], P(s * (A + T)), [s, 0, 0], STONE); for (const [v0, v1] of [[v - hv, v - 2.12], [v + 2.12, v + hv]]) b.box('stone', Math.min(xb, xb - s * 0.12), Math.max(xb, xb - s * 0.12), 2.85, 3.05, v0, v1, PALE);   // the band stops at the altar
      table(b, solid, s < 0 ? LEFT[i] : RIGHT[i], xb, v, s);
      if (org) organ(b, v, rnd); solid(...[xb, xb + s * 1.5].sort((p, q) => p - q), v - L / 2, v + L / 2, 30);
    }
  }
  // piers between the arches, the great shafts and the arches across the nave
  for (let i = 0; i <= BAYS; i++) { const v = V0 + L * i; for (const s of [-1, 1]) { shaft(b, s * (A - 0.02), v, 0.46, S, 16); const x0 = Math.min(s * (A - 0.05), s * (A + T + C)), x1 = Math.max(s * (A - 0.05), s * (A + T + C)); solid(x0, x1, v - 0.75, v + 0.75, 30); solid(...[s * (A - 0.05), s * (A + T)].sort((p, q) => p - q), v - 1.05, v + 1.05, 30); } b.bar('stone', range(28, (t) => { const s = t * 2 - 1; return [s * A, S + R * prof(s) - 0.12, v]; }), 0.3, PALE, 8); }
  // the entrance wall: plain, with the door he came through
  const front = range(24, (t) => { const s = 1 - t * 2; return [s * A, S + R * prof(s)]; }), door = [[-1.45, 0], [-1.45, 4.0], [1.45, 4.0], [1.45, 0]]; b.wall('stone', [[-A, 0], ...door, [A, 0], ...front], [], (a, y) => [a, y, V0 - 0.02], [0, 0, 1], STONE); b.reveal('stone', door.map(([a, y]) => [a, y, V0]), [0, 0, -0.6], PALE);
  for (const s of [-1, 1]) { b.box('wood', s > 0 ? 0.02 : -1.45, s > 0 ? 1.45 : -0.02, 0, 4.0, -0.05, 0.05, WOOD); for (let r = 0; r < 5; r++) for (let q = 0; q < 2; q++) b.box('wood', s * (0.42 + q * 0.64) - 0.24, s * (0.42 + q * 0.64) + 0.24, 0.25 + r * 0.74, 0.8 + r * 0.74, 0.04, 0.1, rgb('#5d331b')); b.turn('gold', s * 0.16, 0.12, [[0.02, 1.05], [0.05, 1.1], [0.02, 1.15]], 6, GOLD); }
  b.bar('stone', [[-1.6, 0, V0], [-1.6, 4.15, V0], [1.6, 4.15, V0], [1.6, 0, V0]], 0.16, PALE, 6); solid(-14, -1.4, -2, V0, 30); solid(1.4, 14, -2, V0, 30); solid(-1.6, 1.6, -2, 0, 30);
  entrance(b, solid);
  // the apse: five sides, ribs to one boss
  const N = 5, pt = (i, r = A, y = 0) => { const e = Math.PI * (1 - i / N); return [Math.cos(e) * r, y, APSE + Math.sin(e) * r]; };
  for (const s of [-1, 1]) b.quad('stone', [[s * A, 0, V1], [s * A, 0, APSE], [s * A, S, APSE], [s * A, S, V1]], [0, 1, 2, 3].map(() => [-s, 0, 0]), [[0, 0], [1, 0], [1, S], [0, S]], STONE);
  for (let k = 0; k < 24; k++) { const [p, q] = [k / 12 - 1, (k + 1) / 12 - 1], y = (e) => S + R * prof(e); b.quad('stone', [[p * A, y(p), V1], [q * A, y(q), V1], [q * A, y(q), APSE], [p * A, y(p), APSE]], null, [[p * A, 0], [q * A, 0], [q * A, 1], [p * A, 1]], STONE); }   // the short barrel before the fan
  for (let i = 0; i < N; i++) {
    const a = pt(i), c = pt(i + 1), w = Math.hypot(c[0] - a[0], c[2] - a[2]) / 2, mx = (a[0] + c[0]) / 2, mv = (a[2] + c[2]) / 2, dir = [(c[0] - a[0]) / (2 * w), (c[2] - a[2]) / (2 * w)], nr = unit([-mx, 0, APSE - mv]);
    b.wall('stone', [[-w, 0], [w, 0], ...range(14, (t) => { const q = 1 - 2 * t; return [q * w, S + R * prof(q)]; })], [], (e, y) => [mx + dir[0] * e, y, mv + dir[1] * e], nr, STONE);
    for (let j = 0; j < 8; j++) for (let k = 0; k < 8; k++) { const W = (s, t) => [(mx + dir[0] * w * t) * s, S + R * prof(s * t), APSE + (mv + dir[1] * w * t - APSE) * s], q = [[j / 8, k / 4 - 1], [(j + 1) / 8, k / 4 - 1], [(j + 1) / 8, (k + 1) / 4 - 1], [j / 8, (k + 1) / 4 - 1]]; b.quad('stone', q.map((e) => W(...e)), null, q.map(([s, t]) => [s * A, s * t * 3]), STONE); }
    b.bar('stone', range(14, (t) => { const s = 1 - t; return [a[0] * s, S + R * prof(s) - 0.05, APSE + (a[2] - APSE) * s]; }), 0.15, PALE, 6); if (i === 2 || i === 3) b.turn('stone', a[0] * 0.985, APSE + (a[2] - APSE) * 0.985, [[0.2, 7.8], ...cap(0.2, S)], 8, PALE); else shaft(b, a[0] * 0.985, APSE + (a[2] - APSE) * 0.985, 0.2, S, 8);
    const F = { x: mx, v: mv, a: dir, n: [nr[0], nr[2]] }; if (i > 0 && i < N - 1) slab(b, 'wood', F, -w, w, FLOOR, 1.04, 0.42, rgb('#7a5a34')); else { for (const q of [-1, 1]) twisted(b, F, q * 1.2, FLOOR, 4.6, 0.14, 0.3); slab(b, 'gold', F, -1.5, 1.5, 4.6, 4.9, 0.5, GOLD); garland(b, F, range(10, (t) => { const e = Math.PI * t; return [Math.cos(e) * 1.2, 5 + Math.sin(e) * 1.1]; }), 0.15, 0.5, rnd, 0, 4.8); b.wall('gold', arch(1.25, 4.9, 5.0, 1.2, 6), [], (e, y) => on(F, e, y, 0.03), nr, rgb('#8a5a1c')); garland(b, F, range(9, (t) => { const e = Math.PI * t; return [Math.cos(e) * 0.7, 5.05 + Math.sin(e) * 0.75]; }), 0.16, 0.44, rnd, 0, 4.8); angel(b, F, 0, 6.05, 0.2, 0.9, 1); garland(b, F, range(8, (t) => [-1.02, 1.3 + t * 2.9]).concat(range(8, (t) => [1.02, 1.3 + t * 2.9])), 0.14, 0.3, rnd, 0, 2.8); const l = picture(b, F, 0.85, 1.4, 4.2, 0.1, i ? 5 : 0); b.bar('gold', [...l, l[0]].map(([e, y]) => on(F, e, y, 0.14)), 0.1, GOLD, 6); }
    const o = [mx * 1.05, APSE + (mv - APSE) * 1.05], q = (e, d) => [o[0] + dir[0] * e - nr[0] * d, o[1] + dir[1] * e - nr[2] * d]; solids.push({ p: [q(-w - 0.3, -0.8), q(w + 0.3, -0.8), q(w + 0.3, 2), q(-w - 0.3, 2)], y: 0, h: 30 });
  }
  b.turn('gold', 0, APSE, [[0.02, S + R - 0.75], [0.3, S + R - 0.6], [0.42, S + R - 0.3], [0.2, S + R]], 10, GOLD); for (let i = 0; i < 8; i++) leaf(b, frame(0, APSE - 0.02, Math.PI), 0, S + R - 0.55, 0.1, i * 0.785, 0.7, 0.25, 0.3);
  for (const s of [-1, 1]) solid(...[s * A, s * (A + 6)].sort((p, q) => p - q), V1, V1 + 9, 30);
  // the altar table with its carved front and white cloth, the pulpit, chairs, candlesticks, a rail
  const av = V1 - 0.9; b.box('gold', -1.55, 1.55, FLOOR, FLOOR + 0.98, av - 0.45, av + 0.45, rgb('#b98a35')); b.box('cloth', -1.75, 1.75, FLOOR + 0.98, FLOOR + 1.04, av - 0.55, av + 0.55, CLOTH); b.box('cloth', -1.72, 1.72, FLOOR + 0.82, FLOOR + 1.0, av - 0.56, av - 0.54, CLOTH); solid(-1.75, 1.75, av - 0.55, av + 0.55, 1.4); const AF = { x: 0, v: av - 0.45, a: [1, 0], n: [0, -1] }; for (let i = -7; i <= 7; i++) for (const e of [-1, 1]) for (const q of [-0.7, 0, 0.7]) leaf(b, AF, i * 0.2, FLOOR + 0.44, 0.01, e * Math.PI / 2 + q, 0.3, 0.24, q * 0.6);
  for (const x of [-1.5, -1.2, 1.2, 1.5]) { b.turn('gold', x, av, [[0.09, 1.4], [0.03, 1.46], [0.04, 1.6], [0.025, 1.72], [0.06, 1.76]], 7, GOLD); b.turn('cloth', x, av, [[0.028, 1.76], [0.028, 2.1]], 6, CLOTH); b.turn('glow', x, av, [[0.005, 2.1], [0.026, 2.15], [0.002, 2.26]], 6, rgb('#ffc060', 4.5)); }
  b.box('gold', -3.35, -2.75, FLOOR, FLOOR + 1.2, av - 1.3, av - 0.9, rgb('#a87c34')); b.quad('wood', [[-3.4, FLOOR + 1.2, av - 1.35], [-2.7, FLOOR + 1.2, av - 1.35], [-2.7, FLOOR + 1.38, av - 0.85], [-3.4, FLOOR + 1.38, av - 0.85]], null, [[0, 0], [1, 0], [1, 1], [0, 1]], WOOD); solid(-3.4, -2.7, av - 1.35, av - 0.85, 1.5);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const x = s * (3.2 + i * 0.62), v = V1 + 0.6; b.box('wood', x - 0.26, x + 0.26, FLOOR + 0.4, FLOOR + 0.48, v - 0.25, v + 0.25, RED); b.box('wood', x - 0.26, x + 0.26, FLOOR + 0.48, FLOOR + 1.15, v + 0.2, v + 0.27, RED); for (const q of [-0.22, 0.22]) b.box('wood', x + q - 0.03, x + q + 0.03, FLOOR, FLOOR + 0.42, v - 0.22, v + 0.24, WOOD); } const x = s * 2.35, v = V1 + 0.9; b.turn('gold', x, v, [[0.2, FLOOR], [0.05, FLOOR + 0.12], [0.07, FLOOR + 0.8], [0.04, FLOOR + 1.5], [0.12, FLOOR + 1.56]], 8, GOLD); b.turn('cloth', x, v, [[0.05, FLOOR + 1.56], [0.05, FLOOR + 2.2]], 7, CLOTH); b.turn('glow', x, v, [[0.01, FLOOR + 2.2], [0.035, FLOOR + 2.27], [0.003, FLOOR + 2.4]], 6, rgb('#ffc060', 4.5)); }
  // benches on both sides of the aisle
  for (let v = V0 + 5.2; v < st - 1.6; v += 1.02) for (const s of [-1, 1]) { const x0 = s > 0 ? 0.95 : -4.65, x1 = s > 0 ? 4.65 : -0.95; b.box('wood', x0, x1, 0.42, 0.47, v - 0.02, v + 0.4, WOOD); b.box('wood', x0, x1, 0.55, 0.92, v - 0.08, v - 0.03, WOOD); b.box('wood', x0, x1, 0.92, 0.97, v - 0.13, v + 0.01, rgb('#5b321b')); b.box('wood', x0, x1, 0.14, 0.2, v - 0.42, v - 0.28, WOOD); for (const x of [x0, x1]) b.box('wood', x - 0.04, x + 0.04, 0, 1.0, v - 0.12, v + 0.42, rgb('#3c1f10')); solid(x0 - 0.04, x1 + 0.04, v - 0.1, v + 0.4, 0.97); }

  const uni = { uWin: { value: new THREE.Vector3(...T0.win) }, uLamp: { value: new THREE.Vector3().setScalar(T0.lamp) }, uSun: { value: T0.sun }, uEye: { value: new THREE.Vector3() }, uMap: { value: paintings() } }, mat = (d) => new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: PAINT, defines: d, side: THREE.DoubleSide });
  const plain = mat({}), mats = { stone: mat({ STONE: 1 }), tiles: mat({ TILES: 1, SHINY: 1 }), wood: mat({ SHINY: 1 }), cloth: plain, iron: plain, gold: mat({ METAL: 1 }), paint: mat({ MAPPED: 1 }), glowpaint: mat({ MAPPED: 1, GLOW: 1 }), glow: mat({ GLOW: 1 }),
    shaft: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: VERT, fragmentShader: 'varying vec3 vC; varying vec2 vU; void main() { gl_FragColor = vec4(vC * sin(vU.x * 3.1416) * pow(1.0 - vU.y, 1.3) * 0.5, 1.0); }' }) };
  const group = b.group(mats), maps = photos(group, T0.gain);
  return { group, solids, eye: uni.uEye.value, rest: () => { for (const m of maps) m.dispose(); }, ceiling: (x, v) => (Math.abs(x) < A ? S + R * prof(x / A) : 7) };
}

// the entry of `real.rooms`: where the door is in the city and how to build what is behind it
export function basilicaRoom(city, groundY, time) {
  const h = city.buildings.find((q) => q.id === CHURCH); if (!h) return null; const p = pairs(h.p), a = p[0], c = p[9], l = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l, x = a[0] + ux * 15.9, z = a[1] + uz * 15.9, nx = -uz, nz = ux, y = groundY(x + nx * 1.5, z + nz * 1.5);   // 15.9: the middle of the portal (church.js)
  return {
    id: 'santa-maria', name: 'Basílica de Santa María', door: { x, y, z, nx, nz, w: 2.9 }, inside: { v: 1.7 },
    build() {
      const r = buildBasilica(time), W = (e, v) => [x + ux * e - nx * v, z + uz * e - nz * v]; r.group.position.set(x, y, z); r.group.rotation.y = Math.atan2(-uz, ux); r.group.updateMatrixWorld(true);
      return { group: r.group, y, solids: r.solids.map((s) => ({ p: s.p.flatMap(([e, v]) => W(e, v)), y: y + s.y, h: s.h })), at: W, local: (wx, wz) => [(wx - x) * ux + (wz - z) * uz, -((wx - x) * nx + (wz - z) * nz)], ceiling: r.ceiling, rest: r.rest, tick: (cam) => r.group.worldToLocal(r.eye.copy(cam)) };
    },
  };
}
