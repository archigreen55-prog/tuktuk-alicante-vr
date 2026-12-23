// The edge of the harbour: stone quays with a wall down to the water, the plank walk of the seafront, floating piers and moored boats.
// Shapes and colours were judged by eye from open maps (OpenStreetMap, ODbL) and aerial views; every boat is an own simple model.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Store, Packed } from './packed.js';

export const SEA_Y = -0.75;
// the beach of the Postiguet keeps its slope of sand: no wall there
const beach = (x, z) => x > 640 && z < 236;
// the seafront between the two basins: planks along the water
const WALK = [[126, 392], [440, 231]], onWalk = (a, b) => [a, b].every(([x, z]) => Math.abs((x - WALK[0][0]) * (WALK[1][1] - WALK[0][1]) - (z - WALK[0][1]) * (WALK[1][0] - WALK[0][0])) / 353 < 3 && x > 122 && x < 444);
const BOARDS = 5, COPING = 0.75;
// OpenStreetMap man_made=pier: [line, width, blue carpet]
const PIERS = [
  [[[97, 519], [127, 591], [135, 611], [175, 705], [195, 753]], 2.6, 1], [[[39, 542], [77, 635], [136, 777]], 2], [[[2, 585], [30, 655], [90, 796]], 2], [[[-19, 618], [1, 667]], 2],
  [[[370, 469], [476, 416]], 2], [[[387, 502], [489, 450]], 2], [[[401, 530], [499, 479]], 2], [[[415, 557], [508, 508]], 2], [[[428, 584], [503, 545]], 2], [[[444, 617], [499, 590]], 2],
  [[[365, 484], [236, 548]], 2.2], [[[387, 526], [260, 589]], 2.2], [[[405, 562], [283, 624]], 2.2], [[[424, 602], [311, 656]], 2.2], [[[438, 629], [329, 682]], 2.2],
];
const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };

// the ground runs level to the edge of the quay (the grid falls to the sea bed there, which left a ragged shore)
export function levelShore(terrain, city) {
  const ring = pairs(city.sea), { cols, rows } = terrain, wet = new Uint8Array(cols * rows), X = (i) => terrain.x0 + i * terrain.dx, Z = (j) => terrain.z0 + j * terrain.dz;
  // row by row: the shore is crossed only where it passes the row, so a point is in the water when an odd number of crossings lies east of it (inRing for every point took a second on a phone)
  for (let j = 0; j < rows; j++) {
    const z = Z(j), cross = []; for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) { const [a, b] = ring[i], [d, e] = ring[k]; if ((b > z) !== (e > z)) cross.push((d - a) * (z - b) / (e - b) + a); }
    if (!cross.length) continue; cross.sort((p, q) => p - q); let past = 0;
    for (let i = 0; i < cols; i++) { const x = X(i); while (past < cross.length && cross[past] <= x) past++; if ((cross.length - past) % 2) { if (beach(x, z)) terrain.set(i, j, -2.2); else wet[j * cols + i] = 1; } }
  }
  for (let pass = 0; pass < 3; pass++) {
    const now = []; for (let j = 1; j < rows - 1; j++) for (let i = 1; i < cols - 1; i++) { if (!wet[j * cols + i]) continue; let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!wet[(j + b) * cols + i + a] && terrain.at(i + a, j + b) > -1) { s += terrain.at(i + a, j + b); n++; } if (n) now.push([i, j, s / n]); }
    for (const [i, j, y] of now) { terrain.set(i, j, Math.max(0.35, y)); wet[j * cols + i] = 0; }
  }
}
// canvas in world metres: where the ground is not drawn (src/city/footprint.js)
export function cutShore(g, city) {
  g.save(); g.beginPath(); g.rect(-5000, -5000, 5640, 10000); g.rect(640, 236, 5000, 5000); g.clip();
  const s = city.sea; g.beginPath(); g.moveTo(s[0], s[1]); for (let k = 2; k < s.length; k += 2) g.lineTo(s[k], s[k + 1]); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = COPING; g.stroke();
  g.beginPath(); g.moveTo(...WALK[0]); g.lineTo(...WALK[1]); g.lineCap = 'butt'; g.lineWidth = BOARDS * 2 - 0.6; g.stroke(); g.restore();
}

// ---------- boats: +Z is the bow, 0 the water; triangles are turned away from the middle of their part ----------
class Hull {
  constructor() { this.p = []; this.c = []; this.o = [0, 0, 0]; }
  tri(a, b, c, k) { const o = this.o, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = [0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3 - o[i]); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) [b, c] = [c, b]; this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) this.c.push(k.r, k.g, k.b); }
  quad(a, b, c, d, k) { this.tri(a, b, c, k); this.tri(a, c, d, k); }
  // a box whose top is smaller: x0..x1 half widths, z from / to at the bottom and the top
  prism(w0, w1, y0, y1, a0, b0, a1, b1, k, top = k) {
    this.o = [0, (y0 + y1) / 2, (a0 + b0) / 2]; const B = [[-w0, y0, a0], [w0, y0, a0], [w0, y0, b0], [-w0, y0, b0]], T = [[-w1, y1, a1], [w1, y1, a1], [w1, y1, b1], [-w1, y1, b1]];
    for (let i = 0; i < 4; i++) this.quad(B[i], B[(i + 1) % 4], T[(i + 1) % 4], T[i], k); this.quad(...T, top);
  }
  pole(x, z, y0, y1, r, k) { this.o = [x, (y0 + y1) / 2, z]; const P = [0, 1, 2].map((i) => [x + Math.cos(i * 2.094) * r, z + Math.sin(i * 2.094) * r]); for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], k); } }
  hull(L, W, h, n, side, band, deck) {
    const at = (i) => { const t = i / n, w = W / 2 * (1 - Math.pow(t, 2.6)) * (0.9 + 0.1 * Math.min(1, t * 3)), y = h * (0.86 + 0.34 * t * t), z = -L / 2 + L * t; return { l: [w * 0.74, -0.15, z - (t > 0.8 ? L * 0.05 * (t - 0.8) * 5 : 0)], m: [w * 0.9, y * 0.55, z - (t > 0.8 ? L * 0.02 * (t - 0.8) * 5 : 0)], h: [w, y, z] }; }, flip = (q) => [-q[0], q[1], q[2]];
    this.o = [0, h * 0.3, -L * 0.05];
    for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); for (const f of [(q) => q, flip]) { this.quad(f(a.l), f(b.l), f(b.m), f(a.m), band); this.quad(f(a.m), f(b.m), f(b.h), f(a.h), side); } this.quad(a.h, b.h, flip(b.h), flip(a.h), deck); }
    const a = at(0); this.quad(a.l, a.h, flip(a.h), flip(a.l), side);
  }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.p.length / 3 * 2), 2)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}
const C = (h) => new THREE.Color(h), WHITE = C('#f3f3ef'), CREAM = C('#e3dccb'), NAVY = C('#1d2f4c'), GLASS = C('#141c24'), TEAK = C('#a9835a'), BLUE = C('#2456a0'), STEEL = C('#aab0b4'), RED = C('#b3202a'), GREY = C('#7f8588');
const MODELS = {   // [near, far], built 9 m long
  yacht: [(b) => { b.hull(9, 3.1, 1.25, 7, WHITE, WHITE, TEAK); b.prism(1.12, 1.0, 1.1, 1.65, -1.9, 2.6, -1.9, 2.0, WHITE); b.prism(1.02, 0.86, 1.65, 2.15, -1.8, 1.95, -1.7, 1.1, GLASS); b.prism(1.05, 1.0, 2.15, 2.3, -2.5, 1.25, -2.4, 1.1, WHITE); b.prism(0.9, 0.7, 2.3, 2.75, 0.0, 0.7, 0.0, 0.35, GLASS); b.prism(0.75, 0.75, 2.3, 2.6, -1.8, -1.1, -1.8, -1.2, CREAM); for (const x of [-0.85, 0.85]) b.pole(x, -1.5, 2.3, 3.3, 0.04, STEEL); b.prism(0.95, 0.9, 3.3, 3.38, -1.9, 0.1, -1.85, 0.05, WHITE); b.prism(1.1, 1.05, 1.1, 1.5, -4.1, -3.5, -4.1, -3.6, CREAM); },
    (b) => { b.hull(9, 3.1, 1.25, 3, WHITE, WHITE, TEAK); b.prism(1.05, 0.9, 1.1, 2.2, -1.9, 2.3, -1.9, 1.2, GLASS); b.prism(1.05, 1.0, 2.2, 2.6, -2.5, 1.2, -2.4, 0.6, WHITE); }],
  cruiser: [(b) => { b.hull(9, 3.0, 1.15, 7, WHITE, NAVY, CREAM); b.prism(1.05, 0.7, 1.1, 1.75, 0.2, 3.0, 0.3, 2.0, WHITE); b.prism(1.02, 0.85, 1.55, 2.05, -0.5, 0.9, -0.3, 0.2, GLASS); b.prism(1.2, 1.1, 1.1, 1.95, -4.0, -0.5, -3.9, -0.5, BLUE); }, (b) => { b.hull(9, 3.0, 1.15, 3, WHITE, NAVY, CREAM); b.prism(1.1, 0.95, 1.1, 1.95, -4, 1.8, -3.9, 0.6, BLUE); }],
  sail: [(b) => { b.hull(9, 2.7, 1.05, 7, WHITE, WHITE, CREAM); b.prism(0.85, 0.7, 1.0, 1.45, -1.2, 2.4, -1.1, 1.8, WHITE); b.prism(0.87, 0.8, 1.15, 1.35, -0.9, 1.7, -0.9, 1.6, GLASS); b.pole(0, 0.9, 1.0, 12.2, 0.075, STEEL); b.prism(0.16, 0.12, 2.1, 2.45, -3.4, 0.85, -3.4, 0.85, NAVY); for (const x of [-0.9, 0.9]) b.pole(x * 0.7, 0.9, 7.0, 7.05, 0.05, STEEL); b.prism(0.62, 0.62, 7.0, 7.05, 0.86, 0.94, 0.86, 0.94, STEEL); b.prism(1.0, 0.9, 1.9, 2.2, -2.3, -1.2, -2.2, -1.2, BLUE); },
    (b) => { b.hull(9, 2.7, 1.05, 3, WHITE, WHITE, CREAM); b.prism(0.85, 0.7, 1.0, 1.45, -1.2, 2.4, -1.1, 1.8, WHITE); b.pole(0, 0.9, 1.0, 12.2, 0.09, STEEL); b.prism(0.16, 0.12, 2.1, 2.45, -3.4, 0.85, -3.4, 0.85, NAVY); }],
  small: [(b) => { b.hull(9, 3.4, 1.3, 6, WHITE, GREY, C('#c9c4b6')); b.prism(0.6, 0.5, 1.2, 2.4, -1.0, 0.4, -0.9, 0.1, WHITE); b.prism(0.55, 0.45, 2.4, 2.9, -0.4, 0.2, -0.4, -0.1, GLASS); b.prism(0.5, 0.42, 0.9, 2.1, -5.1, -4.5, -5.0, -4.5, GLASS); b.prism(1.2, 1.15, 1.3, 1.65, -3.6, -2.6, -3.6, -2.7, CREAM); }, (b) => { b.hull(9, 3.4, 1.3, 3, WHITE, GREY, C('#c9c4b6')); b.prism(0.6, 0.5, 1.2, 2.8, -1.0, 0.4, -0.9, 0.0, WHITE); }],
};
function ferry() {   // the red and white excursion catamaran at the seafront
  const b = new Hull(); for (const s of [-1, 1]) { const q = new Hull(); q.hull(24, 2.4, 1.7, 6, RED, WHITE, WHITE); for (let i = 0; i < q.p.length; i += 3) q.p[i] += s * 2.7; b.p.push(...q.p); b.c.push(...q.c); }
  b.prism(3.8, 3.8, 1.3, 1.9, -11.8, 8.2, -11.8, 8.8, WHITE); b.prism(3.5, 3.4, 1.9, 3.1, -9.5, 7.6, -9.5, 6.6, GLASS); b.prism(3.75, 3.7, 3.1, 3.35, -11.6, 7.4, -11.5, 7.2, WHITE); b.prism(1.7, 1.4, 3.35, 5.3, 2.6, 6.2, 2.8, 5.2, WHITE); b.prism(1.72, 1.55, 4.2, 4.9, 2.8, 6.0, 2.9, 5.55, GLASS); b.prism(3.3, 3.3, 5.4, 5.5, -9.5, 2.4, -9.5, 2.4, RED);
  for (const x of [-3.2, 3.2]) for (const z of [-9.2, -3.5, 2.1]) b.pole(x, z, 3.35, 5.4, 0.06, STEEL); for (let i = 0; i < 6; i++) for (const x of [-1.9, 1.9]) b.prism(1.1, 1.1, 3.35, 3.85, -8.6 + i * 1.7, -8.1 + i * 1.7, -8.6 + i * 1.7, -8.1 + i * 1.7, BLUE);
  for (const s of [-3.6, 3.6]) { const q = new Hull(); q.prism(0.03, 0.03, 3.35, 4.3, -11.4, 7.0, -11.4, 7.0, WHITE); for (let i = 0; i < q.p.length; i += 3) q.p[i] += s; b.p.push(...q.p); b.c.push(...q.c); }
  return b.done();
}
function planks() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 16; i++) { const v = 0.82 + 0.3 * rand(i * 9.1); g.fillStyle = `rgb(${176 * v},${166 * v},${156 * v})`; g.fillRect(0, i * 16, 256, 16); for (let k = 0; k < 12; k++) { g.fillStyle = `rgba(70,55,40,${0.05 + 0.1 * rand(i * 31 + k)})`; g.fillRect(rand(i * 7 + k) * 256, i * 16 + rand(i + k * 5) * 14, 60 + 90 * rand(k), 1.4); } g.fillStyle = 'rgba(30,22,15,.75)'; g.fillRect(0, i * 16, 256, 1.6); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export function buildMarina({ city, H, low, mats }) {
  const group = new THREE.Group(); group.name = 'real marina'; const ring = pairs(city.sea), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3();
  const parts = { stone: [[], [], []], wood: [[], [], []] };   // position, uv, colour
  const quad = (kind, a, b, c, d, uv, k) => { const [p, u, q] = parts[kind]; for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...[a, b, c, d][i]); u.push(...uv[i]); q.push(k.r, k.g, k.b); } };
  const LIGHT = C('#fbf6ff').multiplyScalar(1.5), WALL = C('#e4e8f6').multiplyScalar(1.25), WET = C('#5f7a6c'), PLAIN = C('#ffffff');
  const near = (x, z) => x > -830 && x < 1140 && z < 700 && z > -1030;
  ring.forEach((a, i) => {
    let b = ring[(i + 1) % ring.length]; if (!near(...a) && !near(...b)) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.3) return; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (beach(mx, mz)) return;
    const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; let nx = -dz, nz = dx; if (inRing(ring, mx + nx * 0.2, mz + nz * 0.2)) { nx = -nx; nz = -nz; }   // to the land
    const wood = onWalk(a, b), n = Math.max(1, Math.round(L / 5)), flip = dx * nz - dz * nx < 0;
    const y = (x, z) => Math.max(0.3, H(x, z)) + 0.1, pt = (s, o) => { const x = a[0] + dx * s + nx * o, z = a[1] + dz * s + nz * o; return [x, y(x, z), z]; };
    for (let k = 0; k < n; k++) {
      const s0 = L * k / n - (k ? 0 : 0.2), s1 = L * (k + 1) / n + (k === n - 1 ? 0.2 : 0), put = (kind, A, B, D, E, uv, c) => (flip ? quad(kind, A, B, D, E, uv, c) : quad(kind, B, A, E, D, [uv[1], uv[0], uv[3], uv[2]], c));
      const top0 = pt(s0, 0), top1 = pt(s1, 0), low = (q, v) => [q[0], v, q[2]];
      put('stone', top1, top0, low(top0, -0.25), low(top1, -0.25), [[s1 / 3, 0.5], [s0 / 3, 0.5], [s0 / 3, 0], [s1 / 3, 0]], WALL); put('stone', low(top1, -0.25), low(top0, -0.25), low(top0, -1.6), low(top1, -1.6), [[s1 / 3, 0.5], [s0 / 3, 0.5], [s0 / 3, 0], [s1 / 3, 0]], WET);
      put('stone', top0, top1, pt(s1, COPING), pt(s0, COPING), [[s0 / 3, 0], [s1 / 3, 0], [s1 / 3, 0.25], [s0 / 3, 0.25]], LIGHT);
      if (wood) for (let r = 0; r < 2; r++) { const o0 = COPING + (BOARDS - COPING) * r / 2, o1 = COPING + (BOARDS - COPING) * (r + 1) / 2; put('wood', pt(s0, o0), pt(s1, o0), pt(s1, o1), pt(s0, o1), [[o0 / 2.4, s0 / 2.4], [o0 / 2.4, s1 / 2.4], [o1 / 2.4, s1 / 2.4], [o1 / 2.4, s0 / 2.4]], PLAIN); }
    }
  });
  // ---- floating piers and what is moored to them
  const boats = { yacht: [], cruiser: [], sail: [], small: [] }, DECK = SEA_Y + 0.5, BLUEC = C('#5aa0dc'), WOOD = C('#c9b79f'), taken = [];
  const moor = (x, z, ux, uz, L, seed) => {   // the stern at x, z, the bow along u
    const cx = x + ux * L / 2, cz = z + uz * L / 2; if (![[0.1], [0.5], [1.12]].every(([t]) => inRing(ring, x + ux * L * t, z + uz * L * t)) || taken.some(([a, b, r]) => Math.hypot(a - cx, b - cz) < r + L * 0.17 && Math.hypot(a - cx, b - cz) < 3.1) || cz > 690) return;
    const q = rand(seed), kind = L < 7.2 ? (q < 0.6 ? 'small' : 'cruiser') : q < 0.5 ? 'yacht' : q < 0.64 ? 'cruiser' : 'sail'; taken.push([cx, cz, L * 0.17]);
    boats[kind].push(new THREE.Matrix4().compose(P.set(cx, SEA_Y - 0.08, cz), Q.setFromAxisAngle(UP, Math.atan2(ux, uz) + (rand(seed + 1) < 0.35 ? Math.PI : 0) + (rand(seed + 2) - 0.5) * 0.05), S.setScalar(L / 9)));
  };
  PIERS.forEach(([line, w, blue], pi) => {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, e = (s, o, y) => [a[0] + dx * s + nx * o, y, a[1] + dz * s + nz * o], h = w / 2, k = blue ? BLUEC : WOOD;
      quad('wood', e(0, -h, DECK), e(0, h, DECK), e(L, h, DECK), e(L, -h, DECK), [[0, 0], [w / 2.4, 0], [w / 2.4, L / 2.4], [0, L / 2.4]], k);
      for (const s of [-1, 1]) { const A = [e(0, s * h, DECK), e(L, s * h, DECK), e(L, s * h, SEA_Y - 0.1), e(0, s * h, SEA_Y - 0.1)]; quad('stone', ...(s > 0 ? A : [A[1], A[0], A[3], A[2]]), [[0, 0], [L / 3, 0], [L / 3, 0.2], [0, 0.2]], WALL); }
      const big = pi > 3; for (const s of [-1, 1]) for (let d = 3; d < L - 2; d += big ? 4.3 : 3.6) { const seed = pi * 1009 + i * 97 + d * 7.3 + s; if (rand(seed + 5) < 0.1) continue; const p = e(d, s * (h + 0.7), 0); moor(p[0], p[2], nx * s, nz * s, (big ? 8.5 : 6) + rand(seed + 6) * (big ? 4.5 : 3), seed); }
    }
  });
  // larger yachts, stern to the stone piers in front of the Explanada
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 22 || onWalk(a, b) || ![a, b].every(([x, z]) => x > 205 && x < 480 && z > 268 && z < 470)) return; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; let nx = -dz, nz = dx; if (!inRing(ring, (a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz)) { nx = -nx; nz = -nz; } for (let d = 5; d < L - 4; d += 6.2) { const seed = i * 131 + d; if (rand(seed) < 0.22) continue; moor(a[0] + dx * d + nx * 1.4, a[1] + dz * d + nz * 1.4, nx, nz, 11 + rand(seed + 3) * 5, seed); } });
  const Mat = low ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial, mat = new Mat({ vertexColors: true, side: THREE.DoubleSide, ...(low ? {} : { roughness: 0.45 }) }), packs = [], counts = {}; let tris = 0;
  for (const [k, list] of Object.entries(boats)) {
    counts[k] = list.length; if (!list.length) continue; const store = new Store(list.length); list.forEach((m, i) => store.setMatrix(i, m)); const cut = low ? 70 : 130, r = k === 'sail' ? 8 : 5.6, y = k === 'sail' ? 5 : 1.4;
    MODELS[k].forEach((f, j) => { const b = new Hull(); f(b); const g = b.done(); tris += g.attributes.position.count / 3 * (j ? list.length : 0); const p = new Packed(g, mat, store, { r, y, near: j ? cut : 0, far: j ? (low ? 520 : 800) : cut }); p.mesh.name = 'marina ' + k; p.mesh.receiveShadow = !j && !low; packs.push(p); group.add(p.mesh); });
  }
  const f = new THREE.Mesh(ferry(), mat); f.name = 'marina ferry'; f.position.set(103, SEA_Y, 416); f.rotation.y = Math.atan2(38, -45) ; f.updateMatrix(); group.add(f);
  const wood = new Mat({ map: planks(), vertexColors: true, ...(low ? {} : { roughness: 0.85 }) }), stone = mats.stone;
  for (const [k, m] of [['stone', stone], ['wood', wood]]) { const [p, u, q] = parts[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, m); mesh.name = 'marina ' + k; mesh.receiveShadow = true; group.add(mesh); tris += p.length / 9; }
  for (const m of group.children) m.matrixAutoUpdate = false;
  return { group, pack: (planes, e) => { for (const p of packs) p.pack(planes, e.x, e.y, e.z); }, stats: { ...counts, tris: Math.round(tris) } };
}
