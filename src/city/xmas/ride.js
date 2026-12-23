// The mechanical tree in the Parque de Canalejas: 13 m high, branches hung with lights that change their colour, balls among them, ball-shaped
// cabins with an open window going round below. Drawn by eye after press pictures; its exact spot in the park is a guess.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { Kit, col } from '../real/kit.js';

const TIERS = [[5.5, 4.3, 12], [4.7, 5.7, 11], [3.9, 7.1, 10], [3.1, 8.4, 9], [2.3, 9.6, 7], [1.5, 10.7, 6], [0.8, 11.6, 5]];   // reach, height of the tips, branches
const HUES = [[0.02, 1.15, 0.42], [0.06, 0.2, 1.8], [1.6, 0.05, 0.14], [0.75, 0.07, 1.5]], CABS = ['#7c2f3c', '#c8461f', '#22307c', '#8b8f9c', '#4b2a78', '#1f7f78', '#a3273b', '#c7922c'].map((c) => col(c, 1.05));

export function buildRide({ H, mats, low, at: [x, z], turn }) {
  const y = H(x, z) + 0.06, group = new THREE.Group(), base = new Kit(false), seg = low ? 16 : 24, STEEL = col('#aeb4ba'), RED = col('#8e1b22'), FIR = col('#1d5a33', 1.2), FIR2 = col('#174a2b', 1.1), GOLD = col('#ffd58a', 1.9);
  base.revolve('vertex', x, z, y, [[6.6, -0.2], [6.6, 0.4], [6.3, 0.45], [0, 0.45]], seg, col('#6f6c68')); base.revolve('vertex', x, z, y, [[6.62, 0.08], [6.66, 0.08], [6.66, 0.32], [6.62, 0.32]], seg, RED); base.revolve('vertex', x, z, y, [[1.25, 0.45], [0.85, 1.1], [0.55, 4.6]], 10, col('#26302a'));
  for (let i = 0; i < 30; i++) { if (i % 15 < 2) continue; const a = i / 30 * 6.2832, b = (i + 1) / 30 * 6.2832, P = (q, h) => [x + Math.cos(q) * 6.5, y + h, z + Math.sin(q) * 6.5], n = Array(4).fill([Math.cos(a), 0, Math.sin(a)]); for (const [h0, h1] of [[1.38, 1.44], [0.92, 0.96]]) base.quad('vertex', [P(a, h0), P(b, h0), P(b, h1), P(a, h1)], n, [0, 0, 1, 0, 1, 1, 0, 1], STEEL); base.revolve('vertex', P(a, 0)[0], P(a, 0)[2], y, [[0.025, 0.4], [0.025, 1.44]], 4, STEEL); }
  const lamps = [0, 1].map(() => new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), lit = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  group.add(base.build(mats, 'real ride base'));
  // everything above the trunk turns together
  const spin = new THREE.Group(), k = new Kit(false), L = new Kit(false), UV = [0, 0, 1, 0, 1, 1, 0, 1], bulb = (mat, [a, b, c], w, tone) => { for (const [u, v] of [[1, 0], [0, 1]]) L.quad(mat, [[a - u * w, b, c - v * w], [a, b - w, c], [a + u * w, b, c + v * w], [a, b + w, c]], Array(4).fill([v, 0, u]), UV, tone); };
  spin.position.set(x, y, z); k.revolve('vertex', 0, 0, 0, [[0.5, 3.4], [0.34, 7], [0.1, 12.2]], 8, FIR2); const tones = [col('#ffffff', 1), col('#d8e6ff', 0.9), col('#ffe0ea', 0.95)];
  const ball = (cx, cy, cz, r, c, n) => k.revolve('vertex', cx, cz, cy, Array.from({ length: n + 1 }, (_, i) => [Math.max(0.001, Math.sin(i / n * Math.PI)) * r, -Math.cos(i / n * Math.PI) * r]), n + 3, c, { smooth: true });
  TIERS.forEach(([R, h, n], t) => { for (let i = 0; i < n; i++) {
    const a = (i + (t % 2) * 0.5) / n * 6.2832, c = Math.cos(a), s = Math.sin(a), at = (r, d, w = 0) => [c * r - s * w, h + d, s * r + c * w], line = [[0.2, 0.95], [R * 0.55, 0.12], [R, 0]], wide = [0.16, 0.34, 0.06];   // it droops from the trunk and lifts its tip
    for (let j = 0; j < 2; j++) { const [r0, d0] = line[j], [r1, d1] = line[j + 1], w0 = wide[j], w1 = wide[j + 1]; for (const e of [-1, 1]) k.quad('vertex', [at(r0, d0 + 0.12), at(r1, d1 + 0.12), at(r1, d1 - 0.1, e * w1), at(r0, d0 - 0.1, e * w0)], Array(4).fill([-s * e * 0.6, 0.8, c * e * 0.6]), UV, i % 2 ? FIR : FIR2); k.quad('vertex', [at(r0, d0 - 0.1, w0), at(r1, d1 - 0.1, w1), at(r1, d1 - 0.1, -w1), at(r0, d0 - 0.1, -w0)], Array(4).fill([0, -1, 0]), UV, FIR); }
    const N = Math.max(4, Math.round(R * (low ? 2.6 : 4.2))); for (let j = 0; j < N; j++) { const f = 0.14 + 0.86 * (j + 0.5) / N, r = R * f, d = f < 0.55 ? 0.95 + (0.12 - 0.95) * f / 0.55 : 0.12 * (1 - f) / 0.45, e = j % 2 ? 1 : -1; bulb('lamp' + (j + i) % 2, at(r, d - 0.12 - (j % 3) * 0.1, e * 0.24 * (1.2 - f)), 0.062, tones[(i + j) % 3]); }
    if (i % 2 === t % 2 && t < 6) { const r = R * (0.62 + 0.2 * rand(i + t * 9)), q = 0.3 - t * 0.025, [bx, by, bz] = at(r, -0.28 - q); ball(bx, by, bz, q, CABS[(i + t * 3) % 8], low ? 5 : 7); } } });
  // the star
  for (const e of [0, 1.5708]) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + 1.5708, P = (b, r) => [Math.cos(e) * Math.cos(b) * r, 12.55 + Math.sin(b) * r, Math.sin(e) * Math.cos(b) * r]; L.quad('lit', [[0, 12.55, 0], P(a - 0.63, 0.3), P(a, 0.85), P(a + 0.63, 0.3)], Array(4).fill([-Math.sin(e), 0, Math.cos(e)]), UV, GOLD); }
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
  // green, blue, red, violet: each holds for a while and flows into the next; the second half of the lamps runs ahead, so two colours mix
  let t = 0; const hue = (m, q) => { const i = Math.floor(q) % 4, f = Math.min(1, Math.max(0, (q % 1 - 0.6) / 0.4)), a = HUES[i], b = HUES[(i + 1) % 4]; m.color.setRGB(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); }, shine = () => { hue(lamps[0], t / 7); hue(lamps[1], t / 7 + 0.45); haze.material.color.copy(lamps[0].color).add(lamps[1].color).multiplyScalar(0.1); }; shine();
  return { group, spin, x, z, tick(dt) { t += dt; const u = t % 60, up = Math.max(0, Math.min(1, (u - 6) / 10, (54 - u) / 10)), e = up * up * (3 - 2 * up); spin.rotation.y += dt * 0.42 * Math.max(0.12, Math.min(1, u / 5, (60 - u) / 5)); spin.position.y = y + e * (0.45 + 0.2 * Math.sin(t * 0.5)); shine(); } };
}
