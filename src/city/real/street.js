// The photoreal street: every facade is geometry (recessed windows, sills, shutters, balconies with iron rails, cornices,
// shop fronts), built from the OSM outlines, heights and styles of city.json.
import * as THREE from 'three';
import { rand, pairs, orient } from '../geo.js';
import { ROOM, SHOP, SIGNS } from './textures.js';

// Collects quads of one material into one geometry (position, normal, uv, colour, indexed)
export class Quads {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; }
  // a, b, c, d around the quad; the winding is turned to face the normal n
  quad(a, b, c, d, n, uv, col, col2 = col) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    if ((e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0) { [a, b, c, d] = [b, a, d, c]; uv = [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]; }
    const k = this.p.length / 3;
    this.p.push(...a, ...b, ...c, ...d); this.n.push(...n, ...n, ...n, ...n); this.uv.push(...uv);
    this.c.push(col.r, col.g, col.b, col.r, col.g, col.b, col2.r, col2.g, col2.b, col2.r, col2.g, col2.b);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
    g.computeBoundingSphere(); return g;
  }
}
const WHITE = new THREE.Color(1, 1, 1), hex = (h) => new THREE.Color(h);
const UVM = { plaster: 3, brick: 1.9, stone: 2.4, trim: 3, metal: 1, wood: 1, cloth: 1 };   // metres per tile

// one wall in its own frame: u along, y up, z out of the wall
class Face {
  constructor(sets, a, dir, n, base) { Object.assign(this, { sets, a, dir, n, base }); this.right = dir[0] * n[1] - dir[1] * n[0] > 0; this.nn = [n[0], 0, n[1]]; this.seed = 0; }
  P(u, y, z) { return [this.a[0] + this.dir[0] * u + this.n[0] * z, this.base + y, this.a[1] + this.dir[1] * u + this.n[1] * z]; }
  put(mat, pts, n, uv, col, col2) {   // pts wound for a left-to-right wall; mirrored when u runs the other way
    const q = pts.map((p) => this.P(...p));
    this.sets(mat).quad(q[0], q[1], q[2], q[3], n, uv, col, col2);
  }
  // front-facing rectangle at depth z
  wall(mat, u0, u1, y0, y1, z, col, col2) {
    if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return;
    const m = UVM[mat] || 1, s = this.seed;
    this.put(mat, [[u0, y0, z], [u1, y0, z], [u1, y1, z], [u0, y1, z]], this.nn, [u0 / m + s, y0 / m, u1 / m + s, y0 / m, u1 / m + s, y1 / m, u0 / m + s, y1 / m], col, col2);
  }
  image(mat, u0, u1, y0, y1, z, r, col = WHITE) {   // r = [s0, t0, s1, t1] in the atlas; text must read left to right from outside
    const f = this.right ? [r[0], r[1], r[2], r[1], r[2], r[3], r[0], r[3]] : [r[2], r[1], r[0], r[1], r[0], r[3], r[2], r[3]];
    this.put(mat, [[u0, y0, z], [u1, y0, z], [u1, y1, z], [u0, y1, z]], this.nn, f, col);
  }
  side(mat, u, y0, y1, z0, z1, sgn, col) { const m = UVM[mat] || 1; this.put(mat, [[u, y0, z0], [u, y0, z1], [u, y1, z1], [u, y1, z0]], [this.dir[0] * sgn, 0, this.dir[1] * sgn], [z0 / m, y0 / m, z1 / m, y0 / m, z1 / m, y1 / m, z0 / m, y1 / m], col); }
  flat(mat, u0, u1, y, z0, z1, sgn, col) { const m = UVM[mat] || 1; this.put(mat, [[u0, y, z0], [u1, y, z0], [u1, y, z1], [u0, y, z1]], [0, sgn, 0], [u0 / m, z0 / m, u1 / m, z0 / m, u1 / m, z1 / m, u0 / m, z1 / m], col); }
  box(mat, u0, u1, y0, y1, z0, z1, col) { this.wall(mat, u0, u1, y0, y1, z1, col); this.side(mat, u0, y0, y1, z0, z1, -1, col); this.side(mat, u1, y0, y1, z0, z1, 1, col); this.flat(mat, u0, u1, y1, z0, z1, 1, col); this.flat(mat, u0, u1, y0, z0, z1, -1, col); }
  // a hole in the wall: the reveal around it (depth d)
  reveal(mat, u0, u1, y0, y1, d, col) { this.side(mat, u0, y0, y1, -d, 0, 1, col); this.side(mat, u1, y0, y1, -d, 0, -1, col); this.flat(mat, u0, u1, y1, -d, 0, -1, col); this.flat(mat, u0, u1, y0, -d, 0, 1, col); }
}

const PALETTE = ['#eadfc9', '#e6cfa6', '#d9b48a', '#ece6da', '#d8c4a4', '#dfae8c', '#e9d9b8', '#cfc6b8', '#e8c9a8', '#dcd3c0'].map(hex);
const SHUTTERS = ['#6a4a31', '#7b5a3c', '#e8e2d6', '#4d5a49', '#8a7a66', '#d9d2c4'].map(hex);
const AWNING = ['#3f6b4e', '#b8703c', '#d8c9a4', '#7c2f2a'].map(hex);
const IRON = hex('#1d1f21'), TRIM = hex('#f1ebdd'), FRAME = hex('#e9e5dc'), DARK = hex('#2a2623'), ALU = hex('#8b8d8e');

function windowUnit(F, u0, u1, y0, y1, o) {
  const d = 0.24, r = o.r, lit = r(1) < o.lit, cell = lit ? ROOM.cols + 1 + Math.floor(r(2) * 3) : Math.floor(r(3) * 5), fr = o.frame;
  F.reveal(o.wallMat, u0, u1, y0, y1, d, o.shade);
  const cx = cell % ROOM.cols, cy = 1 - Math.floor(cell / ROOM.cols), e = 0.004;
  F.image('room', u0, u1, y0, y1, -d, [cx / 4 + e, cy / 2 + e, (cx + 1) / 4 - e, (cy + 1) / 2 - e]);
  const t = 0.065, z = -d + 0.05;
  F.box('trim', u0, u0 + t, y0, y1, -d, z, fr); F.box('trim', u1 - t, u1, y0, y1, -d, z, fr);
  F.box('trim', u0, u1, y1 - t, y1, -d, z, fr); F.box('trim', u0, u1, y0, y0 + t, -d, z, fr);
  const m = (u0 + u1) / 2; F.box('trim', m - 0.045, m + 0.045, y0, y1, -d, z + 0.01, fr);
  if (o.muntins) for (const q of [0.36, 0.7]) F.wall('trim', u0, u1, y0 + (y1 - y0) * q, y0 + (y1 - y0) * q + 0.035, z, fr);
  if (o.blind > 0) {   // persiana: a roller blind of thin slats
    const yb = y1 - (y1 - y0) * o.blind, zz = -d + 0.1;
    F.wall('slats', u0, u1, yb, y1, zz, o.shutter); F.box('trim', u0, u1, yb - 0.05, yb, -d + 0.05, zz + 0.02, o.shutter);
  }
}
function balcony(F, u0, u1, y, depth, o) {
  const t = 0.16, h = 1.02;
  F.box('trim', u0, u1, y - t, y, 0, depth, o.trim); F.box('trim', u0 - 0.03, u1 + 0.03, y - 0.05, y, 0, depth + 0.04, o.trim);
  if (o.solid) { F.box(o.wallMat, u0, u1, y, y + 0.92, depth - 0.1, depth, o.wall); F.box(o.wallMat, u0, u0 + 0.1, y, y + 0.92, 0, depth, o.wall); F.box(o.wallMat, u1 - 0.1, u1, y, y + 0.92, 0, depth, o.wall); F.box('metal', u0, u1, y + 1.0, y + 1.05, depth - 0.08, depth - 0.02, IRON); return; }
  const z = depth - 0.05;
  F.image('rail', u0 + 0.04, u1 - 0.04, y + 0.04, y + h, z, [0, 0, Math.max(1, Math.round(u1 - u0)), 1]);
  for (const u of [u0 + 0.04, u1 - 0.04]) F.put('rail', [[u, y + 0.04, 0], [u, y + 0.04, z], [u, y + h, z], [u, y + h, 0]], [F.dir[0], 0, F.dir[1]], [0, 0, 1, 0, 1, 1, 0, 1], WHITE);
  F.box('metal', u0 + 0.02, u1 - 0.02, y + h, y + h + 0.045, z - 0.03, z + 0.03, IRON);
  if (o.brackets) for (const u of [u0 + 0.22, u1 - 0.36]) { F.box('trim', u, u + 0.14, y - 0.42, y - t, 0, depth * 0.45, o.trim); F.box('trim', u, u + 0.14, y - 0.28, y - t, 0, depth * 0.75, o.trim); }
}
function groundFloor(F, u0, u1, gH, o) {
  const pier = 0.32, a = u0 + pier, b = u1 - pier, top = gH - 0.95, sm = 'stone', d = 0.38, r = o.r;
  F.wall(sm, u0, a, 0, gH, 0.05, o.stone); F.wall(sm, b, u1, 0, gH, 0.05, o.stone); F.wall(sm, a, b, top, gH, 0.05, o.stone);
  F.reveal(sm, a, b, 0, top, d, o.stone);
  if (o.door) {
    F.wall('wood', a, b, 0, top, -d, DARK); const m = (a + b) / 2;
    for (const [p, q] of [[a + 0.12, m - 0.06], [m + 0.06, b - 0.12]]) { F.box('wood', p, q, 0.1, 2.35, -d, -d + 0.07, hex('#4a2f1d')); F.box('wood', p + 0.14, q - 0.14, 0.3, 1.0, -d, -d + 0.1, hex('#5a3a24')); F.box('metal', p + 0.14, q - 0.14, 1.2, 2.2, -d, -d + 0.09, IRON); }
    F.image('room', a + 0.1, b - 0.1, 2.45, top - 0.08, -d + 0.02, [0.255, 0.3, 0.495, 0.49]); return;
  }
  const cell = Math.floor(r(11) * 8), cx = cell % SHOP.cols, cy = 1 - Math.floor(cell / SHOP.cols), e = 0.003;
  F.image('shop', a, b, 0.42, top, -d, [cx / 4 + e, cy / 2 + 0.05, (cx + 1) / 4 - e, (cy + 1) / 2 - e]);
  F.box('metal', a, b, 0, 0.42, -d, -d + 0.08, DARK);
  for (const u of [a, (a * 2 + b) / 3, (a + b * 2) / 3, b - 0.06]) F.box('metal', u, u + 0.06, 0, top, -d, -d + 0.07, DARK);
  F.box('metal', a, b, 2.35, 2.42, -d, -d + 0.06, DARK);
  const s = Math.floor(r(12) * SIGNS.length);
  F.box('metal', a - 0.1, b + 0.1, top + 0.1, top + 0.66, 0.05, 0.14, DARK);
  F.image('sign', a - 0.08, b + 0.08, top + 0.12, top + 0.64, 0.146, [0.08, 1 - (s + 1) / 8 + 0.01, 0.92, 1 - s / 8 - 0.01]);
  if (r(13) < 0.38) {   // a cloth awning
    const c = AWNING[Math.floor(r(14) * AWNING.length)], y1 = top + 0.06, y0 = top - 0.55, z1 = 1.35, n = [F.n[0] * 0.45, 0.89, F.n[1] * 0.45];
    F.put('cloth', [[a - 0.1, y0, z1], [b + 0.1, y0, z1], [b + 0.1, y1, 0.08], [a - 0.1, y1, 0.08]], n, [0, 0, 3, 0, 3, 1, 0, 1], c);
    F.wall('cloth', a - 0.1, b + 0.1, y0 - 0.2, y0, z1, c);
  }
}

// one building; near(x, z) -> true where the wall is seen from the street
export function buildingFacades(sets, b, idx, styleName, base, near, stats) {
  const ring = pairs(b.p), sgn = orient(ring) > 0 ? 1 : -1, R = (k) => rand(idx * 977 + k * 131);
  const classic = styleName === 'classic' || styleName === 'old' || styleName === 'civic', tower = styleName === 'tower' || styleName === 'office';
  const wallMat = !classic && !tower && R(1) < 0.16 ? 'brick' : 'plaster';
  const wall = wallMat === 'brick' ? WHITE.clone().multiplyScalar(0.85 + R(2) * 0.3) : PALETTE[Math.floor(R(2) * PALETTE.length)].clone();
  const trim = TRIM.clone().multiplyScalar(0.9 + R(3) * 0.1), shutter = SHUTTERS[Math.floor(R(4) * SHUTTERS.length)], stone = WHITE.clone().multiplyScalar(0.78 + R(5) * 0.3);
  const shade = wall.clone().multiplyScalar(0.8), gH = 4.3, H = Math.max(b.h, 7), top = H - 1.0, floors = Math.max(1, Math.round((top - gH) / 3.05)), fH = (top - gH) / floors;
  const awn = AWNING[Math.floor(R(8) * AWNING.length)];
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % ring.length], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.05) return;
    const dir = [dx / L, dz / L], n = [sgn * dir[1], -sgn * dir[0]], F = new Face(sets, a, dir, n, base); F.seed = R(20 + i);
    const mid = [(a[0] + c[0]) / 2 + n[0], (a[1] + c[1]) / 2 + n[1]], shared = (b.e.charCodeAt(i) - 48) & 1;
    F.wall('stone', 0, L, -6, 0, 0.05, stone);
    if (shared || L < 2 || !near(mid[0], mid[1], n)) { F.wall(wallMat, 0, L, 0, H, 0, wall); if (!shared) F.box('trim', 0, L, H - 0.14, H + 0.02, -0.25, 0.08, trim); return; }
    const bays = Math.max(1, Math.round(L / 3.35)), w = L / bays; stats.facades++;
    // cornice / parapet
    F.wall(wallMat, 0, L, top, H, 0, wall);
    if (classic) { F.box('trim', -0.1, L + 0.1, top - 0.1, top + 0.12, 0, 0.32, trim); F.box('trim', -0.2, L + 0.2, top + 0.12, top + 0.28, 0, 0.55, trim); for (let u = 0.2; u < L - 0.2; u += 0.62) F.box('trim', u, u + 0.2, top - 0.02, top + 0.12, 0.3, 0.48, trim); }
    else F.box('trim', -0.05, L + 0.05, top - 0.12, top + 0.08, 0, 0.22, trim);
    F.box('trim', -0.03, L + 0.03, H - 0.12, H + 0.03, -0.3, 0.1, trim);
    F.box('trim', -0.05, L + 0.05, gH - 0.1, gH + 0.12, 0, 0.2, trim);
    for (let k = 0; k < bays; k++) {
      const u0 = k * w, u1 = u0 + w, um = u0 + w / 2, rr = (f) => (q) => rand(idx * 7919 + i * 389 + k * 53 + f * 17 + q * 1031);
      groundFloor(F, u0, u1, gH, { r: rr(-1), stone, door: k === Math.floor(R(30 + i) * bays) });
      const balBay = classic ? true : tower ? false : (k + Math.floor(R(6) * 2)) % 2 === 0 || R(7) < 0.35;
      for (let f = 0; f < floors; f++) {
        const r = rr(f), y = gH + f * fH; stats.windows++;
        let ow, y0, y1;
        if (classic) { ow = 1.2; y0 = y + 0.06; y1 = y + Math.min(2.5, fH - 0.45); }
        else if (tower) { ow = Math.min(w - 0.4, 2.7); y0 = y + 0.75; y1 = y + fH - 0.35; }
        else if (balBay) { ow = 2.1; y0 = y + 0.05; y1 = y + 2.3; } else { ow = 1.5; y0 = y + 0.95; y1 = y + 2.3; }
        const a0 = um - ow / 2, a1 = um + ow / 2;
        F.wall(wallMat, u0, a0, y, y + fH, 0, wall); F.wall(wallMat, a1, u1, y, y + fH, 0, wall); F.wall(wallMat, a0, a1, y, y0, 0, wall); F.wall(wallMat, a0, a1, y1, y + fH, 0, wall);
        const frame = tower ? ALU : classic ? (R(9) < 0.5 ? FRAME : shutter) : R(9) < 0.6 ? FRAME : hex('#5a4030');
        windowUnit(F, a0, a1, y0, y1, { r, lit: 0.3, wallMat, shade, frame, muntins: classic, shutter, blind: classic ? (r(4) < 0.25 ? 0.5 + r(5) * 0.5 : 0) : r(4) < 0.7 ? r(5) * 0.75 : 0 });
        if (classic) {
          const m = 0.17; F.box('trim', a0 - m, a0, y0, y1, 0, 0.07, trim); F.box('trim', a1, a1 + m, y0, y1, 0, 0.07, trim); F.box('trim', a0 - m, a1 + m, y1, y1 + 0.18, 0, 0.09, trim); F.box('trim', a0 - m - 0.08, a1 + m + 0.08, y1 + 0.18, y1 + 0.27, 0, 0.2, trim);
          if (r(6) < 0.7) for (const [p, q] of [[a0 - 0.56, a0 - 0.02], [a1 + 0.02, a1 + 0.56]]) F.box('slats', p, q, y0 + 0.04, y1, 0.05, 0.11, shutter);
          balcony(F, um - 1.15, um + 1.15, y, f === 0 ? 0.85 : 0.65, { trim, wall, wallMat, brackets: true });
        } else if (tower) { F.box('trim', u0, u1, y - 0.1, y + 0.1, 0, 0.1, trim); }
        else if (balBay) {
          balcony(F, um - Math.min(1.5, w / 2 - 0.08), um + Math.min(1.5, w / 2 - 0.08), y, 1.05, { trim, wall, wallMat, solid: R(10) < 0.35 });
          if (r(7) < 0.3) { const q = [F.n[0] * 0.5, 0.86, F.n[1] * 0.5]; F.put('cloth', [[a0 - 0.2, y1 - 0.45, 1.1], [a1 + 0.2, y1 - 0.45, 1.1], [a1 + 0.2, y1 + 0.2, 0.05], [a0 - 0.2, y1 + 0.2, 0.05]], q, [0, 0, 2.5, 0, 2.5, 1, 0, 1], awn); F.wall('cloth', a0 - 0.2, a1 + 0.2, y1 - 0.65, y1 - 0.45, 1.1, awn); }
        } else {
          F.box('trim', a0 - 0.08, a1 + 0.08, y0 - 0.09, y0, 0, 0.13, trim);
          if (r(8) < 0.16) { F.box('trim', a1 + 0.12, a1 + 0.86, y + 0.35, y + 0.95, 0.06, 0.4, hex('#d9d7d0')); F.wall('slats', a1 + 0.18, a1 + 0.66, y + 0.4, y + 0.9, 0.405, hex('#77797a')); }
        }
      }
    }
  });
  // roof
  const roof = sets('plaster'), faces = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []), k = roof.p.length / 3, rc = hex('#b08a70');
  for (const [x, z] of ring) { roof.p.push(x, base + H - 0.3, z); roof.n.push(0, 1, 0); roof.uv.push(x / 3, z / 3); roof.c.push(rc.r, rc.g, rc.b); }
  for (const f of faces) { const [p, q, s] = f.map((j) => ring[j]); const up = (q[1] - p[1]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[1] - p[1]) > 0; roof.i.push(k + f[0], k + f[up ? 1 : 2], k + f[up ? 2 : 1]); }
}

// ---------- the street itself ----------
export class Axis {   // a polyline resampled every metre, with a smooth normal
  constructor(pts) {
    const p = []; let s = 0;
    for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az); for (; s < L; s += 1) p.push([ax + (bx - ax) * s / L, az + (bz - az) * s / L]); s -= L; }
    this.p = p.map((_, i) => { let x = 0, z = 0, n = 0; for (let k = -6; k <= 6; k++) { const q = p[i + k]; if (q && p[i - k]) { x += q[0]; z += q[1]; n++; } } return [x / n, z / n]; });
    this.n = this.p.map((_, i) => { const a = this.p[Math.max(0, i - 3)], b = this.p[Math.min(p.length - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    this.length = p.length;
  }
  at(s, t) { const i = Math.max(0, Math.min(this.length - 1, Math.round(s))); return [this.p[i][0] + this.n[i][0] * t, this.p[i][1] + this.n[i][1] * t]; }
  near(x, z) { let d = 1e9, s = 0; for (let i = 0; i < this.length; i++) { const q = (this.p[i][0] - x) ** 2 + (this.p[i][1] - z) ** 2; if (q < d) { d = q; s = i; } } return { d: Math.sqrt(d), s }; }
}
// level the 5 m height grid across the street, so pavements do not wave (before the city is built: the physics reads the same grid)
export function levelTerrain(terrain, axis, half = 17, blend = 12) {
  const raw = axis.p.map(([x, z]) => terrain.height(x, z)), y = raw.map((_, i) => { let v = 0, n = 0; for (let k = -14; k <= 14; k++) if (raw[i + k] !== undefined) { v += raw[i + k]; n++; } return v / n; });
  for (let j = 0; j < terrain.rows; j++) for (let i = 0; i < terrain.cols; i++) {
    const x = terrain.x0 + i * terrain.dx, z = terrain.z0 + j * terrain.dz;
    if (x < 120 || x > 320 || z < -70 || z > 285) continue;
    const q = axis.near(x, z); if (q.d > half + blend) continue;
    const k = q.d <= half ? 1 : 1 - (q.d - half) / blend, h = terrain.at(i, j); terrain.set(i, j, h + (y[q.s] - h) * k * k * (3 - 2 * k));
  }
}
export const ROAD_HALF = 4.7, KERB = 0.13, WALK = 15;
export function buildStreet(sets, axis, H, crossings) {
  const grey = WHITE, kerbCol = hex('#c9c2b4'), up = [0, 1, 0];
  const put = (S, s, t0, t1, lift, m, col) => {
    const c = [axis.at(s, t0), axis.at(s, t1), axis.at(s + 1, t1), axis.at(s + 1, t0)], v = c.map(([x, z]) => [x, H(x, z) + lift, z]), uv = [t0, s, t1, s, t1, s + 1, t0, s + 1].map((q) => q / m);
    sets(S).quad(v[0], v[3], v[2], v[1], up, [uv[0], uv[1], uv[6], uv[7], uv[4], uv[5], uv[2], uv[3]], col);
  };
  const open = [1, -1].map((side) => Array.from({ length: axis.length }, (_, s) => { const [x, z] = axis.at(s, side * (ROAD_HALF + 3.5)); return crossings.some((r) => r.dist(x, z) < r.half + 0.4); }));
  for (let s = 0; s < axis.length - 1; s++) {
    for (let k = 0; k < 4; k++) put('asphalt', s, -ROAD_HALF + k * ROAD_HALF / 2, -ROAD_HALF + (k + 1) * ROAD_HALF / 2, 0.08, 3, grey);
    [1, -1].forEach((side, si) => {
      const o = open[si][s], lo = ROAD_HALF, cols = [lo + 0.22, lo + 3, lo + 6, lo + 9, WALK];
      for (let k = 0; k < cols.length - 1; k++) { const a = side * cols[k], b = side * cols[k + 1]; put(o ? 'asphalt' : 'paving', s, Math.min(a, b), Math.max(a, b), o ? 0.08 : 0.08 + KERB, o ? 3 : 2.4, grey); }
      const a = side * lo, b = side * (lo + 0.22); put(o ? 'asphalt' : 'stone', s, Math.min(a, b), Math.max(a, b), o ? 0.08 : 0.085 + KERB, 2.4, o ? grey : kerbCol);
      if (!o) { const p = axis.at(s, a), q = axis.at(s + 1, a), n = axis.n[s], N = [-n[0] * side, 0, -n[1] * side], y0 = H(...p) + 0.05, y1 = H(...q) + 0.05, V = [[p[0], y0, p[1]], [q[0], y1, q[1]], [q[0], y1 + KERB + 0.035, q[1]], [p[0], y0 + KERB + 0.035, p[1]]]; sets('stone').quad(...(side > 0 ? [V[0], V[1], V[2], V[3]] : [V[1], V[0], V[3], V[2]]), N, [0, 0, 0.4, 0, 0.4, 0.06, 0, 0.06], kerbCol); }
      if (o !== open[si][s + 1]) {   // the end of a pavement at a side street
        const t = [side * lo, side * WALK], p = axis.at(s + 1, t[0]), q = axis.at(s + 1, t[1]), i = Math.min(axis.length - 1, s + 1), f = [axis.n[i][1], 0, -axis.n[i][0]], g = o ? -1 : 1, V = [[p[0], H(...p) + 0.05, p[1]], [q[0], H(...q) + 0.05, q[1]], [q[0], H(...q) + 0.08 + KERB, q[1]], [p[0], H(...p) + 0.08 + KERB, p[1]]];
        sets('stone2').quad(...V, [f[0] * g, 0, f[2] * g], [0, 0, 4, 0, 4, 0.06, 0, 0.06], kerbCol);
      }
    });
  }
  // paint: a double centre line, the edge of the bus lane, zebras at the side streets, BUS
  const strip = (mat, s0, s1, t0, t1, uv = null) => { for (let s = s0; s < s1 - 1e-6; s += 1) { const e = Math.min(s1, s + 1), L = (q, t) => { const a = axis.at(Math.floor(q), t), b = axis.at(Math.floor(q) + 1, t), f = q % 1, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; return [x, H(x, z) + 0.095, z]; }; const v0 = (s - s0) / (s1 - s0), v1 = (e - s0) / (s1 - s0); sets(mat).quad(L(s, t0), L(e, t0), L(e, t1), L(s, t1), up, uv ? [0, v0, 0, v1, 1, v1, 1, v0] : [t0, s / 2, t0, e / 2, t1, e / 2, t1, s / 2], WHITE); } };
  const n = axis.length - 2, zebra = [];
  for (let s = 2; s < n; s++) if (open[0][s] !== open[0][s - 1] || open[1][s] !== open[1][s - 1]) { const at = (open[0][s] || open[1][s]) ? s - 5 : s + 1; if (at > 2 && at < n - 5 && !zebra.some((q) => Math.abs(q - at) < 14)) zebra.push(at); }
  const free = (s) => !open[0][Math.min(n, Math.floor(s))] && !open[1][Math.min(n, Math.floor(s))] && !zebra.some((q) => s > q - 2 && s < q + 5.5);
  for (let s = 1; s < n; s++) if (free(s)) { strip('paint', s, s + 1, -0.86, -0.74); strip('paint', s, s + 1, -0.6, -0.48); if (s % 7 < 3) strip('paint', s, s + 1, 1.95, 2.07); }
  for (const z of zebra) for (let t = -ROAD_HALF + 0.3; t < ROAD_HALF - 0.4; t += 1) strip('paint', z, z + 3.6, t, t + 0.5);
  for (let s = 26; s < n - 6; s += 55) if (free(s) && free(s + 4)) strip('bus', s, s + 4, 2.4, 4.3, true);
  return { open, zebra, free };
}
