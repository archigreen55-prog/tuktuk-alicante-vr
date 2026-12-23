// Playgrounds of the town at their places in OpenStreetMap. What stands on them is typical (a tower with a slide, swings, a spring rider), not a copy.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rand } from '../geo.js';

// [x, z, direction of the long side, half length, half width]
export const PLAY = [
  [-132.1, 613.9, 2.137, 12.4, 4.9], [-166.5, 396.1, 1.046, 7, 2.1], [-177.5, 239.3, 1.35, 5, 4.6], [-402, 527, 2.14, 9.5, 6], [-327.2, 110.4, 0.3, 5, 4], [-483.2, -158.2, 1.06, 7, 2], [-544.6, -265.9, 1.05, 8.2, 2.5], [-496.8, -526.3, -0.42, 5, 3.4], [-508, -608.5, 1.3, 7, 4.5],
  [-239, -399.7, 0.4, 5, 4], [190.4, -99.4, 1.09, 3.1, 3.1], [166.3, -273.2, 1.12, 2, 2.9], [306.4, -127.3, 0.2, 5, 4], [600.3, -312.2, 0.6, 4, 3], [332, -841, 0.2, 6, 4], [632.2, -25, 0.8, 5, 4], [631.7, 130.7, 0.5, 5, 4], [885.3, -127.4, 0.4, 5, 4], [936.9, -171.4, 0.4, 5, 4], [776.7, -849.4, 0.3, 5, 4], [-632, -555.5, 0.63, 13, 10],
];
const paint = (g, h) => { const c = new THREE.Color(h), q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
const box = (w, h, d, x, y, z, c, rx = 0, rz = 0) => paint(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z), c);
const RED = '#c23b2e', BLUE = '#2a6fa8', YEL = '#e2b02f', GRN = '#4f8f46', WOOD = '#9a6b43', STEEL = '#9aa0a3';
export function playGeometry() {
  const tower = []; for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) tower.push(box(0.12, 2.7, 0.12, x, 1.35, z, WOOD)); tower.push(box(1.6, 0.1, 1.6, 0, 1.3, 0, WOOD), box(1.5, 0.7, 0.05, 0, 1.75, -0.75, BLUE), box(0.05, 0.7, 1.5, -0.75, 1.75, 0, YEL));
  for (const s of [-1, 1]) tower.push(box(1.35, 0.07, 1.9, s * 0.48, 3.02, 0, RED, 0, -s * 0.62)); tower.push(box(0.6, 0.06, 2.9, 0, 0.72, 2.0, STEEL, 0.47)); for (const s of [-1, 1]) tower.push(box(0.06, 0.28, 2.95, s * 0.32, 0.82, 2.0, YEL, 0.47)); for (let i = 0; i < 5; i++) tower.push(box(0.05, 0.07, 1.1, 0.82 + (4 - i) * 0.13, 0.22 + i * 0.25, 0, GRN));
  const swing = []; for (const x of [-1.9, 1.9]) for (const s of [-1, 1]) swing.push(box(0.1, 2.6, 0.1, x, 1.22, s * 0.55, BLUE, s * -0.4)); swing.push(box(4, 0.1, 0.1, 0, 2.42, 0, BLUE)); for (const x of [-0.85, 0.85]) { swing.push(box(0.48, 0.05, 0.2, x, 0.5, 0, '#26282a')); for (const s of [-0.22, 0.22]) swing.push(box(0.025, 1.9, 0.025, x + s, 1.45, 0, STEEL)); }
  const rider = [box(0.22, 0.4, 0.22, 0, 0.2, 0, STEEL), box(0.95, 0.42, 0.24, 0, 0.6, 0, YEL), box(0.3, 0.42, 0.22, 0.38, 0.95, 0, YEL), box(0.06, 0.06, 0.5, 0.25, 0.95, 0, RED), box(0.3, 0.08, 0.28, -0.1, 0.84, 0, RED)];
  const fence = [box(2, 0.07, 0.05, 0, 0.25, 0, '#e9e4d8'), box(2, 0.07, 0.05, 0, 0.75, 0, '#e9e4d8')]; [RED, YEL, GRN, BLUE, RED, YEL, GRN, BLUE].forEach((c, i) => fence.push(box(0.12, 0.85, 0.04, -0.875 + i * 0.25, 0.48, 0.04, c)));
  const pad = [box(1, 0.03, 1, 0, 0.075, 0, '#b4613f')];
  return { tower: mergeGeometries(tower), swing: mergeGeometries(swing), rider: mergeGeometries(rider), fence: mergeGeometries(fence), pad: mergeGeometries(pad) };
}
export function plantPlay({ put, H, free, foot }) {
  let n = 0;
  PLAY.forEach(([x, z, a, L, W], i) => {
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, z + s * u + c * v], turn = -a; if (!free(x, z, 1.5)) return; n++;
    const pads = Math.max(1, Math.round(L / 2)), ys = [-1, 0, 1].flatMap((u) => [-1, 0, 1].map((v) => H(...at(u * L, v * W)))), y = Math.max(...ys);
    if (y - Math.min(...ys) < 0.5) put('playPad', x, z, turn, [L * 2, 1, W * 2], y);
    const spots = L > 9 ? [['playTower', -L * 0.55, 0, 0], ['playSwing', 0, 0, 0], ['playTower', L * 0.6, 0, 1.57], ['playRider', L * 0.25, W * 0.5, 0.4], ['playRider', L * 0.25, -W * 0.5, 2]] : L > 4 ? [['playTower', -L * 0.45, -W * 0.15, W < 3 ? 1.57 : 0], ['playSwing', L * 0.5, 0, 0], ['playRider', 0.2, W * 0.55, 0.6]] : [['playTower', -L * 0.2, 0, 1.57], ['playRider', L * 0.6, W * 0.5, 0.6]];
    for (const [k, u, v, t] of spots) { const [px, pz] = at(u, v); put(k, px, pz, turn + t, 1); const r = k === 'playRider' ? 0.5 : 1.5; foot([[r, r], [r, -r], [-r, -r], [-r, r]].flatMap(([p, q]) => [px + p, pz + q])); }
    for (const v of [-W, W]) for (let u = -L + 1; u < L - 0.5; u += 2.02) { if (v > 0 && Math.abs(u) < 1.2) continue; const [px, pz] = at(u, v); put('playFence', px, pz, turn, 1); } for (const u of [-L, L]) for (let v = -W + 1; v < W - 0.5; v += 2.02) { const [px, pz] = at(u, v); put('playFence', px, pz, turn + Math.PI / 2, 1); }
  }); return n;
}
