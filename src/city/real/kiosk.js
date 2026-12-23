// The poster columns of the town (0.77.0): round kiosks of our own design, green and gold, where people walk. What hangs on them follows the date (data/events.json,
// src/game/agenda.js) and is drawn by code (src/ui/posters.js) on one texture for all of them: three posters side by side, under them the band with the name
// of the town. After dark the posters are lit from inside.
import * as THREE from 'three';
import { col } from './kit.js';
import { POSTER, drawPoster, drawBand } from '../../ui/posters.js';

const GREEN = col('#17503f', 0.95), DEEP = col('#0f3a2e', 0.9), GOLD = col('#e0a838', 1.1), GRANITE = col('#c9bba6', 0.95), WHITE = col('#ffffff'), LIGHT = col('#ffe2b0');
const BAND = 96, H = POSTER.h + BAND, R = 0.67, PANEL = [0.86, 2.74], HALF = (PANEL[1] - PANEL[0]) * POSTER.w / POSTER.h / R / 2;   // units of the texture; m; half the angle of a poster
// first: the poster that looks along `turn` (to the road), so that not every kiosk shows the same one
const kiosk = (first) => (q) => {
  const lite = q.k.lite, turn = (mat, pts, seg, c, o) => q.turn3(mat, 0, 0, 0, pts, seg, c, o), N = (a) => [q.c * Math.cos(a) - q.s * Math.sin(a), 0, q.s * Math.cos(a) + q.c * Math.sin(a)];
  // a piece of a round wall from a0 to a1; u0, u1 from left to right as one sees it from outside
  const round = (mat, r, y0, y1, a0, a1, n, c, [u0, v0, u1, v1] = [0, 0, 1, 1]) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, e = u1 + (u0 - u1) * i / n, f = u1 + (u0 - u1) * (i + 1) / n, p = (t, y) => q.P(Math.cos(t) * r, y, Math.sin(t) * r); q.k.quad(mat, [p(a, y0), p(b, y0), p(b, y1), p(a, y1)], [N(a), N(b), N(b), N(a)], [e, v0, f, v0, f, v1, e, v1], c); } };
  turn('stone', [[1.02, -0.35], [1.02, 0.1], [0.98, 0.14], [0.6, 0.15]], 24, GRANITE);
  turn('vertex', [[0.86, 0.12], [0.86, 0.24], [0.79, 0.32], [0.77, 0.68], [0.82, 0.74], [0.82, 0.8], [0.69, 0.84]], 24, GREEN); turn('vertex', [[R - 0.012, 0.8], [R - 0.012, 2.8]], 24, DEEP);
  for (let i = 0; i < 3; i++) { const a = (i - first) * Math.PI * 2 / 3, b = a + Math.PI / 3; round('cartel', R, PANEL[0], PANEL[1], a - HALF, a + HALF, lite ? 4 : 10, WHITE, [i / 3, BAND / H, (i + 1) / 3, 1]); if (lite) continue; round('vertex', R + 0.035, 0.84, 2.78, b - 0.075, b + 0.075, 2, GREEN); for (const s of [-1, 1]) round('vertex', R + 0.045, 0.84, 2.78, b + s * 0.075 - 0.014, b + s * 0.075 + 0.014, 1, GOLD); }
  turn('vertex', [[0.69, 2.76], [0.8, 2.82], [0.8, 2.9], [0.75, 2.94]], 24, GREEN); round('cartel', 0.752, 2.93, 3.21, -Math.PI, Math.PI, lite ? 10 : 30, WHITE, [0, 0, 1, BAND / H]);
  turn('vertex', [[0.75, 3.2], [0.98, 3.27], [0.98, 3.35], [0.9, 3.38], [0.8, 3.385]], 24, GREEN); turn('vertex', [[0.9, 3.38], [0.86, 3.48], [0.72, 3.62], [0.5, 3.74], [0.28, 3.82], [0.13, 3.88]], 24, GREEN, { smooth: true, twist: (a) => 1 + 0.035 * Math.cos(a * 12) });
  if (lite) { turn('vertex', [[0.05, 3.86], [0.04, 4.22], [0.26, 4.26], [0, 4.4]], 12, GOLD); return; }
  for (const [r, y] of [[0.835, 0.77], [0.815, 2.86], [0.995, 3.31]]) turn('vertex', [[r - 0.03, y - 0.03], [r, y], [r - 0.03, y + 0.03]], 24, GOLD); turn('glow', [[0.78, 3.205], [0.93, 3.25]], 24, LIGHT);
  // a golden palm on top
  turn('vertex', [[0.15, 3.86], [0.17, 3.91], [0.09, 3.96], [0.035, 3.99], [0.028, 4.3]], 10, GOLD);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = [Math.cos(a), Math.sin(a)], p = [[0, 4.29, 0.012], [0.15, 4.4, 0.05], [0.29, 4.37, 0.045], [0.39, 4.24, 0.004]]; for (let j = 1; j < p.length; j++) { const [r0, y0, w0] = p[j - 1], [r1, y1, w1] = p[j], P = (r, y, w) => q.P(d[0] * r - d[1] * w, y, d[1] * r + d[0] * w), n = [(y0 - y1), (r1 - r0)], up = N(a).map((v) => v * n[0]); up[1] = n[1]; for (const s of [1, -1]) q.k.quad('vertex', [P(r0, y0, -w0), P(r0, y0, w0), P(r1, y1, w1), P(r1, y1, -w1)], Array(4).fill(up.map((v) => v * s)), [0, 0, 1, 0, 1, 1, 0, 1], GOLD); } }
};
// name, x, z, the way the first poster looks, drawing, radius that stops a car: rows of the list in monuments.js. On the pavement beside the road, away from palms and race lines
export const CARTELS = [
  ['cartel explanada', 297, 267.5, -2.03, kiosk(0), 1], ['cartel puerta del mar', 532.7, 153.3, -2.2, kiosk(1), 1], ['cartel mercado', 20, -243.5, 1.35, kiosk(2), 1], ['cartel puerto', 491.4, 214.3, -2, kiosk(1), 1],
];
export const cartelFree = (x, z, d = 3.2) => CARTELS.every(([, a, b]) => Math.hypot(x - a, z - b) > d);   // street trees, lamps, parked cars and passers-by keep away

let map = null, k = 1;
// an empty sheet: paper for three posters and the band. A new one each time, because the city empties its canvases when they are on the GPU (slim.js)
function paper() { const c = document.createElement('canvas'); c.width = POSTER.w * 3 * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#f3ead3'; g.fillRect(0, 0, POSTER.w * 3, POSTER.h); g.save(); g.translate(0, POSTER.h); drawBand(g, POSTER.w * 3, BAND); g.restore(); return { c, g }; }
// the material of the posters; dark: how strongly they shine after dark
export function cartelMaterial({ low, dark, make }) {
  k = low ? 0.75 : 1; map = new THREE.CanvasTexture(paper().c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = low ? 2 : 8; return make({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: dark, roughness: 0.4 });
}
// faces: three of what drawPoster takes, each in a task of its own, so that a ride does not stumble
export async function hangPosters(faces, world) {
  if (!map) return; const { c, g } = paper(); for (let i = 0; i < 3; i++) { await new Promise((r) => setTimeout(r, 30)); g.save(); g.translate(POSTER.w * i, 0); drawPoster(g, faces[i], world); g.restore(); }
  map.image = c; map.onUpdate = () => { c.width = c.height = 0; map.onUpdate = null; }; map.needsUpdate = true;
}
