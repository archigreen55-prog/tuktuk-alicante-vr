// The mechanical tree in the Parque de Canalejas: 13 m high, branches hung with lights that change their colour, balls among them, ball-shaped
// cabins with an open window going round below, a red and white ticket booth beside it. Drawn by eye after press pictures and the owner's photo
// of 24 December 2026: leaf-shaped boards with two rows of lamps, red and golden balls under them, a big star.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { Kit, col } from '../real/kit.js';
import { Spot } from '../real/monuments.js';

const TIERS = [[5.5, 3.75, 9, 0.9], [4.6, 4.9, 8, 1.2], [3.7, 6.3, 8, 1.4], [3.0, 7.7, 7, 1.5], [2.5, 9.0, 7, 1.5], [2.0, 10.2, 6, 1.5]], BOOTH = [-3.3, -7.5];   // reach, height of the tips, branches, how far they droop; the booth from the middle of the ride
const HUES = [[1.7, 0.05, 0.08], [0.02, 1.15, 0.42], [0.06, 0.2, 1.8], [0.75, 0.07, 1.5]], CABS = ['#7c2f3c', '#c8461f', '#22307c', '#8b8f9c', '#4b2a78', '#1f7f78', '#a3273b', '#c7922c'].map((c) => col(c, 1.05));

export function buildRide({ H, mats, low, at: [x, z], turn }) {
  const y = H(x, z) + 0.06, group = new THREE.Group(), base = new Kit(false), seg = low ? 16 : 24, STEEL = col('#aeb4ba'), IRON = col('#24282b'), RED = col('#8e1b22'), FIR = col('#1d5a33', 1.2), FIR2 = col('#174a2b', 1.1), BALLS = [col('#b3121c', 1.3), col('#b98426', 1.0)], STAR = [col('#e8922e', 1.0), col('#f4b455', 1.15), col('#ff2a1c', 1.6)];
  base.revolve('vertex', x, z, y, [[6.5, -0.3], [6.5, 0.2], [6.3, 0.25], [0, 0.25]], seg, col('#6f6c68')); base.revolve('vertex', x, z, y, [[6.52, 0.02], [6.56, 0.02], [6.56, 0.18], [6.52, 0.18]], seg, RED); base.revolve('vertex', x, z, y, [[1.25, 0.25], [0.85, 1.1], [0.55, 4.6]], 10, col('#26302a'));
  for (let i = 0; i < 30; i++) { if (i % 15 < 2) continue; const a = i / 30 * 6.2832, b = (i + 1) / 30 * 6.2832, P = (q, h) => [x + Math.cos(q) * 6.4, y + h, z + Math.sin(q) * 6.5], n = Array(4).fill([Math.cos(a), 0, Math.sin(a)]); for (const [h0, h1] of [[1.22, 1.3], [0.42, 0.48]]) base.quad('vertex', [P(a, h0), P(b, h0), P(b, h1), P(a, h1)], n, [0, 0, 1, 0, 1, 1, 0, 1], IRON); base.revolve('vertex', P(a, 0)[0], P(a, 0)[2], y, [[0.03, 0.2], [0.03, 1.3]], 4, IRON); }
  // the ticket booth: red boards in white frames, an open counter on its left
  const bx = x + BOOTH[0], bz = z + BOOTH[1], Q = new Spot(base, bx, bz, Math.atan2(0.79, -0.61), H(bx, bz), 0.1), WHITE = col('#ece9e2'), CREAM = col('#d9c7a0', 1.15), wall = (...o) => Q.box('vertex', ...o);
  wall(-1.9, 1.9, -1.1, -1.0, -0.3, 2.6, RED); wall(-1.9, -1.8, -1.1, 1.1, -0.3, 2.6, RED); wall(-0.1, 1.9, -1.0, 1.1, -0.3, 2.6, RED); wall(-1.8, -0.1, -1.0, -0.9, 0.9, 2.6, CREAM); wall(-1.9, -0.1, 0.95, 1.15, -0.3, 1.05, RED); wall(-1.95, -0.05, 0.85, 1.3, 1.05, 1.12, WHITE); wall(-2.0, 2.0, -1.2, 1.25, 2.55, 2.75, WHITE);
  for (const u of [-1.9, -0.1, 0.9, 1.85]) wall(u - 0.06, u + 0.06, 1.1, 1.17, -0.2, 2.6, WHITE); wall(0.3, 0.6, 1.1, 1.13, 1.5, 2.1, CREAM);
  const prints = [[-2, -1.2], [2, -1.2], [2, 1.3], [-2, 1.3]].flatMap(([u, v]) => [bx + Q.c * u - Q.s * v, bz + Q.s * u + Q.c * v]);
  const lamps = [0, 1].map(() => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), lit = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  group.add(base.build(mats, 'real ride base'));
  // everything above the trunk turns together
  const spin = new THREE.Group(), k = new Kit(false), L = new Kit(false), UV = [0, 0, 1, 0, 1, 1, 0, 1], bulb = (mat, [a, b, c], w, tone) => { for (const [u, v] of [[1, 0], [0, 1]]) L.quad(mat, [[a - u * w, b, c - v * w], [a, b - w, c], [a + u * w, b, c + v * w], [a, b + w, c]], Array(4).fill([v, 0, u]), UV, tone); };
  spin.position.set(x, y, z); k.revolve('vertex', 0, 0, 0, [[0.5, 3.4], [0.34, 7], [0.1, 12.2]], 8, FIR2); const tones = [col('#ffffff', 1), col('#d8e6ff', 0.9), col('#ffe0ea', 0.95)];
  const ball = (cx, cy, cz, r, c, n) => k.revolve('vertex', cx, cz, cy, Array.from({ length: n + 1 }, (_, i) => [Math.max(0.001, Math.sin(i / n * Math.PI)) * r, -Math.cos(i / n * Math.PI) * r]), n + 3, c, { smooth: true });
  const wide = (f) => (f < 0.5 ? 0.2 + 0.9 * f : 0.65 - 1.18 * (f - 0.5)), drop = (f, D) => D * (1 - f) ** 1.5;   // half the width of a board and its height above the tip
  TIERS.forEach(([R, h, n, D], t) => { for (let i = 0; i < n; i++) {
    const a = (i + (t % 2) * 0.5) / n * 6.2832, c = Math.cos(a), s = Math.sin(a), at = (r, d, w = 0) => [c * r - s * w, h + d, s * r + c * w], K = [0.04, 0.35, 0.7, 1], tone = i % 2 ? FIR : FIR2;
    for (let j = 0; j < 3; j++) { const [f0, f1] = [K[j], K[j + 1]], [r0, r1] = [R * f0, R * f1], [d0, d1] = [drop(f0, D), drop(f1, D)], [w0, w1] = [wide(f0), wide(f1)];
      for (const e of [-1, 1]) { k.quad('vertex', [at(r0, d0 + 0.1), at(r1, d1 + 0.1), at(r1, d1 - 0.08, e * w1), at(r0, d0 - 0.08, e * w0)], Array(4).fill([-s * e * 0.5, 0.85, c * e * 0.5]), UV, tone); if (j) k.quad('vertex', [at(r0 - 0.1, d0 - 0.08, e * w0), at(r0 + 0.35, drop(f0 + 0.35 / R, D) - 0.08, e * w0 * 0.9), at(r0 + 0.34, d0 - 0.28, e * (w0 + 0.2)), at(r0 + 0.34, d0 - 0.28, e * (w0 + 0.2))], Array(4).fill([0, 1, 0]), UV, tone); }   // the thorns of the leaf
      k.quad('vertex', [at(r0, d0 - 0.09, w0), at(r1, d1 - 0.09, w1), at(r1, d1 - 0.09, -w1), at(r0, d0 - 0.09, -w0)], Array(4).fill([0, -1, 0]), UV, FIR2); }
    const N = Math.max(4, Math.round(R * (low ? 1.5 : 2.4))); for (let j = 0; j < N; j++) { const f = 0.16 + 0.8 * (j + 0.5) / N; for (const e of [-1, 1]) bulb('lamp' + (j + i) % 2, at(R * f, drop(f, D) - 0.02, e * wide(f) * 0.96), 0.07, tones[(i + j) % 3]); }
    for (let j = 0; j < (R > 3.5 && !low ? 2 : 1); j++) { if ((i + t) % 2 && (low || j)) continue; const f = 0.86 - j * 0.34, q = 0.22 - t * 0.01, [bx, by, bz] = at(R * f, drop(f, D) - 0.12 - q, (i % 2 ? 1 : -1) * wide(f) * 0.4); ball(bx, by, bz, q, (i + j) % 2 ? BALLS[0] : BALLS[1], low ? 5 : 7); } } });
  // the star: a golden body with five edges and red lamps
  { const S = 13.35, P = (i, r, q = 0) => { const b = 1.5708 + i * 0.6283; return [Math.cos(b) * r, S + Math.sin(b) * r, q]; }; k.revolve('vertex', 0, 0, 0, [[0.08, 11.9], [0.08, 12.9]], 6, FIR2);
    for (let i = 0; i < 10; i++) for (const e of [-1, 1]) { const r = (j) => (j % 2 ? 0.52 : 1.2); L.quad('lit', [[0, S, e * 0.24], P(i, r(i)), P(i + 1, r(i + 1)), P(i + 1, r(i + 1))], Array(4).fill([0, 0, e]), UV, i % 2 ? STAR[0] : STAR[1]); for (const f of [0.35, 0.68]) if (i % 2 === 0) bulb('lit', P(i, 1.2 * f, e * (0.26 - 0.2 * f)), 0.055, STAR[2]); } }
  // the cabins: a ball with a round window to the outside, a bright inside, two people, snow dots
  const M = 8, RC = 4.75, R = 1.02, CY = 1.75, nu = low ? 14 : 18, nv = low ? 8 : 10;
  for (let i = 0; i < M; i++) {
    const a = i / M * 6.2832, c = Math.cos(a), s = Math.sin(a), at = (o, h, w) => [c * (RC + o) - s * w, CY + h, s * (RC + o) + c * w], dir = (u, v) => [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)], open = ([o, h]) => o * 0.9 + h * 0.436 > 0.6;
    for (let p = 0; p < nu; p++) for (let q = 0; q < nv; q++) { const g = [[p, q], [p + 1, q], [p + 1, q + 1], [p, q + 1]].map(([m, n]) => dir(m / nu * 6.2832, -1.5708 + n / nv * 3.1416)), m = [0, 1, 2].map((v) => (g[0][v] + g[2][v]) / 2); if (open(m)) continue; k.quad('vertex', g.map((v) => at(v[0] * R, v[1] * R, v[2] * R)), g.map((v) => [c * v[0] - s * v[2], v[1], s * v[0] + c * v[2]]), UV, CABS[i]); if ((p * 7 + q * 3 + i) % 5 === 0) bulb('lit', at(m[0] * (R + 0.03), m[1] * (R + 0.03), m[2] * (R + 0.03)), 0.035, col('#e9ecff', 0.7)); }
    const n = Array(4).fill([c * 0.9, 0.436, s * 0.9]), ring = (r, d) => Array.from({ length: 17 }, (_, j) => { const b = j / 16 * 6.2832, e = Math.sin(b) * r; return at(0.9 * d - 0.436 * e, 0.436 * d + 0.9 * e, Math.cos(b) * r); }), [R0, R1, IN] = [ring(0.74, 0.7), ring(0.9, 0.62), ring(0.86, -0.3)], mid = at(-0.27, -0.13, 0);
    for (let j = 0; j < 16; j++) { k.quad('vertex', [R0[j], R0[j + 1], R1[j + 1], R1[j]], n, UV, STEEL); if (j % 2 === 0) L.quad('lit', [mid, IN[j], IN[j + 1], IN[j + 2]], n, UV, col('#d9a466', 0.7)); }
    for (const w of [-0.34, 0.34]) { const [px, , pz] = at(0.05, 0, w), coat = col(['#1d2433', '#6b2430', '#2f4a3a', '#4a3a2c'][(i * 2 + (w > 0)) % 4]); k.revolve('vertex', px, pz, CY, [[0.24, -0.5], [0.22, 0.18], [0.07, 0.28]], 7, coat); k.revolve('vertex', px, pz, CY, [[0.02, 0.26], [0.125, 0.4], [0.02, 0.56]], 7, col('#b98a6c'), { smooth: true }); }
    const [hx, , hz] = at(0, 0, 0); k.revolve('vertex', hx, hz, CY, [[0.05, R - 0.05], [0.05, 2.35]], 5, STEEL);
  }
  const T = k.build(mats, 'real ride tree'), B = L.build({ lit, lamp0: lamps[0], lamp1: lamps[1] }, 'real ride lights'); spin.add(T, B); for (const g of [T, B]) for (const m of g.children) { m.castShadow = false; m.matrixAutoUpdate = false; } group.add(spin);
  // the haze of coloured light round it
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(0.3, 'rgba(255,255,255,.26)'); q.addColorStop(0.55, 'rgba(255,255,255,.08)'); q.addColorStop(0.8, 'rgba(255,255,255,.015)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); haze.position.set(x, y + 6.8, z); haze.scale.set(20, 21, 1); haze.renderOrder = 121; group.add(haze);
  // red, green, blue, violet: each holds for a while and flows into the next; the second half of the lamps runs ahead, so two colours mix
  let t = 0; const hue = (m, q) => { const i = Math.floor(q) % 4, f = Math.min(1, Math.max(0, (q % 1 - 0.6) / 0.4)), a = HUES[i], b = HUES[(i + 1) % 4]; m.color.setRGB(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); }, shine = () => { hue(lamps[0], t / 7); hue(lamps[1], t / 7 + 0.45); haze.material.color.copy(lamps[0].color).add(lamps[1].color).multiplyScalar(0.1); }; shine();
  return { group, spin, x, z, prints, tick(dt) { t += dt; const u = t % 60, up = Math.max(0, Math.min(1, (u - 6) / 10, (54 - u) / 10)), e = up * up * (3 - 2 * up); spin.rotation.y += dt * 0.42 * Math.max(0.12, Math.min(1, u / 5, (60 - u) / 5)); spin.position.y = y + e * (0.45 + 0.2 * Math.sin(t * 0.5)); shine(); } };
}
