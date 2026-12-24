// Real shops on their real places (photoreal look): data/shops.json comes from OpenStreetMap (tools/build-shops.mjs).
// Each one takes the nearest free bay of the nearest street wall: a shop window of its kind, a sign with its real name.
// Where the map knows nothing, the facade shows doors, shutters or plain glass; no shop is invented.
import * as THREE from 'three';
import { pairs, orient, rand } from '../geo.js';
import { facadeRuns, buildingLayoutOf, wallKind, runRise, layoutAt } from '../buildCity.js';
import { ihash } from './wide.js';

export const KINDS = ['cafe', 'restaurant', 'bar', 'pharmacy', 'bakery', 'food', 'fruit', 'fashion', 'hair', 'optic', 'books', 'tech', 'bank', 'hotel', 'icecream', 'goods'];
const WORD = { cafe: 'Cafetería', restaurant: 'Restaurante', bar: 'Bar', pharmacy: 'Farmacia', bakery: 'Panadería', food: 'Alimentación', fruit: 'Frutería', fashion: 'Moda', hair: 'Peluquería', optic: 'Óptica', books: 'Librería', tech: 'Electrónica', bank: 'Oficina', hotel: 'Hotel', icecream: 'Heladería', goods: 'Tienda' };
const AWNED = { cafe: 0.7, restaurant: 0.6, bar: 0.5, bakery: 0.6, fruit: 0.9, icecream: 0.8, food: 0.3, goods: 0.2 };

// -> [{ kind, name, x, y, z (the middle of the bay at the pavement), dx, dz (along the wall, to the right), nx, nz, w, h }]
export function placeShops({ shops, city, H, omit, landmarks, photos, cuts }) {
  const S = 24, grid = new Map(), taken = new Set(), out = [];
  const put = (c) => { const k = Math.floor(c.x / S) + ',' + Math.floor(c.z / S); let g = grid.get(k); if (!g) grid.set(k, (g = [])); g.push(c); };
  city.buildings.forEach((b, bi) => {
    if (landmarks && landmarks.ids.has(b.id)) { landmarks.bays(b, H).forEach(put); return; }
    if ((photos && photos.byBuilding.get(b.id)) || (cuts && cuts.has(b.id))) return;
    const ring = pairs(b.p), sgn = orient(ring) > 0 ? 1 : -1, style = b.s || 0, L = buildingLayoutOf(b, city.styles[style]); if (style === 5) return;
    const add = (ei, t, w, key, h, y) => { const a = ring[ei], c = ring[(ei + 1) % ring.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], nx = sgn * d[1], nz = -sgn * d[0], x = a[0] + d[0] * t, z = a[1] + d[1] * t; put({ x, z, y: y ?? b.y ?? 0, nx, nz, dx: nz, dz: -nx, w, h, key }); };
    if (omit.has(b.id)) {   // the Rambla (street.js): bays of about 3.35 m on every wall, a ground floor of 4.3 m
      ring.forEach((a, i) => { const c = ring[(i + 1) % ring.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 2 || ((b.e.charCodeAt(i) - 48) & 1)) return; const n = Math.max(1, Math.round(l / 3.35)), door = Math.floor(rand(bi * 977 + (30 + i) * 131) * n); for (let k = 0; k < n; k++) if (k !== door || n === 1) add(i, (k + 0.5) * l / n, l / n, `${bi}|${i}|${k}`, 4.3, H((a[0] + c[0]) / 2, (a[1] + c[1]) / 2) + 0.2); });
      return;
    }
    for (const run of facadeRuns(ring)) { const rise = runRise(ring, run, b.e || '', b.y || 0, b.h, H), gH = layoutAt(L, city.styles[style], b.h - rise).gH; run.edges.forEach((ei, k) => {
      if (run.L < 2 || run.bw < 1.8 || wallKind(b.e || '', ei) < 2) return; const len = run.len[ei];
      for (let j = Math.floor(run.u0[k] / run.bw); j <= (run.u0[k] + len) / run.bw && j < run.bays; j++) { const t = (j + 0.5) * run.bw - run.u0[k]; if (t < run.bw * 0.45 || t > len - run.bw * 0.45 || (run.bays > 1 && j % 5 === Math.floor(ihash(bi, 12, 12) * 3))) continue; add(ei, t, run.bw, `${bi}|${ei}|${j}`, gH, (b.y || 0) + rise); }
    }); }
  });
  // shops with an address choose first, and only a wall that looks at their street (the penalty is in metres)
  const away = (c, sx, sz) => { const dx = sx - c.x, dz = sz - c.z, l = Math.hypot(dx, dz) || 1; return (dx * c.nx + dz * c.nz) / l < 0.35 ? 14 : 0; };
  for (const [kind, name, x, z, sx, sz] of [...shops].sort((a, b) => b.length - a.length)) {
    let best = null, bd = 20;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of grid.get((Math.floor(x / S) + i) + ',' + (Math.floor(z / S) + j)) || []) { const d = Math.hypot(c.x - x, c.z - z) + (sx === undefined ? 0 : away(c, sx, sz)); if (d < bd && !taken.has(c.key)) { bd = d; best = c; } }
    if (!best) continue; taken.add(best.key); out.push({ ...best, kind, name: name || WORD[kind], own: !!name, off: bd });
  }
  return out;
}
export const awningOf = (s, i) => rand(i * 17 + 5) < (AWNED[s.kind] || 0);

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const texture = (c, aniso) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
// a shop window of every kind, 4 x 4 cells
function windowAtlas(size) {
  const W = size, D = size * 0.75, c = canvas(W * 4, D * 4), g = c.getContext('2d');
  KINDS.forEach((kind, k) => {
    const r = (i) => rand(k * 1009 + i), hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`; g.save(); g.translate((k % 4) * W, Math.floor(k / 4) * D); g.scale(W / 512, W / 512); g.beginPath(); g.rect(0, 0, 512, 384); g.clip();
    const cool = ['pharmacy', 'tech', 'optic', 'bank', 'icecream', 'food'].includes(kind), dark = kind === 'bar' || kind === 'restaurant', bg = g.createLinearGradient(0, 0, 0, 384);
    bg.addColorStop(0, cool ? '#eef4f4' : dark ? '#c98d4c' : '#f6dcae'); bg.addColorStop(0.55, cool ? '#a9b6b6' : dark ? '#6b3f20' : '#b0814d'); bg.addColorStop(1, cool ? '#4d5454' : '#2c1e15'); g.fillStyle = bg; g.fillRect(0, 0, 512, 384);
    const poly = (f, p) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }, side = cool ? 'rgba(90,105,105,.45)' : 'rgba(50,30,18,.5)';
    poly(side, [[0, 0], [80, 50], [80, 285], [0, 384]]); poly(side, [[512, 0], [432, 50], [432, 285], [512, 384]]); poly(cool ? 'rgba(200,205,200,.5)' : 'rgba(96,60,34,.6)', [[80, 285], [432, 285], [512, 384], [0, 384]]);
    const shelf = (y, item, w0, w1, gap = 2, x0 = 86, x1 = 426) => { g.fillStyle = cool ? '#d5dcdb' : '#4b2f1c'; g.fillRect(x0, y, x1 - x0, 5); for (let x = x0 + 3, i = 0; x < x1 - w1; i++) { const w = w0 + r(i * 7 + y) * (w1 - w0); item(x, y, w, i + Math.round(y)); x += w + gap; } };
    const boxes = (hues, s, l, h) => (x, y, w, i) => { const hh = h * (0.6 + 0.4 * r(i * 3)); g.fillStyle = hsl(hues[Math.floor(r(i) * hues.length)], s, l + r(i * 5) * 22); g.fillRect(x, y - hh, w, hh); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * 0.15, y - hh * 0.7, w * 0.7, hh * 0.2); };
    const bottles = (hues, l) => (x, y, w, i) => { g.fillStyle = hsl(hues[Math.floor(r(i) * hues.length)], 50, l + r(i * 5) * 14); g.fillRect(x, y - 24, 9, 24); g.fillRect(x + 3, y - 35, 3, 12); };
    const dress = (x, y, h, hue, l) => { g.fillStyle = '#d9cdbf'; g.beginPath(); g.ellipse(x, y - h * 0.94, h * 0.045, h * 0.06, 0, 0, 7); g.fill(); g.fillRect(x - 2, y - h * 0.15, 4, h * 0.15); poly(hsl(hue, 34, l), [[x - h * 0.11, y - h * 0.84], [x + h * 0.11, y - h * 0.84], [x + h * 0.07, y - h * 0.55], [x + h * 0.17, y - h * 0.14], [x - h * 0.17, y - h * 0.14], [x - h * 0.07, y - h * 0.55]]); };
    const table = (x, y, s) => { g.fillStyle = '#e8dcc4'; g.beginPath(); g.ellipse(x, y, 40 * s, 9 * s, 0, 0, 7); g.fill(); g.fillStyle = '#241812'; g.fillRect(x - 3 * s, y, 6 * s, 48 * s); for (const q of [-1, 1]) { g.fillRect(x + q * 54 * s - 5, y - 22 * s, 9 * s, 70 * s); g.fillRect(x + q * 42 * s - 14 * s, y + 14 * s, 28 * s, 6 * s); } g.fillStyle = '#fff'; g.fillRect(x - 14 * s, y - 8 * s, 9 * s, 8 * s); };
    const counter = (f, top, y = 268, x0 = 96, x1 = 330) => { g.fillStyle = f; g.fillRect(x0, y, x1 - x0, 116); g.fillStyle = top; g.fillRect(x0 - 6, y - 7, x1 - x0 + 12, 9); };
    const person = (x, h, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, 372 - h * 0.92, h * 0.05, h * 0.065, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - h * 0.1, 384); g.lineTo(x - h * 0.115, 384 - h * 0.72); g.quadraticCurveTo(x, 384 - h * 0.9, x + h * 0.115, 384 - h * 0.72); g.lineTo(x + h * 0.1, 384); g.fill(); };
    const lamps = (n, warm = true) => { for (let i = 0; i < n; i++) { const X = 256 + (i - (n - 1) / 2) * 400 / n, l = g.createRadialGradient(X, 36, 2, X, 36, 60); l.addColorStop(0, '#fffef6'); l.addColorStop(0.2, warm ? 'rgba(255,232,180,.9)' : 'rgba(255,255,255,.85)'); l.addColorStop(1, 'rgba(255,225,160,0)'); g.fillStyle = l; g.fillRect(X - 60, 0, 120, 100); } };
    const P = {
      cafe() { shelf(120, bottles([25, 40, 0], 40), 9, 12, 5); shelf(170, boxes([30, 45], 30, 75, 20), 14, 20, 5); counter('#5b3820', '#d8c3a0'); g.fillStyle = '#b8bcbd'; g.fillRect(120, 222, 74, 40); g.fillStyle = '#26282a'; g.fillRect(128, 236, 58, 14); g.fillStyle = 'rgba(255,240,205,.85)'; g.fillRect(214, 226, 104, 36); for (let i = 0; i < 9; i++) { g.fillStyle = hsl(28 + r(i) * 12, 60, 48); g.beginPath(); g.ellipse(224 + i * 11, 254, 6, 5, 0, 0, 7); g.fill(); } person(160, 215, '#2a1f1a'); table(400, 300, 1.1); },
      restaurant() { shelf(118, bottles([110, 350, 45], 22), 9, 11, 4); shelf(165, bottles([110, 0, 45], 24), 9, 11, 4); table(130, 285, 1.2); table(270, 262, 0.9); table(400, 292, 1.25); person(210, 225, '#1b1512'); person(345, 205, '#33241b'); },
      bar() { for (const y of [100, 142, 184]) shelf(y, bottles([110, 35, 10, 200], 32), 9, 11, 3); counter('#3a2216', '#8b5a34', 262, 90, 424); for (const x of [130, 200, 270, 340]) { g.fillStyle = '#120d0a'; g.fillRect(x, 300, 5, 84); g.fillRect(x - 14, 294, 33, 9); } person(300, 240, '#1c1512'); },
      pharmacy() { for (const y of [104, 142, 180, 218]) shelf(y, boxes([150, 200, 20, 340], 38, 68, 28), 12, 24); counter('#f4f7f5', '#1f9a5a', 270, 150, 400); g.fillStyle = '#1f9a5a'; g.fillRect(246, 296, 18, 54); g.fillRect(228, 314, 54, 18); person(330, 212, '#eef2f2'); },
      bakery() { for (const y of [112, 156, 200]) shelf(y, (x, yy, w, i) => { g.fillStyle = hsl(28 + r(i) * 10, 62, 42 + r(i * 3) * 18); g.beginPath(); g.ellipse(x + w / 2, yy - 9, w / 2, 9, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,230,180,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w * 0.35, yy - 14); g.lineTo(x + w * 0.6, yy - 6); g.stroke(); }, 24, 42, 4); counter('#eadcc2', '#8a5a34', 262, 90, 424); for (let i = 0; i < 16; i++) { g.fillStyle = hsl([28, 340, 42][i % 3], 60, 62); g.beginPath(); g.arc(108 + i * 20, 290, 8, 0, 7); g.fill(); } person(250, 218, '#efe6d6'); },
      food() { for (const y of [100, 138, 176, 214, 252]) shelf(y, boxes([0, 45, 120, 210, 25], 62, 45, 30), 10, 22, 1, 60, 452); g.fillStyle = '#c33'; g.fillRect(60, 286, 392, 8); for (let i = 0; i < 26; i++) { g.fillStyle = hsl([10, 48, 100, 30][i % 4], 66, 48); g.beginPath(); g.arc(70 + i * 15, 306 + (i % 2) * 8, 11, 0, 7); g.fill(); } person(390, 210, '#2b3036'); },
      fruit() { shelf(130, boxes([100, 30], 40, 50, 30), 16, 26); for (let y = 0; y < 4; y++) for (let i = 0; i < 6; i++) { const h = [8, 48, 95, 28, 350, 70][(i + y * 2) % 6], X = 40 + i * 74, Y = 190 + y * 46; g.fillStyle = '#6b4a2c'; g.fillRect(X, Y + 14, 68, 24); for (let q = 0; q < 14; q++) { g.fillStyle = hsl(h, 66, 40 + r(q + i * 9 + y) * 18); g.beginPath(); g.arc(X + 6 + (q % 7) * 9.4, Y + 12 - Math.floor(q / 7) * 8, 6.5, 0, 7); g.fill(); } } },
      fashion() { g.fillStyle = 'rgba(40,28,22,.8)'; g.fillRect(96, 112, 320, 4); for (let i = 0; i < 26; i++) { g.fillStyle = hsl(r(i) * 360, 22, 28 + r(i * 3) * 45); g.fillRect(100 + i * 12, 116, 11, 74 + r(i * 7) * 16); } dress(120, 372, 260, 8, 38); dress(256, 376, 272, 215, 32); dress(396, 372, 258, 42, 74); },
      hair() { for (let i = 0; i < 3; i++) { const X = 100 + i * 112; g.fillStyle = '#fbf6ea'; g.fillRect(X - 5, 100, 88, 128); const m = g.createLinearGradient(X, 105, X + 78, 223); m.addColorStop(0, '#93a3aa'); m.addColorStop(0.5, '#e4ecee'); m.addColorStop(1, '#7f8c90'); g.fillStyle = m; g.fillRect(X, 105, 78, 118); g.fillStyle = '#1c1a1b'; g.beginPath(); g.ellipse(X + 39, 300, 34, 14, 0, 0, 7); g.fill(); g.fillRect(X + 12, 240, 54, 56); g.fillRect(X + 34, 300, 10, 60); } shelf(244, bottles([330, 200, 40], 58), 9, 11, 6); person(196, 200, '#3a2c33'); },
      optic() { for (const y of [120, 162, 204]) shelf(y, (x, yy, w, i) => { g.strokeStyle = hsl(r(i) * 360, 30, 18 + r(i * 3) * 25); g.lineWidth = 3; for (const q of [8, 24]) { g.beginPath(); g.ellipse(x + q, yy - 12, 7, 5.5, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(x + 15, yy - 12); g.lineTo(x + 17, yy - 12); g.stroke(); }, 32, 34, 7); counter('#e8ecec', '#9fb0b4', 276, 110, 402); person(300, 214, '#30373b'); },
      books() { for (const y of [96, 136, 176, 216, 256]) shelf(y, boxes([10, 210, 45, 130, 350], 38, 34, 36), 5, 11, 1, 70, 442); g.fillStyle = '#5b3a22'; g.fillRect(60, 300, 392, 84); for (let i = 0; i < 11; i++) { g.fillStyle = hsl(r(i * 9) * 360, 45, 50); g.fillRect(72 + i * 34, 278, 26, 34); } },
      tech() { for (const [x, y, w] of [[96, 96, 96], [208, 96, 96], [320, 96, 96]]) { g.fillStyle = '#0b0d10'; g.fillRect(x, y, w, 62); const m = g.createLinearGradient(x, y, x + w, y + 62); m.addColorStop(0, '#3da7e0'); m.addColorStop(1, '#8a4fc9'); g.fillStyle = m; g.fillRect(x + 4, y + 4, w - 8, 54); } for (const y of [212, 254]) shelf(y, (x, yy) => { g.fillStyle = '#111417'; g.fillRect(x, yy - 28, 15, 28); g.fillStyle = '#5fb8e8'; g.fillRect(x + 2, yy - 25, 11, 21); }, 15, 16, 12); counter('#fff', '#d0d6d8', 296, 100, 412); },
      bank() { g.fillStyle = '#7d8a8f'; g.fillRect(100, 110, 140, 90); g.fillStyle = '#f7f7f4'; g.fillRect(106, 116, 128, 78); for (let i = 0; i < 6; i++) { g.fillStyle = '#93a0a5'; g.fillRect(116, 126 + i * 11, 60 + r(i) * 48, 4); } counter('#8f7a5e', '#efe9dc', 272, 210, 420); g.fillStyle = '#16181a'; g.fillRect(300, 232, 52, 34); person(262, 208, '#2c343c'); g.fillStyle = '#3f6b45'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(120 + Math.cos(i) * 20, 262 + Math.sin(i * 1.7) * 34, 7, 22, i, 0, 7); g.fill(); } },
      hotel() { counter('#4b2f1f', '#d9b978', 256, 220, 420); g.fillStyle = '#e8c98c'; for (let i = 0; i < 8; i++) for (let y = 0; y < 3; y++) g.fillRect(238 + i * 22, 122 + y * 28, 12, 18); person(300, 216, '#1d2430'); g.fillStyle = '#7c3b30'; g.fillRect(84, 296, 116, 40); g.fillRect(84, 262, 116, 38); g.fillStyle = '#fff2cc'; g.beginPath(); g.moveTo(96, 200); g.lineTo(136, 200); g.lineTo(146, 236); g.lineTo(86, 236); g.fill(); },
      icecream() { shelf(140, boxes([330, 180, 48], 55, 74, 26), 14, 20, 6); counter('#fdf3f3', '#e79aa8', 246, 70, 442); for (let i = 0; i < 9; i++) for (let y = 0; y < 2; y++) { g.fillStyle = hsl([340, 45, 25, 150, 200, 290][(i + y * 4) % 6], 62, 76); g.beginPath(); g.ellipse(94 + i * 40, 274 + y * 26, 17, 11, 0, 0, 7); g.fill(); } person(250, 226, '#f3ecec'); },
      goods() { for (const y of [106, 152, 198, 244]) shelf(y, boxes([20, 200, 40, 160, 300], 32, 44, 36), 14, 34, 4); counter('#5d3e28', '#c9ab7d', 290, 300, 440); person(180, 210, '#2b2422'); },
    }; P[kind](); lamps(cool ? 5 : 4, !cool); g.restore();
  });
  return c;
}
const LOOK = { pharmacy: [['#f4f7f3', '#138a4a']], bakery: [['#5b2b1c', '#f6e3bd'], ['#ece0c8', '#6b3a1c']], food: [['#b3261e', '#ffffff'], ['#1f6b3a', '#ffffff'], ['#f2efe6', '#9c1f1a']], fruit: [['#2f5a34', '#f3efd8']], tech: [['#15181c', '#e9f3fa'], ['#f3f5f6', '#1b63a8']], bank: [['#eef0f0', '#1d3a5c'], ['#1d3a5c', '#ffffff']], icecream: [['#f7e7e6', '#b3424a']] };
const ANY = [['#23201d', '#f3dfb4'], ['#ece4d4', '#3e3a33'], ['#1f2c38', '#eef4f8'], ['#2f4534', '#efe6c8'], ['#6e2a24', '#f7e6cf'], ['#f3f0e8', '#7a2f2a'], ['#3a3431', '#ffffff']];
const FONT = ['600 34px Georgia, serif', '700 33px Helvetica, Arial, sans-serif', '500 35px "Trebuchet MS", Verdana, sans-serif', 'italic 600 36px Georgia, serif'];
// the colours people know a chain by; the lettering and the emblems are drawn here, no logo file is used
const BRANDS = [[/sabadell/i, '#ffffff', '#0a7bb8'], [/bbva/i, '#072146', '#ffffff'], [/caixabank/i, '#ffffff', '#1a75b0'], [/santander/i, '#e30a13', '#ffffff'], [/cajamar/i, '#ffffff', '#0b7d86'], [/bankinter|^ing\b/i, '#ff6a13', '#ffffff'], [/deutsche bank/i, '#ffffff', '#1a2a9c'], [/caja rural/i, '#0b7a45', '#ffffff'],
  [/mercadona/i, '#ffffff', '#0b8043'], [/carrefour/i, '#ffffff', '#1c5aa6'], [/^spar\b/i, '#0b7a3f', '#ffffff'], [/covir/i, '#0b6b3a', '#ffffff'], [/masymas/i, '#ffffff', '#c8202f'], [/corte ingl|supercor/i, '#ffffff', '#0b8a43'], [/vodafone/i, '#e30a13', '#ffffff'], [/^orange/i, '#111111', '#ff7a00'], [/movistar/i, '#0b9de0', '#ffffff'], [/yoigo/i, '#6b1f86', '#ffffff'],
  [/mcdonald|mccaf/i, '#26231f', '#ffc72c'], [/burger king/i, '#f4e9d8', '#d2321e'], [/^kfc/i, '#e00f2c', '#ffffff'], [/starbucks/i, '#0b6242', '#ffffff'], [/five guys/i, '#ffffff', '#cf1f2b'], [/domino/i, '#0b5f92', '#ffffff'], [/taco bell/i, '#6a2380', '#ffffff'], [/^subway/i, '#0b8a3c', '#ffd21f'], [/^vips/i, '#c8102e', '#ffffff'], [/telepizza/i, '#d8101f', '#ffffff'],
  [/^zara|mango|bershka|stradivarius|massimo|tous|max mara|parfois|sephora|kiko/i, '#f6f5f2', '#111111'], [/benetton/i, '#0b8f47', '#ffffff'], [/levi/i, '#c41230', '#ffffff'], [/fnac/i, '#e0a21a', '#ffffff'], [/^once$/i, '#0b7a3f', '#ffffff'], [/mapfre/i, '#d81e05', '#ffffff'], [/ale-hop/i, '#ffffff', '#111111'], [/^cex/i, '#d8101f', '#ffffff']];
// an emblem of the trade in a 48 x 48 box around 0, 0 (drawn in the colour of the letters)
const EMBLEM = {
  cafe(g) { g.fillRect(-13, -5, 20, 14); g.beginPath(); g.arc(8, 1, 5, -1.4, 1.4); g.stroke(); g.fillRect(-16, 12, 27, 3); for (const x of [-7, 1]) { g.beginPath(); g.moveTo(x, -8); g.quadraticCurveTo(x + 4, -12, x, -16); g.stroke(); } },
  restaurant(g) { for (const x of [-11, -7, -3]) g.fillRect(x - 1, -16, 2, 10); g.fillRect(-12, -7, 10, 3); g.fillRect(-8.5, -6, 3, 22); g.beginPath(); g.moveTo(6, -16); g.quadraticCurveTo(14, -8, 9, 2); g.lineTo(6, 2); g.fill(); g.fillRect(6, 0, 3, 16); },
  bar(g) { g.fillRect(-11, -8, 16, 23); g.beginPath(); g.arc(6, 3, 6, -1.5, 1.5); g.stroke(); for (const [x, r] of [[-9, 5], [-3, 6], [3, 5]]) { g.beginPath(); g.arc(x, -10, r, 0, 7); g.fill(); } },
  bakery(g) { g.beginPath(); g.ellipse(0, 0, 17, 9, -0.5, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 2; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(x - 3, -5 - x * 0.5); g.lineTo(x + 3, 5 - x * 0.5); g.stroke(); } g.globalCompositeOperation = 'source-over'; },
  food(g) { g.beginPath(); g.moveTo(-17, -11); g.lineTo(-11, -11); g.lineTo(-7, 6); g.lineTo(11, 6); g.stroke(); g.beginPath(); g.moveTo(-10, -8); g.lineTo(15, -8); g.lineTo(11, 3); g.lineTo(-7, 3); g.fill(); for (const x of [-5, 9]) { g.beginPath(); g.arc(x, 12, 3, 0, 7); g.fill(); } },
  fruit(g) { g.beginPath(); g.arc(-5, 3, 9, 0, 7); g.arc(5, 3, 9, 0, 7); g.fill(); g.beginPath(); g.ellipse(5, -11, 7, 3, -0.6, 0, 7); g.fill(); g.fillRect(-1, -11, 2, 7); },
  fashion(g) { g.beginPath(); g.moveTo(-6, -13); g.quadraticCurveTo(0, -7, 6, -13); g.lineTo(17, -6); g.lineTo(13, 2); g.lineTo(9, 0); g.lineTo(9, 15); g.lineTo(-9, 15); g.lineTo(-9, 0); g.lineTo(-13, 2); g.lineTo(-17, -6); g.fill(); },
  hair(g) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 7, 11, 4.5, 0, 7); g.stroke(); g.beginPath(); g.moveTo(s * 5, 7); g.lineTo(-s * 6, -15); g.stroke(); } },
  optic(g) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 9, 1, 7, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(0, -4, 3, 0); g.stroke(); },
  books(g) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s, -9); g.quadraticCurveTo(s * 9, -14, s * 17, -9); g.lineTo(s * 17, 11); g.quadraticCurveTo(s * 9, 6, s, 11); g.fill(); } },
  tech(g) { g.strokeRect(-8, -15, 16, 30); g.fillRect(-3, 10, 6, 2); g.fillRect(-5, -11, 10, 18); },
  bank(g) { g.beginPath(); g.moveTo(-16, -5); g.lineTo(0, -15); g.lineTo(16, -5); g.fill(); for (const x of [-12, -4, 4, 12]) g.fillRect(x - 2, -3, 4, 13); g.fillRect(-16, 11, 32, 4); },
  hotel(g) { g.fillRect(-17, -9, 3, 22); g.fillRect(-17, 4, 34, 5); g.fillRect(14, 4, 3, 9); g.fillRect(-4, -3, 20, 6); g.beginPath(); g.arc(-9, -1, 4, 0, 7); g.fill(); },
  icecream(g) { g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.lineTo(0, 17); g.fill(); for (const [x, y] of [[-5, -5], [5, -5], [0, -11]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } },
  goods(g) { g.fillRect(-12, -5, 24, 20); g.beginPath(); g.arc(0, -6, 7, Math.PI, 0); g.stroke(); },
  pharmacy(g) { g.fillRect(-14, -5, 28, 10); g.fillRect(-5, -14, 10, 28); },
};
const SW = 384, SH = 48, COLS = 5, ROWS = 42;   // px of one sign; a 2048 px sheet holds 210

export function buildShops({ list, low, aniso, T }) {
  const group = new THREE.Group(); group.name = 'real shops'; if (!list.length) return { group, count: 0 };
  const map = texture(windowAtlas(low ? 384 : 512), aniso), make = (o) => { const m = low ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial({ roughness: 0.6, ...o }); if (low) m.defines = { REAL_AMB: T.amb.toFixed(2) }; return m; };
  const lit = (t, k) => { const o = { map: t, emissiveMap: t, emissive: new THREE.Color(0xffffff), emissiveIntensity: T.shops * k, vertexColors: true }, m = make(o); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;'); }; m.customProgramCacheKey = () => 'real-shops'; return m; };
  const glass = lit(map, 0.85), cells = new Map(), sorted = [...list].sort((a, b) => Math.floor(a.x / 320) - Math.floor(b.x / 320) || a.z - b.z), sheets = [];
  sorted.forEach((s, i) => {
    const sheet = Math.floor(i / (COLS * ROWS)), n = i % (COLS * ROWS), r = (k) => rand(Math.round(s.x * 7 + s.z * 13) + k * 31); if (!sheets[sheet]) { const px = low ? 1536 : 2048, c = canvas(px, px), g = c.getContext('2d'); g.scale(px / 2048, px / 2048); sheets[sheet] = { c, g }; }
    const { g } = sheets[sheet], X = (n % COLS) * (SW + 24) + 8, Y = Math.floor(n / COLS) * SH, looks = LOOK[s.kind] || ANY, brand = BRANDS.find(([re]) => re.test(s.name)), [bg, fg] = brand ? brand.slice(1) : looks[Math.floor(r(1) * looks.length)];
    g.fillStyle = bg; g.fillRect(X - 8, Y, SW + 24, SH); g.fillStyle = g.strokeStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = brand ? FONT[1] : FONT[Math.floor(r(2) * FONT.length)]; const text = r(3) < 0.5 || s.kind === 'pharmacy' ? s.name.toUpperCase() : s.name;
    // the emblem is drawn apart (one of them cuts holes) and stands left of the name; the round sign on the wall shows the same square
    const em = canvas(SH, SH), h = em.getContext('2d'); h.translate(SH / 2, SH / 2); h.fillStyle = h.strokeStyle = fg; h.lineWidth = 2.6; h.lineCap = 'round'; EMBLEM[s.kind](h);
    const tw = Math.min(g.measureText(text).width, SW - 72), x0 = X + SW / 2 - tw / 2; g.drawImage(em, X, Y); g.fillText(text, Math.max(x0, X + 54) + tw / 2, Y + SH / 2 + 2, SW - 72);
    const key = Math.floor(s.x / 160) + ',' + Math.floor(s.z / 160) + ',' + sheet; let q = cells.get(key); if (!q) cells.set(key, (q = { sheet, glass: new Bag(), sign: new Bag(), dark: new Bag() }));
    const w = Math.min(s.w - 0.24, 4.6) / 2, top = Math.min(3.05, s.h - 0.95), P = (u, y, o) => [s.x + s.dx * u + s.nx * o, s.y + y, s.z + s.dz * u + s.nz * o], N = [s.nx, 0, s.nz], k = KINDS.indexOf(s.kind), e = 0.004;
    const face = (bag, u0, u1, y0, y1, o, uv, c = 1) => bag.quad(P(u0, y0, o), P(u1, y0, o), P(u1, y1, o), P(u0, y1, o), N, uv, c);
    const bar = (u0, u1, y0, y1, o, c) => { face(q.dark, u0, u1, y0, y1, o, [0, 0, 1, 1], c); q.dark.quad(P(u0, y1, 0), P(u0, y1, o), P(u0, y0, o), P(u0, y0, 0), [-s.dx, 0, -s.dz], [0, 0, 1, 1], c * 0.8); q.dark.quad(P(u1, y0, 0), P(u1, y0, o), P(u1, y1, o), P(u1, y1, 0), [s.dx, 0, s.dz], [0, 0, 1, 1], c * 0.8); };
    face(q.glass, -w, w, 0.32, top, 0.05, [(k % 4) / 4 + e, 1 - (Math.floor(k / 4) + 1) / 4 + e, (k % 4 + 1) / 4 - e, 1 - Math.floor(k / 4) / 4 - e]);
    bar(-w - 0.06, w + 0.06, -0.3, 0.34, 0.11, 0.09); for (const u of [-w - 0.03, -w * 0.33, w * 0.33, w + 0.03]) bar(u - 0.035, u + 0.035, 0.3, top, 0.1, 0.05); bar(-w * 0.33, w * 0.33, 2.2, 2.27, 0.09, 0.05);
    const uv = [(X + 2) / 2048, 1 - (Y + SH - 1) / 2048, (X + SW - 2) / 2048, 1 - (Y + 1) / 2048], edge = [(X - 6) / 2048, uv[1], (X - 4) / 2048, uv[3]], y0 = top + 0.02, y1 = top + 0.02 + Math.min(0.62, w * 2 / 6.2 + 0.08);
    face(q.sign, -w - 0.08, w + 0.08, y0, y1, 0.16, uv); q.sign.quad(P(-w - 0.08, y1, 0), P(-w - 0.08, y1, 0.16), P(w + 0.08, y1, 0.16), P(w + 0.08, y1, 0), [0, 1, 0], edge, 0.9); q.sign.quad(P(-w - 0.08, y0, 0.16), P(-w - 0.08, y0, 0), P(w + 0.08, y0, 0), P(w + 0.08, y0, 0.16), [0, -1, 0], edge, 0.5);
    for (const d of [-1, 1]) q.sign.quad(P(d * (w + 0.08), y0, 0), P(d * (w + 0.08), y0, 0.16), P(d * (w + 0.08), y1, 0.16), P(d * (w + 0.08), y1, 0), [s.dx * d, 0, s.dz * d], edge, 0.8);
    if (s.kind !== 'pharmacy') {   // a small sign across the pavement, read from along the street
      const eu = [(X + 1) / 2048, uv[1], (X + SH - 1) / 2048, uv[3]], b0 = y1 - 0.06, b1 = y1 + 0.6, o0 = 0.2, o1 = 0.86, u = w - 0.05; if (w > 0.7) {
        q.sign.quad(P(u + 0.035, b0, o1), P(u + 0.035, b0, o0), P(u + 0.035, b1, o0), P(u + 0.035, b1, o1), [s.dx, 0, s.dz], eu, 1); q.sign.quad(P(u - 0.035, b0, o0), P(u - 0.035, b0, o1), P(u - 0.035, b1, o1), P(u - 0.035, b1, o0), [-s.dx, 0, -s.dz], eu, 1);
        q.sign.quad(P(u - 0.035, b0, o1), P(u + 0.035, b0, o1), P(u + 0.035, b1, o1), P(u - 0.035, b1, o1), N, edge, 0.8); q.dark.quad(P(u - 0.02, b1 - 0.12, 0), P(u - 0.02, b1 - 0.12, o0), P(u - 0.02, b1 - 0.07, o0), P(u - 0.02, b1 - 0.07, 0), [-s.dx, 0, -s.dz], [0, 0, 1, 1], 0.1); }
    }
    if (s.kind === 'pharmacy') { const C = (a, b, c1, c2) => { for (const d of [-1, 1]) q.glass.quad(P(w + d * 0.04, y1 + a, 0.25 + c1), P(w + d * 0.04, y1 + a, 0.25 + c2), P(w + d * 0.04, y1 + b, 0.25 + c2), P(w + d * 0.04, y1 + b, 0.25 + c1), [s.dx * d, 0, s.dz * d], [0.901, 0.7, 0.902, 0.701], [0.02, 1.6, 0.3]); }; C(0.4, 0.62, 0, 0.72); C(0.15, 0.87, 0.25, 0.47); }   // the green cross
  });
  const signs = sheets.map((s) => { const t = texture(s.c, aniso); t.onUpdate = () => { s.c.width = s.c.height = 1; t.onUpdate = null; }; return lit(t, 0.4); })   /* the drawing is freed once it is on the GPU */, dark = make({ vertexColors: true });
  for (const [, q] of cells) for (const [b, m] of [[q.glass, glass], [q.sign, signs[q.sheet]], [q.dark, dark]]) { const o = new THREE.Mesh(b.build(), m); o.name = 'real shop fronts'; o.matrixAutoUpdate = false; o.receiveShadow = m !== glass; group.add(o); }
  const at = new THREE.Vector3(); return { group, count: list.length, update: (p) => { for (const o of group.children) { const s = o.geometry.boundingSphere; o.visible = at.copy(s.center).sub(p).length() - s.radius < (low ? 190 : 320); } } };
}
class Bag {   // quads of one material
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, n, uv, col) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], flip = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0;
    const v = [[a, uv[0], uv[1]], [b, uv[2], uv[1]], [c, uv[2], uv[3]], [d, uv[0], uv[3]]], k = Array.isArray(col) ? col : [col, col, col];
    for (const i of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { this.p.push(...v[i][0]); this.n.push(...n); this.u.push(v[i][1], v[i][2]); this.c.push(...k); }
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); this.p = this.n = this.u = this.c = null; /* one build: the lists are not kept */ g.computeBoundingSphere(); return g; }
}
