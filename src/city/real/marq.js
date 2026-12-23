// MARQ, the archaeological museum in the old hospital of San Juan de Dios: two towers over a colonnade, and comb-like wards that end in round bays
// with a balustraded terrace. Redrawn by eye after open photos (docs/report-real-look.md); the far end behind the wards is on none of them.
import * as THREE from 'three';
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';

export const MARQ = 'way/22749867', MARQ_FRONT = [[240, 241]];
const WALL = col('#ffffff'), CREAM = col('#ffe6c4', 1.2), STONE = col('#f6e6cc', 1.25), DARK = col('#33302c'), BLIND = col('#b9c0b4'), BLACK = col('#191b1d'), ROOF = col('#c2b49c'), TILE = col('#4a3b30'), PAVE = col('#d8cdb8');
const FLOOR = 1.25, LOW = 6.3, HIGH = 10.3, TOWER = 14.6, PAR = 0.95;

// pinkish blocks with pale joints, 4 x 3.6 m
export function marqStone() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#ead2b4'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { const v = ((r * 7 + ((i + 4) % 4) * 5) % 9) - 4; g.fillStyle = `rgb(${214 + v},${184 + v},${153 + v})`; g.fillRect(i * 128 + (r % 2) * 64 + 2, r * 64 + 2, 124, 60); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 4, 1 / 3.6); t.anisotropy = 8; return t;
}
// the lettering over the colonnade and the tile picture of the attic, drawn anew: a monk helping a sick man on a stair
export function marqArt() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#efdfc6'; g.fillRect(0, 0, 640, 512); g.fillStyle = '#6d5a3c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 84px Georgia, serif'; 'MARQ'.split('').forEach((s, i) => g.fillText(s, 110 + i * 140, 60)); g.font = '600 38px Georgia, serif'; g.fillText('MUSEO ARQUEOLÓGICO DE ALICANTE', 320, 142, 620);
  g.fillStyle = '#b5ada2'; g.fillRect(0, 180, 640, 66); g.fillStyle = '#f7f6f2'; g.font = '700 58px Arial, sans-serif'; g.fillText('ALACANT TERMINAL', 320, 216, 610); g.fillStyle = '#2438a0'; g.fillRect(0, 246, 640, 44); g.fillStyle = '#ffffff'; g.font = '700 34px Arial, sans-serif'; g.fillText('i   TOURIST INFO ALICANTE', 320, 270, 600);   // the station (station.js)
  // plain posters for the bullring (arena.js): colours and the name of the place, no real event
  [['#2f5f9e', '#f2c84b'], ['#c23a55', '#f7ead8'], ['#e9a23b', '#7a2131'], ['#2c8a83', '#f4efe2']].forEach(([f, i], n) => { const x = n * 160; g.fillStyle = f; g.fillRect(x, 292, 158, 220); g.fillStyle = i; g.beginPath(); g.arc(x + 79, 402, 46, 0, 7); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(x + 79, 402, 26, 0, 7); g.fill(); g.fillStyle = i; g.font = '700 26px Georgia, serif'; g.fillText('PLAZA', x + 79, 320, 140); g.fillText('DE TOROS', x + 79, 344, 146); g.fillText('ALICANTE', x + 79, 482, 146); });
  const X = 640, W = 384; g.fillStyle = '#e8c14a'; g.fillRect(X, 0, W, 512); g.strokeStyle = '#1d4aa8'; g.lineWidth = 7;
  for (let i = 0; i < 40; i++) { const s = i / 40 * 4, k = Math.floor(s), f = s - k, [x, y] = [[f * 352 + 16, 20], [364, f * 480 + 16], [368 - f * 352, 492], [20, 496 - f * 480]][k]; g.beginPath(); g.arc(X + x, y, 13, i, i + 4.6); g.stroke(); }
  g.fillStyle = '#16264e'; g.fillRect(X + 40, 42, W - 80, 428); const s = g.createLinearGradient(0, 48, 0, 464); s.addColorStop(0, '#93a7ad'); s.addColorStop(0.5, '#a3a58a'); s.addColorStop(1, '#a9853c'); g.fillStyle = s; g.fillRect(X + 46, 48, W - 92, 416);
  g.fillStyle = '#7d6428'; for (let i = 0; i < 6; i++) g.fillRect(X + 46, 330 + i * 24, W - 92, 5);
  const body = (x, y, w, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(X + x - w * 0.3, y); g.lineTo(X + x + w * 0.3, y); g.lineTo(X + x + w / 2, y + h); g.lineTo(X + x - w / 2, y + h); g.fill(); g.fillStyle = '#c79a72'; g.beginPath(); g.arc(X + x, y - 15, 16, 0, 7); g.fill(); };
  body(112, 180, 78, 190, '#a43a2c'); body(182, 150, 86, 240, '#1c2338'); body(218, 205, 62, 110, '#e4dcc8'); body(290, 300, 44, 110, '#c98b34');
  g.fillStyle = '#f1ead8'; for (const y of [22, 488]) { g.beginPath(); g.ellipse(X + W / 2, y, 58, 18, 0, 0, 7); g.fill(); } g.fillStyle = '#16264e'; g.font = '600 22px Georgia, serif'; g.fillText('1928', X + W / 2, 23); g.font = '600 15px Georgia, serif'; g.fillText('SAN JUAN DE DIOS', X + W / 2, 489, 104);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const inside = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };

// the yellow wall of Carrer d'Indalecio Prieto with its stone piers and the iron fence on top; the plain retaining wall of the map is inside it
const STREET = [[925, -895], [844.9, -821.5]], YELLOW = col('#ffe48a', 2.4), IRON = col('#26282a');
function streetWall(k, H) {
  const [a, c] = STREET, l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = k.lite ? 9 : 22, f = (i) => [a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n], e = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l], hi = (q) => Math.max(...[-3, -1, 0, 1, 3].map((v) => H(q[0] + e[0] * v, q[1] + e[1] * v)));
  const tops = Array.from({ length: n + 1 }, (_, i) => hi(f(i)) + 0.45);
  for (let i = 0; i < n; i++) {
    const top = Math.max(tops[i], tops[i + 1]);
    for (const [A, B] of [[f(i), f(i + 1)], [f(i + 1), f(i)]]) { const W = new Wall(k, { a: A, b: B }, top); W.rect('vertex', 0, W.L, -4.5, 0, 0.42, YELLOW); W.box('stone', 0, W.L, 0, 0.2, 0, 0.5, STONE); }
    const W = new Wall(k, { a: f(i), b: f(i + 1) }, top); W.rail(0.3, W.L - 0.3, 0.2, 0, 1.45, IRON, false);
    k.revolve('stone', f(i)[0], f(i)[1], top, [[0.42, -0.4], [0.42, 1.65], [0.5, 1.7], [0.5, 1.82], [0.02, 2.0]], 4, STONE, { a0: Math.atan2(e[1], e[0]) + Math.PI / 4, smooth: false });
  }
}

export function marq(k, b, base, H) {
  if (H) streetWall(k, H);
  const p = pairs(b.p), n = p.length, A = p[240], B = p[241], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], O = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // t: across, from the middle of the colonnade; s: into the building
  const at = (t, s) => [O[0] + d[0] * t - d[1] * s, O[1] + d[1] * t + d[0] * s], ts = ([x, z]) => { const X = x - O[0], Z = z - O[1]; return [X * d[0] + Z * d[1], -X * d[1] + Z * d[0]]; };
  const q = p.map(ts), out = ([t, s]) => Math.abs(t + 0.0125 * s);
  const wall = (ring, a, c) => { const W = new Wall(k, { a, b: c }, base), m = W.P(W.L / 2, 0, 0.3); return inside(ring, m[0], m[2]) ? new Wall(k, { a: c, b: a }, base) : W; };
  const pane = (W, u0, u1, y0, y1, z = -0.22) => { if (k.lite) { W.rect('vertex', u0, u1, y0, y1, 0.03, BLIND); return; } W.rect('vertex', u0, u1, y0, y1, z, DARK); W.rect('vertex', u0 + 0.1, u1 - 0.1, y0 + 0.12, y1 - 0.1, z + 0.01, BLIND, col('#8d9a94')); };
  const cornice = (W, y, s = 0.3) => W.profile('trim', -s * 0.6, W.L + s * 0.6, [[0, y - 0.32], [s * 0.4, y - 0.26], [s * 0.5, y - 0.12], [s, y - 0.04], [s, y + 0.06], [0, y + 0.06]], CREAM);
  const rail = (W, y, balls) => { if (W.L < 1.3) W.box('trim', 0, W.L, y, y + PAR, -0.24, 0, CREAM); else W.balustrade(0, W.L, y, 0, PAR, CREAM, { piers: Math.max(1, Math.round(W.L / 6)), step: 1.5 }); if (balls && !k.lite) for (const u of [0.2, W.L - 0.2]) { const c = W.P(u, 0, -0.14); k.revolve('trim', c[0], c[2], base + y + PAR, [[0.06, 0], [0.09, 0.08], [0.24, 0.2], [0.27, 0.33], [0.2, 0.5], [0.02, 0.57]], 8, CREAM, { smooth: true }); } };
  // a wall with a rough foot; `wins` are [middle, width, from, to]
  const face = (W, y0, y1, wins, foot = true) => { if (foot) { W.rect('stone', 0, W.L, -6, FLOOR, 0.08, STONE); W.flat('vertex', 0, W.L, FLOOR, 0, 0.08, 1, CREAM); } const hs = wins.filter(([u, w]) => u - w / 2 > 0.15 && u + w / 2 < W.L - 0.15).map(([u, w, a, c]) => ({ u0: u - w / 2, u1: u + w / 2, y0: a, y1: c, d: 0.24 })); W.holes('marq', 0, W.L, foot ? FLOOR : y0, y1, hs, WALL);
    for (const h of hs) { pane(W, h.u0, h.u1, h.y0, h.y1); if (!k.lite && h.u1 - h.u0 > 0.9 && h.y1 < LOW) { W.box('trim', h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.14, h.y0, 0, 0.08, CREAM); W.rect('trim', h.u0 + 0.05, h.u1 - 0.05, FLOOR + 0.1, h.y0 - 0.24, 0.03, CREAM); W.rect('trim', h.u0 + 0.05, h.u1 - 0.05, h.y1 + 0.2, h.y1 + 0.5, 0.03, CREAM); } } };
  const row = (L, step = 3.5) => { const m = Math.max(1, Math.round((L - 0.6) / step)); return Array.from({ length: m }, (_, i) => [L * (i + 0.5) / m, 1.25, 2.35, 5.15]); };
  const slim = (u, high) => [-1.35, -0.45, 0.45, 1.35].flatMap((x) => (high ? [[u + x, 0.42, 7.15, 8.75], [u + x, 0.42, 8.95, 9.4]] : [[u + x, 0.42, 2.3, 4.5], [u + x, 0.42, 4.75, 5.3]]));

  // the ground floor follows the footprint; the round bays are turned separately
  const LAST = 105, bays = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; if (i >= 237 && i <= 242) continue; const r = [out(q[i]), out(q[j])], W = wall(p, p[i], p[j]), s = Math.min(q[i][1], q[j][1]), lo = Math.min(...r), hi = Math.max(...r);
    if (s > LAST - 19 && (i > 105 && i < 131)) { face(W, 0, LOW, W.L > 3 ? row(W.L, 4) : []); cornice(W, LOW, 0.25); rail(W, LOW + 0.06); continue; }   // the unseen end
    if (lo > 38.2 && !(W.L > 3)) continue;   // the bay
    const ward = W.L > 15; let wins = [];
    if (ward && hi > 34.9 && s < 20) { const end = W.o.a[0] === p[r[0] > r[1] ? i : j][0] ? 2.4 : W.L - 2.4; wins = [...slim(end), ...row(W.L - 5).map(([u, ...v]) => [end < 5 ? u + 5 : u, ...v])]; } else if (ward) wins = row(W.L); else if (W.L > 3.8 && lo > 33) wins = slim(W.L / 2); else if (W.L > 4) wins = row(W.L, 3.2);
    face(W, 0, LOW, wins); cornice(W, LOW); if (ward || lo < 12) rail(W, LOW + 0.06);
  }
  k.polygon('stone', p, base + LOW - 0.1, ROOF, 4);

  // the ends of the wards: one storey more, a bay in front with a terrace on it
  const box = (ring, y0, y1, wins, balls, tall = 0.95) => { for (let i = 0; i < ring.length; i++) { const W = wall(ring, ring[i], ring[(i + 1) % ring.length]); face(W, y0, y1, wins ? wins(W, i) : [], false); cornice(W, y1); rail(W, y1 + 0.06, balls); } k.polygon('stone', ring, base + y1 - 0.05, ROOF, 4); return tall; };
  const ENDS = [[35.2, 6.35, 17.1, 1, 30.7], [39, 25.1, 35.2, 1, 34.6], [38.8, 41.6, 51.95, 1, 34.4], [38.5, 58.3, 68.7, 1, 34.1], [38.2, 74.7, 85.4, 1, 33.8], [-35.7, 5.5, 16.5, -1, -31.2], [-40.2, 23.4, 33.6, -1, -35.8], [-40.4, 40.1, 50.4, -1, -36.1], [-40.65, 56.9, 67.1, -1, -36.3], [-40.95, 73.6, 83.7, -1, -36.5]];
  for (const [t, s0, s1, dir, t1] of ENDS) {
    const ring = [at(t, s0), at(t, s1), at(t1, s1), at(t1, s0)], m = (s0 + s1) / 2, R = 4.15;
    box(ring, LOW, HIGH, (W, i) => (i === 0 ? [[W.L / 2, 1.1, 6.9, 9.0]] : i === 2 ? [] : slim(W.L / 2, true)), true);
    const E = wall(ring, ring[0], ring[1]), h = { u0: E.L / 2 - 0.55, u1: E.L / 2 + 0.55, y0: 6.9, y1: 9.55, rise: 0.55 }; if (!k.lite) { E.rect('trim', h.u0 - 0.35, h.u0 - 0.02, 6.9, 9.0, 0.07, CREAM); E.rect('trim', h.u1 + 0.02, h.u1 + 0.35, 6.9, 9.0, 0.07, CREAM); E.arch('trim', h, 0.34, 0.08, CREAM); }
    const c = at(t + dir * 0.35, m), o = [d[0] * dir, d[1] * dir], a = Math.atan2(o[1], o[0]), S = new Wall(k, { c, r: R, a0: a + Math.PI * 0.58 }, base), L = R * Math.PI * 1.16, w = 1.35, us = [-2, -1, 0, 1, 2].map((i) => L / 2 + i * 2.15);
    S.rect('stone', 0, L, -6, FLOOR, 0.1, STONE); S.flat('vertex', 0, L, FLOOR, 0, 0.1, 1, CREAM); const hs = us.map((u) => ({ u0: u - w / 2, u1: u + w / 2, y0: 2.2, y1: 4.75, d: 0.2 })); S.holes('trim', 0, L, FLOOR, LOW, hs, CREAM); for (const g of hs) pane(S, g.u0, g.u1, g.y0, g.y1, -0.18);
    if (!k.lite) { for (let i = 0; i <= 5; i++) { const u = L / 2 + (i - 2.5) * 2.15; S.box('trim', u - 0.2, u + 0.2, 1.7, 4.85, 0, 0.13, CREAM); S.box('trim', u - 0.27, u + 0.27, 4.72, 4.95, 0, 0.2, CREAM); } for (const u of us) S.box('trim', u - 0.75, u + 0.75, 5.2, 5.65, 0, 0.05, CREAM); }
    S.profile('trim', 0, L, [[0, LOW - 0.35], [0.12, LOW - 0.28], [0.3, LOW - 0.05], [0.3, LOW + 0.06], [0, LOW + 0.06]], CREAM); S.balustrade(0, L, LOW + 0.06, 0.05, PAR, CREAM, { piers: 0, step: 1.6 });
    k.polygon('stone', Array.from({ length: 13 }, (_, i) => { const f = a - Math.PI / 2 + Math.PI * i / 12; return [c[0] + Math.cos(f) * R, c[1] + Math.sin(f) * R]; }).concat([at(t, m - R), at(t, m + R)].sort((x, y) => (dir > 0 ? 1 : -1) * (Math.hypot(x[0] - c[0] - Math.cos(a + Math.PI / 2) * R, x[1] - c[1] - Math.sin(a + Math.PI / 2) * R) - Math.hypot(y[0] - c[0] - Math.cos(a + Math.PI / 2) * R, y[1] - c[1] - Math.sin(a + Math.PI / 2) * R)) * (dir > 0 ? 1 : -1))), base + LOW + 0.02, ROOF, 4);
    bays.push(c);
  }

  // the long middle, two storeys high
  box([at(10.7, 2.6), at(10.6, 12.8), at(7.6, 12.8), at(7, 88), at(-9.6, 88), at(-8.2, 12.8), at(-10.8, 12.8), at(-10.7, 2.6)], LOW, HIGH, (W) => (W.L > 20 ? Array.from({ length: Math.round(W.L / 4.2) }, (_, i) => [(i + 0.5) * 4.2, 1.1, 7.2, 9.1]) : W.L > 9 ? [2.5, 5.1].map((u) => [u, 1.1, 7.2, 9.1]) : []), false);

  // the colonnade: four pillars, a hall behind them, five steps, the name on the beam and the terrace above
  const F = new Wall(k, { a: p[241], b: p[240] }, base), m = F.P(F.L / 2, 0, 1), front = inside(p, m[0], m[2]) ? new Wall(k, { a: p[240], b: p[241] }, base) : F, L = front.L, HALL = -2.7;
  front.rect('marq', 0, L, FLOOR, LOW, HALL, WALL); front.flat('stone', -0.1, L + 0.1, FLOOR, HALL, 0.1, 1, PAVE); front.flat('vertex', 0, L, 5.2, HALL, 0, -1, col('#bfa67c')); for (const [u, s] of [[0, 1], [L, -1]]) front.side('marq', u, FLOOR, 5.2, HALL, 0, s, WALL);
  for (const f of [0.17, 0.5, 0.83]) { front.box('trim', L * f - 0.95, L * f + 0.95, FLOOR, 4.75, HALL, HALL + 0.08, CREAM); front.rect('vertex', L * f - 0.72, L * f + 0.72, FLOOR, 4.5, HALL + 0.1, BLACK); }
  for (let i = 0; i < 5; i++) front.box('stone', 0.05, L - 0.05, -2, FLOOR * (5 - i) / 5 - 0.01, i * 0.34, (i + 1) * 0.34 + (i ? 0 : 0.02), PAVE);
  for (const u of [0.42, L * 0.345, L * 0.655, L - 0.42]) { front.box('trim', u - 0.36, u + 0.36, FLOOR, FLOOR + 0.3, -0.76, -0.04, CREAM); front.box('trim', u - 0.29, u + 0.29, FLOOR + 0.3, 4.75, -0.69, -0.11, CREAM); front.box('trim', u - 0.4, u + 0.4, 4.75, 5.2, -0.8, 0, CREAM); }
  front.box('trim', 0, L, 5.2, LOW, -0.8, 0, CREAM); front.flat('stone', 0, L, LOW + 0.04, HALL, 0, 1, ROOF); cornice(front, LOW); front.balustrade(0, L, LOW + 0.06, 0.06, PAR, CREAM, { piers: 2 });
  if (!k.lite) front.image('marqart', L / 2 - 2.9, L / 2 + 2.9, 5.24, 5.98, 0.02, [0.005, 0.655, 0.62, 0.995]);
  // the storey above the hall, with the tile picture under its little roof
  const U = wall([at(6, 2.6), at(6, 12), at(-6, 12), at(-6, 2.6)], at(6, 2.6), at(-6, 2.6)), M = U.L / 2; for (const u of [M - 2.9, M + 2.9, M]) { pane(U, u - 0.6, u + 0.6, 7.3, 8.8, 0.02); if (!k.lite) for (const [a, c, y, t] of [[u - 0.82, u - 0.62, 7.2, 9.1], [u + 0.62, u + 0.82, 7.2, 9.1], [u - 0.82, u + 0.82, 8.85, 9.1]]) U.box('trim', a, c, y, t, 0, 0.08, CREAM); }
  U.box('trim', M - 1.45, M + 1.45, HIGH - 0.3, HIGH + 3.5, -0.5, 0.45, CREAM); U.profile('trim', M - 1.3, M + 1.3, [[0, HIGH - 1.2], [0.2, HIGH - 0.9], [0.45, HIGH - 0.5], [0.55, HIGH - 0.3], [0, HIGH - 0.25]], CREAM);
  if (k.lite) U.rect('vertex', M - 1, M + 1, HIGH + 0.1, HIGH + 2.8, 0.47, col('#6d7c96')); else { U.image('marqart', M - 1.02, M + 1.02, HIGH + 0.08, HIGH + 2.85, 0.47, [0.627, 0.002, 0.998, 0.998]); for (const s of [-1, 1]) { U.box('trim', M + s * 1.9 - 0.45, M + s * 1.9 + 0.45, HIGH, HIGH + 1.5, -0.4, 0.2, CREAM); const c = U.P(M + s * 1.95, 0, -0.1); k.revolve('trim', c[0], c[2], base + HIGH + 1.5, [[0.3, 0], [0.16, 0.25], [0.24, 0.5], [0.2, 0.85], [0.02, 1.1]], 8, CREAM, { smooth: true }); } }
  { const y = HIGH + 3.5, e = [U.P(M - 1.9, y, 1.15), U.P(M + 1.9, y, 1.15), U.P(M + 1.9, y, -0.9), U.P(M - 1.9, y, -0.9)], r = [U.P(M - 1.1, y + 0.85, 0.1), U.P(M + 1.1, y + 0.85, 0.1)]; k.plate('tile', [e[0], e[1], r[1], r[0]], TILE, [0, 0, 3.8, 0, 3, 1.3, 0.8, 1.3]); k.plate('tile', [e[2], e[3], r[0], r[1]], TILE, [0, 0, 3.8, 0, 3, 1.3, 0.8, 1.3]); k.plate('tile', [e[1], e[2], r[1], r[1]], TILE); k.plate('tile', [e[3], e[0], r[0], r[0]], TILE); k.plate('vertex', e, col('#2e241d'), undefined, false); }

  // the towers: one tall window a floor, a round balcony in front, a belvedere with arches and four obelisks
  for (const [t0, t1, s0] of [[5.95, 10.6, -1.95], [-10.7, -5.95, -2.2]]) {
    const s1 = 2.6, ring = [at(t0, s0), at(t1, s0), at(t1, s1), at(t0, s1)];
    for (let i = 0; i < 4; i++) {
      const W = wall(ring, ring[i], ring[(i + 1) % 4]), u = W.L / 2, side = i === 0 || i === (t0 > 0 ? 1 : 3); face(W, 0, HIGH, side ? [[u, 1.25, 2.35, 5.3], [u, 1.05, 7.0, 9.2]] : [], true); cornice(W, LOW); cornice(W, HIGH);
      const hs = [-1.18, 0, 1.18].map((x) => ({ u0: u + x - 0.42, u1: u + x + 0.42, y0: 11.3, y1: 13.35, rise: 0.4, d: 0.3 })); W.holes('marq', 0, W.L, HIGH, TOWER, hs, WALL); for (const h of hs) { W.window(h, { frame: DARK, lit: 0, seed: i }); W.arch('trim', h, 0.16, 0.05, CREAM); } if (!k.lite) W.box('trim', 0.3, W.L - 0.3, 11.1, 11.28, 0, 0.12, CREAM);
      cornice(W, TOWER, 0.36); W.balustrade(0, W.L, TOWER + 0.06, 0, PAR, CREAM, { piers: 1 }); const c = W.P(0.24, 0, -0.24); k.revolve('trim', c[0], c[2], base + TOWER, [[0.34, 0], [0.34, 1.15], [0.24, 1.2], [0.09, 2.0], [0.01, 2.1]], 4, CREAM, { a0: Math.atan2(d[1], d[0]) + Math.PI / 4, smooth: false });
      if (i === 0) { const c = W.P(u, 0, 0); k.revolve('trim', c[0], c[2], base + 5.75, [[0.12, 0], [0.22, 0.16], [0.35, 0.3], [0.9, 0.55], [1.15, 0.9], [1.25, 0.96], [1.25, 1.1], [0, 1.1]], 16, CREAM, { smooth: true }); const R = new Wall(k, { c: [c[0], c[2]], r: 1.15, a0: Math.atan2(W.n[1], W.n[0]) + Math.PI / 2 }, base); R.balustrade(0, 1.15 * Math.PI, 6.85, 0, 0.9, CREAM, { piers: 0, step: 1.2 }); }
    }
    k.polygon('stone', ring, base + TOWER, ROOF, 4);
  }
}
