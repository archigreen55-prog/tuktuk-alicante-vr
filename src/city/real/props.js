// Street trees, date palms, lamps, benches, café tables and parked cars of the photoreal street (all instanced).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Packed, Store } from './packed.js';
import { rand } from '../geo.js';

const paint = (g, h) => { const c = new THREE.Color(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const merge = (list) => mergeGeometries(list.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); return q; }));
const box = (w, h, d, x, y, z, c, r = null) => { const g = new THREE.BoxGeometry(w, h, d); if (r) g.rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]); return paint(g.translate(x, y, z), c); };
const cyl = (r0, r1, h, x, y, z, c, s = 10) => paint(new THREE.CylinderGeometry(r1, r0, h, s).translate(x, y + h / 2, z), c);
function limb(a, b, r0, r1, c, s = 7) { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), s, 3); g.translate(0, d.length() / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z); return paint(g, c); }

function tree(seed, cards) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), r = (k) => rand(seed * 1000 + k), wood = [limb(V(0, 0, 0), V(0.05, 1.6, 0.03), 0.17, 0.13, '#8a7a68', 9), limb(V(0.05, 1.6, 0.03), V(-0.04, 2.9, 0.08), 0.13, 0.11, '#83735f', 9)];
  const blobs = [];
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + r(i), R = 1.0 + r(i + 20) * 0.9, tip = V(Math.cos(a) * R, 4.4 + r(i + 40) * 1.5, Math.sin(a) * R); wood.push(limb(V(-0.04, 2.7, 0.08), tip, 0.085, 0.03, '#7d6c58', 5)); blobs.push([tip, 1.05 + r(i + 60) * 0.5]); }
  blobs.push([V(0, 5.9, 0), 1.35]);
  const pos = [], nor = [], uv = [], col = [], c0 = V(0, 4.7, 0), m = new THREE.Matrix4(), e = new THREE.Euler();
  blobs.forEach(([c, R], bi) => { for (let i = 0; i < cards; i++) {
    const k = bi * 100 + i, u = r(k + 200) * 2 - 1, a = r(k + 1400) * 6.283, q = Math.sqrt(1 - u * u), rad = R * (0.55 + 0.45 * r(k + 2600)), p = V(c.x + Math.cos(a) * q * rad, c.y + u * rad * 0.8, c.z + Math.sin(a) * q * rad);
    m.makeRotationFromEuler(e.set((r(k + 3800) - 0.5) * 2.4, r(k + 5000) * 6.283, (r(k + 6200) - 0.5) * 1.2)); const s = (cards < 6 ? 1.02 : cards < 20 ? 0.68 : 0.55) + r(k + 7400) * 0.28;
    const n = p.clone().sub(c0).normalize(); n.y += 0.35; n.normalize(); const ao = 0.42 + 0.58 * Math.min(1, Math.max(0, p.distanceTo(c0) / 2.4)) , tint = ao * (0.85 + 0.3 * r(k + 8600));
    const cs = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => V(x, y, 0).applyMatrix4(m).add(p)), t = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const j of [0, 1, 2, 0, 2, 3]) { pos.push(cs[j].x, cs[j].y, cs[j].z); nor.push(n.x, n.y, n.z); uv.push(...t[j]); col.push(tint, tint, tint * 0.95); }
  } });
  return { wood: merge(cards < 6 ? wood.slice(0, 2) : wood), leaves: geo(pos, nor, uv, col) };
}
function geo(pos, nor, uv, col) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; }
function palm(fronds, seg, plain = 0) {
  const trunk = [], H = 7.4;
  if (plain) trunk.push(paint(new THREE.CylinderGeometry(0.25, 0.31, H, 5, 1, true).translate(0, H / 2, 0), '#9b8b74')); else for (let i = 0; i < 18; i++) trunk.push(paint(new THREE.CylinderGeometry(0.325 - i * 0.004, 0.26 - i * 0.004, H / 18, 9, 1, true).translate(0, (i + 0.5) * H / 18, 0), i % 2 ? '#a89880' : '#8f7f69'));
  if (!plain) trunk.push(paint(new THREE.SphereGeometry(0.42, 9, 6).scale(1, 1.25, 1).translate(0, H, 0), '#7a6238'));
  const pos = [], nor = [], uv = [], col = [];
  for (let i = 0; i < fronds; i++) {
    const ring = i / fronds, a = i * 2.39996, up = 1.25 - ring * 1.75, L = 3.5 + rand(i) * 0.7, pts = []; let x = 0, y = H + 0.25, p = up;
    for (let s = 0; s <= seg; s++) { pts.push([x, y, p]); x += Math.cos(p) * L / seg; y += Math.sin(p) * L / seg; p -= (0.24 + ring * 0.07) * 6 / seg; }
    const ca = Math.cos(a), sa = Math.sin(a), w = 0.52, v = ring > 0.86 ? [1.25, 0.95, 0.55] : [0.8 + (1 - ring) * 0.35, 0.8 + (1 - ring) * 0.4, 0.8];
    for (const sd of [-1, 1]) for (let s = 0; s < seg; s++) {   // two halves folded along the rib
      const q = [pts[s], pts[s + 1]].map(([X, Y]) => [[X * ca, Y, X * sa], [X * ca - sa * w * sd, Y - 0.2, X * sa + ca * w * sd]]);
      const N = [-Math.sin(pts[s][2]) * ca * 0.5 - sa * sd * 0.35, 0.8, -Math.sin(pts[s][2]) * sa * 0.5 + ca * sd * 0.35], t0 = s / seg, t1 = (s + 1) / seg, U = 0.5 + 0.5 * sd;
      for (const [P, T] of [[q[0][0], [0.5, t0]], [q[0][1], [U, t0]], [q[1][1], [U, t1]], [q[0][0], [0.5, t0]], [q[1][1], [U, t1]], [q[1][0], [0.5, t1]]]) { pos.push(...P); nor.push(...N); uv.push(...T); col.push(...v); }
    }
  }
  return { wood: merge(trunk), leaves: geo(pos, nor, uv, col) };
}
export function lampPost() {
  const I = '#1c2023', iron = [cyl(0.2, 0.16, 0.5, 0, 0, 0, I, 12), cyl(0.13, 0.09, 0.5, 0, 0.5, 0, I, 12), cyl(0.065, 0.05, 3.1, 0, 1, 0, I), cyl(0.1, 0.1, 0.07, 0, 2.5, 0, I), cyl(0.05, 0.16, 0.22, 0, 4.05, 0, I), cyl(0.24, 0.03, 0.22, 0, 4.78, 0, I, 8)];
  return { iron: merge(iron), glow: merge([cyl(0.13, 0.21, 0.5, 0, 4.27, 0, '#ffffff', 8)]) };
}
function bench() { const p = []; for (let i = 0; i < 4; i++) p.push(box(1.7, 0.035, 0.09, 0, 0.45, -0.17 + i * 0.11, '#8a5a34')); for (let i = 0; i < 3; i++) p.push(box(1.7, 0.09, 0.03, 0, 0.58 + i * 0.12, 0.24 + i * 0.025, '#8a5a34')); for (const x of [-0.7, 0.7]) p.push(box(0.05, 0.45, 0.42, x, 0.22, 0, '#1c2023'), box(0.05, 0.5, 0.04, x, 0.65, 0.29, '#1c2023', [0.16, 0, 0])); return merge(p); }
function table() { const p = [cyl(0.33, 0.33, 0.03, 0, 0.72, 0, '#d8d4ca', 18), cyl(0.03, 0.03, 0.72, 0, 0, 0, '#333333', 6), cyl(0.2, 0.2, 0.03, 0, 0, 0, '#333333', 12)]; for (let i = 0; i < 3; i++) { const a = i * 2.09, x = Math.cos(a) * 0.68, z = Math.sin(a) * 0.68, q = [0, -a - Math.PI / 2, 0]; p.push(box(0.4, 0.03, 0.4, x, 0.45, z, '#a8733f', q)); p.push(box(0.4, 0.42, 0.025, x * 1.29, 0.7, z * 1.29, '#a8733f', q)); for (const [dx, dz] of [[-0.16, -0.16], [0.16, -0.16], [0.16, 0.16], [-0.16, 0.16]]) p.push(cyl(0.012, 0.012, 0.45, x + dx, 0, z + dz, '#444444', 4)); } return merge(p); }
function umbrella() { return merge([cyl(0.025, 0.025, 2.5, 0, 0, 0, '#d8d0c0', 6), paint(new THREE.ConeGeometry(1.55, 0.55, 8, 1, true).rotateY(Math.PI / 8).translate(0, 2.55, 0), '#efe6d2'), paint(new THREE.CylinderGeometry(1.55, 1.55, 0.16, 8, 1, true).rotateY(Math.PI / 8).translate(0, 2.2, 0), '#efe6d2')]); }

// a small hatchback: body cross-sections lofted along its length
export function car() {
  const loft = (st, hw) => {   // st: [z, y0, y1, half width, tuck at the top]
    const rows = st.map(([z, y0, y1, w, k]) => { const m = (y0 + y1) / 2, q = [[-w * 0.94, y0], [-w, y0 + (m - y0) * 0.5], [-w, m], [-w * (1 - k * 0.45), y1 - (y1 - y0) * 0.14], [-w * (1 - k), y1], [0, y1 + 0.025]]; return [...q, ...q.slice(0, 5).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]); });
    const pos = [], idx = [], n = rows[0].length; rows.forEach((r) => r.forEach((p) => pos.push(...p)));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, a = i * n + j, b = i * n + k, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
    for (let j = 1; j < n - 1; j++) { idx.push(0, j, j + 1); const o = (rows.length - 1) * n; idx.push(o, o + j + 1, o + j); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
  };
  const body = paint(loft([[-2.0, 0.34, 0.62, 0.66, 0.1], [-1.93, 0.24, 0.78, 0.8, 0.09], [-1.5, 0.2, 0.86, 0.87, 0.08], [-0.75, 0.2, 0.95, 0.89, 0.07], [0.9, 0.2, 1.0, 0.89, 0.07], [1.6, 0.2, 1.0, 0.87, 0.09], [1.9, 0.26, 0.95, 0.8, 0.12], [1.97, 0.36, 0.75, 0.7, 0.1]]), '#ffffff');
  const roof = paint(loft([[-0.28, 1.33, 1.4, 0.58, 0.1], [0, 1.37, 1.45, 0.63, 0.12], [0.8, 1.38, 1.47, 0.63, 0.12], [1.42, 1.33, 1.41, 0.58, 0.1]]), '#ffffff');
  const pillars = []; for (const s of [-1, 1]) { pillars.push(limb(new THREE.Vector3(s * 0.76, 0.93, -0.95), new THREE.Vector3(s * 0.57, 1.36, -0.25), 0.04, 0.035, '#ffffff', 5), limb(new THREE.Vector3(s * 0.8, 0.97, 0.45), new THREE.Vector3(s * 0.62, 1.38, 0.5), 0.04, 0.04, '#151515', 5), limb(new THREE.Vector3(s * 0.76, 0.97, 1.75), new THREE.Vector3(s * 0.57, 1.37, 1.38), 0.075, 0.07, '#ffffff', 5)); }
  const glass = paint(loft([[-1.0, 0.86, 0.94, 0.74, 0.03], [-0.3, 0.9, 1.36, 0.76, 0.24], [0.6, 0.93, 1.41, 0.78, 0.22], [1.4, 0.93, 1.36, 0.76, 0.24], [1.8, 0.9, 0.97, 0.72, 0.05]]), '#0c1013');
  const parts = [box(1.5, 0.2, 0.05, 0, 0.38, -1.985, '#17191b'), box(1.45, 0.16, 0.05, 0, 0.36, 1.96, '#17191b'), box(0.46, 0.11, 0.02, 0, 0.55, 1.985, '#e8e8e2'), box(0.46, 0.1, 0.02, 0, 0.42, -2.02, '#e8e8e2')];
  for (const s of [-1, 1]) { for (const z of [-1.22, 1.2]) { const w = new THREE.CylinderGeometry(0.31, 0.31, 0.2, 20).rotateZ(Math.PI / 2).translate(s * 0.8, 0.31, z); parts.push(paint(w, '#101112'), paint(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 10).rotateZ(Math.PI / 2).translate(s * 0.9, 0.31, z), '#9a9ea1')); } parts.push(box(0.09, 0.11, 0.16, s * 0.95, 1.0, -0.72, '#17191b')); }
  const lamps = []; for (const s of [-1, 1]) lamps.push(box(0.3, 0.13, 0.12, s * 0.6, 0.67, -1.9, '#dfe8ee'), box(0.2, 0.2, 0.1, s * 0.66, 0.79, 1.88, '#8a1210'));
  return { body: merge([body, roof, ...pillars.filter((_, i) => i % 3 !== 1)]), dark: merge([glass, ...parts, ...lamps, pillars[1], pillars[4]]) };
}
export const CAR_COLORS = ['#e9eaea', '#8d9296', '#1f2327', '#7c1f1c', '#28466b', '#d8d9d6', '#4d5254', '#b9a98a'];

// a tall street lamp with an arm over the road (+Z)
function streetLamp() {
  const I = '#3b4043', V = (x, y, z) => new THREE.Vector3(x, y, z);
  return { iron: merge([cyl(0.13, 0.11, 0.9, 0, 0, 0, I, 8), cyl(0.075, 0.05, 6.3, 0, 0.9, 0, I, 7), limb(V(0, 7.15, 0), V(0, 7.6, 1.5), 0.045, 0.035, I, 5), box(0.26, 0.09, 0.66, 0, 7.62, 1.75, I)]), glow: merge([box(0.2, 0.03, 0.5, 0, 7.56, 1.78, '#ffffff')]) };
}
export const propGeometry = (low) => ({ trees: [tree(1, low ? 8 : 13)], treeFar: tree(1, low ? 3 : 5), street: streetLamp(), car: car(), palm: palm(low ? 24 : 40, low ? 4 : 5), palmFar: palm(13, 2, 1) });
export function buildProps({ axis, H, street, city, mats, roadHalf, kerb, low, keepClear = [] }) {
  const group = new THREE.Group(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), P = new THREE.Vector3(), M = new THREE.Matrix4();
  const place = (geoms, list, name, far) => { for (const [g, mat, shadow = true] of geoms) { if (!list.length) continue; g.computeBoundingSphere(); const store = new Store(list.length), b = g.boundingSphere; list.forEach((l, i) => store.setMatrix(i, M.compose(P.set(l.x, l.y, l.z), q.setFromAxisAngle(Y, l.r || 0), S.setScalar(l.s || 1)))); if (list[0].c && mat === mats.carPaint) store.add('color', 3, (i) => new THREE.Color(list[i].c).toArray());
    const o = { r: b.radius + Math.hypot(b.center.x, b.center.z), y: b.center.y }, k = new Packed(g, mat, store, { ...o, far }), im = k.mesh; im.userData.packed = { store, ...o }; packs.push(k); im.castShadow = shadow; im.receiveShadow = true; im.name = 'real ' + name; group.add(im); } }, packs = [];
  const on = (s, t, lift = 0.08 + kerb) => { const [x, z] = axis.at(s, t); return { x, z, y: H(x, z) + lift }; }, dirAt = (s) => { const n = axis.n[Math.round(s)]; return Math.atan2(n[0], n[1]); };   // rotation that turns +Z to the axis normal
  const trees = [[], []], lamps = [], benches = [], tables = [], umb = [], cars = [], footprints = [];
  for (const side of [1, -1]) for (let s = 5; s < axis.length - 4; s += 9) {
    const j = Math.round(s), k = j * 2 + (side > 0 ? 1 : 0), open = street.open[side > 0 ? 0 : 1];
    const at = on(j, side * (roadHalf + 1.5)), stage = Math.hypot(at.x - city.start.x, at.z - city.start.z) < 10;   // the garage's camera goes round the start
    if (!stage && ![-2, 0, 2].some((d) => open[Math.max(0, j + d)])) trees[Math.floor(rand(k) * 2)].push({ ...at, r: rand(k + 1) * 6.28, s: 0.88 + rand(k + 2) * 0.3 });
    const m = j + 4; if (m >= axis.length - 2 || open[m]) continue;
    if ((Math.round(s / 9) % 2 === 0)) lamps.push({ ...on(m, side * (roadHalf + 0.75)) });
    else if (rand(k + 3) < 0.6) benches.push({ ...on(m, side * (roadHalf + 1.7)), r: dirAt(m) + (side > 0 ? 0 : Math.PI) + Math.PI });
    if (rand(k + 4) < 0.4 && !open[Math.min(axis.length - 1, m + 2)]) { const t = side * (roadHalf + 4.3); for (const d of [-1, 1.2]) { tables.push({ ...on(m + d, t), r: rand(k + d) * 6 }); umb.push({ ...on(m + d, t), r: rand(k) }); } }
  }
  for (let s = 14; s < axis.length - 8; s += 5.2) { const j = Math.round(s); if (![-3, 0, 3].every((d) => street.free(j + d)) || (j % 55 > 20 && j % 55 < 36) || rand(j) < 0.35) continue; const p = on(j, -(roadHalf - 1.05), 0.08), n = axis.n[j]; if (keepClear.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 3.4)) continue; cars.push({ ...p, r: dirAt(j) + Math.PI / 2 + (rand(j + 2) - 0.5) * 0.04, c: CAR_COLORS[Math.floor(rand(j + 1) * 8)] }); const f = [-n[1], n[0]]; footprints.push([[1, 2], [1, -2], [-1, -2], [-1, 2]].flatMap(([a, b]) => [p.x + n[0] * a * 0.88 + f[0] * b, p.z + n[1] * a * 0.88 + f[1] * b])); }
  const T = [tree(1, low ? 13 : 24), tree(2, low ? 13 : 24)]; T.forEach((t, i) => place([[t.wood, mats.bark], [t.leaves, mats.leaf]], trees[i], 'trees'));
  const L = lampPost(); place([[L.iron, mats.iron], [L.glow, mats.glow, false]], lamps, 'lamps');
  place([[bench(), mats.vertex]], benches, 'benches', 140); place([[table(), mats.vertex]], tables, 'tables', low ? 110 : 200); place([[umbrella(), mats.cloth2]], umb, 'umbrellas');
  const C = car(); place([[C.body, mats.carPaint], [C.dark, mats.carDark]], cars, 'cars');
  return { group, pack: (planes, eye) => { for (const k of packs) k.pack(planes, eye.x, eye.y, eye.z); }, footprints, lamps, tables, benches, counts: { trees: trees[0].length + trees[1].length, lamps: lamps.length, cars: cars.length } };
}
