// The Belén Gigante on Plaça de l'Ajuntament (figures by José María García "Pachi"), after open photos of 2 December 2026:
// Saint Joseph 17 m, Mary 10 m, the Child 3.25 m, the three kings 15.6, 16 and 11 m. A figure is a set of parts, each melted from limbs
// (../real/sculpt.js) and wrapped in its own painted cloth: the picture runs round the part, its middle is the front.
// Local axes: x to the right for who looks at the figure, y up, z to the viewer.
import * as THREE from 'three';
import { sculpt } from '../real/sculpt.js';
import { rand } from '../geo.js';

const CX = 431.5, CZ = 91.5, AX = [-0.85, 0.527], AZ = [-0.527, -0.85];   // the group looks at the town hall
const COLS = 8, RW = 256, RH = 512;
const L = (a, ra, b, rb, k = 0.5) => [...a, ra, ...b, rb, k], ball = (p, r, k = 0.3) => [...p, r, p[0], p[1] + 0.01, p[2], r, k];

// ---------- painted cloth ----------
function folds(g, dark, light, n, seed) {   // soft vertical folds
  for (let i = 0; i < n; i++) { const x = (i + rand(seed + i)) / n * RW, w = 5 + rand(seed + i + 50) * 12, gr = g.createLinearGradient(x - w, 0, x + w, 0), c = i % 2 ? dark : light; gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, RH); g.quadraticCurveTo(x - w * 0.4 + 8 * rand(seed + i + 9), RH * 0.5, x - w * 0.3, 0); g.lineTo(x + w * 0.3, 0); g.quadraticCurveTo(x + w * 0.5, RH * 0.5, x + w, RH); g.fill(); }
}
const cloth = (c, seed = 1, extra) => (g) => { g.fillStyle = c; g.fillRect(0, 0, RW, RH); if (extra) extra(g); folds(g, 'rgba(20,8,20,.42)', 'rgba(255,240,220,.30)', 22, seed); const e = g.createLinearGradient(0, 0, 0, RH); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.75, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(25,10,15,.5)'); g.fillStyle = e; g.fillRect(0, 0, RW, RH); };
const flat = (c) => (g) => { g.fillStyle = c; g.fillRect(0, 0, RW, RH); };
const bands = (g, ys, c, w = 9) => { for (const y of ys) { g.fillStyle = '#3a2412'; g.fillRect(0, y * RH - 2, RW, w + 4); g.fillStyle = c; g.fillRect(0, y * RH, RW, w); } };
const dots = (g, c, n, r, seed) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(rand(seed + i) * RW, rand(seed + i + 500) * RH, r, r * 1.35, 0, 0, 7); g.fill(); } };
const edge = (g, c, at, w) => { for (const u of at) { g.fillStyle = c; g.fillRect(u * RW - w / 2, 0, w, RH); g.fillStyle = 'rgba(60,30,10,.8)'; for (let y = 4; y < RH; y += 22) g.fillRect(u * RW - w / 4, y, w / 2, 11); } };
const face = (skin, { hair, beard, brow = '#2a1a12', lips = '#a8574a', shut } = {}) => (g) => {   // the head: 0..1 from chin to crown, the face in the middle
  g.fillStyle = hair || skin; g.fillRect(0, 0, RW, RH); const e = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x * RW, y * RH, a * RW, b * RH, 0, 0, 7); g.fill(); };
  e(0.5, 0.52, 0.2, 0.48, skin); e(0.42, 0.62, 0.045, 0.07, 'rgba(190,80,60,.25)'); e(0.58, 0.62, 0.045, 0.07, 'rgba(190,80,60,.25)');
  for (const s of [-1, 1]) { const x = 0.5 + s * 0.075; e(x, 0.45, 0.042, 0.045, 'rgba(60,25,20,.45)'); if (shut) { g.strokeStyle = brow; g.lineWidth = 3; g.beginPath(); g.ellipse(x * RW, 0.45 * RH, 0.032 * RW, 0.018 * RH, 0, 0, Math.PI); g.stroke(); } else { e(x, 0.455, 0.033, 0.026, '#f2ece2'); e(x + 0.004, 0.457, 0.015, 0.024, '#241813'); } g.strokeStyle = brow; g.lineWidth = 6; g.beginPath(); g.moveTo((x - 0.045) * RW, (0.395 + (s < 0 ? 0 : -0.012)) * RH); g.lineTo((x + 0.045) * RW, (0.395 + (s < 0 ? -0.012 : 0)) * RH); g.stroke(); }
  if (beard) { e(0.5, 0.93, 0.21, 0.27, beard); e(0.5, 0.75, 0.095, 0.035, beard); } e(0.5, 0.785, 0.05, 0.022, lips);
};

// ---------- the figures ----------
const GOLD = '#d9a227';
function crown(r, h, y, z, x = 0) {   // a ring with eight tall leaves
  const p = [], q = (a0, y0, r0, a1, y1, r1, am, y2, r2) => { for (const [a, yy, rr] of [[a0, y0, r0], [a1, y1, r1], [am, y2, r2]]) p.push(x + Math.sin(a) * rr, yy, z + Math.cos(a) * rr); };
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, b = a + 0.785, m = a + 0.393; q(a, y, r, b, y, r, b, y + h * 0.45, r * 1.06); q(a, y, r, b, y + h * 0.45, r * 1.06, a, y + h * 0.45, r * 1.06); q(a, y + h * 0.45, r * 1.06, b, y + h * 0.45, r * 1.06, m, y + h, r * 1.2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const crownPaint = (g) => { g.fillStyle = GOLD; g.fillRect(0, 0, RW, RH); for (let i = 0; i < 8; i++) { g.fillStyle = '#7a5410'; g.beginPath(); g.ellipse((i + 0.5) / 8 * RW, RH * 0.6, 12, 90, 0, 0, 7); g.fill(); g.fillStyle = i % 2 ? '#1f5fb0' : '#1d8a5a'; g.beginPath(); g.ellipse((i + 0.5) / 8 * RW, RH * 0.6, 7, 62, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(90,50,5,.6)'; g.fillRect(0, RH * 0.9, RW, 12); };
const turban = (r, y, z, x = 0, t = 0.34) => { const l = []; for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628; l.push(L([x + Math.sin(a) * r, y, z + Math.cos(a) * r], t, [x + Math.sin(b) * r, y, z + Math.cos(b) * r], t, 0.12)); } return l; };
const headLimbs = (x, y, z, r) => [L([x, y + r * 0.35, z], r, [x, y - r * 0.55, z + r * 0.2], r * 0.72, 0.2), L([x, y + r * 0.1, z + r * 0.92], r * 0.13, [x, y - r * 0.28, z + r * 1.12], r * 0.17, 0.12)];

// part: { m: limbs or geometry, ax: [x, z] the axis the picture runs round, paint }
const FIGURES = [
  { name: 'king in blue', at: [-7.7, 1.2], turn: 1.05, parts: [
    { m: [L([0, 0.7, -0.35], 1.35, [0, 6, -0.3], 1.4), L([0, 6, -0.3], 1.4, [0, 11, -0.1], 1.2)], ax: [0, -0.3], paint: cloth('#1c3f9e', 3, (g) => { dots(g, '#cfe0ff', 170, 1.8, 11); bands(g, [0.18, 0.42, 0.68, 0.76], '#8d6a2c', 7); }) },
    { m: [L([0, 3.6, 0.85], 0.75, [0, 10.4, 0.75], 0.7), L([-0.45, 0.3, 0.9], 0.42, [-0.4, 4, 0.8], 0.55), L([0.45, 0.3, 0.9], 0.42, [0.4, 4, 0.8], 0.55), L([0.45, 0.25, 1.0], 0.34, [0.45, 0.2, 1.7], 0.26)], ax: [0, 0.3], paint: cloth('#a97a3c', 7, (g) => { g.fillStyle = '#7fb0d8'; g.fillRect(0, RH * 0.62, RW, RH * 0.4); g.fillStyle = '#d2b04a'; g.fillRect(0, RH * 0.61, RW, 9); }) },
    { m: [L([0, 10.5, -0.2], 1.55, [0, 12.3, 0.25], 0.95, 0.4), L([-1.1, 11.2, 0.1], 0.75, [1.1, 11.2, 0.1], 0.75, 0.4)], ax: [0, 0], paint: cloth('#efeae0', 13, (g) => dots(g, '#17161c', 60, 5, 70)) },
    { m: [L([-1.35, 10.8, 0.2], 0.62, [-0.95, 9.0, 1.9], 0.6), L([1.35, 10.8, 0.2], 0.62, [0.95, 9.0, 1.9], 0.6)], ax: [0, 1], paint: cloth('#3f86bf', 19) },
    { m: [L([-0.95, 8.9, 2.0], 0.3, [-0.3, 8.5, 2.9], 0.26), L([0.95, 8.9, 2.0], 0.3, [0.3, 8.5, 2.9], 0.26)], ax: [0, 2.4], paint: flat('#c99a7a') },
    { m: new THREE.BoxGeometry(1.7, 1.15, 1.35).translate(0, 9.3, 2.85), ax: [0, 2.85], paint: (g) => { g.fillStyle = '#6b4a26'; g.fillRect(0, 0, RW, RH); bands(g, [0.05, 0.45, 0.9], '#b08a3e', 22); } },
    { m: headLimbs(0, 13.2, 0.75, 0.82), ax: [0, 0.75], paint: face('#d29a76', { hair: '#5a3a22', beard: '#5a3a22' }) },
    { m: [L([0, 12.6, 1.35], 0.5, [0, 11.7, 1.6], 0.28), L([-0.6, 13.3, 0.3], 0.45, [-0.6, 12.0, 0.1], 0.5), L([0.6, 13.3, 0.3], 0.45, [0.6, 12.0, 0.1], 0.5)], ax: [0, 0.6], paint: cloth('#5a3a22', 29) },
    { m: turban(0.68, 13.95, 0.7), ax: [0, 0.7], paint: cloth('#b77fb4', 31) }, { m: crown(0.78, 1.5, 14.1, 0.7), ax: [0, 0.7], paint: crownPaint }] },
  { name: 'Mary', at: [-4.3, 0.2], turn: 0.25, parts: [
    { m: [L([0, 1.0, 0], 1.5, [0, 4.4, -0.1], 1.45), L([-0.8, 4.3, 0], 1.05, [-0.75, 4.2, 1.35], 0.92), L([0.8, 4.3, 0], 1.05, [0.75, 4.2, 1.35], 0.92), L([-0.75, 4.2, 1.35], 0.92, [-0.85, 0.75, 1.5], 0.8), L([0.75, 4.2, 1.35], 0.92, [0.85, 0.75, 1.5], 0.8), L([0, 4.4, -0.2], 1.3, [0, 7.3, -0.1], 0.95)], ax: [0, 0.3], paint: cloth('#a9c6d8', 41) },
    { m: [L([-1.05, 6.9, 0], 0.62, [-1.35, 5.4, 0.7], 0.62), L([-1.35, 5.4, 0.7], 0.6, [0.35, 4.9, 1.8], 0.36), L([1.05, 6.9, 0], 0.62, [1.3, 5.7, 0.6], 0.6), L([1.3, 5.7, 0.6], 0.58, [0.2, 6.6, 1.15], 0.34)], ax: [0, 0.6], paint: cloth('#b9d4e4', 47) },
    { m: [L([0.4, 4.9, 1.85], 0.24, [0.85, 4.7, 2.15], 0.18), L([0.1, 6.65, 1.2], 0.24, [-0.35, 6.95, 1.2], 0.17)], ax: [0.2, 1.5], paint: flat('#dcb091') },
    { m: headLimbs(0, 8.45, 0.35, 0.68), ax: [0, 0.35], paint: face('#e2b797', { hair: '#6b4630', shut: true }) },
    { m: [L([0, 8.85, -0.12], 0.86, [0, 7.4, -0.55], 1.05, 0.4), L([-0.62, 8.4, -0.05], 0.42, [-1.0, 5.6, -0.3], 0.8, 0.4), L([0.62, 8.4, -0.05], 0.42, [1.0, 5.6, -0.3], 0.8, 0.4)], ax: [0, -0.1], paint: cloth('#e8e6de', 53, (g) => { bands(g, [0.93], '#c9b98a', 8); }) }] },
  { name: 'king in green', at: [0.1, -2.6], turn: 0.05, parts: [
    { m: [L([0, 0.8, 0.2], 1.4, [0, 6.5, 0.2], 1.3), L([0, 6.5, 0.2], 1.3, [0, 11.8, 0.1], 1.15)], ax: [0, 0.2], paint: cloth('#0f8a6c', 61, (g) => { g.strokeStyle = '#063c30'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, (0.45 + i * 0.05) * RH); g.lineTo(RW, (0.45 + i * 0.05 + (i % 2 ? 0.05 : -0.05)) * RH); g.stroke(); } bands(g, [0.86], '#0a5b48', 14); }) },
    { m: [L([-1.15, 1.0, -0.35], 0.95, [-1.15, 11.4, -0.2], 0.95), L([0.95, 1.0, -0.6], 0.9, [0.95, 11.2, -0.35], 0.9), L([-1.2, 11.6, 0], 0.95, [1.2, 11.6, -0.1], 0.95)], ax: [0, 0], paint: cloth('#6f3a86', 67, (g) => edge(g, '#c79a35', [0.33, 0.68], 13)) },
    { m: [L([-1.6, 11.2, 0.3], 0.7, [-1.45, 9.3, 1.1], 0.62), L([-1.45, 9.3, 1.1], 0.6, [-0.1, 8.7, 1.9], 0.4)], ax: [-1, 1], paint: cloth('#7d4696', 71) },
    { m: [L([1.5, 11.2, 0.2], 0.68, [1.5, 9.5, 1.0], 0.6), L([1.5, 9.5, 1.0], 0.58, [0.5, 10.1, 1.85], 0.38)], ax: [1, 1], paint: cloth('#b9a88a', 73) },
    { m: [L([-0.1, 8.7, 1.9], 0.33, [0.35, 8.7, 2.3], 0.25), L([0.5, 10.1, 1.85], 0.33, [0.05, 10.5, 2.15], 0.24)], ax: [0, 2], paint: flat('#2c1d1a') },
    { m: [L([0.05, 8.7, 2.05], 0.42, [0.0, 9.6, 2.05], 0.72), L([0.0, 9.6, 2.05], 0.72, [-0.35, 11.1, 2.0], 0.3), L([-0.35, 11.0, 2.0], 0.3, [-0.45, 11.5, 2.0], 0.42, 0.2)], ax: [0, 2], paint: cloth('#2b5e9e', 79, (g) => { g.fillStyle = '#c08a3a'; g.fillRect(0, 0, RW, RH * 0.3); }) },
    { m: headLimbs(0, 13.6, 0.4, 0.78), ax: [0, 0.4], paint: face('#3a2620', { hair: '#191110', beard: '#191110', brow: '#0c0808', lips: '#6b3530' }) },
    { m: [ball([0, 14.6, 0.3], 0.95, 0.2), ...turban(0.72, 14.35, 0.35, 0, 0.36)], ax: [0, 0.3], paint: cloth('#b5344f', 83, (g) => { for (let i = 0; i < 12; i += 2) { g.fillStyle = '#d98aa2'; g.fillRect(i / 12 * RW, 0, RW / 14, RH * 0.6); } }) },
    { m: turban(1.0, 12.4, 0.1, 0, 0.3), ax: [0, 0], paint: cloth('#a48d5e', 89) }] },
  { name: 'Joseph', at: [4.2, -0.9], turn: -0.25, parts: [
    { m: [L([0, 0.8, 0.1], 1.45, [0, 6, 0.1], 1.3), L([0, 6, 0.1], 1.3, [0, 11.3, 0], 1.05)], ax: [0, 0.1], paint: cloth('#e6d6b8', 97, (g) => { bands(g, [0.36, 0.64, 0.82], '#7a5630', 5); g.fillStyle = 'rgba(120,75,35,.35)'; for (let i = 0; i < 6; i++) g.fillRect(0, (0.33 + i * 0.13) * RH, RW, 22); }) },
    { m: [L([-1.25, 1.2, -0.3], 0.75, [-0.95, 12.2, -0.1], 0.75), L([0.8, 1.2, -0.8], 0.8, [0.85, 12.2, -0.3], 0.7), L([-1.2, 13.0, 0], 0.8, [1.2, 13.0, -0.1], 0.8), L([0, 11.2, -0.2], 1.2, [0, 13.2, 0], 1.0)], ax: [0, 0], paint: cloth('#8b7690', 101, (g) => { edge(g, '#b79243', [0.3], 15); bands(g, [0.35], '#5c4654', 12); }) },
    { m: [L([-0.5, 12.6, 0.75], 0.5, [0.3, 11.6, 0.95], 0.5), L([1.45, 12.9, 0.1], 0.62, [1.6, 11.5, 0.9], 0.55), L([1.6, 11.5, 0.9], 0.52, [1.35, 13.0, 1.35], 0.4)], ax: [0.6, 0.6], paint: cloth('#cdb9a8', 103) },
    { m: [L([1.3, 13.1, 1.4], 0.32, [1.25, 13.6, 1.5], 0.3), L([0.9, 12.2, 1.2], 0.3, [1.25, 12.4, 1.45], 0.28)], ax: [1.2, 1.4], paint: flat('#c08d6b') },
    { m: [L([1.25, 0.3, 1.5], 0.15, [1.2, 17.6, 1.5], 0.15, 0.05), ball([1.2, 17.7, 1.5], 0.2, 0.05)], ax: [1.2, 1.5], paint: flat('#5f4030') },
    { m: [L([2.2, 12.2, -0.3], 1.25, [2.0, 13.4, -0.3], 0.85, 0.3), L([1.5, 14.0, 0.1], 0.35, [2.0, 13.6, -0.2], 0.6, 0.3)], ax: [2.2, -0.3], paint: cloth('#e2d3b6', 107) },
    { m: headLimbs(0, 15.0, 0.45, 0.8), ax: [0, 0.45], paint: face('#cf9d7c', { hair: '#6a4a34', beard: '#6a4a34' }) },
    { m: [L([0, 15.6, 0.0], 0.9, [0, 14.2, -0.45], 0.95, 0.3), L([-0.72, 15.2, 0.0], 0.38, [-0.75, 12.9, 0.35], 0.4), L([0.72, 15.2, 0.0], 0.38, [0.75, 13.0, 0.35], 0.4)], ax: [0, 0], paint: cloth('#e9e4dc', 109) },
    { m: turban(0.78, 15.95, 0.18, 0, 0.24), ax: [0, 0.2], paint: cloth('#1f6b55', 113) }] },
  { name: 'king in purple, kneeling', at: [8.0, 1.4], turn: -1.05, parts: [
    { m: [L([0, 0.9, 0.2], 1.6, [0, 3.6, 0.3], 1.45), L([0, 3.6, 0.3], 1.45, [0, 7.4, 0.1], 1.1), L([-0.75, 3.4, 0.5], 0.95, [-0.75, 3.3, 2.0], 0.85), L([-0.75, 3.3, 2.0], 0.85, [-0.75, 0.7, 1.9], 0.7)], ax: [0, 0.4], paint: cloth('#b08fc4', 127, (g) => { bands(g, [0.93], '#c9a24a', 14); g.fillStyle = '#e8ddf0'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i + 0.5) / 12 * RW, RH * 0.9, 9, Math.PI, 0); g.fill(); } }) },
    { m: [L([0, 1.2, -0.9], 1.45, [0, 7.4, -0.55], 1.15), L([0, 1.1, -1.2], 1.2, [0, 0.7, -3.6], 0.7), L([0.95, 1.2, -0.2], 0.9, [0.9, 7.3, -0.1], 0.7), L([-0.95, 1.2, -0.6], 0.8, [-0.9, 7.3, -0.3], 0.7)], ax: [0, -0.4], paint: cloth('#7d2f3f', 131, (g) => { edge(g, '#4a1622', [0.3, 0.7], 26); g.strokeStyle = '#c58a6a'; g.lineWidth = 2; for (let y = 12; y < RH; y += 26) for (const u of [0.3, 0.7]) { g.beginPath(); g.arc(u * RW, y, 8, 0, 7); g.stroke(); } }) },
    { m: [L([-1.2, 7.1, 0.1], 0.6, [-1.3, 5.3, 1.0], 0.58), L([-1.3, 5.3, 1.0], 0.56, [-0.4, 4.4, 2.2], 0.38), L([1.2, 7.1, 0.1], 0.6, [1.2, 5.5, 1.0], 0.58), L([1.2, 5.5, 1.0], 0.56, [0.3, 5.2, 2.3], 0.38)], ax: [0, 0.9], paint: cloth('#c3a2d2', 137, (g) => bands(g, [0.8], '#d3a53a', 14)) },
    { m: [L([-0.4, 4.4, 2.3], 0.32, [-0.35, 3.9, 2.9], 0.26), L([0.3, 5.2, 2.4], 0.32, [0.2, 5.4, 2.9], 0.24)], ax: [0, 2.5], paint: flat('#3f7fae') },
    { m: [L([0, 7.0, 0], 1.3, [0, 8.0, 0.1], 0.85, 0.3)], ax: [0, 0], paint: cloth('#a97c22', 139, (g) => dots(g, '#e7c665', 90, 3, 300)) },
    { m: headLimbs(0, 8.9, 0.45, 0.74), ax: [0, 0.45], paint: face('#d8a384', { hair: '#8e8f92', beard: '#9a9b9e', brow: '#77787a' }) },
    { m: [L([0, 8.3, 1.0], 0.46, [0, 7.3, 1.25], 0.3)], ax: [0, 1], paint: cloth('#9a9b9e', 149) },
    { m: [L([0, 9.35, 0.05], 0.84, [0, 8.1, -0.55], 0.95, 0.3), L([0, 8.1, -0.55], 0.9, [0, 7.2, -0.8], 1.0, 0.3)], ax: [0, 0], paint: cloth('#2f7fc0', 151) },
    { m: crown(0.74, 1.35, 9.65, 0.25), ax: [0, 0.25], paint: crownPaint }] },
  { name: 'the Child', at: [-0.4, 3.2], turn: 0, parts: [
    { m: [...turban(1.35, 0.75, 0, 0, 0.62), ...turban(1.0, 0.45, 0, 0, 0.55)], ax: [0, 0], paint: cloth('#d8bd8c', 157) },
    { m: [L([0, 0.6, 0.35], 0.75, [0, 1.9, 0.25], 0.72, 0.3), L([0, 0.5, 0.9], 0.35, [0, 1.4, 0.75], 0.5, 0.3)], ax: [0, 0.3], paint: cloth('#efece6', 163) },
    { m: [L([0, 2.65, 0.05], 0.66, [0, 2.3, 0.1], 0.62, 0.2)], ax: [0, 0.1], paint: cloth('#f3efe4', 167) }, { m: headLimbs(0, 2.6, 0.38, 0.48), ax: [0, 0.38], paint: face('#e6b596', { shut: true }) }] },
  { name: 'vase', at: [5.3, 3.4], turn: 0, parts: [
    { m: new THREE.LatheGeometry([[0.05, 0], [0.75, 0], [0.7, 0.18], [0.45, 0.35], [0.85, 1.3], [0.98, 2.1], [0.75, 2.9], [0.42, 3.4], [0.45, 3.8], [0.75, 4.25], [0.6, 4.25]].map((p) => new THREE.Vector2(...p)), 18), ax: [0, 0], paint: (g) => { g.fillStyle = '#0d5a4a'; g.fillRect(0, 0, RW, RH); g.fillStyle = '#a8662c'; g.fillRect(0, 0, RW, RH * 0.2); g.strokeStyle = g.fillStyle = GOLD; g.lineWidth = 5; for (const u of [0.25, 0.5, 0.75]) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((u + (i % 2 ? 0.035 : -0.035)) * RW, RH * (0.38 + i * 0.06), 9, 0, 7); g.stroke(); } } },
    { m: [...[-1, 1].flatMap((s) => [L([s * 0.5, 3.3, 0], 0.12, [s * 1.25, 3.2, 0], 0.12, 0.1), L([s * 1.25, 3.2, 0], 0.12, [s * 1.3, 2.5, 0], 0.12, 0.1), L([s * 1.3, 2.5, 0], 0.12, [s * 0.9, 1.9, 0], 0.12, 0.1)])], ax: [0, 0], paint: flat(GOLD) }] },
];

// The Christmas angel: a maroon bodice, praying hands, holly leaves for wings, no features in the face, a skirt with gold scrolls that ends in the tiers of a green tree (city photo, the owner's photos of 24 December 2026)
const leaf = (sx, x1, y1, w) => {   // a holly leaf from the back of the shoulder to its tip: thorns along the edge, a raised rib
  const A = [sx * 0.16, 4.02], d = [sx * x1 - A[0], y1 - A[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], N = 9, p = [], idx = [], at = (t, o, z) => [A[0] + d[0] * t + n[0] * o, A[1] + d[1] * t + n[1] * o, -0.3 - 0.16 * t + z];
  for (const z of [0.035, -0.035]) for (let i = 0; i <= N; i++) { const t = i / N, e = i % 2 ? 1.2 : 0.72, h = i === N ? 0 : w * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)) ** 0.8 * e, back = i % 2 ? 0.05 : 0; p.push(...at(t, 0, z * 2.6), ...at(t + back, h, z), ...at(t + back, -h, z)); }
  for (const f of [0, 1]) for (let i = 0; i < N; i++) { const k = (f * (N + 1) + i) * 3; for (const [q, r, u] of [[0, 1, 4], [0, 4, 3], [2, 0, 3], [2, 3, 5]]) idx.push(...((f ? 1 : 0) !== (sx > 0 ? 1 : 0) ? [k + q, k + r, k + u] : [k + q, k + u, k + r])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
const TREE_SKIRT = (() => {   // the lower half: five tiers of a green tree with pointed hems
  const p = [], idx = [], N = 40, T = [[0.02, 0.84, 0.6], [0.45, 0.76, 0.54], [0.86, 0.67, 0.48], [1.25, 0.59, 0.42], [1.62, 0.51, 0.36]]; T.forEach(([y, r, top], t) => { const k = p.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * 6.2832 + Math.PI, saw = Math.abs(((i + (t % 2) * 2) % 4) - 2) / 2, R = r * (0.93 + 0.1 * saw), c = Math.sin(a), s = Math.cos(a); p.push(c * R * 0.86, y + 0.03 - saw * 0.09, s * R * 0.86, c * R, y - saw * 0.13 + 0.09, s * R, c * (R * 0.55 + top * 0.45), y + 0.27, s * (R * 0.55 + top * 0.45), c * top * 0.8, y + 0.52, s * top * 0.8); } for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const q = k + i * 4 + j; idx.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
const ANGEL = [{ name: 'angel', at: [0, 0], turn: 0, parts: [
  { m: TREE_SKIRT, ax: [0, 0], paint: (g) => { const q = g.createLinearGradient(0, 0, 0, RH); for (let i = 0; i < 5; i++) { q.addColorStop(i / 5 + 0.001, '#0b4a30'); q.addColorStop(i / 5 + 0.17, '#1d9160'); q.addColorStop(i / 5 + 0.199, '#0f6a45'); } g.fillStyle = q; g.fillRect(0, 0, RW, RH); } },
  { m: [L([0, 2.05, 0], 0.42, [0, 3.45, 0], 0.27, 0.2)], ax: [0, 0], paint: (g) => { g.fillStyle = '#ece6d6'; g.fillRect(0, 0, RW, RH); g.fillStyle = '#1b2350'; g.beginPath(); g.moveTo(RW * 0.36, 0); g.lineTo(RW * 0.64, 0); g.lineTo(RW * 0.72, RH * 0.7); g.lineTo(RW * 0.28, RH * 0.7); g.fill(); g.fillStyle = '#7a4a26'; g.fillRect(RW * 0.3, RH * 0.5, RW * 0.4, RH * 0.14); g.strokeStyle = GOLD; g.lineWidth = 9; for (const s of [-1, 1]) { const X = (v) => RW * (0.5 + s * v); g.beginPath(); g.arc(X(0.07), RH * 0.2, 17, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(X(0.15), 0); g.quadraticCurveTo(X(0.2), RH * 0.4, X(0.21), RH * 0.72); g.stroke(); g.beginPath(); g.arc(X(0.12), RH * 0.72, 20, 0, 6.3); g.stroke(); } g.beginPath(); g.ellipse(RW / 2, RH * 0.78, RW * 0.12, RH * 0.07, 0, 0, 6.3); g.fillStyle = '#f3ead2'; g.fill(); g.stroke(); } },
  { m: [L([0, 3.62, 0], 0.27, [0, 4.0, 0], 0.4, 0.2), L([-0.5, 4.1, 0], 0.22, [0.5, 4.1, 0], 0.22, 0.2), L([-0.62, 4.0, 0], 0.2, [-0.72, 3.4, 0.25], 0.18), L([-0.72, 3.4, 0.25], 0.18, [-0.16, 3.55, 0.62], 0.13), L([0.62, 4.0, 0], 0.2, [0.72, 3.4, 0.25], 0.18), L([0.72, 3.4, 0.25], 0.18, [0.16, 3.55, 0.62], 0.13)], ax: [0, 0], paint: cloth('#6e2436', 223) },
  { m: [L([-0.06, 3.5, 0.68], 0.11, [-0.04, 3.98, 0.7], 0.07), L([0.06, 3.5, 0.68], 0.11, [0.04, 3.98, 0.7], 0.07), L([0, 4.2, 0.02], 0.17, [0, 4.55, 0.04], 0.15)], ax: [0, 0.4], paint: flat('#d9a98a') },
  { m: [ball([0, 4.84, 0.08], 0.31), ball([0, 4.7, 0.12], 0.25)], ax: [0, 0.08], paint: flat('#c99577') },
  { m: [L([0, 5.0, -0.06], 0.34, [0, 4.75, -0.14], 0.36), L([-0.28, 4.9, 0.02], 0.17, [-0.36, 4.35, 0.05], 0.15), L([0.28, 4.9, 0.02], 0.17, [0.36, 4.35, 0.05], 0.15)], ax: [0, 0], paint: cloth('#7a3a24', 227) },
...[[-1, 1.62, 5.15, 0.4], [1, 1.62, 5.15, 0.4], [-1, 1.5, 3.7, 0.36], [1, 1.5, 3.7, 0.36]].map((q, i) => ({ m: leaf(...q), ax: [0, -9], paint: cloth(i < 2 ? '#17905a' : '#127a4b', 229 + i) }))] }];

for (const part of ANGEL[0].parts) if (!part.m.isBufferGeometry) for (const q of part.m) q[8] *= 0.3;   // a small figure melts less

// spots: { x, z, y, ax, az } - where the group stands and which way its axes look
function figures(list, spots, low, finest, rows) {
  const atlas = document.createElement('canvas'), fine = low ? 0.5 : 1; atlas.width = COLS * RW * fine; atlas.height = rows * RH * fine; const g = atlas.getContext('2d'), AH = rows; g.scale(fine, fine);
  const P = [], N = [], U = [], C = [], I = []; let slot = 0; const cell = finest * (low ? 1 : 0.55);
  for (const f of list) for (const part of f.parts) {
    const col = slot % COLS, row = slot / COLS | 0; slot++; g.save(); g.beginPath(); g.rect(col * RW, row * RH, RW, RH); g.clip(); g.translate(col * RW, row * RH); part.paint(g); g.restore();
    let p, n, sh, idx; if (part.m.isBufferGeometry) { p = part.m.attributes.position.array; n = part.m.attributes.normal.array; idx = part.m.index ? part.m.index.array : Array.from({ length: p.length / 3 }, (_, i) => i); } else { let least = 9; for (const q of part.m) least = Math.min(least, q[3], q[7]); const s = sculpt(part.m, Math.min(cell, Math.max(cell * 0.45, least * 0.62))); p = s.p; n = s.n; sh = s.shade; idx = s.i; }
    let y0 = 1e9, y1 = -1e9; for (let i = 1; i < p.length; i += 3) { y0 = Math.min(y0, p[i]); y1 = Math.max(y1, p[i]); }
    const put = (i, u) => { const c = Math.cos(f.turn), s = Math.sin(f.turn), rot = (x, z) => [x * c + z * s, -x * s + z * c], [lx, lz] = rot(p[i * 3], p[i * 3 + 2]), [nx, nz] = rot(n[i * 3], n[i * 3 + 2]);
      P.push(f.at[0] + lx, p[i * 3 + 1], f.at[1] + lz); N.push(nx, n[i * 3 + 1], nz); const v = 1 - (p[i * 3 + 1] - y0) / (y1 - y0 || 1), k = sh ? sh[i] : 1; U.push((col + 0.015 + 0.97 * u) / COLS, 1 - (row + 0.01 + 0.98 * v) / AH); C.push(k, k, k); return P.length / 3 - 1; };
    const ang = (i) => Math.atan2(p[i * 3] - part.ax[0], p[i * 3 + 2] - part.ax[1]) / 6.2832 + 0.5, seen = new Map();
    for (let t = 0; t < idx.length; t += 3) { const u = [0, 1, 2].map((k) => ang(idx[t + k])), wrap = Math.max(...u) - Math.min(...u) > 0.5; for (let k = 0; k < 3; k++) { const far = wrap && u[k] < 0.5, key = idx[t + k] * 2 + (far ? 1 : 0); if (!seen.has(key)) seen.set(key, put(idx[t + k], far ? 1 : u[k])); I.push(seen.get(key)); } }   // the seam is at the back
  }
  const map = new THREE.CanvasTexture(atlas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = low ? 2 : 8;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
  const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true }); mat.defines = { REAL_AMB: '0.32' };   // spotlights at the feet of the figures
  return spots.map((q) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.matrix.makeBasis(new THREE.Vector3(q.ax[0], 0, q.ax[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(q.az[0], 0, q.az[1])).scale(new THREE.Vector3().setScalar(q.s || 1)).setPosition(q.x, q.y, q.z); m.castShadow = true; m.name = 'xmas ' + list[0].name; return m; });
}

export function buildAngels({ H, low, at }) {   // at: [x, z, direction of the face, size]
  return figures(ANGEL, at.map(([x, z, a, s]) => ({ x, z, s, y: H(x, z) + 0.15, ax: [Math.cos(a), -Math.sin(a)], az: [Math.sin(a), Math.cos(a)] })), low, 0.12, 2);
}

export function buildBelen({ H, low }) {
  const [mesh] = figures(FIGURES, [{ x: CX, z: CZ, y: H(CX, CZ), ax: AX, az: AZ }], low, 0.3, 8);
  // the red fence round the group
  const ring = [], fp = [], fi = [], fu = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * 6.2832, x = 1.4 + Math.cos(a) * 13.2, z = 0.4 + Math.sin(a) * 7.2, wx = CX + x * AX[0] + z * AZ[0], wz = CZ + x * AX[1] + z * AZ[1], y = H(wx, wz); fp.push(wx, y, wz, wx, y + 1.05, wz); fu.push(0.5, 0.5, 0.5, 0.5); if (i < 36) { if (i % 2 === 0) ring.push(wx, wz); const k = i * 2; fi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setIndex(fi); fg.computeVertexNormals(); const fence = new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ color: 0x8e1620, side: THREE.DoubleSide })); fence.name = 'xmas fence';
  return { meshes: [mesh, fence], footprint: ring, centre: [CX, CZ], light: [{ x: CX, z: CZ, r: 24, c: [215, 180, 135] }], tris: mesh.geometry.index.count / 3 };
}
