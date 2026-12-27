// Three big hotels everybody sees from afar: the Estudiotel tower (El Riscal), the Meliá on the mole and the Eurostars Lucentum. Redrawn by eye after
// open photos (docs/report-real-look.md). What repeats on every floor is drawn once on a sheet; what sticks out (balconies, bands, fins) is geometry.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, Wall, col } from './kit.js';

export const RISCAL = 'way/264348530', LUCENTUM = 'way/46166208', MELIA = 'way/156841485', TOWERS = [RISCAL, LUCENTUM, MELIA];
export const HEIGHTS = { [RISCAL]: 113.7, [LUCENTUM]: 44.3, [MELIA]: 24.3 };   // m from the ground to the flat roof
const W = 1024, HT = 2048, ROW = 624, SIGN = 176, FL = 8;   // the sheet: two columns of three pictures, each eight floors high; two signs at the bottom
const cell = (i, j, f = 1, a = 0, b = 1) => { const e = 0.001, v = (HT - (j + 1) * ROW) / HT; return [(i + a) / 2 + e, v + e, (i + b) / 2 - e, v + (ROW / HT) * f - e]; };   // f: the lower part of the floors, a..b: a part of the width
const SIGNS = [[0, 0, 0.5, SIGN / HT], [0.5, 0, 1, SIGN / HT]];

function sheet(lit) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = HT; const g = cv.getContext('2d'), M = W / 2, F = ROW / FL, rnd = (i) => rand(i * 5.13 + 3), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, WARM = ['#ffcf87', '#f2b566', '#ffe0ae'];
  R(0, 0, W, HT - SIGN, lit ? '#000' : '#888');
  const at = (i, j, draw) => { g.save(); g.beginPath(); g.rect(i * M, j * ROW, M, ROW); g.clip(); g.translate(i * M, j * ROW); for (let f = 0; f < FL; f++) draw(f * F, f); g.restore(); };
  const pane = (x, y, w, h, c, p, s) => { if (!lit) R(x, y, w, h, c); else if (rnd(s) < p) R(x, y, w, h, WARM[Math.floor(rnd(s + 0.4) * 3)]); };
  // the back of the balconies: peach wall, sliding doors, blinds half down
  at(0, 0, (y, f) => { if (!lit) { R(0, y, M, F, '#c99a72'); R(0, y, M, F * 0.2, '#8a654a'); } for (let q = 0; q < 6; q++) { const x = (q + 0.12) * M / 6, w = M / 6 * 0.62, s = f * 13 + q; pane(x, y + F * 0.14, w, F * 0.8, '#3a3532', 0.3, s); if (!lit) { R(x, y + F * 0.14, w, F * 0.8 * rnd(s + 0.7) * 0.6, '#d9cdb8'); R(x + w / 2 - 1, y + F * 0.14, 3, F * 0.8, '#cdbfa8'); } } });
  // the flush side: peach bands, a brick band under small windows
  at(1, 0, (y, f) => { if (!lit) { R(0, y, M, F, '#e3b27c'); R(0, y + F * 0.72, M, F * 0.28, '#94583a'); } for (let q = 0; q < 7; q++) { const x = (q + 0.3) * M / 7, w = q % 3 === 1 ? 17 : 36, s = f * 17 + q + 200; pane(x, y + F * 0.14, w, F * (w < 20 ? 0.3 : 0.46), '#4a423c', 0.28, s); if (!lit && w > 20) { R(x, y + F * 0.14, w, F * 0.46 * rnd(s + 0.3) * 0.8, '#e9dfcc'); if (rnd(s + 0.9) < 0.3) R(x + 40, y + F * 0.5, 13, 9, '#d8d5cc'); } } });
  // Lucentum: strips of glass between pale panels; the curtain wall
  at(0, 1, (y, f) => { if (!lit) { R(0, y, M, F, '#d3d2cc'); for (let q = 1; q < 14; q++) R(q * M / 14, y, 2, F, '#b7b7b2'); R(0, y + F * 0.56, M, F * 0.44, '#31495a'); R(0, y + F * 0.56, M, 5, '#1d2a33'); } for (let q = 0; q < 14; q++) { const s = f * 19 + q + 400; if (lit) pane(q * M / 14 + 3, y + F * 0.62, M / 14 - 5, F * 0.36, '', 0.2, s); else if (rnd(s) < 0.4) R(q * M / 14 + 3, y + F * 0.6, M / 14 - 5, F * 0.38, '#48657a'); } });
  at(1, 1, (y, f) => { for (let q = 0; q < 6; q++) for (const h of [0, 1]) { const s = f * 23 + q * 2 + h + 700; if (!lit) R(q * M / 6 + 2, y + h * F / 2 + 2, M / 6 - 4, F / 2 - 4, ['#2e5873', '#386683', '#29506a'][Math.floor(rnd(s) * 3)]); else if (h && rnd(s) < 0.22) R(q * M / 6 + 6, y + F * 0.55, M / 6 - 12, F * 0.36, '#d8b27a'); } if (!lit) { R(0, y, M, 3, '#1c3444'); } });
  // Meliá: rooms behind the terraces, blue walls between them
  at(0, 2, (y, f) => { if (!lit) { R(0, y, M, F, '#e9ebea'); R(0, y, M, F * 0.16, '#aeb7bb'); } for (let q = 0; q < 6; q++) { const x = q * M / 6, s = f * 29 + q + 900; pane(x + 14, y + F * 0.14, M / 6 - 22, F * 0.82, '#53636c', 0.32, s); if (!lit) { R(x, y, 9, F, '#3f9fd0'); R(x + 14, y + F * 0.14, (M / 6 - 22) * (0.2 + 0.5 * rnd(s + 0.2)), F * 0.82, '#dfe3e2'); R(x + M / 12, y + F * 0.14, 3, F * 0.82, '#eef0ef'); } } });
  // the other walls of the Meliá: white with small windows
  at(1, 2, (y, f) => { if (!lit) R(0, y, M, F, '#eceae4'); for (let q = 0; q < 6; q++) pane((q + 0.35) * M / 6, y + F * 0.25, 26, F * 0.42, '#5a666c', 0.25, f * 31 + q + 1200); });
  if (!lit) g.clearRect(0, HT - SIGN, W, SIGN); g.textAlign = 'center'; g.fillStyle = lit ? '#d9c9a0' : '#dcd8cc'; g.font = '700 84px Arial, sans-serif'; g.fillText('ESTUDIOTEL ALICANTE', M / 2, HT - 58, M * 0.97); g.fillStyle = lit ? '#6aa5ff' : '#2b3f8f'; g.font = '700 100px Futura, Jost, "Century Gothic", Arial, sans-serif'; g.fillText('MELIÁ ALICANTE', M * 1.5, HT - 50, M * 0.96);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const LOBBY = col('#ffd9a0'), LOBBY_LOW = col('#a8764a'), BLUE = col('#2f7fb5');
const PEACH = col('#efc194', 1.12), BRICK = col('#bd7f62', 1.1), WHITE = col('#e9e9e5'), PANEL = col('#cfcec8'), DARK = col('#2a2e31'), STONE = col('#b9aa94'), GLASS = col('#34444e'), RAIL = col('#a9c3cd'), ONE = col('#ffffff');
const area = (r) => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
// the walls of a footprint, left to right as seen from outside
const wallsOf = (k, ring, base) => { const r = area(ring) > 0 ? [...ring].reverse() : ring; return r.map((a, i) => new Wall(k, { a, b: r[(i + 1) % r.length] }, base)); };
// pictures side by side and on top of each other: `wide` m and eight floors each, whole bays only
function tile(w, u0, u1, y0, step, floors, i, j, wide) { const n = Math.max(1, Math.round((u1 - u0) / wide)), d = (u1 - u0) / n, short = (u1 - u0) < wide * 0.7 ? Math.max(1, Math.round((u1 - u0) / wide * 6)) / 6 : 1; for (let f = 0; f < floors; f += FL) { const m = Math.min(FL, floors - f); for (let q = 0; q < n; q++) w.image('towers', u0 + q * d, u0 + (q + 1) * d, y0 + f * step, y0 + (f + m) * step, 0, cell(i, j, m / FL, 0, short), ONE); } }
// a balcony front that goes in and out along the wall, as the waves of the Riscal
function wave(w, u0, u1, y, h, teeth, z0, z1, c) { const d = (u1 - u0) / teeth, z = (i) => (i % 2 ? z1 : z0), P = (i) => [u0 + i * d, z(i)]; for (let i = 0; i < teeth; i++) { const [a, za] = P(i), [b, zb] = P(i + 1), s = (za - zb) / d, l = Math.hypot(1, s), N = w.N(a), n = [(N[0] + w.dir[0] * s) / l, 0, (N[2] + w.dir[1] * s) / l], up = [0, 1, 0], dn = [0, -1, 0], q = (y0, y1, za0, zb0, za1, zb1, m) => w.k.quad('vertex', [w.P(a, y0, za0), w.P(b, y0, zb0), w.P(b, y1, zb1), w.P(a, y1, za1)], [m, m, m, m], [0, 0, 1, 0, 1, 1, 0, 1], c); q(y, y + h, za, zb, za, zb, n); q(y, y, 0, 0, za, zb, dn); if (!w.k.lite) q(y + h, y + h, za - 0.14, zb - 0.14, za, zb, up); } }

function riscal(k, ring, base) {
  const G = 8.4, N = 33, step = 3.18, top = G + N * step, up = 4.6;
  for (const w of wallsOf(k, ring, base)) {
    const m = [(w.o.a[0] + w.o.b[0]) / 2, (w.o.a[1] + w.o.b[1]) / 2], south = w.L > 40, ne = m[0] > -372 && !south, sw = m[0] < -405 && w.L < 20;
    w.rect('vertex', 0, w.L, -4, 0.6, 0, STONE); w.rect('vertex', 0, w.L, 0.6, G - 0.8, 0, w.L > 5 ? GLASS : STONE); w.box('vertex', 0, w.L, G - 0.8, G, 0, 0.5, PEACH); w.box('vertex', 0, w.L, 4, 4.5, 0, 0.3, STONE); if (w.L > 5) for (let j = 0, n = Math.round(w.L / 4); j <= n; j++) w.box('vertex', j * (w.L - 0.5) / n, j * (w.L - 0.5) / n + 0.5, 0, G - 0.8, 0, 0.3, STONE);
    if (w.L < 5) { w.rect('vertex', 0, w.L, G, top + up, 0, PEACH); continue; }
    if (ne) {   // the brick end: pale vertical lines and one column of small windows
      w.rect('brick', 0, w.L, G, top + 1.4, 0, BRICK); for (let u = 1.6, n = 0; u < w.L; u += w.L > 9 ? 1.65 : 1.8, n++) w.rect('vertex', u, u + 0.09, G, top + 1.4, 0.03, col('#d9c3ae')); if (w.L > 9) for (let f = 0; f < N; f++) w.rect('vertex', w.L * 0.5 - 0.45, w.L * 0.5 + 0.45, G + (f + 0.35) * step, G + (f + 0.75) * step, 0.05, DARK); continue; }
    if (south || sw) { tile(w, 0, w.L, G, step, N, 0, 0, 24); const teeth = south ? 14 : 5; for (let f = 0; f < N; f++) wave(w, 0, w.L, G + f * step - 0.2, 1.2, teeth, 0.75, 1.65, PEACH); w.box('vertex', 0, w.L, top - 0.2, top + 1.4, 0, 0.75, PEACH); continue; }
    if (w.L > 25) { tile(w, 0, w.L, G, step, N, 1, 0, 24); w.rect('vertex', 0, w.L, top, top + up, 0, PEACH); }   // the flush part, one storey higher
    else { tile(w, 0, w.L, G, step, N, 0, 0, 22); for (let f = 0; f < N; f++) w.box('vertex', 0, w.L, G + f * step - 0.2, G + f * step + 1, 0, 0.7, f % 2 ? PEACH : BRICK); w.box('vertex', 0, w.L, top - 0.2, top + 1.4, 0, 0.7, PEACH); }
  }
  k.polygon('vertex', ring, base + top + 0.4, col('#a89a8a'));
  // the machine floor over the western half
  const s = wallsOf(k, ring, base).find((w) => w.L > 40), hut = [[0.08, 1.5], [0.55, 1.5], [0.55, 14], [0.08, 14]].map(([a, d]) => { const p = s.P(s.L * a, 0, -d); return [p[0], p[2]]; }); for (const w of wallsOf(k, hut, base)) w.rect('vertex', 0, w.L, top, top + up, 0, PEACH); k.polygon('vertex', hut, base + top + up, col('#a89a8a'));
  s.image('towers', s.L * 0.2, s.L * 0.8, top + 1.6, top + 6, -0.6, SIGNS[0], ONE); const p = s.P(s.L * 0.4, 0, -8); k.revolve('vertex', p[0], p[2], base, [[0.12, top + up], [0.05, top + up + 7]], 5, col('#c9c9c4')); return top + up;
}

function lucentum(k, ring, base) {
  const G = 7.4, N = 12, step = 3.05, top = G + N * step;
  for (const w of wallsOf(k, ring, base)) {
    const y = (w.o.a[1] + w.o.b[1]) / 2, front = w.L < 20; w.rect('vertex', 0, w.L, -4, 4.6, 0, DARK); w.box('vertex', 0, w.L, 4.6, G, 0, 0.35, PANEL); for (let j = 0, n = Math.round(w.L / 3.4); j <= n; j++) w.box('vertex', j * (w.L - 0.4) / n, j * (w.L - 0.4) / n + 0.4, 0, 4.6, 0, 0.25, GLASS);
    if (y > -170) { w.rect('vertex', 0, w.L, G, top + 1.6, 0, WHITE); continue; }   // towards the neighbours
    tile(w, 0, w.L, G, step, N, 0, 1, 20); for (let f = 0; f < N; f++) if (front) for (const [a, b] of [[0, 0.27], [0.75, 1]]) w.box('vertex', w.L * a, w.L * b, G + f * step + step * 0.44, G + (f + 1) * step, 0, 0.45, PANEL); else w.box('vertex', 0, w.L, G + f * step + step * 0.44, G + (f + 1) * step, 0, 0.35, PANEL);
    if (front) { for (let f = 0; f < N - 1; f += FL) { const m = Math.min(FL, N - 1 - f); w.image('towers', w.L * 0.27, w.L * 0.75, G + f * step, G + (f + m) * step, 0.3, cell(1, 1, m / FL), ONE); } }
    w.box('vertex', -0.1, w.L + 0.1, top, top + 1.6, -0.3, 0.45, WHITE);
  }
  k.polygon('vertex', ring, base + top + 0.3, col('#b5b3ac')); return top + 1.6;
}

// the two lower floors of the Meliá: a glazed lobby between white piers under a flat canopy, a row of windows over it (a guess, the photos show them from afar)
function front(k, w) {
  const n = Math.max(1, Math.round((w.L - 1) / 4.2)), d = (w.L - 1) / n;
  if (k.lite) { w.rect('vertex', 0.5, w.L - 0.5, 0.35, 3.6, 0.04, GLASS); w.rect('vertex', 0.5, w.L - 0.5, 4.9, 6.5, 0.04, GLASS); w.box('vertex', 0, w.L, 3.75, 4.32, 0, w.L > 12 ? 1.6 : 0.5, WHITE); return; }   // from far off
  w.box('vertex', 0, w.L, -1, 0.35, 0, 0.12, STONE);
  for (let i = 0; i < n; i++) {
    const u = 0.5 + i * d, a = u + 0.3, b = u + d - 0.3, lit = rand(i * 7.1 + w.o.a[0]);
    w.rect('vertex', a, b, 0.35, 3.6, 0.04, GLASS); w.rect('lobby', a + 0.12, b - 0.12, 0.55, lit < 0.7 ? 3.35 : 1.5, 0.05, lit < 0.35 ? LOBBY : LOBBY_LOW);
    for (const m of [(a + b) / 2, a, b - 0.08]) w.rect('vertex', m, m + 0.08, 0.35, 3.6, 0.07, PANEL); w.rect('vertex', a, b, 2.75, 2.83, 0.07, PANEL);
    w.rect('vertex', a, b, 4.9, 6.5, 0.04, GLASS); w.rect('vertex', (a + b) / 2 - 0.04, (a + b) / 2 + 0.04, 4.9, 6.5, 0.05, PANEL); if (rand(i * 3.3 + w.o.a[1]) < 0.3) w.rect('lobby', a + 0.1, b - 0.1, 5.0, 6.4, 0.045, LOBBY_LOW);
  }
  for (let i = 0; i <= n; i++) w.box('vertex', 0.5 + i * d - 0.22, 0.5 + i * d + 0.22, 0, 3.9, 0, 0.3, WHITE);
  w.box('vertex', 0, w.L, 3.75, 4.2, 0, w.L > 12 ? 1.6 : 0.5, WHITE); w.box('vertex', 0, w.L, 4.2, 4.32, 0, w.L > 12 ? 1.62 : 0.52, BLUE);
}

function melia(k, ring, base) {
  const G = 8, N = 5, step = 3.2, top = G + N * step, cx = 640, walls = wallsOf(k, ring, base); let best = null;
  for (const w of walls) {
    const mid = (w.o.a[0] + w.o.b[0]) / 2, rooms = w.L > 25; w.rect('plaster', 0, w.L, -4, G - 0.4, 0, WHITE); w.box('vertex', 0, w.L, G - 0.4, G, 0, rooms ? 1.3 : 0.2, WHITE);
    if (w.L > 6) front(k, w);
    if (!rooms) { tile(w, 0, w.L, G, step, N, 1, 2, 24); w.box('vertex', 0, w.L, top, top + 0.9, -0.2, 0.2, WHITE); continue; }
    tile(w, 0, w.L, G, step, N, 0, 2, 22); for (let f = 0; f < N; f++) { const y = G + f * step; if (f) w.box('vertex', 0, w.L, y - 0.35, y + 0.15, 0, 1.3, WHITE); w.rect('vertex', 0, w.L, y + 0.15, y + 1.0, 1.24, RAIL); } if (!k.lite) for (let j = 0, n = Math.round(w.L / 3.7); j <= n; j++) w.box('vertex', j * (w.L - 0.14) / n, j * (w.L - 0.14) / n + 0.14, G, top, 0, 1.2, WHITE);
    w.box('vertex', 0, w.L, top - 0.3, top + 0.9, -0.2, 1.4, WHITE); if (w.n[0] < -0.9 && mid < cx && (!best || w.L > best.L)) best = w;   // the longest wall towards the town carries the sign
  }
  k.polygon('vertex', ring, base + top + 0.3, col('#c4c1b8'));
  if (best) { const a = 0.12 * best.L, b = 0.88 * best.L; best.box('vertex', a, b, top + 0.5, top + 4.4, -5, -1.2, WHITE); best.image('towers', a + 1, b - 1, top + 1, top + 4, -1.12, SIGNS[1], ONE); }
  return top + 0.9;
}

export function buildTowers({ city, H, mats, T, low }) {
  const group = new THREE.Group(), items = [], stats = {}, map = sheet(false), towers = new THREE.MeshLambertMaterial({ map, color: new THREE.Color(1.3, 1.3, 1.3), vertexColors: true, alphaTest: 0.4, emissive: 0xffffff, emissiveMap: sheet(true), emissiveIntensity: T.windows * 0.8 }), lobby = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color().setScalar(Math.min(1, 0.12 + T.windows * 0.7)) }), all = { ...mats, towers, lobby };
  for (const [id, make] of [[RISCAL, riscal], [LUCENTUM, lucentum], [MELIA, melia]]) {
    const b = city.buildings.find((q) => q.id === id); if (!b) continue; const ring = pairs(b.p), base = Math.min(...ring.map((q) => H(...q))) - 0.1; stats[id] = [];
    const g = [false, true].map((lite) => { const k = new Kit(lite); make(k, ring, base); const m = k.build(all, 'real tower ' + id, lite); group.add(m); stats[id].push(m.userData.tris); return m; }), xs = ring.map((q) => q[0]), zs = ring.map((q) => q[1]);
    items.push({ g, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] }); }
  const near = low ? 110 : 220; group.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = false; o.updateMatrixWorld(true); } });
  const update = (p) => { for (const { g, box } of items) { const d = Math.hypot(Math.max(box[0] - p.x, 0, p.x - box[1]), Math.max(box[2] - p.z, 0, p.z - box[3])); g[0].visible = d < near; g[1].visible = d >= near; } }; update({ x: 1e6, z: 0 });
  return { group, update, stats };
}
