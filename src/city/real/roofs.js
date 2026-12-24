// What a city shows from above: parapets, stair huts, air conditioners, water tanks, aerials, solar panels, plant pots on the flat roofs;
// real slopes with a ridge on the tiled ones. Everything is instanced boxes in square cells, shown only to an eye above the street.
import * as THREE from 'three';
import { pairs, rand, orient } from '../geo.js';
import { ihash } from './wide.js';

const CELL = 170, hex = (h, k = 1) => new THREE.Color(h).multiplyScalar(k);
export const tiled = (b, i) => { const s = b.s || 0; return s === 2 || (s === 1 && ihash(i, 9, 9) < 0.5); };
const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const edgeDist = (r, x, z) => { let m = 1e9; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[j], dx = r[i][0] - a, dz = r[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a - dx * t, z - b - dz * t)); } return m; };
// the ring without points on a straight line
const simple = (r) => r.filter((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], ux = p[0] - a[0], uz = p[1] - a[1], vx = b[0] - p[0], vz = b[1] - p[1]; return Math.abs(ux * vz - uz * vx) > 0.12 * Math.hypot(ux, uz) * Math.hypot(vx, vz); });

export function buildRoofs({ city, omit, street, mats, roofTex, low, H }) {
  const group = new THREE.Group(); group.name = 'real roofs'; const cells = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  const box = (x, y, z, w, h, d, turn, c, tilt = 0) => { const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push([new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(tilt, turn, 0, 'YXZ')), S.set(w, h, d)), c]); };
  const WALL = ['#d9cdb8', '#cfc4b2', '#c7b299', '#e2dacb', '#bfa88c'].map((h) => hex(h)), METAL = hex('#b9bcbc'), DARK = hex('#3c3f42'), TANK = [hex('#d8d6cf'), hex('#5d6f7a'), hex('#2e3134')], PANEL = hex('#16233d'), GREEN = [hex('#3f5a26'), hex('#566f2f')], CLAY = hex('#a85c36'), RED = hex('#b04a30');
  const v = [], n = [], uv = [], col = [], tri = (a, b, c, k) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (N[1] < 0) { N = N.map((q) => -q); [b, c] = [c, b]; } const l = Math.hypot(...N) || 1; for (const p of [a, b, c]) { v.push(...p); n.push(N[0] / l, N[1] / l, N[2] / l); uv.push(p[0] / 3.2, p[2] / 3.2); col.push(...k); } };
  let slopes = 0;
  city.buildings.forEach((b, i) => {
    if (omit.has(b.id)) return; const ring = pairs(b.p), R = (k) => rand(i * 53 + k * 7.31), y = (b.y || 0) + b.h - (street.has(b.id) ? 0.3 : 0), wall = WALL[i % 5]; let area = 0; ring.forEach((p, k) => { const q = ring[(k + 1) % ring.length]; area += p[0] * q[1] - q[0] * p[1]; }); area = Math.abs(area) / 2; if (area < 25) return;
    // ---- tiled: a four-sided house gets two slopes and two hips
    const q = simple(ring), slopeOk = tiled(b, i) && !street.has(b.id) && !b.holes && q.length === 4;
    if (slopeOk) {
      const len = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]), r = len(q[0], q[1]) + len(q[2], q[3]) > len(q[1], q[2]) + len(q[3], q[0]) ? q : [q[1], q[2], q[3], q[0]], w = Math.min(len(r[1], r[2]), len(r[3], r[0])), mid = (a, c, t = 0.5) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], m0 = mid(r[3], r[0]), m1 = mid(r[1], r[2]), L = len(m0, m1);
      if (w > 3 && w < 26 && L > w * 0.6) {
        const top = y + Math.min(3.2, w * 0.2), g = Math.min(0.42, 0.32 * w / L), a = mid(m0, m1, g), c = mid(m1, m0, g), out = 0.35, cx = (m0[0] + m1[0]) / 2, cz = (m0[1] + m1[1]) / 2, far = r.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz) || 1; return [x + (x - cx) / l * out, y + 0.02, z + (z - cz) / l * out]; }), A = [a[0], top, a[1]], C = [c[0], top, c[1]], t = 0.85 + 0.3 * R(1), k = [1.0 * t, 1.45 * t, 1.85 * t];
        tri(far[0], far[1], C, k); tri(far[0], C, A, k); tri(far[1], far[2], C, k); tri(far[2], far[3], A, k); tri(far[2], A, C, k); tri(far[3], far[0], A, k); slopes++;
        if (R(2) < 0.7) { const [x, z] = mid(m0, m1, 0.3 + R(3) * 0.4); box(x, top - 0.7, z, 0.7, 1.5, 0.5, R(4) * 3, wall); }
        return;
      }
    }
    // ---- flat: the parapet
    const s = orient(ring) > 0 ? 1 : -1, ph = tiled(b, i) ? 0.16 : 0.5;
    ring.forEach((a, k) => { const c = ring[(k + 1) % ring.length], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.8) return; const nx = s * dz / l, nz = -s * dx / l; box((a[0] + c[0]) / 2 - nx * 0.12, y - 0.02, (a[1] + c[1]) / 2 - nz * 0.12, l, ph, 0.24, Math.atan2(-dz, dx), wall); });
    // ---- things on it, along the longest wall
    let best = 0, turn = 0; ring.forEach((a, k) => { const c = ring[(k + 1) % ring.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > best) { best = l; turn = Math.atan2(-(c[1] - a[1]), c[0] - a[0]); } });
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const holes = (b.holes || []).map(pairs), used = [];
    const spot = (r, seed) => { for (let t = 0; t < 9; t++) { const x = x0 + (x1 - x0) * R(seed + t * 2), z = z0 + (z1 - z0) * R(seed + t * 2 + 1); if (inRing(ring, x, z) && edgeDist(ring, x, z) > r + 0.4 && holes.every((h) => !inRing(h, x, z) && edgeDist(h, x, z) > r + 0.4) && used.every(([a, c, e]) => Math.hypot(a - x, c - z) > e + r + 0.2)) { used.push([x, z, r]); return [x, z]; } } return null; };
    const at = (p, u, w) => [p[0] + Math.cos(turn) * u + Math.sin(turn) * w, p[1] - Math.sin(turn) * u + Math.cos(turn) * w], tall = b.h > 11;
    if (tall) { const p = spot(2.2, 20); if (p) { box(p[0], y, p[1], 3.6, 2.7, 2.6, turn, wall); box(p[0], y + 2.7, p[1], 3.9, 0.18, 2.9, turn, METAL); const d = at(p, 0.7, 1.32); box(d[0], y, d[1], 0.85, 2, 0.06, turn, DARK); if (R(5) < 0.8) { const a = at(p, -1.2, 0); box(a[0], y + 2.8, a[1], 0.06, 3.2, 0.06, 0, DARK); for (const h of [4.6, 5.2, 5.7]) box(a[0], y + h, a[1], 1.2 - (h - 4.6) * 0.4, 0.05, 0.05, turn + 0.6, METAL); } } }
    const acs = Math.min(5, Math.floor(area / 90 * (0.4 + R(6)))); if (acs) { const p = spot(1.6, 40); if (p) for (let k = 0; k < acs; k++) { const [x, z] = at(p, (k % 3 - 1) * 1.15, Math.floor(k / 3) * 0.95 - 0.4); box(x, y, z, 0.95, 0.75, 0.42, turn, METAL); } }
    if (R(7) < 0.4) { const p = spot(0.8, 60); if (p) { const c = TANK[Math.floor(R(8) * 3)]; box(p[0], y, p[1], 1.2, 0.3, 1.2, turn, DARK); box(p[0], y + 0.3, p[1], 1.1, 1.25, 1.1, turn, c); box(p[0], y + 0.4, p[1], 1.1, 1.05, 1.1, turn + 0.785, c); } }
    if (area > 160 && R(9) < 0.22) { const p = spot(3, 80); if (p) for (let k = 0; k < 3; k++) for (const e of [-1, 1]) { const [x, z] = at(p, e * 1.1, (k - 1) * 1.7); box(x, y + 0.45, z, 2.05, 0.06, 1.1, turn, PANEL, 0.45); } }
    if (R(10) < 0.3) { const p = spot(1.6, 100); if (p) { for (let k = 0; k < 4; k++) { const [x, z] = at(p, k * 0.8 - 1.2, 0); box(x, y, z, 0.45, 0.4, 0.45, turn, CLAY); box(x, y + 0.38, z, 0.6, 0.5 + 0.5 * R(k + 30), 0.6, turn + k, GREEN[k & 1]); } if (R(11) < 0.5) { const [x, z] = at(p, 0, 1.5); box(x, y + 2.2, z, 3, 0.08, 2.2, turn, R(12) < 0.5 ? RED : WALL[3]); for (const [u, w] of [[-1.4, 0.5], [1.4, 0.5], [-1.4, 2.5], [1.4, 2.5]]) { const [px, pz] = at(p, u, w); box(px, y, pz, 0.08, 2.2, 0.08, turn, DARK); } } } }
  });
  // the unit box stands on its base and has no bottom
  const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), idx = [...g.index.array]; idx.splice(18, 6); g.setIndex(idx); const items = []; let boxes = 0;
  for (const [k, l] of cells) { const im = new THREE.InstancedMesh(g, mats.trimBox, l.length); l.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.name = 'wide roofs'; im.matrixAutoUpdate = false; im.receiveShadow = true; im.castShadow = !low; im.visible = false; im.computeBoundingSphere(); group.add(im); boxes += l.length; const [a, c] = k.split(',').map(Number); items.push([im, (a + 0.5) * CELL, (c + 0.5) * CELL]); cells.delete(k); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); hg.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); hg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.computeBoundingSphere(); v.length = n.length = uv.length = col.length = 0;
  const mat = new THREE.MeshLambertMaterial({ map: roofTex, vertexColors: true }), hips = new THREE.Mesh(hg, mat); hips.name = 'wide slopes'; hips.receiveShadow = true; hips.matrixAutoUpdate = false; group.add(hips);
  const D = low ? 260 : 420;
  return { group, update: (eye) => { const up = eye.y - H(eye.x, eye.z); for (const [im, x, z] of items) im.visible = up > 9 && Math.hypot(Math.max(0, Math.abs(eye.x - x) - CELL / 2), Math.max(0, Math.abs(eye.z - z) - CELL / 2)) < D; }, stats: { boxes, slopes } };
}
