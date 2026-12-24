// Building kit of the landmarks: walls with real openings, mouldings, windows, shutters, rails, balustrades, columns and domes.
// A wall is flat (from a to b, left to right as seen from outside) or round (a turret). Everything is collected per material.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { ROOM, PHOTO } from './textures.js';

export const col = (h, k = 1) => new THREE.Color(h).multiplyScalar(k);
const WHITE = col('#ffffff'), GLASS = col('#1c2226');
const W1 = [1, 1, 1], MEAN = { plaster: PHOTO.plaster[1], trim: PHOTO.plaster[1], stone: PHOTO.stone[1], stone2: PHOTO.stone[1], brick: PHOTO.brick[1], slats: [0.75, 0.75, 0.75], wood: W1, metal: W1, iron: W1, cloth: W1, cloth2: W1, tile: [0.36, 0.135, 0.05], vertex: W1, marq: [0.66, 0.47, 0.32] };   // what a surface looks like from afar
const TILE = { plaster: 2.4, stone: 2.6, trim: 3, brick: 1.5 };   // metres per texture tile
// cells of the landmark sheet (textures.js: landmarkAtlas), [s0, t0, s1, t1]
export const CELL = { balusters: [0, 0.75, 0.25, 1], clock: [0.25, 0.75, 0.5, 1], coat: [0.5, 0.75, 0.75, 1], tiles: [0.75, 0.75, 1, 1], crest: [0, 0.625, 0.25, 0.75], swag: [0.25, 0.625, 0.5, 0.75], door: [0.5, 0.5, 0.625, 0.75], medal: [0.625, 0.625, 0.75, 0.75], scales: [0, 0, 0.5, 0.5], blue: [0.5, 0, 1, 0.5], sign1: [0.75, 0.625, 0.875, 0.75], sign2: [0.875, 0.625, 1, 0.75], sign3: [0.75, 0.5625, 1, 0.625] };
const inset = (r, e = 0.004) => [r[0] + e, r[1] + e, r[2] - e, r[3] - e];

export class Kit {
  constructor(lite = false) { this.lite = lite; this.bufs = new Map(); }
  // four points and four normals; the winding is turned to face the normals
  quad(mat, p, n, uv, c, c2 = c) {
    let q = this.bufs.get(mat); if (!q) this.bufs.set(mat, (q = { p: [], n: [], uv: [], c: [], i: [] }));
    const [a, b, , d] = p, g = p[2], e = [g[0] - a[0], g[1] - a[1], g[2] - a[2]], f = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
    let s = 0; for (const m of n) s += (e[1] * f[2] - e[2] * f[1]) * m[0] + (e[2] * f[0] - e[0] * f[2]) * m[1] + (e[0] * f[1] - e[1] * f[0]) * m[2];
    const k = q.p.length / 3;
    for (let i = 0; i < 4; i++) { q.p.push(...p[i]); q.n.push(...n[i]); q.uv.push(uv[i * 2], uv[i * 2 + 1]); const t = i < 2 ? c : c2; q.c.push(t.r, t.g, t.b); }
    if (s >= 0) q.i.push(k, k + 1, k + 2, k, k + 2, k + 3); else q.i.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  // a turned shape: pts = [[radius, y], ...] from the bottom up; region: a cell of the sheet laid `around` times round it
  revolve(mat, cx, cz, base, pts, seg, c, o = {}) {
    if (this.lite) seg = Math.max(6, Math.round(seg / 2));
    const { region = null, around = 4, twist = null, a0 = 0 } = o, r = region && inset(region), n = pts.length - 1, P = (i, j) => { const a = a0 + (i / seg) * Math.PI * 2, [rr, y] = pts[j], q = rr * (twist ? twist(a, y) : 1); return [cx + Math.cos(a) * q, base + y, cz + Math.sin(a) * q]; };
    const slope = pts.map((p, j) => { const A = pts[Math.max(0, j - 1)], B = pts[Math.min(n, j + 1)], dr = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
    for (let j = 0; j < n; j++) {
      const A = pts[j], B = pts[j + 1], dr = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dr, dy); if (l < 1e-6) continue;
      const own = [dy / l, -dr / l], s0 = o.smooth ? slope[j] : own, s1 = o.smooth ? slope[j + 1] : own;
      for (let i = 0; i < seg; i++) {
        const a = a0 + (i / seg) * Math.PI * 2, b = a0 + ((i + 1) / seg) * Math.PI * 2, N = (t, s) => [Math.cos(t) * s[0], s[1], Math.sin(t) * s[0]];
        const f0 = ((i / seg) * around) % 1, f1 = f0 + around / seg, g = (f) => (r ? r[0] + (r[2] - r[0]) * Math.min(1, f) : f), h = (y) => (r ? r[1] + (r[3] - r[1]) * ((y - pts[0][1]) / (pts[n][1] - pts[0][1])) : y / 2.4);
        this.quad(mat, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], [N(a, s0), N(b, s0), N(b, s1), N(a, s1)], [g(f0), h(A[1]), g(f1), h(A[1]), g(f1), h(B[1]), g(f0), h(B[1])], c);
      }
    }
  }
  // a flat or sloping piece given by its corners
  plate(mat, p, c, uv = [0, 0, 1, 0, 1, 1, 0, 1], up = true) {
    const e = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], f = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) || 1, s = (up ? n[1] < 0 : n[1] > 0) ? -1 : 1; n = n.map((v) => (v / l) * s);
    this.quad(mat, p, [n, n, n, n], uv, c);
  }
  polygon(mat, ring, y, c, tile = 3) {
    const pts = ring.map(([x, z]) => new THREE.Vector2(x, z)); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(pts, [])) { const p = [i, j, k, k].map((q) => [ring[q][0], y, ring[q][1]]), n = [0, 1, 0]; this.quad(mat, p, [n, n, n, n], p.flatMap((q) => [q[0] / tile, q[2] / tile]), c); }
  }
  // far: every plain surface goes into one mesh with the mean colours of the photos (one draw call instead of four or five)
  build(mats, name, far = false) {
    const g = new THREE.Group(); g.name = name; let tris = 0;
    if (far) {
      const one = { p: [], n: [], uv: [], c: [], i: [] };
      for (const [k, w] of Object.entries(MEAN)) {
        const q = this.bufs.get(k); if (!q) continue; const base = one.p.length / 3; for (const l of ['p', 'n', 'uv']) for (const v of q[l]) one[l].push(v);
        q.c.forEach((v, i) => one.c.push(v * w[i % 3])); for (const i of q.i) one.i.push(i + base); this.bufs.delete(k);
      }
      if (one.i.length) this.bufs.set('vertex', one);
    }
    for (const [k, q] of this.bufs) {
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); b.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3)); b.setIndex(q.i); b.computeBoundingSphere();
      const m = new THREE.Mesh(b, mats[k]); m.name = `${name} ${k}`; m.castShadow = far ? k === 'vertex' : ['plaster', 'stone', 'trim', 'brick', 'marq'].includes(k); /* rails, shutters and carvings are too thin to matter */ m.receiveShadow = true; m.matrixAutoUpdate = false; tris += q.i.length / 3; g.add(m); this.bufs.delete(k);   // the lists weigh more than the mesh: not kept
    }
    g.userData.tris = tris; return g;
  }
}

const arcY = (w, rise, top) => { const R = (w * w / 4 + rise * rise) / (2 * rise); return (x) => top - R + Math.sqrt(Math.max(0, R * R - x * x)); };   // x from the middle

export class Wall {
  // flat: { a: [x, z], b: [x, z] }; round: { c: [x, z], r, a0 } (u runs clockwise as seen from above the sea side: left to right from outside)
  constructor(kit, o, base) {
    this.k = kit; this.base = base; this.o = o; this.seed = o.seed || 0;
    if (o.c) { this.round = true; this.L = Math.PI * 2 * o.r; } else { const dx = o.b[0] - o.a[0], dz = o.b[1] - o.a[1]; this.L = Math.hypot(dx, dz); this.dir = [dx / this.L, dz / this.L]; this.n = [-this.dir[1], this.dir[0]]; }
  }
  P(u, y, z = 0) { const o = this.o; if (this.round) { const t = o.a0 - u / o.r; return [o.c[0] + Math.cos(t) * (o.r + z), this.base + y, o.c[1] + Math.sin(t) * (o.r + z)]; } return [o.a[0] + this.dir[0] * u + this.n[0] * z, this.base + y, o.a[1] + this.dir[1] * u + this.n[1] * z]; }
  N(u) { if (this.round) { const t = this.o.a0 - u / this.o.r; return [Math.cos(t), 0, Math.sin(t)]; } return [this.n[0], 0, this.n[1]]; }
  T(u) { const n = this.N(u); return [n[2], 0, -n[0]]; }
  cut(u0, u1) { if (!this.round) return [[u0, u1]]; const n = Math.max(1, Math.ceil((u1 - u0) / (this.o.r * (this.k.lite ? 0.8 : 0.4)))); return Array.from({ length: n }, (_, i) => [u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n]); }
  // a quad between two u positions; f(u, end) gives [[y, z], [y, z]] of the lower and the upper corner
  strip(mat, u0, u1, y0, z0, y1, z1, ny, nz, c, uv, c2) {
    for (const [a, b] of this.cut(u0, u1)) { const A = this.N(a), B = this.N(b), n = (q) => [q[0] * nz, ny, q[2] * nz], s = (u) => (u - u0) / (u1 - u0), m = TILE[mat] || 1, U = uv ? (u) => uv[0] + (uv[2] - uv[0]) * s(u) : (u) => u / m + this.seed, V = uv ? [uv[1], uv[3]] : Math.abs(ny) > 0.7 ? [z0 / m, z1 / m] : [y0 / m, y1 / m]; this.k.quad(mat, [this.P(a, y0, z0), this.P(b, y0, z0), this.P(b, y1, z1), this.P(a, y1, z1)], [n(A), n(B), n(B), n(A)], [U(a), V[0], U(b), V[0], U(b), V[1], U(a), V[1]], c, c2); }
  }
  rect(mat, u0, u1, y0, y1, z, c, c2) { if (u1 - u0 > 0.004 && y1 - y0 > 0.004) this.strip(mat, u0, u1, y0, z, y1, z, 0, 1, c, null, c2); }
  image(mat, u0, u1, y0, y1, z, r, c = WHITE) { this.strip(mat, u0, u1, y0, z, y1, z, 0, 1, c, r); }
  flat(mat, u0, u1, y, z0, z1, up, c) { this.strip(mat, u0, u1, y, z0, y, z1, up, 0, c); }
  side(mat, u, y0, y1, z0, z1, s, c) { const t = this.T(u), n = [t[0] * s, 0, t[2] * s], m = TILE[mat] || 1; this.k.quad(mat, [this.P(u, y0, z0), this.P(u, y0, z1), this.P(u, y1, z1), this.P(u, y1, z0)], [n, n, n, n], [z0 / m, y0 / m, z1 / m, y0 / m, z1 / m, y1 / m, z0 / m, y1 / m], c); }
  box(mat, u0, u1, y0, y1, z0, z1, c) { this.rect(mat, u0, u1, y0, y1, z1, c); if (this.k.lite && z1 - z0 < 0.3) return; this.side(mat, u0, y0, y1, z0, z1, -1, c); this.side(mat, u1, y0, y1, z0, z1, 1, c); this.flat(mat, u0, u1, y1, z0, z1, 1, c); this.flat(mat, u0, u1, y0, z0, z1, -1, c); }
  // a moulding: pts = [[z, y], ...] from the bottom up, drawn along the wall
  profile(mat, u0, u1, pts, c) {
    if (this.k.lite && pts.length > 3) { const z = Math.max(...pts.map((p) => p[0])), a = pts[0][1], b = pts[pts.length - 1][1]; if (z < 0.2) return; pts = [[0, a], [z, (a + b) / 2], [z, b], [0, b]]; }
    for (let i = 1; i < pts.length; i++) { const [z0, y0] = pts[i - 1], [z1, y1] = pts[i], l = Math.hypot(z1 - z0, y1 - y0); if (l < 1e-4) continue; this.strip(mat, u0, u1, y0, z0, y1, z1, -(z1 - z0) / l, (y1 - y0) / l, c); if (!this.round && Math.max(z0, z1) > 0.05) for (const [u, s] of [[u0, -1], [u1, 1]]) { const t = this.T(u), n = [t[0] * s, 0, t[2] * s]; this.k.quad(mat, [this.P(u, y0, 0), this.P(u, y0, z0), this.P(u, y1, z1), this.P(u, y1, 0)], [n, n, n, n], [0, y0, z0, y0, z1, y1, 0, y1], c); } }
  }
  // the wall with its openings; hole = { u0, u1, y0, y1, rise, d }
  holes(mat, u0, u1, y0, y1, holes, c) {
    if (this.k.lite) { this.rect(mat, u0, u1, y0, y1, 0, c); return; }
    const ys = [...new Set([y0, y1, ...holes.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
    for (let i = 1; i < ys.length; i++) { const m = (ys[i] + ys[i - 1]) / 2; let u = u0; for (const h of holes.filter((q) => q.y0 < m && q.y1 > m).sort((a, b) => a.u0 - b.u0)) { this.rect(mat, u, h.u0, ys[i - 1], ys[i], 0, c); u = h.u1; } this.rect(mat, u, u1, ys[i - 1], ys[i], 0, c); }
    for (const h of holes) {
      const d = h.d ?? 0.28, dark = c.clone().multiplyScalar(0.86), spring = h.rise ? h.y1 - h.rise : h.y1; this.side(mat, h.u0, h.y0, spring, -d, 0, 1, dark); this.side(mat, h.u1, h.y0, spring, -d, 0, -1, dark); this.flat(mat, h.u0, h.u1, h.y0, -d, 0, 1, dark);
      if (!h.rise) { this.flat(mat, h.u0, h.u1, h.y1, -d, 0, -1, dark); continue; }
      const w = h.u1 - h.u0, um = (h.u0 + h.u1) / 2, f = arcY(w, h.rise, h.y1), n = w > 2 ? 10 : 6, m = TILE[mat] || 1;
      for (let i = 0; i < n; i++) {
        const a = -w / 2 + (w * i) / n, b = a + w / n, ya = f(a), yb = f(b), ua = um + a, ub = um + b, A = this.N(ua), B = this.N(ub);
        this.k.quad(mat, [this.P(ua, ya), this.P(ub, yb), this.P(ub, h.y1), this.P(ua, h.y1)], [A, B, B, A], [ua / m + this.seed, ya / m, ub / m + this.seed, yb / m, ub / m + this.seed, h.y1 / m, ua / m + this.seed, h.y1 / m], c);
        const t = this.T((ua + ub) / 2), l = Math.hypot(b - a, yb - ya), sx = (yb - ya) / l, N = [t[0] * sx, -(b - a) / l, t[2] * sx]; this.k.quad(mat, [this.P(ua, ya, -d), this.P(ub, yb, -d), this.P(ub, yb, 0), this.P(ua, ya, 0)], [N, N, N, N], [ua / m, 0, ub / m, 0, ub / m, d / m, ua / m, d / m], dark);
      }
    }
  }
  // an arched band round an opening
  arch(mat, h, w, z, c) {
    if (this.k.lite) return; const W = h.u1 - h.u0, um = (h.u0 + h.u1) / 2, R = (W * W / 4 + h.rise * h.rise) / (2 * h.rise), cy = h.y1 - R, t0 = Math.asin(Math.min(1, W / 2 / R)), n = 10, q = (t, r) => [um + Math.sin(t) * r, cy + Math.cos(t) * r];
    for (let i = 0; i < n; i++) { const a = -t0 + (2 * t0 * i) / n, b = a + (2 * t0) / n, [A, B, C, D] = [q(a, R), q(b, R), q(b, R + w), q(a, R + w)], N = this.N(um); this.k.quad(mat, [A, B, C, D].map(([u, y]) => this.P(u, y, z)), [N, N, N, N], [A, B, C, D].flatMap(([u, y]) => [u / 3, y / 3]), c); const t = this.T(um), m = (a + b) / 2, M = [t[0] * Math.sin(m), Math.cos(m), t[2] * Math.sin(m)]; this.k.quad(mat, [this.P(...D, 0), this.P(...C, 0), this.P(...C, z), this.P(...D, z)], [M, M, M, M], [0, 0, 1, 0, 1, 0.1, 0, 0.1], c); }
  }
  // glass, frame and shutters of an opening. o: frame, shutter (colour), leaves: 'out' | 'closed' | null, lit, seed
  window(h, o = {}) {
    const { u0, u1, y0, y1 } = h, w = u1 - u0, d = h.d ?? 0.28, r = (i) => rand((o.seed || 0) * 131 + Math.round(u0 * 37 + y0 * 91) + i * 17);
    if (this.k.lite) { this.rect(o.leaves === 'closed' ? 'slats' : 'vertex', u0, u1, y0, y1 - (h.rise || 0) * 0.3, 0.03, o.leaves === 'closed' ? o.shutter : GLASS); return; }
    if (o.leaves === 'closed') this.rect('slats', u0, u1, y0, y1, -d * 0.5, o.shutter);
    else {
      const cell = r(1) < (o.lit ?? 0.12) ? ROOM.cols + 1 + Math.floor(r(2) * 3) : Math.floor(r(3) * 5), cx = cell % ROOM.cols, cy = 1 - Math.floor(cell / ROOM.cols), e = 0.004, z = -d + 0.05, t = 0.07, f = o.frame, m = (u0 + u1) / 2, yt = y0 + (y1 - y0) * 0.74;
      this.image('room', u0, u1, y0, y1, -d, [cx / 4 + e, cy / 2 + e, (cx + 1) / 4 - e, (cy + 1) / 2 - e]);
      this.rect('vertex', u0, u0 + t, y0, y1, z, f); this.rect('vertex', u1 - t, u1, y0, y1, z, f); this.rect('vertex', u0, u1, y1 - t, y1, z, f); this.rect('vertex', u0, u1, y0, y0 + t * 1.6, z, f); this.rect('vertex', m - 0.05, m + 0.05, y0, y1, z + 0.01, f); this.rect('vertex', u0, u1, yt, yt + 0.07, z + 0.01, f); if (w > 1.9) for (const q of [0.25, 0.75]) this.rect('vertex', u0 + w * q - 0.03, u0 + w * q + 0.03, y0, y1, z, f);
    }
    if (o.leaves === 'out') { const lw = Math.min(0.62, w * (o.leaf || 0.34)), top = y1 - (h.rise || 0) * 0.8; for (const [a, b] of [[u0 - lw, u0 - 0.02], [u1 + 0.02, u1 + lw]]) this.box('slats', a, b, y0 + 0.05, top, 0.02, 0.08, o.shutter); }
  }
  // iron rail in front of the wall, with its returns
  rail(u0, u1, y, z, h, c, ends = true) {
    if (this.k.lite) return; const n = Math.max(1, Math.round((u1 - u0) / 1.1)), top = c;
    this.image('rail', u0, u1, y, y + h, z, [0, 0, n, 1]); this.box('vertex', u0 - 0.02, u1 + 0.02, y + h - 0.02, y + h + 0.03, z - 0.025, z + 0.025, top);
    if (ends && !this.round) for (const u of [u0, u1]) { const t = this.T(u); this.k.quad('rail', [this.P(u, y, 0), this.P(u, y, z), this.P(u, y + h, z), this.P(u, y + h, 0)], [t, t, t, t], [0, 0, Math.max(0.3, z), 0, Math.max(0.3, z), 1, 0, 1], WHITE); }
  }
  balcony(u0, u1, y, z, c, iron, o = {}) {
    this.profile('trim', u0, u1, [[0, y - 0.24], [z * 0.55, y - 0.2], [z - 0.05, y - 0.12], [z, y - 0.1], [z, y], [0, y]], c); this.rail(u0 + 0.05, u1 - 0.05, y, z - 0.06, o.h || 0.95, iron);
    if (o.brackets && !this.k.lite) { const n = Math.max(1, Math.round((u1 - u0) / o.brackets)); for (let i = 0; i <= n; i++) { const u = u0 + 0.12 + ((u1 - u0 - 0.24) * i) / n; this.box(o.iron ? 'vertex' : 'trim', u - 0.05, u + 0.05, y - 0.75, y - 0.2, 0, z * 0.35, o.iron ? iron : c); this.box(o.iron ? 'vertex' : 'trim', u - 0.05, u + 0.05, y - 0.42, y - 0.2, 0, z * 0.75, o.iron ? iron : c); } }
  }
  // stone balustrade: turned balusters are drawn, rails and piers are solid
  balustrade(u0, u1, y, z, h, c, o = {}) {
    const L = u1 - u0, n = Math.max(1, Math.round(L / (o.step || 1.15))), b = 0.16, t = 0.14; this.box('trim', u0, u1, y, y + b, z - 0.24, z, c); this.box('trim', u0, u1, y + h - t, y + h, z - 0.27, z + 0.04, c);
    if (this.k.lite) this.rect('trim', u0, u1, y + b, y + h - t, z - 0.12, c.clone().multiplyScalar(0.7)); else for (let i = 0; i < n; i++) this.image('lm', u0 + (L * i) / n, u0 + (L * (i + 1)) / n, y + b, y + h - t, z - 0.1, inset(CELL.balusters), c);
    const piers = o.piers === undefined ? Math.max(1, Math.round(L / 3.4)) : o.piers; for (let i = 0; i <= piers && piers > 0; i++) { const u = u0 + 0.16 + ((L - 0.32) * i) / piers; this.box('trim', u - 0.2, u + 0.2, y, y + h + 0.05, z - 0.32, z + 0.05, c); }
  }
  pilaster(u, w, y0, y1, z, c) {
    if (this.k.lite) return; this.box('trim', u - w / 2, u + w / 2, y0, y1, 0, z, c); this.box('trim', u - w / 2 - 0.05, u + w / 2 + 0.05, y0, y0 + 0.35, 0, z + 0.05, c);
    this.box('trim', u - w / 2 - 0.05, u + w / 2 + 0.05, y1 - 0.42, y1 - 0.32, 0, z + 0.04, c); this.box('trim', u - w / 2 - 0.09, u + w / 2 + 0.09, y1 - 0.14, y1, 0, z + 0.09, c); this.image('lm', u - w / 2 - 0.05, u + w / 2 + 0.05, y1 - 0.34, y1 - 0.12, z + 0.06, inset(CELL.swag), c);
  }
  console(u, w, y0, y1, z, c) { if (this.k.lite) return; const h = y1 - y0; this.box('trim', u - w / 2, u + w / 2, y0, y1, 0, z * 0.35, c); this.box('trim', u - w / 2, u + w / 2, y0 + h * 0.35, y1, 0, z * 0.68, c); this.box('trim', u - w / 2, u + w / 2, y0 + h * 0.65, y1, 0, z, c); }
  art(cell, u, y, w, h, z, c = WHITE) { if (this.k.lite && w < 1.6) return; this.image('lm', u - w / 2, u + w / 2, y - h / 2, y + h / 2, z, inset(CELL[cell]), c); }
}
