// The painted sheet of the Barrio de Santa Cruz: geraniums, bougainvillea, agaves, Talavera pots, patterned tiles, straw blinds, striped awnings and
// bellied window grilles. One 1024 px canvas of 4 x 4 cells, drawn here by hand after what the photos of the lanes show; no photo is copied.
import * as THREE from 'three';
import { rand } from '../geo.js';

const N = 4, S = 256, NAMES = ['red', 'pink', 'mixed', 'bush', 'agave', 'vine', 'bougain', 'talavera', 'tilesA', 'tilesB', 'blind', 'stripes', 'belly', 'saint', 'basil', 'stripesG'];
export const CRUZ = Object.fromEntries(NAMES.map((n, i) => { const c = i % N, r = Math.floor(i / N), e = 0.004; return [n, [c / N + e, 1 - (r + 1) / N + e, (c + 1) / N - e, 1 - r / N - e]]; }));
export const part = (name, a, b, c, d) => { const [u0, v0, u1, v1] = CRUZ[name], U = (t) => u0 + (u1 - u0) * t, V = (t) => v0 + (v1 - v0) * t; return [U(a), V(b), U(c), V(d)]; };

const leaf = (g, x, y, l, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, l, l * 0.5, 0, 0, 7); g.fill(); g.restore(); };
const green = (v, w = 0) => `rgb(${Math.round((62 + w * 40) * v)},${Math.round((104 + w * 18) * v)},${Math.round(44 * v)})`;
function plant(g, seed, { blooms = [], n = 260, size = 9, top = 14, bottom = 250, narrow = 0.5, dots = 60, w = 0 }) {
  const at = (i) => { const t = Math.sqrt(rand(seed + i)), a = rand(seed + i + 300) * 6.283, y = top + (bottom - top) * (0.5 + 0.5 * Math.sin(a) * t * 0.96), k = 1 - narrow * Math.max(0, (y - top) / (bottom - top) - 0.35); return [128 + Math.cos(a) * t * 118 * k, y]; };
  for (let i = 0; i < n; i++) { const [x, y] = at(i); leaf(g, x, y, size * (0.7 + rand(i + seed + 60) * 0.7), rand(i + seed + 70) * 6.3, green(0.55 + rand(i + seed + 80) * 0.7, w)); }
  for (let i = 0; i < dots && blooms.length; i++) { const [x, y0] = at(i + 1000), y = top + (y0 - top) * 0.8, c = blooms[i % blooms.length]; for (let j = 0; j < 7; j++) { g.fillStyle = c[j % c.length]; g.beginPath(); g.arc(x + Math.cos(j * 0.9) * 5.5, y + Math.sin(j * 0.9) * 5, 4.3, 0, 7); g.fill(); } }
}
const RED = ['#d3201f', '#ef4a3a', '#a91218'], PINK = ['#e0378d', '#f277b5', '#b91f70'], MAGENTA = ['#c81f7c', '#e2459c', '#961560'], LILAC = ['#7a4bc4', '#a27be0', '#5a2fa0'], WHITE = ['#f7f3ea', '#ffffff', '#dcd6cc'];
// one glazed tile of 64 px
function tile(g, x, y, k, seed) {
  const B = ['#23508f', '#3d7fc0', '#7fb0d8', '#d99a34', '#7a4a34', '#4a8a6a'], bg = ['#f3efe3', '#e8edf0', '#f3efe3', '#cfe0ea'][k % 4], c = B[Math.floor(rand(seed) * 4)], d = B[Math.floor(rand(seed + 9) * 6)];
  g.fillStyle = bg; g.fillRect(x, y, 64, 64); g.save(); g.translate(x + 32, y + 32); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 5;
  if (k === 0) { for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(12, -10, 0, -28); g.quadraticCurveTo(-12, -10, 0, 0); g.fill(); g.fillStyle = d; g.beginPath(); g.arc(24, 24, 7, 0, 7); g.fill(); g.fillStyle = c; } }
  else if (k === 1) { g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke(); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(32, 32); g.lineTo(16, 32); g.lineTo(32, 16); g.fill(); } }
  else if (k === 2) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? 12 : 28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); }
  else { g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(32, 32, 26, Math.PI, 1.5 * Math.PI); g.stroke(); } g.fillStyle = d; g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); }
  g.restore(); g.strokeStyle = 'rgba(120,112,100,0.55)'; g.lineWidth = 1.6; g.strokeRect(x, y, 64, 64);
}
const DRAW = {
  red: (g) => plant(g, 1, { blooms: [RED], narrow: 0.7 }), pink: (g) => plant(g, 2, { blooms: [PINK, WHITE], narrow: 0.7 }), mixed: (g) => plant(g, 3, { blooms: [LILAC, RED, WHITE], narrow: 0.6, dots: 46 }),
  bush: (g) => plant(g, 4, { n: 420, size: 10, narrow: 0.45 }), basil: (g) => plant(g, 5, { n: 520, size: 6, narrow: 0.8, w: 0.5 }),
  agave(g) { for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + (rand(i + 5) - 0.5) * 3.3, l = 120 + rand(i + 50) * 100, x = 128 + Math.cos(a) * l * 0.62, y = 246 + Math.sin(a) * l; g.fillStyle = green(0.75 + rand(i + 90) * 0.6, 0.7); g.beginPath(); g.moveTo(120, 250); g.quadraticCurveTo(128 + Math.cos(a) * l * 0.2 - 7, 200, x, Math.max(6, y)); g.quadraticCurveTo(128 + Math.cos(a) * l * 0.2 + 9, 205, 136, 250); g.fill(); } },
  vine(g) { for (let j = 0; j < 9; j++) { const x0 = 18 + j * 27, l = 120 + rand(j + 3) * 130; for (let i = 0; i < l / 5; i++) leaf(g, x0 + Math.sin(i * 0.5 + j) * 11 + (rand(i + j * 40) - 0.5) * 16, i * 5 + 4, 9, rand(i + j * 9) * 6, green(0.6 + rand(i * 3 + j) * 0.6)); } },
  bougain(g) { plant(g, 7, { n: 200, size: 9, narrow: 0, blooms: [MAGENTA, MAGENTA, PINK], dots: 190 }); },
  talavera(g) { g.fillStyle = '#f4f1e8'; g.beginPath(); g.moveTo(34, 34); g.lineTo(222, 34); g.lineTo(182, 252); g.lineTo(74, 252); g.fill(); g.fillStyle = '#1f55a8'; g.fillRect(24, 8, 208, 32); g.save(); g.beginPath(); g.moveTo(34, 34); g.lineTo(222, 34); g.lineTo(182, 252); g.lineTo(74, 252); g.clip(); g.fillRect(20, 62, 216, 9); g.fillRect(20, 200, 216, 12); for (let i = 0; i < 5; i++) { const x = 60 + i * 34; for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(x + Math.cos(j * 1.05) * 13, 134 + Math.sin(j * 1.05) * 24, 8, 12, j * 1.05, 0, 7); g.fill(); } g.fillStyle = '#d99a34'; g.beginPath(); g.arc(x, 134, 7, 0, 7); g.fill(); g.fillStyle = '#1f55a8'; } g.restore(); },
  tilesA: (g) => { for (let i = 0; i < 16; i++) tile(g, (i % 4) * 64, Math.floor(i / 4) * 64, Math.floor(rand(i + 40) * 4), i * 5 + 3); }, tilesB: (g) => { for (let i = 0; i < 16; i++) tile(g, (i % 4) * 64, Math.floor(i / 4) * 64, (i + Math.floor(i / 4)) % 2 ? 0 : 2, 8); },
  blind(g) { for (let y = 0; y < 256; y += 6) { const v = 0.82 + rand(y + 9) * 0.26; g.fillStyle = `rgb(${206 * v},${178 * v},${126 * v})`; g.fillRect(0, y, 256, 5); g.fillStyle = '#7d6238'; g.fillRect(0, y + 5, 256, 1); } g.fillStyle = 'rgba(110,84,46,0.8)'; for (const x of [40, 128, 214]) g.fillRect(x, 0, 3, 256); },
  stripes: (g) => stripes(g, '#5b8fc9'), stripesG: (g) => stripes(g, '#4f9a78'),
  belly(g) { g.strokeStyle = '#17191b'; g.lineWidth = 7; for (let x = 12; x <= 244; x += 29) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.lineWidth = 9; for (const y of [6, 90, 172, 250]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.lineWidth = 5; for (let x = 27; x < 240; x += 29) { g.beginPath(); g.arc(x, 212, 11, 0, 7); g.stroke(); } },
  saint(g) { g.fillStyle = '#1f55a8'; g.fillRect(28, 4, 200, 248); g.fillStyle = '#f2ead6'; g.fillRect(46, 22, 164, 212); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#e0b04a' : '#7fb0d8'; g.fillRect(30 + (i % 6) * 34, i < 6 ? 8 : 238, 22, 10); } g.fillStyle = '#d9a040'; g.fillRect(50, 60, 14, 170); g.fillRect(192, 60, 14, 170); g.beginPath(); g.arc(128, 66, 66, Math.PI, 0); g.lineWidth = 10; g.strokeStyle = '#d9a040'; g.stroke(); g.fillStyle = '#7a5636'; g.beginPath(); g.moveTo(128, 78); g.lineTo(168, 206); g.lineTo(92, 206); g.fill(); g.fillStyle = '#e3b48c'; g.beginPath(); g.arc(128, 78, 15, 0, 7); g.fill(); g.strokeStyle = '#e0b04a'; g.lineWidth = 4; g.beginPath(); g.arc(128, 74, 24, 0, 7); g.stroke(); g.fillStyle = '#8fa86a'; g.fillRect(66, 204, 124, 20); },
};
const stripes = (g, c) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = x % 64 ? '#f0e6cf' : c; g.fillRect(x, 0, 32, 226); g.beginPath(); g.arc(x + 16, 226, 16, 0, Math.PI); g.fill(); } };

export function cruzSheet() {
  const c = document.createElement('canvas'); c.width = c.height = N * S; const g = c.getContext('2d');
  NAMES.forEach((n, i) => { g.save(); g.translate((i % N) * S, Math.floor(i / N) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); DRAW[n](g); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Rough stones in mortar for the walls and the feet of the houses, as in the photos of the stairs: a tile of 2 m that repeats without a seam. Every point
// belongs to the nearest of 8 x 8 scattered centres; the mortar runs where two of them are equally near
const ROCKS = [[226, 192, 138], [214, 172, 114], [236, 208, 160], [204, 162, 108], [222, 190, 146], [196, 164, 122], [232, 196, 140]], MORTAR = [168, 132, 88], M = 9;
export function rubbleSheet(size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size), D = im.data, k = M / size, X = [], Y = []; for (let i = 0; i < M * M; i++) { X.push(0.12 + rand(i * 3 + 1) * 0.76); Y.push(0.12 + rand(i * 5 + 2) * 0.76); }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x * k, v = y * k, cx = Math.floor(u), cy = Math.floor(v); let a = 9, b = 9, id = 0, low = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = ((cy + j + M) % M) * M + ((cx + i + M) % M), dx = cx + i + X[n] - u, dy = (cy + j + Y[n] - v) * 1.2, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; id = n; low = dy; } else if (d < b) b = d; }
    const e = b - a, t = Math.min(1, Math.max(0, (e - 0.045) / 0.04)), R = ROCKS[id % 7], grain = 0.93 + rand(x * 7 + y * 131) * 0.14, spot = Math.sin(u * 9 + id) * Math.sin(v * 7 + id * 3) * 0.05, light = (grain + spot) * (0.9 + 0.1 * Math.min(1, e / 0.2) + Math.max(-0.08, Math.min(0.08, low * 0.25))) * (0.86 + rand(id + 40) * 0.26), o = (y * size + x) * 4;
    for (let q = 0; q < 3; q++) D[o + q] = MORTAR[q] * grain * (1 - t) + R[q] * light * t; D[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
