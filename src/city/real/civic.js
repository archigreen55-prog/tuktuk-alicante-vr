// Three buildings redrawn by eye after open photos (docs/report-real-look.md): the Provincial Palace (Diputación), the department store
// El Corte Inglés at the Glorieta de la Estrella and the hotel Hospes Amérigo. The names on them are plain lettering, not the companies' logos.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Wall, col } from './kit.js';

export const PALACE = 'relation/1209621', STORE = 'way/20929405', AMERIGO = 'relation/1256496', CIVIC_IDS = [PALACE, STORE, AMERIGO];
export const CIVIC_FRONTS = { [PALACE]: [[29, 20]], [STORE]: [[2, 1]], [AMERIGO]: [[0, 14]] };
const hole = (u, w, y0, y1, rise = 0, d = 0.3) => ({ u0: u - w / 2, u1: u + w / 2, y0, y1, rise, d }), DARK = col('#17181a'), WHITE = col('#ffffff');
const inside = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };
// the wall over an edge of the outline, turned to the outside
const facing = (k, p, a, b, base, seed = 0) => { const W = new Wall(k, { a, b, seed }, base), m = W.P(W.L / 2, 0, 0.3); return inside(p, m[0], m[2]) ? new Wall(k, { a: b, b: a, seed }, base) : W; };

// one sheet for the store: stone cladding, curtain glass, ribbed metal, lettering
export function civicSheet(lit) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'), R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, r = (i) => rand(i * 7.7 + 2); R(lit ? '#000' : '#888', 0, 0, 1024, 1024);
  if (!lit) for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const v = 205 + Math.round(r(i * 31 + j) * 22); R(`rgb(${v},${v},${v - 5})`, i * 64 + 1, j * 32 + 1, 63, 31); R('#a3a39d', i * 64, j * 32, 1, 32); R('#a3a39d', i * 64, j * 32, 64, 1); }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = 512 + i * 64, y = j * 64, s = r(i * 17 + j * 5 + 400); if (lit) { if (s > 0.9) R(s > 0.95 ? '#6b5426' : '#4a3d22', x, y, 64, 64); continue; } const gr = g.createLinearGradient(x, y, x + 40, y + 64), k = 62 + s * 60; gr.addColorStop(0, `rgb(${k},${k + 24},${k + 28})`); gr.addColorStop(1, `rgb(${k * 0.55},${k * 0.7 + 10},${k * 0.7 + 14})`); g.fillStyle = gr; g.fillRect(x, y, 64, 64); R('#20262a', x, y, 3, 64); R('#20262a', x, y, 64, 3); }
  if (!lit) for (let i = 0; i < 32; i++) { R('#4b4640', i * 16, 512, 16, 256); R('#2f2b28', i * 16, 512, 5, 256); R('#6a635b', i * 16 + 6, 512, 3, 256); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; R(lit ? '#000' : '#d9d9d4', 512, 512, 512, 128); g.font = 'italic 700 74px Georgia, serif'; g.fillStyle = lit ? '#1fb866' : '#0b7a45'; g.fillText('El Corte Inglés', 768, 578, 490);
  R(lit ? '#000' : '#3a3532', 512, 640, 512, 128); g.fillStyle = lit ? '#22c46e' : '#dfe7e1'; g.fillText('El Corte Inglés', 768, 706, 440);
  R(lit ? '#000' : '#d9b98a', 512, 768, 512, 128); g.font = '500 46px Georgia, serif'; g.fillStyle = lit ? '#000' : '#6f6a64'; g.fillText('HOSPES', 768, 804, 300); g.fillText('AMÉRIGO', 768, 856, 330);
  // the tiled letters over the gate of the bullring (arena.js)
  for (const [x, w, t] of [[512, 210, 'PLAZA'], [722, 210, 'TOROS'], [932, 92, 'DE']]) { R(lit ? '#000' : '#20252e', x, 896, w, 128); if (lit) continue; R('#f4f1e8', x + 7, 903, w - 14, 114); g.fillStyle = '#1b2438'; g.font = '700 78px Georgia, serif'; g.fillText(t, x + w / 2, 964, w - 34); }
  // signs of the waterfront (waterfront.js)
  R(lit ? '#000' : '#e9dab4', 0, 768, 512, 128); if (!lit) { g.fillStyle = '#2b2722'; g.font = '700 92px Georgia, serif'; g.fillText('A D U A N A', 256, 834, 440); }
  R(lit ? '#000' : '#7c8084', 0, 896, 256, 128); g.fillStyle = lit ? '#c98a5a' : '#e9a27a'; g.font = '700 66px Arial, sans-serif'; g.fillText('SAMOA', 128, 962, 230);
  R(lit ? '#000' : '#efeeea', 256, 896, 256, 128); g.fillStyle = lit ? '#8a5cff' : '#7a54d8'; g.font = '700 38px Arial, sans-serif'; g.fillText('TOURIST', 402, 940, 180); g.fillText('INFO', 402, 984, 180); g.font = '700 92px Georgia, serif'; g.fillText('i', 288, 962);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const e = 0.002, PANEL = [e, 0.5 + e, 0.5 - e, 1 - e], GLASS = [0.5 + e, 0.5 + e, 1 - e, 1 - e], RIBS = [e, 0.25 + e, 0.5 - e, 0.5 - e], NAME = [0.5 + e, 0.375 + e, 1 - e, 0.5 - e], NAME2 = [0.5 + e, 0.25 + e, 1 - e, 0.375 - e], HOTEL = [0.5 + e, 0.125 + e, 1 - e, 0.25 - e];
// a picture of the sheet repeated every sx × sy metres, cut at the ends
export function tiled(W, r, u0, u1, y0, y1, z, sx, sy, c) { for (let u = u0; u < u1 - 0.01; u += sx) for (let y = y0; y < y1 - 0.01; y += sy) { const b = Math.min(u1, u + sx), t = Math.min(y1, y + sy); W.image('civic', u, b, y, t, z, [r[0], r[1], r[0] + (r[2] - r[0]) * (b - u) / sx, r[1] + (r[3] - r[1]) * (t - y) / sy], c); } }

function store(k, b, base) {
  const p = pairs(b.p), N = facing(k, p, p[3], p[2], base), S = facing(k, p, p[2], p[1], base), others = [facing(k, p, p[1], p[0], base), facing(k, p, p[0], p[3], base)], TOP = 23, TALL = 33.5, ATTIC = 26.8, CAN = 5.4;
  // x: metres from the corner of the glass tower; f turns it into u of that wall
  const face = (W, f, plan, sign) => {
    const seg = (x0, x1) => { const a = f(x0), c = f(x1); return a < c ? [a, c] : [c, a]; };
    for (const [x0, x1, kind, top, z = 0] of plan) { const [a, c] = seg(x0, Math.min(x1, W.L)); if (x0 >= W.L) continue; if (kind === 'g') tiled(W, GLASS, a, c, CAN - 0.4, top, z, 11.2, 11.2); else { tiled(W, PANEL, a, c, CAN - 0.4, top, z, 11.2, 8); if (z) { for (const [u, s] of [[a, -1], [c, 1]]) W.side('vertex', u, CAN - 0.4, top, -0.6, z, s, col('#b9b9b3')); W.flat('vertex', a, c, top, -0.6, z, 1, col('#c4c4be')); } } }
    for (const [x0, x1, y0, y1] of sign) { const [a, c] = seg(x0, x1); W.image('civic', a, c, y0, y1, 0.36, NAME); W.box('vertex', a, c, y0 - 0.5, y0 - 0.38, 0, 0.36, col('#0b7a45')); }
    // the metal canopy over the pavement and the shop windows under it
    tiled(W, RIBS, 0, W.L, 3.7, CAN, 1.5, 8, 4); W.flat('vertex', 0, W.L, CAN, 0, 1.5, 1, col('#3a3633')); W.flat('vertex', 0, W.L, 3.7, 0, 1.5, -1, col('#8c857c')); for (const [u, s] of [[0, -1], [W.L, 1]]) W.side('vertex', u, 3.7, CAN, 0, 1.5, s, col('#3a3633'));
    W.rect('stone', 0, W.L, -4, 0.5, 0, col('#8a7e74')); const n = Math.round(W.L / 5), w = W.L / n; for (let i = 0; i < n; i++) { const u = i * w; W.rect('stone', u, u + 0.9, 0.5, 3.8, 0.05, col('#a39384')); if (i % 4 === 2) W.rect('vertex', u + 0.9, u + w, 0.5, 3.8, 0, DARK); else { const q = Math.floor(rand(i * 3 + W.L) * 3); W.image('room', u + 0.9, u + w, 0.5, 3.8, 0, [(q + 1) / 4 + 0.004, 0.004, (q + 2) / 4 - 0.004, 0.496], WHITE); if (!k.lite) W.box('vertex', u + 0.9 + (w - 0.9) / 2 - 0.05, u + 0.9 + (w - 0.9) / 2 + 0.05, 0.5, 3.8, 0, 0.06, DARK); } }
  };
  const row = (from, L, step) => { const o = []; for (let x = from; x < L - 2; x += step) { o.push([x, Math.min(L, x + step - 1.5), 'p', TOP, 0.3]); if (x + step < L) o.push([x + step - 1.5, x + step, 'g', TOP, -0.1]); } return o; };
  face(N, (x) => N.L - x, [[0, 8, 'g', TALL, 0.1], [8, 14, 'p', 30, 0.5], [14, 18, 'p', 25.5, 0.8], [18, 19.5, 'g', TOP, -0.1], ...row(19.5, N.L, 17)], [[21, 35, 15.4, 18.9]]);
  face(S, (x) => x, [[0, 9, 'g', TALL, 0.1], [9, 24, 'p', TOP, 0.3], [24, 25.5, 'g', TOP, -0.1], [25.5, 40, 'p', TOP, 0.3], [40, 41.5, 'g', TOP, -0.1], ...row(41.5, S.L, 15)], [[25.7, 39.7, 15.4, 18.9]]);
  for (const W of others) face(W, (x) => x, row(0, W.L, 16), []);
  for (const [W, u] of [[N, N.L - 14], [S, 3]]) { W.box('vertex', u, u + 8, 3.5, 5.75, 1.45, 1.75, col('#3a3532')); W.image('civic', u + 0.1, u + 7.9, 3.7, 5.65, 1.77, NAME2); }
  tiled(N, GLASS, N.L - 14, N.L - 8, 29.8, TALL, 0.1, 11.2, 11.2);
  // the two inner sides of the glass tower, the attic behind the cladding, the roofs
  const q = (W, u, z) => { const a = W.P(u, 0, z); return [a[0], a[2]]; }, c = q(S, 0, 0), a = q(N, N.L - 14, 0), d = q(S, 9, 0), m = [a[0] + d[0] - c[0], a[1] + d[1] - c[1]], ring = [c, d, m, a];
  for (const [s, t] of [[d, m], [m, a]]) tiled(facing(k, ring, s, t, base), GLASS, 0, Math.hypot(s[0] - t[0], s[1] - t[1]), TOP - 1, TALL, 0, 11.2, 11.2); k.polygon('stone', ring, base + TALL - 0.4, col('#8d8a84')); S.box('vertex', -0.15, 0.15, CAN, TALL + 0.1, 0, 0.2, col('#8b7646'));
  const cx = p.reduce((s, v) => s + v[0], 0) / 4, cz = p.reduce((s, v) => s + v[1], 0) / 4, small = p.map(([x, z]) => [cx + (x - cx) * 0.9, cz + (z - cz) * 0.9]); for (let i = 0; i < 4; i++) { const W = facing(k, small, small[i], small[(i + 1) % 4], base); tiled(W, RIBS, 0, W.L, TOP - 0.2, ATTIC, 0, 8, 4); }
  k.polygon('stone', p, base + TOP - 0.15, col('#aaa79f')); k.polygon('stone', small, base + ATTIC, col('#8d8a84'));
}

const CREAM = col('#fff4e4', 1.2), OCHRE = col('#deb06c', 1.06), WOOD = col('#4a2018'), IRON = col('#1b1d1e'), CLOTH = col('#f6f6f4');
// the garden of the palace: a stone foot with an iron railing between pillars, a gate opposite the porch; four date palms stand on the pavement
const YARD = [[-516.7, -1.8], [-518.3, 2.6], [-583.5, 32.9], [-588, 31.6], [-627.9, -37.3], [-563.9, -77.3], [-558.5, -75.7]], GATE = 36.0, GAP = 2.2;
export const PALACE_PALMS = [-566.5, 27.1, -556.5, 22.5, -543.8, 16.6, -533.8, 11.9], PALACE_FENCE = [{ p: YARD.flat(), closed: true }];
function yard(k, H) {
  const step = k.lite ? 9 : 4.6;
  YARD.forEach((a, i) => { const c = YARD[(i + 1) % YARD.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]), front = i === 1, n = Math.max(1, Math.round(len / step)), at = (u) => [a[0] + (c[0] - a[0]) * u / len, a[1] + (c[1] - a[1]) * u / len], us = front ? [...Array.from({ length: 7 }, (_, j) => (GATE - GAP) * j / 6), ...Array.from({ length: 8 }, (_, j) => GATE + GAP + (len - GATE - GAP) * j / 7)] : Array.from({ length: n + 1 }, (_, j) => len * j / n);
    us.forEach((u, j) => { const q = at(u), y = H(q[0], q[1]), gate = front && (j === 6 || j === 7), h = gate ? 3.3 : 2.15, w = gate ? 0.42 : 0.24; k.revolve('stone', q[0], q[1], y, [[w * 1.41, -0.6], [w * 1.41, h], [w * 1.75, h + 0.05], [w * 1.75, h + 0.2], [0.02, h + (gate ? 0.75 : 0.42)]], 4, CREAM, { smooth: false });
      if (j === us.length - 1) return; const r = at(us[j + 1]), W = new Wall(k, { a: q, b: r }, Math.min(y, H(r[0], r[1]))), up = Math.max(y, H(r[0], r[1])) - W.base;
      if (front && j === 6) return; for (const z of [0]) { W.box('stone', 0, W.L, -0.6, up + 0.62, z - 0.16, z + 0.16, CREAM); W.rect('stone', 0, W.L, -0.6, up + 0.62, -0.16, CREAM); W.rail(0, W.L, up + 0.62, 0, 1.3, IRON, false); }
    }); });
}
function palace(k, b, base, H) {
  if (H) yard(k, H);
  const p = pairs(b.p), n = p.length, G = 6.1, EAVE = 15.2, TOWER = 20.6;
  const urn = (x, z, y, s = 1) => k.revolve('trim', x, z, base + y, [[0.24 * s, 0], [0.24 * s, 0.12 * s], [0.1 * s, 0.2 * s], [0.3 * s, 0.6 * s], [0.33 * s, 0.85 * s], [0.14 * s, 1.0 * s], [0.2 * s, 1.08 * s], [0.03 * s, 1.55 * s]], 8, OCHRE, { smooth: true });
  const cornice = (W, y, s = 1) => { W.profile('trim', -0.3 * s, W.L + 0.3 * s, [[0, y - 0.9 * s], [0.12, y - 0.8 * s], [0.16, y - 0.5 * s], [0.55 * s, y - 0.34 * s], [0.68 * s, y - 0.08], [0.72 * s, y], [0, y + 0.05]], OCHRE); if (!k.lite) for (let u = 0.1; u < W.L; u += 0.62) W.box('trim', u, u + 0.26, y - 0.62 * s, y - 0.38 * s, 0.1, 0.48 * s, OCHRE); };
  const parapet = (W, y, urns) => { if (W.L < 1.2) { W.box('trim', 0, W.L, y, y + 1.0, -0.3, 0, OCHRE); return; } W.balustrade(0, W.L, y, 0, 1.0, OCHRE); if (urns) { const m = Math.max(1, Math.round(W.L / 3.6)); for (let i = 0; i <= m; i++) { const q = W.P(0.2 + ((W.L - 0.4) * i) / m, 0, -0.14); urn(q[0], q[2], y + 1.0, i === 0 || i === m ? 1.15 : 0.95); } } };
  const awning = (W, h, y) => { if (k.lite) return; const P = (u, yy, z) => W.P(u, yy, z), a = h.u0 - 0.1, c = h.u1 + 0.1; k.plate('cloth2', [P(a, y - 0.85, 0.85), P(c, y - 0.85, 0.85), P(c, y, 0.05), P(a, y, 0.05)], CLOTH); W.rect('cloth2', a, c, y - 1.02, y - 0.85, 0.85, CLOTH); };
  // a wall of the main block: a rusticated ground floor with arches, two floors of windows in ochre frames
  const face = (W, i, o = {}) => {
    const L = W.L, m = o.n ?? Math.max(1, Math.round(L / 3.1)), s = L / m, lo = [], hi = [], win = []; if (L < 1.4) { W.rect('stone', 0, L, -3, G, 0.02, CREAM); W.rect('plaster', 0, L, G, EAVE, 0, CREAM); cornice(W, EAVE); parapet(W, EAVE + 0.05); return; }
    for (let j = 0; j < m; j++) {
      const u = (j + 0.5) * s, w = Math.min(1.35, s * 0.52), shade = !o.round && rand(i * 7 + j * 3) < 0.6, mid = o.mid && j === (m - 1) / 2, F = { frame: WOOD, seed: i * 11 + j, lit: 0.2 };
      if (!o.skip) { const h = o.round ? hole(u, w, 1.4, 5.0) : hole(u, w, 1.3, 5.2, w * 0.48); lo.push(h); win.push([h, F]); W.arch && h.rise && W.arch('stone', h, 0.3, 0.05, CREAM); if (shade) awning(W, h, 4.45); if (!k.lite) W.box('trim', h.u0 - 0.1, h.u1 + 0.1, 0.95, 1.3, 0, 0.14, OCHRE); }
      if (!o.round) { const h = hole(u, w * 0.9, 7.6, 10.1); hi.push(h); win.push([h, F]); } else if (!k.lite) { W.rect('trim', u - w * 0.6, u + w * 0.6, 7.7, 10.2, 0.06, OCHRE); W.rect('plaster', u - w * 0.42, u + w * 0.42, 7.95, 9.95, 0.08, CREAM); }
      const h = hole(u, w * 0.9, 11.4, 13.7); if (!mid) { hi.push(h); win.push([h, F]); } if (shade && !mid) awning(W, h, 13.7);
      if (!k.lite) { for (const e of [-1, 1]) W.box('trim', u + e * (w * 0.45 + 0.16) - 0.12, u + e * (w * 0.45 + 0.16) + 0.12, 7.3, 13.95, 0, 0.1, OCHRE); W.box('trim', u - w * 0.45 - 0.3, u + w * 0.45 + 0.3, 13.75, 14.0, 0, 0.13, OCHRE); W.box('trim', u - w * 0.45, u + w * 0.45, 10.55, 11.35, 0, 0.09, OCHRE); W.box('trim', u - w * 0.6 - 0.12, u + w * 0.6 + 0.12, 7.0, 7.3, 0, 0.26, OCHRE); }
    }
    if (!k.lite && s > 2.2 && !o.round) for (let j = 0; j <= m; j++) { const u = Math.max(0.38, Math.min(L - 0.38, j * s)); W.box('plaster', u - 0.3, u + 0.3, 6.6, 14.1, 0, 0.14, CREAM); W.box('trim', u - 0.36, u + 0.36, 6.55, 7.2, 0, 0.2, OCHRE); W.rect('trim', u - 0.24, u + 0.24, 7.5, 10.0, 0.155, OCHRE); W.art('swag', u, 13.75, 0.75, 0.62, 0.17, OCHRE); }
    W.rect('stone', 0, L, -4, 0.75, 0.12, CREAM); W.holes('stone', 0, L, 0.75, G, lo, CREAM); W.holes('plaster', 0, L, G, EAVE, hi, CREAM); for (const [h, q] of win) W.window(h, q);
    if (!k.lite) { for (let y = 1.6; y < 5.8; y += 0.62) { let u = 0; for (const h of [...lo, { u0: L, u1: L, y0: 0, y1: 9 }]) { const blocked = y > h.y0 - 0.1 && y < h.y1 + 0.3; if (h.u0 - 0.35 > u) W.rect('vertex', u, blocked ? h.u0 - 0.35 : h.u0, y, y + 0.05, 0.012, col('#a89c8a')); u = blocked ? h.u1 + 0.35 : h.u1; } } W.profile('trim', 0, L, [[0, 4.35], [0.1, 4.38], [0.1, 4.55], [0, 4.6]].map((q) => [q[0] * (o.skip ? 1 : 0), q[1]]), OCHRE); }
    W.profile('trim', -0.05, L + 0.05, [[0, G], [0.18, G + 0.08], [0.22, G + 0.3], [0, G + 0.36]], OCHRE); cornice(W, EAVE); parapet(W, EAVE + 0.05, !o.plainTop);
    if (o.mid && L > 12) { // the small gable with the round light
      const c = L / 2, N = W.N(0), P = (u, y) => W.P(u, y, 0.12), pts = [[c - 3, EAVE], [c - 2.6, EAVE + 1.3], [c - 1.5, EAVE + 1.7], [c - 0.9, EAVE + 2.5], [c, EAVE + 2.8], [c + 0.9, EAVE + 2.5], [c + 1.5, EAVE + 1.7], [c + 2.6, EAVE + 1.3], [c + 3, EAVE]]; for (let j = 0; j < pts.length - 1; j++) k.quad('trim', [P(pts[j][0], EAVE), P(pts[j + 1][0], EAVE), P(...pts[j + 1]), P(...pts[j])], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], OCHRE);
      W.art('medal', c, EAVE + 1.5, 1.3, 1.3, 0.15, OCHRE); W.art('coat', c, 11.9, 1.3, 2.2, 0.1, OCHRE); const q = W.P(c, 0, -0.1); urn(q[0], q[2], EAVE + 2.75);
    }
  };
  const skip = new Set([24]);   // the porch has its own open arch
  for (let i = 0; i < n; i++) { if (skip.has(i)) continue; const W = facing(k, p, p[i], p[(i + 1) % n], base, i * 0.3), apse = i >= 4 && i <= 12, L = W.L; face(W, i, apse ? { n: 1, round: true } : { n: L > 20 ? 7 : undefined, mid: L > 20, plainTop: L < 3 }); }
  { const W = facing(k, p, p[24], p[25], base), c = W.L / 2, h = hole(c, 3.4, 0, 5.4, 1.5, 1.6); W.rect('stone', 0, W.L, -4, 0, 0, CREAM); W.holes('stone', 0, W.L, 0, G, [h], CREAM); W.arch('trim', h, 0.4, 0.12, OCHRE); W.rect('vertex', h.u0, h.u1, 0, 5.4, -1.6, DARK); W.image('lm', c - 1.1, c + 1.1, 0, 4.0, -1.5, [0.504, 0.504, 0.621, 0.746], col('#b5562f')); if (k.lite) W.rect('vertex', h.u0, h.u1, 0, 5, 0.03, DARK);
    const ws = [-2.5, 0, 2.5].map((q) => hole(c + q, 1.3, 7.4, 12.6, 0.6)); W.holes('plaster', 0, W.L, G, EAVE, ws, CREAM); ws.forEach((q, j) => W.window(q, { frame: WOOD, seed: j + 70, lit: 0.4 })); for (const q of [-3.75, -1.25, 1.25, 3.75]) { const v = W.P(c + q, 0, 0.32); k.revolve('stone', v[0], v[2], base, [[0.34, 6.5], [0.3, 6.9], [0.27, 12.6], [0.4, 13.2], [0.4, 13.4]], 12, CREAM, { smooth: false }); W.box('trim', c + q - 0.42, c + q + 0.42, 13.4, 14.2, 0, 0.7, OCHRE); } W.balcony(0.3, W.L - 0.3, 7.2, 0.95, OCHRE, IRON, { brackets: 1.6 }); W.profile('trim', -0.05, W.L + 0.05, [[0, G], [0.18, G + 0.08], [0.22, G + 0.3], [0, G + 0.36]], OCHRE); cornice(W, EAVE); parapet(W, EAVE + 0.05, true); W.art('coat', c, EAVE + 1.6, 2.2, 2.4, 0.1, OCHRE); }
  k.polygon('stone', p, base + EAVE + 0.02, col('#c9b79c'));
  // the two towers over the ends of the front: pavilions with twisted-looking columns, urns all round
  const tower = (corner, along, back) => { // the corner of the outline, the next point of the front, the next point of the side
    const u = [along[0] - corner[0], along[1] - corner[1]], lu = Math.hypot(...u), v = [back[0] - corner[0], back[1] - corner[1]], lv = Math.hypot(...v), A = u.map((q) => q / lu * 6.1), B = v.map((q) => q / lv * 8.6), ring = [corner, [corner[0] + A[0], corner[1] + A[1]], [corner[0] + A[0] + B[0], corner[1] + A[1] + B[1]], [corner[0] + B[0], corner[1] + B[1]]];
    for (let i = 0; i < 4; i++) { const W = facing(k, ring, ring[i], ring[(i + 1) % 4], base, i), c = W.L / 2, m = W.L > 7 ? 3 : 1, hs = Array.from({ length: m }, (_, j) => hole(c + (j - (m - 1) / 2) * 1.7, 1.05, EAVE + 1.5, EAVE + 3.9, 0.5)); W.holes('plaster', 0, W.L, EAVE, TOWER, hs, CREAM); hs.forEach((h, j) => { W.window(h, { frame: WOOD, seed: i * 5 + j, lit: 0.5 }); W.arch('trim', h, 0.2, 0.1, OCHRE); }); if (!k.lite) { for (const s of [-1, 1]) for (const q of [0, 0.55]) { const x = W.P(c + s * (m * 0.85 + 0.35 + q), 0, 0.2); k.revolve('trim', x[0], x[2], base, [[0.26, EAVE + 1.1], [0.16, EAVE + 1.3], [0.19, EAVE + 2.2], [0.14, EAVE + 3.6], [0.26, EAVE + 4.0], [0.26, EAVE + 4.2]], 8, OCHRE, { smooth: true }); } W.box('trim', 0, W.L, EAVE + 0.1, EAVE + 1.1, 0, 0.12, OCHRE); W.art('swag', 0.8, TOWER - 1.2, 1.0, 0.7, 0.05, OCHRE); W.art('swag', W.L - 0.8, TOWER - 1.2, 1.0, 0.7, 0.05, OCHRE); } cornice(W, TOWER, 1); parapet(W, TOWER + 0.05, true); }
    k.polygon('stone', ring, base + TOWER + 0.02, col('#c9b79c'));
  };
  tower(p[20], p[21], p[19]); tower(p[29], p[28], p[0]);
}

const SAND = col('#f1e6c6', 1.3), YEL = col('#ffce6e', 1.12), BLUE = col('#c3c8e6', 1.1), STUCCO = col('#f7f3ee', 1.15), PALE = col('#dfe3e4');
// an opening with a pointed top: y0 .. spring .. tip; the corners over the arc are filled in the plane of the wall
function pointed(k, W, mat, h, spring, c, band) {
  if (k.lite) return; const um = (h.u0 + h.u1) / 2, w = (h.u1 - h.u0) / 2, H = h.y1 - spring, N = W.N(0), R = (w * w + H * H) / (2 * w), n = 7, at = (t, s, o = 0) => { const a = t * Math.asin(Math.min(1, H / R)); return [um + s * (w - R + (R + o) * Math.cos(a)), spring + (R + o) * Math.sin(a)]; };
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = at(i / n, s), b = at((i + 1) / n, s), e = s < 0 ? h.u0 : h.u1; k.quad(mat, [W.P(a[0], a[1]), W.P(e, a[1]), W.P(e, b[1]), W.P(b[0], b[1])], [N, N, N, N], [a[0] / 2.6, a[1] / 2.6, e / 2.6, a[1] / 2.6, e / 2.6, b[1] / 2.6, b[0] / 2.6, b[1] / 2.6], c); const A = at(i / n, s, 0.22), B = at((i + 1) / n, s, 0.22); k.quad('trim', [W.P(a[0], a[1], 0.07), W.P(A[0], A[1], 0.07), W.P(B[0], B[1], 0.07), W.P(b[0], b[1], 0.07)], [N, N, N, N], [0, 0, 0.1, 0, 0.1, 0.1, 0, 0.1], band); }
}
function amerigo(k, b, base) {
  const p = pairs(b.p), n = p.length, F1 = 4.6, F2 = 7.9, TOP = 15.6;
  const front = (W, gate) => {
    const L = W.L, m = Math.max(1, Math.round((L - (gate ? 7 : 0)) / 3.5)), s = (L - (gate ? 7 : 0)) / m, C = L / 2, low = [], up = [], win = [], pts = []; const bay = [];
    for (let i = 0; i < m; i++) { let u = (i + 0.5) * s; if (gate && u > C - 3.5) u += 7; bay.push(u); }
    W.rect('stone', 0, L, -4, 0.5, 0.05, col('#9b9590'));
    bay.forEach((u, i) => { const paint = gate && Math.abs(u - C) < 3.5 + s * 0.6 ? 0 : 1, h = hole(u, 1.75, 0.5, 4.3, 0, 0.35), q = hole(u, 1.15, 5.15, 7.35, 0.18), r = hole(u, 1.15, 8.35, 10.7, 0.18), t = hole(u, 1.1, 11.95, 14.0, 0.15); low.push(h, q); up.push(r, t); pts.push(h); win.push([q, i], [r, i + 20], [t, i + 40]); W.rect('vertex', h.u0, h.u1, 0.5, 2.6, k.lite ? 0.03 : -0.33, DARK); W.rect('vertex', h.u0, h.u1, 2.6, 3.15, k.lite ? 0.03 : -0.2, PALE); if (!k.lite) W.image('room', h.u0, h.u1, 3.15, 4.3, -0.33, [0.004, 0.504, 0.246, 0.996], WHITE);
      for (const y of [5.1, 8.3, 11.9]) W.balcony(u - 0.95, u + 0.95, y, 0.55, STUCCO, IRON, { brackets: 1.6, h: 0.95 }); if (!k.lite) { for (const z of [r, t]) { W.box('trim', z.u0 - 0.24, z.u0, z.y0, z.y1 + 0.1, 0, 0.1, STUCCO); W.box('trim', z.u1, z.u1 + 0.24, z.y0, z.y1 + 0.1, 0, 0.1, STUCCO); W.box('trim', z.u0 - 0.24, z.u1 + 0.24, z.y1, z.y1 + 0.24, 0, 0.12, STUCCO); W.art('swag', u, z.y1 + 0.5, 1.9, 0.5, 0.06, STUCCO); } W.box('trim', q.u0 - 0.2, q.u1 + 0.2, q.y1, q.y1 + 0.18, 0, 0.1, SAND); } });
    let G = null; if (gate) { G = hole(C, 4.4, 0, 7.6, 0, 1.2); low.push(G); W.rect('vertex', G.u0, G.u1, 0, 5.0, k.lite ? 0.03 : -1.15, DARK); W.rect('vertex', G.u0, G.u1, 5.0, 7.6, k.lite ? 0.03 : -0.9, col('#5b7a94')); const r = hole(C, 2.0, 8.35, 10.9, 0.3), t = hole(C, 1.8, 11.95, 14.1, 0.25); up.push(r, t); win.push([r, 61], [t, 62]); W.balcony(C - 3.0, C + 3.0, 8.3, 0.8, STUCCO, IRON, { brackets: 1.5 }); W.balcony(C - 1.6, C + 1.6, 11.9, 0.6, STUCCO, IRON, { brackets: 1.5 }); if (!k.lite) { W.box('trim', G.u0, G.u1, 4.8, 5.1, -0.95, -0.05, STUCCO); W.rail(G.u0, G.u1, 5.1, -0.15, 0.9, IRON, false); for (const q of [-0.7, 0.7]) W.box('vertex', C + q - 0.05, C + q + 0.05, 5.1, 7.4, -0.9, -0.8, WHITE); W.image('rail', G.u0, G.u1, 3.4, 4.8, -0.5, [0, 0, 4, 1]); } W.image('civic', C + 2.75, C + 5.35, 2.5, 3.45, 0.04, HOTEL); }
    W.holes('plaster', 0, L, 0.5, F2, low, SAND); for (const h of pts) pointed(k, W, 'plaster', h, 2.9, SAND, SAND); if (G) pointed(k, W, 'plaster', G, 4.9, SAND, STUCCO);
    const mid = gate ? [C - 3.5, C + 3.5] : [0, 0]; for (const [a, c, paint] of [[0, mid[0], BLUE], [mid[0], mid[1], YEL], [mid[1], L, gate ? BLUE : YEL]]) if (c - a > 0.1) W.holes('plaster', a, c, F2, TOP, up.filter((h) => h.u0 >= a - 0.01 && h.u1 <= c + 0.01), paint);
    for (const [h, i] of win) W.window(h, { frame: WHITE, seed: i, lit: 0.3 });
    if (!k.lite) { for (let y = 1.0; y < F2 - 0.3; y += 0.48) { let u = 0; for (const h of [...low.filter((h) => y > h.y0 - 0.1 && y < h.y1 + 0.3).sort((a, c) => a.u0 - c.u0), { u0: L, u1: L }]) { if (h.u0 - 0.3 > u) W.rect('vertex', u, h.u0 - (h.u0 === L ? 0 : 0.3), y, y + 0.045, 0.012, col('#a8875c')); u = h.u1 + 0.3; } } const cuts = [0.4, ...bay.slice(1).map((u, i) => (u + bay[i]) / 2).filter((u) => !gate || Math.abs(u - C) > 3), ...(gate ? [C - 3.5, C + 3.5] : []), L - 0.4]; for (const u of cuts) W.pilaster(u, 0.6, F2 + 0.1, TOP - 0.7, 0.12, STUCCO); }
    W.profile('trim', 0, L, [[0, F1 + 0.1], [0.1, F1 + 0.15], [0.1, F1 + 0.32], [0, F1 + 0.36]].map((q) => (gate ? [0, q[1]] : q)), STUCCO); W.profile('trim', 0, L, [[0, F2 - 0.1], [0.16, F2 - 0.02], [0.2, F2 + 0.16], [0, F2 + 0.2]], STUCCO); W.profile('trim', -0.1, L + 0.1, [[0, TOP - 0.7], [0.14, TOP - 0.6], [0.18, TOP - 0.3], [0.6, TOP - 0.16], [0.66, TOP], [0, TOP + 0.04]], STUCCO); W.balustrade(0, L, TOP + 0.04, 0.05, 0.95, STUCCO);
  };
  for (let i = 0; i < n; i++) { const W = facing(k, p, p[i], p[(i + 1) % n], base, i * 0.2); if (W.L > 30) front(W, true); else if (W.L > 9) front(W, false); else { W.rect('stone', 0, W.L, -4, F2, 0, SAND); W.rect('plaster', 0, W.L, F2, TOP, 0, YEL); W.profile('trim', 0, W.L, [[0, TOP - 0.3], [0.6, TOP - 0.16], [0.66, TOP], [0, TOP + 0.04]], STUCCO); W.box('trim', 0, W.L, TOP, TOP + 0.98, -0.2, 0.05, STUCCO); } }
  k.polygon('stone', p, base + TOP, col('#c9b79c'));
}
export const CIVIC_BUILD = { [PALACE]: palace, [STORE]: store, [AMERIGO]: amerigo };
