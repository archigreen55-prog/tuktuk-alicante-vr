// Plaza Mar 2, the shopping centre above the Avinguda de Dénia (OpenStreetMap way/1457824001), modelled after three open photos (Wikimedia Commons:
// Zarateman, public domain; Carlos Quesada; Varondán): pink walls in cream frames between pale pillars, the open porch at the west corner, the
// high block of the cinemas, the grey vault on the roof, the blue posters on the stair tower and the steel footbridge over the avenue.
// The plan and both car parks come from the map. The heights are measured on the photos; the back and the north-east side are a guess.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { Kit, col } from './kit.js';
import { car } from './props.js';
import { drapePolygon } from '../buildCity.js';
import { CAR_PARK, EDGE, LEVEL, AXIS, toWorld, toLocal } from './plazaMarShape.js';

const LOW = 10.4, MID = 15.8, HIGH = 22.6, DECK2 = 9.4, FOOT = 24, W = 1024;   // metres above the car park: first and second cornice, the cinemas, the upper car park; how far the walls go down
const PINK = col('#b27f79', 1.1), PALE = col('#dcc4ab', 1.1), CREAM = col('#ecdcba', 1.12), SHADE = col('#b79f88', 1.0), DARK = col('#2d2a2c'), ROOF = col('#a9a49b'), LINE = col('#d9d9d4'), STEEL = col('#d5d3cc'), RUST = col('#4a3a33'), GREY = col('#9aa3b0', 1.1), RED = col('#6f3a3b'), GLASS = col('#4b5a62'), WALL = col('#c3b49b');

// one sheet for everything written: the posters, the names on the roof, the sign of the cinemas
const CELLS = { posters: [0, 0, 1024, 560], name: [0, 570, 1024, 730], cinema: [0, 740, 420, 850], shop: [440, 740, 1024, 900], dark: [0, 860, 420, 1010], flag: [440, 910, 500, 1020] };
function sheet() {
  const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); g.textBaseline = 'middle';
  const text = (s, x, y, size, color, align = 'left', face = 'Georgia, "Times New Roman", serif', max) => { g.font = `bold ${size}px ${face}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y, max); };
  for (const [x, w] of [[0, 345], [365, 245], [630, 394]]) { const f = g.createLinearGradient(0, 0, 0, 560); f.addColorStop(0, '#2c6fae'); f.addColorStop(1, '#3a93cc'); g.fillStyle = f; g.fillRect(x, 0, w, 560); g.fillStyle = '#1f527f'; g.fillRect(x, 272, w, 5); }
  g.globalAlpha = 0.35; text('RESTAURANTES', 20, 235, 62, '#bfe3f5', 'left', undefined, 560); text('Ocio', 400, 440, 250, '#bfe3f5', 'left', undefined, 560); text('Moda', 700, 165, 110, '#bfe3f5'); g.globalAlpha = 1;
  text('PLAZA', 172, 56, 92, '#1b2f55', 'center', undefined, 310); text('MAR', 487, 56, 92, '#1b2f55', 'center', undefined, 215); text('2', 720, 66, 130, '#1b2f55', 'center');
  for (const x of [165, 487]) { g.fillStyle = '#c93a3a'; g.beginPath(); g.moveTo(x, 28); g.lineTo(x + 24, 88); g.lineTo(x - 24, 88); g.fill(); }
  text('CINES', 50, 320, 58, '#fff'); text('OCIO', 450, 310, 52, '#fff'); text('TIENDAS', 660, 310, 52, '#e4f3fb'); text('Tiendas', 40, 470, 90, '#fff'); text('Restaurantes', 660, 240, 52, '#fff'); text('Restaurantes', 660, 520, 46, '#e4f3fb');
  text('PLAZA MAR 2', 512, 655, 150, '#e6e9ee', 'center', undefined, 1000);
  g.fillStyle = '#2340a8'; g.fillRect(0, 740, 420, 110); text('KINEPOLIS', 210, 800, 72, '#fff', 'center', 'Arial, sans-serif', 390);
  text('Alcampo', 732, 822, 150, '#c62f3c', 'center', 'Arial, sans-serif', 570);
  g.fillStyle = '#33343a'; g.fillRect(0, 860, 420, 150); g.fillStyle = '#8c8d92'; for (let i = 0; i < 7; i++) g.fillRect(12 + i * 60, 870 + (i % 3) * 16, 34, 110 - (i % 3) * 16); text('MODA', 210, 935, 92, '#fff', 'center');
  g.fillStyle = '#6a4a86'; g.fillRect(440, 910, 60, 40); g.fillStyle = '#e2c04a'; g.fillRect(440, 950, 60, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// the ground mesh is simplified and may stand above the car park where its rim comes down: none is drawn under it
export function cutPlazaMar(g) {
  g.beginPath(); CAR_PARK.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 0.5; g.stroke();
}

export function buildPlazaMar({ H, mats, low, T }) {
  const group = new THREE.Group(); group.name = 'real plaza mar'; const k = new Kit(false), Y = LEVEL, fences = [], ONE = col('#ffffff');
  const P = (u, v, y) => { const [x, z] = toWorld(u, v); return [x, Y + y, z]; }, N = (a, b) => [AXIS[0] * a - AXIS[1] * b, 0, AXIS[1] * a + AXIS[0] * b];
  const TILE = { plaster: 2.4, trim: 3, stone: 2.6, asphalt: 3 }, uvOf = (m, l, y0, y1) => { const t = TILE[m] || 1; return [0, y0 / t, l / t, y0 / t, l / t, y1 / t, 0, y1 / t]; };
  // an upright face from a to b in local metres, seen from the side `n`, moved out by z
  const face = (m, a, b, y0, y1, c, n, z = 0) => { const q = (p, y) => P(p[0] + n[0] * z, p[1] + n[1] * z, y), w = N(...n); k.quad(m, [q(a, y0), q(b, y0), q(b, y1), q(a, y1)], [w, w, w, w], uvOf(m, Math.hypot(b[0] - a[0], b[1] - a[1]), y0, y1), c); };
  const flat = (m, u0, u1, v0, v1, y, c, s = 1) => { const n = [0, s, 0], t = TILE[m] || 1; k.quad(m, [P(u0, v0, y), P(u1, v0, y), P(u1, v1, y), P(u0, v1, y)], [n, n, n, n], [u0 / t, v0 / t, u1 / t, v0 / t, u1 / t, v1 / t, u0 / t, v1 / t], c); };
  const box = (u0, u1, v0, v1, y0, y1, c, m = 'vertex', top = c, under = false) => { face(m, [u0, v0], [u1, v0], y0, y1, c, [0, -1]); face(m, [u0, v1], [u1, v1], y0, y1, c, [0, 1]); face(m, [u0, v0], [u0, v1], y0, y1, c, [-1, 0]); face(m, [u1, v0], [u1, v1], y0, y1, c, [1, 0]); flat(m, u0, u1, v0, v1, y1, top); if (under) flat(m, u0, u1, v0, v1, y0, c, -1); };
  const sign = (cell, a, b, y0, y1, n, z) => { const [x0, t0, x1, t1] = CELLS[cell], q = (p, y) => P(p[0] + n[0] * z, p[1] + n[1] * z, y), w = N(...n); k.quad('mall', [q(a, y0), q(b, y0), q(b, y1), q(a, y1)], [w, w, w, w], [x0 / W, 1 - t1 / W, x1 / W, 1 - t1 / W, x1 / W, 1 - t0 / W, x0 / W, 1 - t0 / W], ONE); };

  // a front of pillars and framed panels under a cornice; porch: the panels stop above an open walk
  function front(a, b, n, y0, y1, o = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) return; const d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], at = (s) => [a[0] + d[0] * s, a[1] + d[1] * s], bays = Math.max(1, Math.round(L / 8.8)), w = L / bays, c = y1 - 2.3, bottom = o.porch ? y0 + 4.3 : y0;
    face('plaster', a, b, bottom, c, PINK, n);
    if (y0 <= 0) face('plaster', a, b, -(o.foot ?? 1.2), Math.max(0, bottom === y0 ? y0 : 0), SHADE, n);
    // the cornice: a band, a lip and the parapet
    face('trim', a, b, c, y1, PALE, n, 0.35); for (const [y, h, z] of [[c, 0.35, 0.62], [y1 - 0.45, 0.45, 0.8]]) { face('trim', a, b, y, y + h, PALE, n, z); const q = [n[0] * z, n[1] * z], up = [0, 1, 0], dn = [0, -1, 0]; for (const [yy, m] of [[y + h, up], [y, dn]]) k.quad('vertex', [P(a[0], a[1], yy), P(b[0], b[1], yy), P(b[0] + q[0], b[1] + q[1], yy), P(a[0] + q[0], a[1] + q[1], yy)], [m, m, m, m], [0, 0, 1, 0, 1, 1, 0, 1], PALE); }
    for (let i = 0; i <= bays; i++) {
      const s = Math.min(L - 0.65, Math.max(0.65, i * w)), z = 0.45, p = at(s - 0.65), q = at(s + 0.65); face('trim', p, q, y0, c, PALE, n, z);
      for (const [e, m] of [[p, -1], [q, 1]]) { const t = [d[0] * m, d[1] * m], g = N(...t); k.quad('trim', [P(e[0], e[1], y0), P(e[0] + n[0] * z, e[1] + n[1] * z, y0), P(e[0] + n[0] * z, e[1] + n[1] * z, c), P(e[0], e[1], c)], [g, g, g, g], [0, 0, 0.15, 0, 0.15, 2, 0, 2], PALE); }
      if (i === bays) continue; const s0 = i * w + 1.7, s1 = (i + 1) * w - 1.7, t0 = bottom + (o.porch ? 0.6 : 1.1), t1 = c - 0.7;
      if (t1 - t0 > 1.5) for (const [x0, x1, h0, h1] of [[s0, s1, t1 - 0.17, t1], [s0, s1, t0, t0 + 0.17], [s0, s0 + 0.17, t0, t1], [s1 - 0.17, s1, t0, t1]]) face('vertex', at(x0), at(x1), h0, h1, CREAM, n, 0.05);
      if (o.doors && rand(i * 3.3 + a[1]) < 0.45) face('vertex', at(s0 - 0.9), at(s0 - 0.05), y0 + 0.1, y0 + 2.2, RED, n, 0.04);
      if (o.gates && i % 3 === 1) face('vertex', at(s0), at(s1), 0, 3.4, RED, n, 0.06);
      if (o.flags) sign('flag', at(i * w - 0.4), at(i * w + 0.4), c - 3.6, c - 1.2, n, 0.55);
    }
    if (o.porch) {
      const r = 4.2, back = (p) => [p[0] - n[0] * r, p[1] - n[1] * r], A = back(a), B = back(b); face('plaster', A, B, 0, bottom, SHADE, n); { const m = [0, -1, 0]; k.quad('vertex', [P(a[0], a[1], bottom), P(b[0], b[1], bottom), P(B[0], B[1], bottom), P(A[0], A[1], bottom)], [m, m, m, m], [0, 0, 1, 0, 1, 1, 0, 1], SHADE); }
      for (let i = 0; i < bays; i++) { const g0 = back(at(i * w + 1.4)), g1 = back(at((i + 1) * w - 1.4)); face('room', g0, g1, 0.1, 3.3, ONE, n, 0.05); for (let e = 0; e <= 3; e++) { const p = [g0[0] + (g1[0] - g0[0]) * e / 3, g0[1] + (g1[1] - g0[1]) * e / 3]; face('vertex', [p[0] - d[0] * 0.05, p[1] - d[1] * 0.05], [p[0] + d[0] * 0.05, p[1] + d[1] * 0.05], 0, 3.3, STEEL, n, 0.08); } }
    }
  }
  const NW = [0, -1], SW = [-1, 0], SE = [0, 1], NE = [1, 0];
  // ---- the first storey, all the way round
  front([0, 0], [39.6, 0], NW, 0, LOW, { porch: true, flags: true }); front([39.6, -5.6], [39.6, 0], SW, 0, LOW); front([39.6, -5.6], [56, -5.6], NW, 0, LOW - 2); front([56, -5.6], [56, 0], NE, 0, LOW - 2);
  front([56, 0], [159, 0], NW, 0, LOW, { gates: true }); front([159, -6.5], [159, 0], SW, 0, LOW); front([159, -6.5], [177, -6.5], NW, 0, LOW, { gates: true }); front([177, -6.5], [177, 0], NE, 0, LOW); front([177, 0], [218, 0], NW, 0, LOW, { gates: true });
  front([0, 0], [0, 22], SW, 0, LOW, { porch: true, flags: true }); front([-7.4, 22], [0, 22], NW, 0, LOW - 2.4); front([-7.4, 22], [-7.4, 34], SW, 0, LOW - 2.4); front([-7.4, 34], [0, 34], SE, 0, LOW - 2.4); front([0, 34], [0, 106], SW, 0, LOW, { gates: true });
  { const C = [[0, 106], [3, 110], [7, 113.4], [11, 115], [15.6, 116]]; C.slice(1).forEach((q, i) => { const p = C[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; face('trim', p, q, -1.2, 6.4, PALE, n); }); }
  front([15.6, 116], [15.6, 130.6], SW, 0, LOW, { foot: 6 }); front([15.6, 130.6], [32, 130.6], SE, 0, LOW, { foot: 7 }); front([32, 130], [218, 130], SE, 0, LOW, { foot: 9 }); front([218, 0], [218, 130], NE, 0, LOW, { gates: true, foot: 8 });
  // roofs: the terrace over the porch, the plant decks, the upper car park
  flat('vertex', 0, 218, 0, 57, LOW - 1, ROOF); flat('vertex', 0, 47, 57, 106, LOW - 1, ROOF); flat('vertex', 11, 47, 106, 130.4, LOW - 1, ROOF); flat('asphalt', 47, 217.6, 57, 129.6, DECK2, ONE); flat('vertex', 39.6, 56, -5.6, 0, LOW - 3, ROOF); flat('vertex', -7.4, 0, 22, 34, LOW - 3.4, ROOF); flat('vertex', 159, 177, -6.5, 0, LOW - 1, ROOF);
  // ---- the second storey, set back over the porch, and the cinemas
  front([8, 7], [8, 98], SW, LOW - 1, MID); front([8, 7], [39.6, 7], NW, LOW - 1, MID); front([39.6, 0.9], [39.6, 7], SW, LOW - 1, MID); front([39.6, 0.9], [116, 0.9], NW, LOW - 1, MID, { doors: true }); front([47, 57], [47, 98], NE, LOW - 1, MID); front([8, 98], [47, 98], SE, LOW - 1, MID); front([47, 57], [116, 57], SE, LOW - 1, MID);
  flat('vertex', 8, 47, 7, 98, MID - 0.8, ROOF); flat('vertex', 39.6, 116, 0.9, 57, MID - 0.8, ROOF);
  front([116, 0.9], [202, 0.9], NW, LOW - 1, HIGH, { doors: true }); front([116, 0.9], [116, 57], SW, MID - 0.8, HIGH); front([116, 57], [202, 57], SE, LOW - 1, HIGH); front([202, 0.9], [202, 57], NE, LOW - 1, HIGH); flat('vertex', 116, 202, 0.9, 57, HIGH - 0.8, ROOF);
  // a row of windows on the south-west corner of the upper storey, the parapet of the car park
  for (let v = 72; v < 96; v += 2.6) face('vertex', [8, v], [8, v + 1.9], 11, 13, GLASS, SW, 0.1);
  // ---- the vault: grey sheets with ribs, its round end looks west
  { const R = 8.2, u0 = 34, yc = MID - 2.2, v0 = 26, v1 = 58, n = low ? 14 : 24, q = (i) => { const a = Math.PI * i / n; return [u0 - Math.cos(a) * R, yc + Math.sin(a) * R, a]; };
    for (let i = 0; i < n; i++) { const [a, ya, s] = q(i), [b, yb, t] = q(i + 1), g = (w) => { const h = N(-Math.cos(w), 0); return [h[0], Math.sin(w), h[2]]; }; k.quad('vertex', [P(a, v0, ya), P(a, v1, ya), P(b, v1, yb), P(b, v0, yb)], [g(s), g(s), g(t), g(t)], [0, 0, 1, 0, 1, 1, 0, 1], i % 2 ? GREY : col('#a5aebb', 1.1)); for (const [v, m] of [[v0, NW], [v1, SE]]) { const w = N(...m); k.quad('vertex', [P(a, v, yc), P(b, v, yc), P(b, v, yb), P(a, v, ya)], [w, w, w, w], [0, 0, 1, 0, 1, 1, 0, 1], i % 4 < 2 ? GREY : col('#939cab', 1.1)); } } }
  // machines on the roofs
  for (const [u, v, a, b, h, y] of [[62, 12, 7, 5, 3, MID], [73, 14, 4, 4, 4, MID], [92, 20, 12, 8, 2.4, MID], [100, 40, 6, 6, 3, MID], [70, 40, 10, 5, 2, MID], [20, 80, 6, 5, 2.4, MID], [130, 20, 8, 5, 2, HIGH], [160, 34, 9, 6, 2.6, HIGH], [185, 18, 6, 5, 2, HIGH], [24, 112, 7, 6, 2.2, LOW]]) box(u, u + a, v, v + b, y - 0.8, y + h - 0.8, GREY);
  // ---- the walk along the first cornice, the stair tower with its posters, a second stair with a dark poster
  const rail = (a, b, y, n, z) => { for (const h of [0.35, 0.7, 1.05]) face('vertex', a, b, y + h, y + h + 0.07, STEEL, n, z); }; for (const [a, b] of [[56, 158.4], [177.6, 218]]) { box(a, b, -2.4, -0.4, LOW - 1.3, LOW - 1, STEEL, 'vertex', STEEL, true); rail([a, 0], [b, 0], LOW - 1, NW, 2.4); }
  const steel = (u, v, y0, y1) => box(u - 0.12, u + 0.12, v - 0.12, v + 0.12, y0, y1, STEEL);
  for (const u of [39.4, 45.4, 50, 57]) for (const v of [-10.4, -6.4]) steel(u, v, 0, LOW + 0.6); for (const y of [3, 6, 9]) box(39.4, 57, -10.2, -6.4, y, y + 0.15, STEEL, 'vertex', STEEL, true); sign('posters', [57.2, -10.4], [39.2, -10.4], 1.1, LOW + 0.5, NW, 0.25); face('vertex', [39.2, -10.4], [57.2, -10.4], 1.1, LOW + 0.5, SHADE, SE, 0);
  for (const v of [22, 28, 34]) for (const u of [-11, -7.8]) steel(u, v, 0, 8.6); for (const y of [2.8, 5.6]) box(-11, -7.6, 22, 34, y, y + 0.15, STEEL, 'vertex', STEEL, true); sign('dark', [-11, 21.6], [-11, 34.4], 3.4, 8.4, SW, 0.2);
  // names
  sign('cinema', [27.6, 7], [17.6, 7], 12.4, 15.1, NW, 0.9); sign('name', [9.2, 27], [9.2, 60], MID + 0.5, MID + 5.2, SW, 0); for (let v = 28; v < 60; v += 4) steel(9.8, v, MID - 0.6, MID + 4.4); sign('shop', [16.6, 113], [16.6, 129.5], LOW + 0.4, LOW + 4.9, SW, 0); for (let v = 115; v < 130; v += 4) steel(17.2, v, LOW - 0.6, LOW + 3.4);

  // ---- both car parks: tar, white lines between the bays, cars
  const cars = [], paint = ['#d8dadc', '#f1f1ee', '#8d9196', '#3b3f45', '#b3252b', '#2b4a7c', '#c9c4b8', '#1f2226'], ring = CAR_PARK.map(([x, z]) => [x, z]);
  // its rim comes down to the ways that lead up to it: on a flat plate at the level of the doors the tuk-tuk drove under the tar
  { const n = [0, 1, 0], tar = { tri: (u, v, w) => k.quad('asphalt', [u, v, w, w], [n, n, n, n], [u, v, w, w].flatMap((q) => [q[0] / 3, q[2] / 3]), ONE) }; for (const lift of [0.05, -0.3]) drapePolygon(tar, ring, H, lift, ONE); }   // the second one lies under the first: a hairline crack shows tar, not the void
  // on the lower car park the lines and the parked cars lie on the ground like its tar; the upper one is a deck
  const lie = (u, v, y) => (y > 1 ? y : H(...toWorld(u, v)) - Y + y), line = (u0, u1, v0, v1, y) => { const n = [0, 1, 0]; k.quad('vertex', [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => P(u, v, lie(u, v, y))), [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], LINE); };
  const bays = (y, u0, u1, v, s, seed) => { for (let u = u0, i = 0; u <= u1 + 0.01; u += 2.5, i++) { line(u - 0.06, u + 0.06, Math.min(v, v + s * 4.8), Math.max(v, v + s * 4.8), y); if (u + 2 < u1 && rand(seed + i * 1.7) < 0.5) cars.push([u + 1.25, v + s * 2.4, lie(u + 1.25, v + s * 2.4, y), 0, paint[Math.floor(rand(seed + i) * 8)]]); } };
  const rows = (y, v0, v1, u, s, seed) => { for (let v = v0, i = 0; v <= v1 + 0.01; v += 2.5, i++) { line(Math.min(u, u + s * 4.8), Math.max(u, u + s * 4.8), v - 0.06, v + 0.06, y); if (v + 2 < v1 && rand(seed + i * 1.7) < 0.55) cars.push([u + s * 2.4, v + 1.25, lie(u + s * 2.4, v + 1.25, y), Math.PI / 2, paint[Math.floor(rand(seed + i) * 8)]]); } };
  // upper: the aisles of the map run across it every 16 metres
  for (let u = 62; u < 200; u += 16.5) { rows(DECK2 + 0.03, 66, 120, u, -1, u); rows(DECK2 + 0.03, 66, 120, u, 1, u + 7); }
  // lower: between the aisles in front of the south-west side; the rows are given by the lines of the map
  const aisle = (x0, z0, x1, z1) => { const a = toLocal(x0, z0), b = toLocal(x1, z1); return [(a[0] + b[0]) / 2, Math.min(a[1], b[1]), Math.max(a[1], b[1])]; };
  for (const [a, b] of [[aisle(1130.7, -938.6, 1211.5, -854.7), aisle(1119.7, -928, 1199.9, -844.5)], [aisle(1119.7, -928, 1199.9, -844.5), aisle(1109.8, -914.6, 1183.2, -838.8)]]) { const u = (a[0] + b[0]) / 2, w = Math.abs(a[0] - b[0]) / 2; if (w > 6) { rows(0.1, a[1] + 6, a[2] - 8, u, 1, u + 40); rows(0.1, a[1] + 6, a[2] - 8, u, -1, u + 80); } }
  bays(0.1, 62, 156, -8.2, 1, 300);
  // ---- the wall round the car park: a parapet above, pale stone down the slope. Open where the streets come in
  const gaps = [[1243, -852], [1293.8, -1100]];
  for (let i = 0; i < EDGE.length - 1; i++) {
    const [ax, az] = EDGE[i], [bx, bz] = EDGE[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 7), dx = (bx - ax) / L, dz = (bz - az) / L; let nx = -dz, nz = dx; const c = [1190, -930]; if (nx * (c[0] - ax) + nz * (c[1] - az) > 0) { nx = -nx; nz = -nz; }
    for (let j = 0; j < n; j++) {
      const s = L * j / n, e = L * (j + 1) / n, a = [ax + dx * s, az + dz * s], b = [ax + dx * e, az + dz * e], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (gaps.some((g) => Math.hypot(g[0] - m[0], g[1] - m[1]) < 11)) continue;
      const foot = Math.min(H(a[0] + nx * 6, a[1] + nz * 6), H(b[0] + nx * 6, b[1] + nz * 6)) - 1, w = [nx, 0, nz], v = [-nx, 0, -nz], q = (p, y, z = 0) => [p[0] + nx * z, y, p[1] + nz * z], uv = (y0, y1) => [s / 2.6, y0 / 2.6, e / 2.6, y0 / 2.6, e / 2.6, y1 / 2.6, s / 2.6, y1 / 2.6];
      k.quad('stone', [q(a, foot), q(b, foot), q(b, Y - 0.4), q(a, Y - 0.4)], [w, w, w, w], uv(foot, Y - 0.4), WALL); k.quad('vertex', [q(a, Y - 0.4, 0.12), q(b, Y - 0.4, 0.12), q(b, Y + 0.95, 0.12), q(a, Y + 0.95, 0.12)], [w, w, w, w], uv(0, 1), PALE);
      k.quad('vertex', [q(a, Y - 0.2, -0.2), q(b, Y - 0.2, -0.2), q(b, Y + 0.95, -0.2), q(a, Y + 0.95, -0.2)], [v, v, v, v], uv(0, 1), PALE); k.quad('vertex', [q(a, Y + 0.95, -0.2), q(b, Y + 0.95, -0.2), q(b, Y + 0.95, 0.12), q(a, Y + 0.95, 0.12)], [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]], uv(0, 1), PALE); fences.push({ p: [...a, ...b], closed: false });
    }
  }
  // lamps with two arms
  const lamps = []; for (const [u, v] of [[70, -14], [100, -14], [130, -14], [-14, 6], [-14, 30], [-14, 54], [-14, 78], [-14, 100], [-34, 20], [-34, 50], [-34, 80], [20, -14]]) { const c = P(u, v, 0); lamps.push([c[0], c[2]]); k.revolve('vertex', c[0], c[2], Y, [[0.13, 0], [0.07, 9]], 6, STEEL); for (const s of [-1, 1]) { box(u + Math.min(0, s * 1.8), u + Math.max(0, s * 1.8), v - 0.05, v + 0.05, 8.9, 9.05, STEEL); box(u + s * 1.8 - 0.4, u + s * 1.8 + 0.4, v - 0.15, v + 0.15, 8.8, 9.0, CREAM, 'vertex', STEEL, true); } }

  // ---- the footbridge: a steel deck on one flat arch over the avenue
  { const a = [1064, -1006], b = [1131.5, -968.5], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = 1.9, ya = H(...a) + 0.1, yb = Y + 0.1, n = low ? 10 : 18, up = [0, 1, 0], side = (s) => [-d[1] * s, 0, d[0] * s], at = (t, s, y) => [a[0] + d[0] * L * t - d[1] * s, y, a[1] + d[1] * L * t + d[0] * s], yt = (t) => ya + (yb - ya) * t + Math.sin(Math.PI * t) * 0.8, uv = [0, 0, 1, 0, 1, 1, 0, 1];
    const arch = (t) => yt(t) - 0.75 - 7.5 * Math.abs(2 * t - 1) ** 2.2;
    for (let i = 0; i < n; i++) {
      const t = i / n, e = (i + 1) / n; k.quad('vertex', [at(t, -w, yt(t)), at(e, -w, yt(e)), at(e, w, yt(e)), at(t, w, yt(t))], [up, up, up, up], uv, col('#8d8275')); k.quad('vertex', [at(t, -w, yt(t) - 0.3), at(e, -w, yt(e) - 0.3), at(e, w, yt(e) - 0.3), at(t, w, yt(t) - 0.3)], Array(4).fill([0, -1, 0]), uv, RUST);
      for (const s of [-1, 1]) {
        const m = Array(4).fill(side(s)), o = Array(4).fill(side(-s)); for (const z of [w, w - 0.12]) k.quad('vertex', [at(t, s * z, yt(t) - 0.55), at(e, s * z, yt(e) - 0.55), at(e, s * z, yt(e) + 0.12), at(t, s * z, yt(t) + 0.12)], z === w ? m : o, uv, RUST);
        for (const y of [0.45, 0.8, 1.15]) for (const q of [m, o]) k.quad('metal', [at(t, s * w, yt(t) + y), at(e, s * w, yt(e) + y), at(e, s * w, yt(e) + y + 0.06), at(t, s * w, yt(t) + y + 0.06)], q, uv, RUST);
        for (const z of [1, 0.55]) k.quad('vertex', [at(t, s * z, arch(t) - 0.55), at(e, s * z, arch(e) - 0.55), at(e, s * z, arch(e)), at(t, s * z, arch(t))], z === 1 ? m : o, uv, RUST); if (i % 2 === 0) k.quad('vertex', [at(t, s * 0.8 - 0.1, arch(t)), at(t, s * 0.8 + 0.1, arch(t)), at(t, s * 0.8 + 0.1, yt(t) - 0.3), at(t, s * 0.8 - 0.1, yt(t) - 0.3)], Array(4).fill([d[0], 0, d[1]]), uv, RUST);
      }
      k.quad('vertex', [at(t, -1, arch(t) - 0.55), at(e, -1, arch(e) - 0.55), at(e, 1, arch(e) - 0.55), at(t, 1, arch(t) - 0.55)], Array(4).fill([0, -1, 0]), uv, RUST);
    } }

  const map = sheet(), night = T.lamps > 1, ink = new THREE.MeshLambertMaterial({ map, alphaTest: 0.4, side: THREE.DoubleSide, vertexColors: true, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: night ? 0.7 : 0.3 });
  const body = k.build({ ...mats, mall: ink }, 'real plaza mar'); for (const m of body.children) { m.castShadow = !low && / (plaster|trim)$/.test(m.name); } group.add(body);
  // cars: plain shapes from afar and on the upper car park, real ones only in the groups close to the eye
  const plain = new Kit(false), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), S1 = new THREE.Vector3(1, 1, 1), tint = new THREE.Color(), turn = Math.atan2(-AXIS[1], AXIS[0]), sets = new Map();
  { const b = (x, z, y0, y1, t, c) => { const q = (a, d, y, e = 0) => [a * (x - e), y, d * (z - e)], w = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]], f = [[[-1, 1], [1, 1]], [[1, -1], [-1, -1]], [[1, 1], [1, -1]], [[-1, -1], [-1, 1]]]; f.forEach(([m, n], i) => plain.quad('p', [q(...m, y0), q(...n, y0), q(...n, y1, t), q(...m, y1, t)], Array(4).fill(w[i]), [0, 0, 1, 0, 1, 1, 0, 1], c)); plain.quad('p', [q(-1, -1, y1, t), q(1, -1, y1, t), q(1, 1, y1, t), q(-1, 1, y1, t)], Array(4).fill([0, 1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], c); };
    b(0.88, 2.1, 0.25, 0.85, 0.03, ONE); b(0.8, 1.25, 0.85, 1.38, 0.2, DARK); b(0.62, 0.95, 1.38, 1.42, 0.02, ONE); }
  const C = car(), far = plain.build({ p: new THREE.MeshLambertMaterial({ vertexColors: true }) }, 'car').children[0];
  for (const q of cars) { const id = q[2] > 1 ? 'up' : Math.floor(q[0] / 60) + ',' + Math.floor(q[1] / 42); if (!sets.has(id)) sets.set(id, []); sets.get(id).push(q); }
  const near = []; for (const [id, list] of sets) {
    const put = (g, m, painted) => { const im = new THREE.InstancedMesh(g, m, list.length); list.forEach(([u, v, y, r, c], i) => { M.compose(new THREE.Vector3(...P(u, v, y)), Q.setFromAxisAngle(UP, turn + r), S1); im.setMatrixAt(i, M); if (painted) im.setColorAt(i, tint.set(c)); }); im.name = 'real plaza mar cars'; im.computeBoundingSphere(); im.matrixAutoUpdate = false; group.add(im); return im; };
    const f = put(far.geometry, far.material, true); if (id === 'up') continue; const fine = [put(C.body, mats.carPaint, true), put(C.dark, mats.carDark, false)], u = list.reduce((a, q) => a + q[0], 0) / list.length, v = list.reduce((a, q) => a + q[1], 0) / list.length, [x, , z] = P(u, v, 0); near.push({ x, z, f, fine });
  }
  group.traverse((o) => { o.matrixAutoUpdate = false; }); group.updateMatrixWorld(true); const D = low ? 42 : 90;
  // from the centre of the town only the walls, the cornices and the names are left of it
  const small = group.children.filter((o) => o.isInstancedMesh).concat(body.children.filter((m) => / (metal|room|stone)$/.test(m.name))), [mx, , mz] = P(100, 65, 0), FINE = low ? 420 : 800; let shown = true;
  return { group, fences, lamps, stats: { tris: body.userData.tris, cars: cars.length }, update: (eye) => { const fine = Math.hypot(eye.x - mx, eye.z - mz) < FINE; if (fine !== shown) { shown = fine; for (const m of small) m.visible = fine; } if (!fine) return; for (const c of near) { const on = Math.hypot(eye.x - c.x, eye.z - c.z) < D; c.f.visible = !on; for (const m of c.fine) m.visible = on; } } };
}
