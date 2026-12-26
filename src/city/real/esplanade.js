// What stands along the Explanada, after street photos (data/house-looks.json, credit): a clipped hedge between the path and the café
// terraces, white planters and canvas roofs in the eastern half, folded parasols, iron lamps, a strip of shrubs under the palms.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rand, pairs } from '../geo.js';

const paint = (g, h) => { const c = new THREE.Color(h), q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
const box = (w, h, d, x, y, z, c) => paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
function cards(list) {   // leaf cards: [four corners, normal, shade at the bottom, shade at the top]
  const p = [], n = [], u = [], l = [];
  for (const [v, N, lo, hi] of list) for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...v[i]); n.push(...N); u.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); const k = i > 1 ? hi : lo; l.push(k * 0.78, k * 0.7, k * 0.72); }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', l, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g;
}
// a leafy block along X, one leaf card per 0.8 m on every side and on top; `core` hides the far side
function leafy(len, h, d, y0 = 0) {
  const L = [], n = Math.max(1, Math.round(len / 0.8)), w = len / n;
  for (let i = 0; i < n; i++) {
    const a = -len / 2 + i * w - 0.12, b = a + w + 0.24, j = (rand(i * 7 + len * 100) - 0.5) * 0.08, t = y0 + h + 0.1 + j;
    for (const s of [-1, 1]) { const z = s * (d / 2 + 0.05); L.push([[[a, y0 - 0.06, z], [b, y0 - 0.06, z], [b, t, z - s * 0.12], [a, t, z - s * 0.12]], [0, 0.55, s * 0.83], 0.5, 1]); }
    L.push([[[a, y0 + h - 0.02, d / 2 + 0.08], [b, y0 + h - 0.02, d / 2 + 0.08], [b, y0 + h + 0.03 + j, -d / 2 - 0.08], [a, y0 + h + 0.03 + j, -d / 2 - 0.08]], [0, 1, 0], 1.1, 1.1]);
  }
  for (const s of [-1, 1]) L.push([[[s * (len / 2), y0 - 0.05, -d / 2 - 0.08], [s * (len / 2), y0 - 0.05, d / 2 + 0.08], [s * (len / 2), y0 + h + 0.08, d / 2 + 0.08], [s * (len / 2), y0 + h + 0.08, -d / 2 - 0.08]], [s * 0.83, 0.55, 0], 0.5, 1]);
  return cards(L);
}
const core = (len, h, d, y0 = 0) => box(len - 0.1, h - 0.08, d - 0.16, 0, y0 + (h - 0.08) / 2, 0, '#1b2a10');
const table = () => { const p = [box(0.7, 0.03, 0.7, 0, 0.73, 0, '#d8d4ca'), box(0.06, 0.72, 0.06, 0, 0.36, 0, '#3a3a3a')]; for (const s of [-1, 1]) p.push(box(0.4, 0.04, 0.4, s * 0.72, 0.45, 0, '#b9a37e'), box(0.04, 0.42, 0.4, s * 0.92, 0.7, 0, '#b9a37e'), box(0.34, 0.43, 0.03, s * 0.72, 0.215, 0.16, '#55504a'), box(0.34, 0.43, 0.03, s * 0.72, 0.215, -0.16, '#55504a')); return mergeGeometries(p); };
const folded = () => mergeGeometries([box(0.05, 2.7, 0.05, 0, 1.35, 0, '#cfc7b6'), box(0.5, 0.07, 0.5, 0, 0.035, 0, '#8f8a80'), paint(new THREE.CylinderGeometry(0.05, 0.21, 1.5, 7, 1, true).translate(0, 1.95, 0), '#d9ccb2'), paint(new THREE.CylinderGeometry(0.21, 0.13, 0.2, 7, 1, true).translate(0, 1.12, 0), '#c5b698')]);
function canopy() {   // 5 x 3.4 m of canvas on four posts, falling to the path (+Z)
  const roof = new THREE.BufferGeometry(), v = [], q = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) v.push(...p); };
  q([-2.5, 2.62, 1.7], [2.5, 2.62, 1.7], [2.5, 3.2, -1.7], [-2.5, 3.2, -1.7]); q([-2.5, 2.38, 1.72], [2.5, 2.38, 1.72], [2.5, 2.62, 1.7], [-2.5, 2.62, 1.7]);
  roof.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); roof.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); roof.computeVertexNormals();
  const p = [paint(roof, '#e2d2b4')]; for (const x of [-2.42, 2.42]) p.push(box(0.09, 2.6, 0.09, x, 1.3, 1.6, '#3b3a38'), box(0.09, 3.1, 0.09, x, 1.55, -1.6, '#3b3a38')); return mergeGeometries(p);
}
const planter = () => mergeGeometries([box(1.5, 0.5, 0.62, 0, 0.27, 0, '#dcd9d1'), box(1.36, 0.06, 0.5, 0, 0.5, 0, '#3a2c20')]);

// the lamps of the walk (photo): a fluted grey post on a stepped base, a milky lantern wider at the top under a small cap
const tube = (r0, r1, h, y, c, s = 8) => paint(new THREE.CylinderGeometry(r1, r0, h, s, 1, true).translate(0, y + h / 2, 0), c);
const post = () => mergeGeometries([tube(0.27, 0.24, 0.16, 0, '#8e9092'), tube(0.21, 0.13, 0.3, 0.16, '#83868a'), tube(0.13, 0.15, 0.1, 0.46, '#83868a'), tube(0.11, 0.075, 0.42, 0.56, '#6d7175'), tube(0.075, 0.058, 2.95, 0.98, '#4b5054'), tube(0.058, 0.12, 0.2, 3.93, '#3c4043'), tube(0.3, 0.04, 0.2, 4.68, '#3c4043'), tube(0.04, 0.02, 0.16, 4.88, '#3c4043', 6)]);
const lantern = () => new THREE.CylinderGeometry(0.27, 0.13, 0.56, 8, 1).translate(0, 4.41, 0);
export const ESPLANADE = /Esplanada|Explanada/;
export function esplanadeGeometry() {
  return { post: post(), lantern: lantern(), hedge: leafy(1.6, 0.95, 0.75), hedgeCore: core(1.6, 0.95, 0.75), shrub: leafy(1.6, 0.36, 1.0), planter: planter(), planted: leafy(1.35, 0.5, 0.5, 0.5), table: table(), folded: folded(), canopy: canopy() };
}
// put(layer, x, z, turn, scale), free(x, z, d): no wall, no other street, no driver's line within d
export function placeEsplanade({ city, H, put, free, wallFree, foot, lampAt, seats }) {
  const sea = city.plazas.find((p) => p.k === 'explanada'); if (!sea) return;
  for (const r of city.roads) {
    if (r.k !== 'pedestrian' || !ESPLANADE.test(r.n || '')) continue; const p = pairs(r.p), hw = r.w / 2;
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; if (l < 12 || Math.abs(ux) < 0.5) continue;
      const sd = ux > 0 ? -1 : 1;   // towards the houses, which stand north of the path (-z)
      const nx = -uz * sd, nz = ux * sd, turn = Math.atan2(-nx, -nz), at = (s, o) => [ax + ux * s + nx * o, az + uz * s + nz * o];   // turn: +Z of a thing looks at the path
      let run = null; const flush = () => { if (run && run[1] - run[0] > 1.5) { const a = at(run[0] - 0.8, hw + 0.35), b = at(run[1] + 0.8, hw + 0.35), c = at(run[1] + 0.8, hw + 1.05), d = at(run[0] - 0.8, hw + 1.05); foot([...a, ...b, ...c, ...d]); } run = null; };
      for (let s = 3; s < l - 3; s += 1.6) {
        const [x, z] = at(s, hw + 0.7), east = x > 235, k = Math.round(x * 3), cyc = ((x * 1.12) % 30 + 30) % 30, gap = cyc > 24.5;
        if (gap || !free(x, z, 1.6) || !wallFree(x, z, 1.6)) flush();
        else { put(east ? 'planter' : 'hedge', x, z, turn, 1); run = run ? [run[0], s] : [s, s]; }
        const [sx, sz] = at(s, -(hw + 1.5)); if (((x * 1.12) % 17 + 17) % 17 < 13 && free(sx, sz, 1.6)) put('shrub', sx, sz, turn, 0.9 + rand(k) * 0.25, Math.max(...[-0.7, 0, 0.7].map((d) => H(...at(s + d, -(hw + 0.9)))), ...[-0.7, 0.7].map((d) => H(...at(s + d, -(hw + 2.1))))) + 0.14);   // on the higher side of a kerb
      }
      flush();
      for (let s = 5, n = 0; s < l - 4; s += 5.2, n++) {
        const [x, z] = at(s, hw + 2.9), k = Math.round(x * 7), east = x > 235, cyc = ((x * 1.12) % 30 + 30) % 30; if (cyc > 21.5 || cyc < 2) continue; if (!free(x, z, 2.2) || !wallFree(x, z, 1.6)) continue;
        if (n % 4 === 3) { put(n % 8 === 3 ? 'ironLamp' : 'tree', x, z, turn, n % 8 === 3 ? 1 : 0.72); if (n % 8 === 3) lampAt(x, z); continue; }
        if (east) put('canopy', x, z, turn, 1);
        for (const d of [-1.25, 1.25]) { const [tx, tz] = at(s + d, hw + 2.6 + rand(k + d) * 0.5), t = turn + (rand(k + d * 3) - 0.5) * 0.3; put('table', tx, tz, t, 1); seats.push({ x: tx, z: tz, y: H(tx, tz) + 0.05, r: t }); }
        if (!east) { const [fx, fz] = at(s, hw + 3.4); put('folded', fx, fz, turn, 1); }
      }
    }
  }
}

// Two rows of lamps along the middle walk, just inside the palms, after the photo; the game's palm rows say where the walk is.
const EVERY = 10.5;
export function placeExplanadaLamps({ city, put, free, lampAt }) {
  const e = city.plazas.find((p) => p.k === 'explanada'); if (!e) return;
  const [cx, cz] = e.centre, c = Math.cos(e.axis), n = Math.sin(e.axis), palms = [];
  for (let i = 0; i < city.palms.length; i += 2) { const dx = city.palms[i] - cx, dz = city.palms[i + 1] - cz, u = dx * c + dz * n, v = dz * c - dx * n; if (Math.abs(u) < 280 && Math.abs(v) < 16) palms.push([u, v]); }
  // [the middle of a palm row, how far the lamp stands from it towards the walk]
  for (const [row, step] of [[-6, 0.9], [4.5, -0.9]]) {
    for (let u = -265; u < 265; u += EVERY) {
      const near = palms.filter(([pu, pv]) => Math.abs(pu - u) < 8 && Math.abs(pv - row) < 2.2).map((q) => q[1]).sort((a, b) => a - b); if (!near.length) continue;
      const v = near[near.length >> 1] + step, x = cx + u * c - v * n, z = cz + u * n + v * c;
      if (!free(x, z)) continue;
      put('walkLamp', x, z, 0, 1); lampAt(x, z);
    }
  }
}
