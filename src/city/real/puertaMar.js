// Plaça de la Porta de la Mar: the round fountain in front of the Cámara (OpenStreetMap way/592793240) and the green island beside it with its
// palms and the tall flag, after open photos (Wikimedia Commons: Varondán). The outline of the island follows from the streets of the map;
// where exactly each palm stands is a guess, and so are the heights.
import * as THREE from 'three';
import { inside } from './cruzWays.js';
import { pairs } from '../geo.js';
import { drapePolygon } from '../buildCity.js';
import { Kit, col } from './kit.js';
import { waterSheet, Spray } from './water.js';

const CX = 503.1, CZ = 152.3, R = 7.35, BOWL = 5.9, RIM = 1.35, LEVEL = 9, SOFT = 12.5;
const ISLAND = [562.5, 107.6, 565.4, 108.6, 570, 111.4, 574, 115.2, 575.7, 118.7, 576, 122.1, 561.6, 142.8, 551.9, 152.7, 543.5, 159.5, 530.5, 166, 526.3, 167, 516, 169.9, 527.6, 158.9, 535.3, 149.3, 547, 130.3];
const FLAG = [527.9, 161.1], POLE = 24, PALMS = [[533.5, 160.5], [537, 156.5], [540.5, 151.5], [545.5, 155.5], [547.5, 147.5], [551.5, 141.5], [555.5, 146], [557.5, 135.5], [562, 131], [564.5, 136], [566.5, 123.5], [562.5, 116.5]];
const STONE = col('#e9e4d8', 1.02), OCHRE = col('#e0bd6c', 1.05), WATER = col('#a9cfd0', 1.1), RED = col('#c8202e', 1.15), YELLOW = col('#f6c21c', 1.15), POST = col('#e3e5e6'), KERB = col('#b9b4a8'), GRASS = new THREE.Color(1.35, 3.0, 1.5);
export const inPuertaMar = (x, z) => Math.hypot(x - CX, z - CZ) < 11.5 || inside(ISLAND, x, z);

// the height data has a mound where a fountain stands: a flat disc to r0, back to the ground at r1
export function levelDisc(T, cx, cz, r0, r1) {
  const ys = []; for (let a = 0; a < 6.28; a += 0.2) ys.push(T.height(cx + Math.cos(a) * r1, cz + Math.sin(a) * r1)); const y = ys.sort((a, b) => a - b)[ys.length >> 1];
  for (let j = 0; j < T.rows; j++) for (let i = 0; i < T.cols; i++) { const x = T.x0 + i * T.dx, z = T.z0 + j * T.dz, r = Math.hypot(x - cx, z - cz); if (r > r1) continue; const t = Math.max(0, (r - r0) / (r1 - r0)); T.set(i, j, y + (T.height(x, z) - y) * t); }
}
export const levelPuertaMar = (terrain) => levelDisc(terrain, CX, CZ, LEVEL, SOFT);
export function buildPuertaMar({ H, mats, low, grass }) {
  const group = new THREE.Group(); group.name = 'real puerta del mar'; const Y = H(CX + 6, CZ), k = new Kit(false), seg = low ? 32 : 48;
  const rev = (pts, c) => k.revolve('trim', CX, CZ, Y, pts, seg, c);
  rev([[R + 0.3, -0.5], [R + 0.3, 0.3], [R + 0.22, 0.4], [R - 0.1, 0.4], [R - 0.1, 0.05]], STONE);
  rev([[BOWL - 0.25, 0], [BOWL - 0.15, 0.7], [BOWL, RIM - 0.32]], STONE); rev([[BOWL, RIM - 0.32], [BOWL + 0.2, RIM - 0.26], [BOWL + 0.2, RIM - 0.02], [BOWL + 0.08, RIM], [BOWL - 0.35, RIM], [BOWL - 0.35, RIM - 0.3]], OCHRE);
  // the flag: a white pole, the cloth in soft folds
  const fy = H(...FLAG) - 0.1; k.revolve('trim', FLAG[0], FLAG[1], fy, [[0.22, 0], [0.2, 6], [0.1, POLE], [0.16, POLE + 0.05], [0, POLE + 0.25]], 8, POST);
  const N = 10, W = 6.4, D = [0.86, 0.51], at = (t, h) => { const s = Math.sin(t * 7) * 0.42 * t; return [FLAG[0] + D[0] * W * t - D[1] * s, fy + POLE - 0.4 - h - 1.6 * t * t, FLAG[1] + D[1] * W * t + D[0] * s]; };
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, sl = Math.cos((a + b) * 3.5) * 0.45; for (const [h0, h1, c] of [[0, 1.07, RED], [1.07, 3.2, YELLOW], [3.2, 4.27, RED]]) for (const m of [1, -1]) { const n = [(-D[1] - D[0] * sl) * m, 0.1, (D[0] - D[1] * sl) * m]; k.quad('vertex', [at(a, h1), at(b, h1), at(b, h0), at(a, h0)], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], c); } }
  // lawns up to the kerb: the map has no outline for them
  mats.lawn ||= new THREE.MeshLambertMaterial({ map: grass, vertexColors: true });
  const floor = new Kit(false), UP = Array(4).fill([0, 1, 0]), round = Array.from({ length: 28 }, (_, i) => [CX + Math.cos(i / 28 * 6.2832) * 9, CZ + Math.sin(i / 28 * 6.2832) * 9]), isle = pairs(ISLAND);
  for (const ring of [round, isle]) {
    drapePolygon({ tri: (a, b, c) => { const p = [a, b, c, c]; floor.quad('lawn', p, UP, p.flatMap(([x, , z]) => [x / 2.6, z / 2.6]), GRASS); } }, ring, H, 0.11);
    ring.forEach(([x, z], i) => { const [u, w] = ring[(i + 1) % ring.length], l = Math.hypot(u - x, w - z), n = [(w - z) / l, 0, (x - u) / l], m = Math.max(1, Math.round(l / 5)); for (let j = 0; j < m; j++) { const P = (t, y, o) => { const a = x + (u - x) * t, b = z + (w - z) * t; return [a + n[0] * o, H(a, b) + y, b + n[2] * o]; }, q = j / m, r = (j + 1) / m; for (const s of [1, -1]) { const e = n.map((v) => v * s); floor.quad('vertex', [P(q, -0.1, 0.1 * s), P(r, -0.1, 0.1 * s), P(r, 0.17, 0.1 * s), P(q, 0.17, 0.1 * s)], [e, e, e, e], [0, 0, 1, 0, 1, 1, 0, 1], KERB); } floor.quad('vertex', [P(q, 0.17, -0.1), P(r, 0.17, -0.1), P(r, 0.17, 0.1), P(q, 0.17, 0.1)], UP, [0, 0, 1, 0, 1, 1, 0, 1], KERB); } });
  }
  const lawn = floor.build(mats, 'real puerta del mar lawn'); for (const m of lawn.children) m.castShadow = false; group.add(lawn);
  const body = k.build(mats, 'real puerta del mar'); group.add(body);
  // ---- water
  const time = { value: 0 }, sheet = waterSheet(WATER, time), wet = new THREE.Group(), spray = new Spray();
  for (const [r0, r1, y] of [[BOWL - 0.3, R, 0.26], [0, BOWL - 0.3, RIM - 0.1]]) { const m = new THREE.Mesh((r0 ? new THREE.RingGeometry(r0, r1, seg, 1) : new THREE.CircleGeometry(r1, seg)).rotateX(-Math.PI / 2).translate(CX, Y + y, CZ), sheet); m.name = 'real puerta del mar water'; m.receiveShadow = true; wet.add(m); }
  const JETS = 11, ARCS = low ? 26 : 40;
  for (let i = 0; i < JETS; i++) { const a = i / JETS * 6.2832, x = CX + Math.cos(a) * 3.9, z = CZ + Math.sin(a) * 3.9, h = 3.5 + 0.35 * Math.sin(i * 2.4), pts = Array.from({ length: 9 }, (_, j) => [x, Y + RIM - 0.1 + h * j / 8, z]), w = (t) => 0.13 + 0.3 * Math.sin(Math.min(1, t * 1.05) * 2.7) ** 1.5 * (0.45 + t * 0.55); for (const s of [[1, 0], [0, 1], [0.7, 0.7]]) spray.strip(pts, w, s, (i * 0.37 + s[0]) % 1); }
  for (let i = 0; i < ARCS; i++) { const a = (i + 0.5) / ARCS * 6.2832, c = Math.cos(a), s = Math.sin(a), pts = Array.from({ length: 8 }, (_, j) => { const t = j / 7, r = BOWL - 0.35 + (R - BOWL + 0.15) * t; return [CX + c * r, Y + RIM - 0.05 - (RIM - 0.3) * t + 4 * 0.75 * t * (1 - t), CZ + s * r]; }), w = (t) => 0.035 + 0.1 * t; spray.strip(pts, w, [-s, c], i * 0.31 % 1); }
  wet.add(spray.build(time, 'real puerta del mar jets')); group.add(wet);
  for (const g of [body, wet, lawn]) for (const m of g.children) m.matrixAutoUpdate = false; group.updateMatrixWorld(true);
  const ring = (r, n) => Array.from({ length: n }, (_, i) => [CX + Math.cos(i / n * 6.2832) * r, CZ + Math.sin(i / n * 6.2832) * r]).flat(), far = low ? 260 : 420;
  return { group, tris: body.userData.tris, footprints: [ring(R + 0.4, 20)], tick: (dt) => { if (wet.visible) time.value = (time.value + dt) % 600; }, update: (eye) => { const d = Math.hypot(eye.x - CX, eye.z - CZ); wet.visible = d < far; body.visible = lawn.visible = d < far * 1.8; } };
}

// date palms, screw pines (drawn as big sago palms) and clipped hedges; put(layer, x, z, turn, scale)
export function plantPuertaMar({ put }) {
  PALMS.forEach(([x, z], i) => { for (const l of ['palm', 'palmFar']) put(l, x, z, i * 1.7, 0.92 + (i * 0.37 % 1) * 0.3); if (i % 2) put('bush', x + 1.2, z - 0.8, i, 1.1); });
  for (const [x, z, s] of [[523.6, 164.6, 1.5], [525.5, 162.6, 1.1], [530.6, 163.6, 1.9], [531, 158.6, 1.6], [536, 161.2, 1.4], [543, 157, 1.2], [553, 149, 1.3], [570, 118, 1.6]]) put('cycas', x, z, x, s);
  // sago palms in the bed behind the guardian angel (street photos of 2026)
  for (const [x, z, s] of [[556.6, 176, 0.62], [558.7, 174.8, 0.8], [560.7, 173.4, 0.72], [563.3, 172.4, 0.66], [565.4, 172.3, 0.84], [567.6, 171.1, 0.72]]) put('cycas', x, z, x * 2, s);
  for (const [x, z] of [[517.2, 168.9], [518.6, 169.0], [520, 168.8], [521.4, 168.4], [522.8, 168.0]]) put('hedge', x, z, 0.15, 1.05);
}
