// The Gran Sol tower (OpenStreetMap way/53271502), seen from everywhere in the city: the big mural with the sun on its narrow-windowed sides, a pale
// balcony on every floor towards the sea and the city, the restaurant at the top and the letters on the roof. Redrawn by eye after the owner's
// aerial pictures (docs/report-real-look.md); the mural is a free drawing of the real one, the side that no picture shows repeats it.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, Wall, col } from './kit.js';

export const GRAN_SOL = 'way/53271502';
const W = 1024, HT = 2048, N = 26, Y0 = 9.5, Y1 = 91.5, SIGN = 150, F = (HT - SIGN) / N;   // the sheet: left the mural, right the windows, at the bottom the letters
const MURAL = [0, SIGN / HT, 0.5, 1], ROWS = [0.5, SIGN / HT, 1, 1], LETTERS = [0, 0, 0.7, SIGN / HT];

function sheet(lit) {   // lit: only what shines in the evening
  const cv = document.createElement('canvas'); cv.width = W; cv.height = HT; const g = cv.getContext('2d'), M = W / 2, rnd = (i) => rand(i * 3.77 + 11), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, H = HT - SIGN;
  if (lit) R(0, 0, W, HT, '#000');
  if (!lit) {
    // the mural: peach below, green and blue above with a wavy seam, the row of windows on the left
    R(0, 0, M, H, '#e9c7a2'); const seam = (y) => M * (0.53 + 0.035 * Math.sin(y * 0.011) + 0.02 * Math.sin(y * 0.031)); for (let y = F * 1.6; y < H * 0.7; y += 4) { const s = seam(y); R(M * 0.17, y, s - M * 0.17, 4.5, `hsl(98 ${27 + 6 * Math.sin(y * 0.02)}% ${33 + 3 * Math.sin(y * 0.013 + 1)}%)`); R(s, y, M - s, 4.5, `hsl(212 ${40 + 5 * Math.sin(y * 0.017)}% ${68 + 3 * Math.sin(y * 0.009)}%)`); } for (let y = H * 0.7; y < H * 0.735; y += 4) R(seam(y), y, M - seam(y), 4.5, 'hsl(212 40% 69%)');
    R(0, 0, M, F * 0.5, '#8db4dc'); R(0, F * 0.5, M, F * 0.85, '#ecc79d'); R(0, F * 0.6, M * 0.05, H, '#a9c4e2'); for (let i = 1; i < N; i++) R(M * 0.05, i * F + F * 0.12, M * 0.105, F * 0.78, i % 3 ? '#5d6468' : '#70777a');
    // the sun: orange rays on the green half, pale ones on the blue half, tongues of flame round it
    const cx = M * 0.6, cy = H * 0.315; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283 + 0.1, left = Math.cos(a) < 0.12, r = i % 2 ? 78 : 150, b = 0.12, c = left ? (i % 4 < 2 ? '#e8a13a' : '#f0bf62') : i % 4 < 2 ? '#d9cfe0' : '#e6a54a', bend = (i % 2 ? 0.1 : 0.26) * (i % 3 ? 1 : -1); g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - b) * r * 0.55, cy + Math.sin(a - b) * r * 0.62); g.quadraticCurveTo(cx + Math.cos(a - bend) * r * 0.9, cy + Math.sin(a - bend) * r * 0.95, cx + Math.cos(a + bend * 0.5) * r * 1.22, cy + Math.sin(a + bend * 0.5) * r * 1.4); g.quadraticCurveTo(cx + Math.cos(a + b) * r * 0.85, cy + Math.sin(a + b) * r * 0.9, cx + Math.cos(a + b) * r * 0.5, cy + Math.sin(a + b) * r * 0.55); g.fill(); }
    g.fillStyle = '#e59a30'; g.beginPath(); g.ellipse(cx, cy, 62, 74, 0, 1.45, 4.84); g.fill(); g.fillStyle = '#d6c9d8'; g.beginPath(); g.ellipse(cx, cy, 62, 74, 0, 4.84, 7.73); g.fill(); g.strokeStyle = '#f6e7cc'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 72); g.stroke(); }
    g.fillStyle = '#e9efe6'; g.textAlign = 'center'; g.font = '300 84px Futura, Jost, "Century Gothic", sans-serif'; g.fillText('GRAN', M * 0.56, F * 2.75); g.font = '300 72px Futura, Jost, "Century Gothic", sans-serif'; g.fillText('S  O  L', M * 0.58, F * 3.85);
    for (let i = 1; i <= N; i++) { R(0, i * F - 5, M, 7, i > 2 ? '#eef1ee' : '#cfd9dd'); if (i > N * 0.7 && i % 2) R(M * (0.5 + 0.12 * rnd(i)), i * F - F * 0.45, 26, 9, '#8a8278'); }
    // the balconies: shade, doors in pairs, a pale back wall
    R(M, 0, M, H, '#a3adad'); for (let i = 0; i < N; i++) { R(M, i * F, M, F * 0.62, i < 3 ? '#3d5059' : '#8d9898'); if (i < 3) for (let q = 0; q < 9; q++) R(M + q * M / 9 + 4, i * F + 8, M / 9 - 8, F * 0.6, '#5b7885'); else for (let q = 0; q < 4; q++) for (const e of [0, 1]) R(M + (q + 0.14 + e * 0.36) * M / 4, i * F + F * 0.08, M * 0.075, F * 0.54, e ? '#2d3438' : '#46525a'); }
  } else for (let i = 1; i < N; i++) { for (let q = 0; q < 4; q++) for (const e of [0, 1]) if (rnd(i * 9 + q * 2 + e) < (i < 3 ? 1 : 0.34)) R(M + (q + 0.14 + e * 0.36) * M / 4, i * F + F * 0.08, M * 0.075, F * 0.54, i < 3 ? '#8a6a3a' : ['#ffcf87', '#f2b566', '#ffe0ae'][Math.floor(rnd(i + q) * 3)]); if (rnd(i + 70) < 0.35) R(M * 0.05, i * F + F * 0.12, M * 0.105, F * 0.78, '#e8b46c'); }
  if (!lit) g.clearRect(0, H, W, SIGN); g.fillStyle = lit ? '#4f9cff' : '#2f62c4'; g.textAlign = 'center'; g.font = '700 118px Futura, Jost, "Century Gothic", Arial, sans-serif'; g.fillText('GRAN SOL', W * 0.35, HT - 28, W * 0.66);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildGranSol({ city, H, mats, T }) {
  const b = city.buildings.find((q) => q.id === GRAN_SOL), group = new THREE.Group(); if (!b) return { group, tris: 0 };
  const p = pairs(b.p), cx = p.reduce((a, q) => a + q[0], 0) / 4, cz = p.reduce((a, q) => a + q[1], 0) / 4, base = Math.min(...p.map((q) => H(...q))) - 0.2, k = new Kit(false), WHITE = col('#ffffff'), PALE = col('#c9d3d3', 1.1), PEACH = col('#ecd0ae', 1.05), GLASS = col('#2c3a42'), step = (Y1 - Y0) / N;
  for (let i = 0; i < 4; i++) {
    let w = new Wall(k, { a: p[i], b: p[(i + 1) % 4] }, base); if (w.n[0] * (cx - p[i][0]) + w.n[1] * (cz - p[i][1]) > 0) w = new Wall(k, { a: p[(i + 1) % 4], b: p[i] }, base);
    const sun = w.L > 17;   // the long walls look west and east and carry the mural
    // two floors of shops and lobby, set in glass
    w.rect('vertex', 0, w.L, -3, 0.5, 0, PEACH); w.rect('vertex', 0, w.L, 0.5, 8.3, 0, sun ? PEACH : GLASS); w.box('vertex', -0.4, w.L + 0.4, 8.2, Y0, 0, 0.6, PALE); w.box('vertex', -0.2, w.L + 0.2, 4.1, 4.6, 0, 0.35, PALE); const n = Math.round(w.L / 2.4); for (let j = 0; j <= n; j++) w.box('vertex', j * (w.L - 0.4) / n, j * (w.L - 0.4) / n + 0.4, 0, 8.2, 0, 0.22, PEACH); if (sun) for (let j = 0; j < n; j++) w.rect('vertex', j * (w.L - 0.4) / n + 0.6, (j + 1) * (w.L - 0.4) / n - 0.2, 0.7, 3.9, 0.04, GLASS);
    w.image('gransol', 0, w.L, Y0, Y1, 0, sun ? MURAL : ROWS, WHITE);
    if (sun) for (let j = 1; j < N; j++) w.box('vertex', 0, w.L, Y0 + j * step - 0.1, Y0 + j * step + 0.1, 0, 0.08, PALE); else for (let j = 0; j < N - 3; j++) { const y = Y0 + j * step; w.box('vertex', -0.15, w.L + 0.15, y - 0.12, y + 1.0, 0.95, 1.12, PALE); w.box('vertex', -0.15, w.L + 0.15, y - 0.2, y, 0, 1.12, PALE); for (const u of [-0.15, w.L / 2 - 0.08, w.L]) w.box('vertex', u, u + 0.15, y, y + step - 0.2, 0, 1.0, PALE); }
    w.box('vertex', -0.5, w.L + 0.5, Y1, Y1 + 1.1, -0.3, 0.7, PALE); if (!sun) w.box('vertex', -0.5, w.L + 0.5, Y1 - 3 * step - 0.3, Y1 - 3 * step + 0.2, 0, 1.0, PALE);
    if (sun || i === 1) { const m = w.L / 2; w.image('gransol', m - 6.2, m + 6.2, Y1 + 1.5, Y1 + 4.3, 0.1, LETTERS, WHITE); for (const u of [-5, -1.7, 1.7, 5]) w.box('vertex', m + u - 0.06, m + u + 0.06, Y1 + 1, Y1 + 3.6, -0.2, -0.08, GLASS); }
  }
  k.polygon('vertex', p, base + Y1 + 0.6, col('#b9aea0')); const h = new Kit(false); void h; const ax = (q, s) => [cx + (p[0][0] - cx) * q * s[0] + (p[1][0] - cx) * q * s[1], cz + (p[0][1] - cz) * q * s[0] + (p[1][1] - cz) * q * s[1]], hut = [ax(0.45, [1, 0]), ax(0.45, [0, 1]), ax(0.45, [-1, 0]), ax(0.45, [0, -1])];
  hut.forEach((a, i) => { const c = hut[(i + 1) % 4]; let w = new Wall(k, { a, b: c }, base); if (w.n[0] * (cx - a[0]) + w.n[1] * (cz - a[1]) > 0) w = new Wall(k, { a: c, b: a }, base); w.rect('vertex', 0, w.L, Y1, Y1 + 4, 0, PEACH); }); k.polygon('vertex', hut, base + Y1 + 4, PALE); k.revolve('vertex', cx, cz, base, [[0.12, Y1 + 4], [0.05, Y1 + 12]], 6, col('#c4493a'));
  const map = sheet(false), glow = sheet(true), gransol = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: T.windows * 0.75 });
  const g = k.build({ ...mats, gransol }, 'real gransol'); group.add(g); group.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = false; o.updateMatrixWorld(true); } }); return { group, tris: g.userData.tris };
}
