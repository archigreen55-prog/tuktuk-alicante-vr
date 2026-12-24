// Material textures of the photoreal street (?look=real). Each surface has a photo set in assets/real/<name>/ (when present)
// and a drawn stand-in, so the street works without any downloads.
import * as THREE from 'three';
import { rand } from '../geo.js';

const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// tileable value noise, a few octaves -> Float32Array n*n in 0..1
export function fbm(n, cells, octaves, seed = 1) {
  const out = new Float32Array(n * n);
  let amp = 1, sum = 0;
  for (let o = 0; o < octaves; o++) {
    const c = cells << o, g = new Float32Array(c * c);
    for (let i = 0; i < g.length; i++) g[i] = rand(i * 7 + seed * 1013 + o * 77731);
    for (let y = 0; y < n; y++) {
      const fy = y / n * c, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * (3 - 2 * ty), ya = y0 % c * c, yb = (y0 + 1) % c * c;
      for (let x = 0; x < n; x++) {
        const fx = x / n * c, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * (3 - 2 * tx), xa = x0 % c, xb = (x0 + 1) % c;
        const a = g[ya + xa] + (g[ya + xb] - g[ya + xa]) * sx, b = g[yb + xa] + (g[yb + xb] - g[yb + xa]) * sx;
        out[y * n + x] += (a + (b - a) * sy) * amp;
      }
    }
    sum += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

function tex(source, { srgb = false, aniso = 4, repeat = true } = {}) {
  const t = new THREE.CanvasTexture(source);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = aniso;
  return t;
}
// height, colour and roughness functions per pixel -> { map, normalMap, roughnessMap }
function surface(n, { height, color, rough, strength = 2 }, aniso) {
  const C = canvas(n), N = canvas(n), R = canvas(n);
  const c = new ImageData(n, n), m = new ImageData(n, n), r = new ImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, k = i * 4;
    const dx = (height[y * n + (x + 1) % n] - height[y * n + (x + n - 1) % n]) * strength, dy = (height[((y + 1) % n) * n + x] - height[((y + n - 1) % n) * n + x]) * strength;
    const l = 1 / Math.hypot(dx, dy, 1);
    m.data[k] = (-dx * l * 0.5 + 0.5) * 255; m.data[k + 1] = (dy * l * 0.5 + 0.5) * 255; m.data[k + 2] = (l * 0.5 + 0.5) * 255; m.data[k + 3] = 255;
    const col = color(i, x, y); c.data[k] = col[0]; c.data[k + 1] = col[1]; c.data[k + 2] = col[2]; c.data[k + 3] = 255;
    const q = rough(i) * 255; r.data[k] = r.data[k + 1] = r.data[k + 2] = q; r.data[k + 3] = 255;
  }
  C.getContext('2d').putImageData(c, 0, 0); N.getContext('2d').putImageData(m, 0, 0); R.getContext('2d').putImageData(r, 0, 0);
  return { map: tex(C, { srgb: true, aniso }), normalMap: tex(N, { aniso }), roughnessMap: tex(R, { aniso }) };
}

function drawn(name, aniso) {
  const n = 512, a = fbm(n, 4, 7, 3), b = fbm(n, 32, 4, 9), h = new Float32Array(n * n);
  if (name === 'plaster') {
    for (let i = 0; i < h.length; i++) h[i] = b[i] * 0.8 + a[i];
    return surface(n, { height: h, strength: 5, color: (i) => { const v = 214 + (a[i] - 0.5) * 70 + (b[i] - 0.5) * 22; return [v, v * 0.99, v * 0.965]; }, rough: () => 0.92 }, aniso);
  }
  if (name === 'asphalt') {
    const g = fbm(n, 128, 2, 21);
    for (let i = 0; i < h.length; i++) h[i] = g[i] * 1.4 + a[i] * 0.5;
    return surface(n, { height: h, strength: 4, color: (i) => { const v = 62 + (a[i] - 0.5) * 34 + (g[i] - 0.5) * 60; return [v, v, v * 1.02]; }, rough: (i) => 0.72 + (a[i] - 0.5) * 0.5 }, aniso);
  }
  if (name === 'brick') {
    const rows = 16, cols = 8;
    const id = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const r = Math.floor(y / n * rows), fx = x / n * cols + (r % 2) * 0.5, c = Math.floor(fx) % cols, u = fx % 1, v = (y / n * rows) % 1;
      const mortar = u < 0.045 || v < 0.12; id[y * n + x] = mortar ? -1 : rand(r * 31 + c * 7 + 5); h[y * n + x] = (mortar ? 0 : 1) + b[y * n + x] * 0.4;
    }
    return surface(n, { height: h, strength: 2.5, color: (i) => { if (id[i] < 0) return [178, 166, 150]; const v = 0.8 + id[i] * 0.3 + (a[i] - 0.5) * 0.4; return [176 * v, 126 * v, 98 * v]; }, rough: () => 0.9 }, aniso);
  }
  // paving slabs / stone cladding: a running bond of large slabs, thin joints
  const rows = name === 'stone' ? 4 : 6, cols = name === 'stone' ? 2 : 4, id = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.floor(y / n * rows), fx = x / n * cols + (r % 2) * 0.5, c = Math.floor(fx) % cols, u = fx % 1, v = (y / n * rows) % 1, j = 0.006;
    const joint = u < j * cols || v < j * rows; id[y * n + x] = joint ? -1 : rand(r * 17 + c * 5 + 2); h[y * n + x] = (joint ? 0 : 1) + b[y * n + x] * 0.12;
  }
  const base = name === 'stone' ? [205, 188, 160] : [188, 176, 160];
  return surface(n, { height: h, strength: 2, color: (i) => { const v = id[i] < 0 ? 0.55 : 0.9 + id[i] * 0.16 + (a[i] - 0.5) * 0.35 + (b[i] - 0.5) * 0.1; return base.map((q) => q * v); }, rough: (i) => (id[i] < 0 ? 0.95 : 0.42 + a[i] * 0.4) }, aniso);
}

// Photo sets: the mean colour of the photo (linear) and the one wanted on the street; the ratio becomes the material colour
export const PHOTO = {
  asphalt: [[0.241, 0.225, 0.213], [0.085, 0.083, 0.082]], plaster: [[0.414, 0.373, 0.358], [0.74, 0.73, 0.7]], brick: [[0.248, 0.154, 0.093], [0.44, 0.27, 0.17]],
  paving: [[0.218, 0.178, 0.134], [0.45, 0.4, 0.34]], stone: [[0.409, 0.384, 0.36], [0.58, 0.51, 0.41]], bark: [[0.051, 0.033, 0.02], [0.8, 0.8, 0.8]], palmbark: [[0.344, 0.288, 0.228], [0.95, 0.95, 0.95]],
};
// a picture of a wall over a bad line: up to three times before a plain colour takes its place for the whole visit
async function picture(url) { for (const wait of [1, 3, 0]) { try { return await new THREE.TextureLoader().loadAsync(url); } catch (e) { if (!wait) throw e; await new Promise((go) => setTimeout(go, wait * 1000)); } } }
// photo set (color.webp, normal.jpg, rough.jpg) or the drawn stand-in. flat (phones): the materials there have no relief, so only the colour is
// downloaded; the sea of a phone takes its waves from a small copy of the plaster relief (wave.webp)
export async function surfaceSet(name, aniso, flat = false) {
  if (!PHOTO[name]) return drawn(name, aniso);
  const load = async (f, srgb) => { const t = await picture(`assets/real/${name}/${f}`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; };
  try { const [map, normalMap, roughnessMap] = await Promise.all(flat ? [load('color.webp', true), name === 'plaster' ? load('wave.webp') : null, null] : [load('color.webp', true), load('normal.jpg'), load('rough.jpg')]); const [mean, want] = PHOTO[name]; return { map, normalMap, roughnessMap, color: new THREE.Color(...want.map((w, i) => w / mean[i])) }; }
  catch (e) { console.warn(`assets/real/${name}: ${e.message || 'not loaded'}`); return drawn(/bark/.test(name) ? 'plaster' : name, aniso); }
}

// a single colour photo for the wide city; without the file a plain colour
export async function photo(name, aniso) {
  let t; try { t = await picture(`assets/real/${name}/color.webp`); } catch (e) { console.warn(`assets/real/${name}: not loaded`); const c = canvas(4), g = c.getContext('2d'); g.fillStyle = { grass: '#514320', earth: '#96754f', rock: '#6b5334', roof: '#97522c' }[name]; g.fillRect(0, 0, 4, 4); t = new THREE.CanvasTexture(c); }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.colorSpace = THREE.SRGBColorSpace; return t;
}
// ---------- rooms behind the glass ----------
export const ROOM = { cols: 4, rows: 2, lit: 3 };
export function roomAtlas() {   // 8 windows: 0..4 dark rooms with curtains, 5..7 lamps on
  const W = 256, H = 384, c = canvas(W * 4, H * 2), e = canvas(W * 4, H * 2), x = c.getContext('2d'), y = e.getContext('2d');
  y.fillStyle = '#000'; y.fillRect(0, 0, e.width, e.height);
  for (let k = 0; k < 8; k++) for (const [g, em] of [[x, false], [y, true]]) {
    const lit = k >= 5; if (em && !lit) continue;
    const X = (k % 4) * W, Y = Math.floor(k / 4) * H;
    g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.translate(X, Y);
    const bg = g.createRadialGradient(W * 0.5, H * 0.25, 10, W * 0.5, H * 0.35, H * 0.8);
    if (lit) { bg.addColorStop(0, ['#ffe2ae', '#ffd08a', '#fff0d2'][k - 5]); bg.addColorStop(0.4, '#c98a4a'); bg.addColorStop(1, '#43291a'); } else { bg.addColorStop(0, '#2b2f33'); bg.addColorStop(1, '#0d0f11'); }
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (lit) { g.fillStyle = 'rgba(60,34,18,.8)'; g.fillRect(W * 0.58, H * 0.42, W * 0.3, H * 0.6); g.fillStyle = '#fff6dc'; g.beginPath(); g.ellipse(W * 0.42, H * 0.16, 24, 13, 0, 0, 7); g.fill(); }
    const cw = [0.3, 0.5, 0.18, 0.5, 0.24, 0.26, 0.4, 0.16][k];   // curtains drawn from both sides
    for (const side of [0, 1]) for (let i = 0; i < cw * W; i += 3) {
      const f = 0.6 + 0.4 * Math.sin(i * 0.33 + k) * Math.sin(i * 0.12 + 1), v = lit ? 215 * f : 128 * f;
      g.fillStyle = `rgb(${v},${v * (lit ? 0.76 : 0.97)},${v * (lit ? 0.5 : 0.92)})`; g.fillRect(side ? W - i - 3 : i, 0, 3, H);
    }
    g.restore();
  }
  return { map: tex(c, { srgb: true, repeat: false }), emissiveMap: tex(e, { srgb: true, repeat: false }) };
}
// wrought iron railing, one metre wide, alpha
export function railingTexture() {
  const c = canvas(512), g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#17181a'; g.lineCap = 'round';
  g.fillRect(0, 0, 512, 26); g.fillRect(0, 484, 512, 20); g.fillRect(0, 92, 512, 11);
  for (let i = 0; i < 8; i++) { const x = 32 + i * 64; g.fillRect(x - 7, 0, 14, 500); g.lineWidth = 9; g.beginPath(); g.arc(x + 32, 60, 21, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x, 300, 17, 26, 0, 0, 7); g.fill(); }
  const t = tex(c, { srgb: true, aniso: 8 }); return t;
}
// a spray of leaves (street tree) and a palm frond, alpha
export function leafTexture() {
  const c = canvas(512), g = c.getContext('2d');
  for (let i = 0; i < 230; i++) {
    const a = rand(i) * 6.283, r = Math.sqrt(rand(i + 500)) * 205, x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r, l = 27 + rand(i + 900) * 22, v = 0.5 + 0.65 * rand(i + 1300);
    g.save(); g.translate(x, y); g.rotate(rand(i + 77) * 6.283);
    g.fillStyle = `rgb(${78 * v},${112 * v},${40 * v})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.62, l, 0); g.quadraticCurveTo(0, l * 0.62, -l, 0); g.fill();
    g.strokeStyle = `rgba(170,190,110,${0.35 * v})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore();
  }
  return tex(c, { srgb: true, repeat: false });
}
export function frondTexture() {
  const c = canvas(256, 1024), g = c.getContext('2d');
  for (let i = 0; i < 64; i++) for (const s of [-1, 1]) {
    const t = i / 64, y = 1010 - t * 990, l = 122 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)), 0.6), v = 0.6 + 0.5 * rand(i * 2 + (s > 0 ? 1 : 0));
    g.strokeStyle = `rgb(${116 * v},${126 * v},${56 * v})`; g.lineWidth = 8.5; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * l * 0.6, y - 26, 128 + s * l, y - 62); g.stroke();
  }
  g.strokeStyle = '#8c8450'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, 1024); g.lineTo(128, 30); g.stroke();
  return tex(c, { srgb: true, repeat: false });
}
export function paintTexture() {   // white road paint worn by wheels: alpha noise
  const n = 256, a = fbm(n, 8, 5, 40), c = canvas(n), im = new ImageData(n, n);
  for (let i = 0; i < n * n; i++) { im.data[i * 4] = im.data[i * 4 + 1] = 226; im.data[i * 4 + 2] = 216; im.data[i * 4 + 3] = Math.max(0, Math.min(255, (a[i] - 0.3) * 1500)); }
  c.getContext('2d').putImageData(im, 0, 0); return tex(c, { srgb: true });
}
export function busTexture() { const c = canvas(256, 512), g = c.getContext('2d'); g.fillStyle = '#e4e2d8'; g.font = 'bold 150px Arial'; g.textAlign = 'center'; g.setTransform(0.85, 0, 0, 2.9, 128, 440); g.fillText('BUS', 0, 0, 250); return tex(c, { srgb: true, repeat: false }); }

// drawn sheet of the landmarks (kit.js: CELL): balusters, the clock and the arms of the town hall, carved crests, scales and glazed tiles of the domes.
// Carvings are light grey, the vertex colour gives them the stone of their building.
export function landmarkAtlas() {
  const c = canvas(1024), g = c.getContext('2d'), at = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
  const blob = (x, y, rx, ry, a = 0) => { const q = g.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 0, x, y, Math.max(rx, ry)); q.addColorStop(0, '#ffffff'); q.addColorStop(0.6, '#d2cdc4'); q.addColorStop(1, '#8a8378'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
  at(0, 0, () => { for (let i = 0; i < 4; i++) { const x = 32 + i * 64, q = g.createLinearGradient(x - 22, 0, x + 22, 0); q.addColorStop(0, '#a9a49b'); q.addColorStop(0.4, '#ffffff'); q.addColorStop(1, '#8d877d'); g.fillStyle = q; g.beginPath(); const s = [[14, 0], [14, 22], [8, 34], [9, 60], [21, 150], [20, 180], [9, 214], [15, 228], [15, 256]]; g.moveTo(x - s[0][0], 0); for (const [w, y] of s) g.lineTo(x - w, y); for (const [w, y] of s.reverse()) g.lineTo(x + w, y); g.fill(); } });
  at(384, 128, () => {
    g.fillStyle = '#b9ab92'; g.beginPath(); g.arc(0, 0, 124, 0, 7); g.fill(); g.fillStyle = '#e3d8c2'; g.beginPath(); g.arc(0, 0, 116, 0, 7); g.fill(); g.fillStyle = '#f7f6f1'; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#15171a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 60, 0, 7); g.stroke();
    g.font = '700 25px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.rotate(i * Math.PI / 6); g.fillText(t, 0, -78); g.restore(); });
    for (const [a, l, w] of [[-0.95, 48, 8], [0.63, 84, 6]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w, 14); g.lineTo(0, -l); g.lineTo(w, 14); g.fill(); g.restore(); }
  });
  // royal arms: a shield under a crown between two figures, on scrolls (a likeness of the relief, not a copy)
  at(640, 128, () => { for (const s of [-1, 1]) { blob(s * 74, -6, 20, 46, s * 0.15); blob(s * 78, -62, 15, 16); blob(s * 96, 6, 12, 30, s * 0.6); blob(s * 66, 56, 26, 18, s * 0.5); blob(s * 92, 78, 20, 14); blob(s * 40, 86, 24, 16); blob(s * 18, 106, 18, 14); } blob(0, 0, 50, 64); g.fillStyle = '#c9c3b8'; g.fillRect(-34, -44, 68, 62); g.beginPath(); g.ellipse(0, 18, 34, 34, 0, 0, Math.PI); g.fill(); g.fillStyle = '#8f887c'; g.fillRect(-2, -44, 4, 94); g.fillRect(-34, -8, 68, 4); for (const [x, y] of [[-18, -26], [18, -26], [-16, 14], [16, 14]]) blob(x, y, 10, 12); for (const x of [-32, -16, 0, 16, 32]) blob(x, -92 + Math.abs(x) * 0.25, 9, 16); blob(0, -72, 44, 11); blob(0, -116, 8, 8); });
  at(768, 0, () => { g.fillStyle = '#8d4a2c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { const x = i * 21.34, y = j * 32, l = 40 + rand(i * 17 + j * 5) * 16, q = g.createLinearGradient(x, 0, x + 21, 0); q.addColorStop(0, `hsl(17,48%,${l * 0.45}%)`); q.addColorStop(0.5, `hsl(20,46%,${l}%)`); q.addColorStop(1, `hsl(17,48%,${l * 0.5}%)`); g.fillStyle = q; g.fillRect(x, y, 21.4, 30); g.fillStyle = 'rgba(40,18,8,.55)'; g.fillRect(x, y + 30, 21.4, 2); } });
  // crest over a window: two scrolls of a broken pediment with a cartouche between them
  at(0, 256, () => { g.lineCap = 'round'; for (const s of [-1, 1]) for (const [w, f, o] of [[22, '#8f887c', 3], [18, '#e9e5dc', 0], [6, '#ffffff', -4]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(128 + s * 112, 104 + o); g.quadraticCurveTo(128 + s * 92, 34 + o, 128 + s * 34, 38 + o); g.stroke(); } blob(128, 66, 24, 32); blob(128, 24, 13, 13); for (const s of [-1, 1]) { blob(128 + s * 36, 78, 18, 14, s); blob(128 + s * 64, 92, 18, 11, -s * 0.4); blob(128 + s * 88, 104, 12, 9); } g.fillStyle = '#d8d3c8'; g.fillRect(4, 114, 248, 12); });
  at(256, 256, () => { for (let i = 0; i < 15; i++) { const t = i / 14 * 2 - 1, y = 34 + (1 - t * t) * 56; blob(128 + t * 104, y, 13, 11 + (1 - t * t) * 7); } for (const s of [-1, 1]) { blob(128 + s * 108, 26, 15, 17); blob(128 + s * 110, 74, 8, 24); } blob(128, 88, 20, 20); });
  at(512, 256, () => { g.fillStyle = '#2f7a55'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#1f5a3d'; g.fillRect(62, 0, 4, 256); for (const y of [2, 62, 122, 182, 250]) g.fillRect(0, y, 128, 3); g.fillStyle = '#c9d2c4'; for (let y = 14; y < 256; y += 15) for (const x of [8, 24, 40, 54, 74, 88, 104, 120]) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); } });
  at(640, 256, () => { g.fillStyle = '#a59f94'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#f0ece3'; g.beginPath(); g.arc(62, 62, 56, 0, 7); g.fill(); g.fillStyle = '#b6b0a4'; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill(); g.fillStyle = '#d9d4c9'; g.beginPath(); g.arc(66, 66, 43, 0, 7); g.fill(); });
  // signs of the Mercado Central: tile letters on the pylons, the blue board of the rear entrance
  g.textAlign = 'center'; g.textBaseline = 'middle';
  [['MER-', 'CADO'], ['DE A-', 'BASTOS']].forEach((l, i) => at(768 + i * 128, 256, () => { g.fillStyle = '#cfc6b2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#efe9da'; g.fillRect(5, 5, 118, 118); g.fillStyle = 'rgba(120,110,95,.25)'; for (let q = 5; q < 123; q += 13) { g.fillRect(q, 5, 1, 118); g.fillRect(5, q, 118, 1); } g.fillStyle = '#4b4a45'; g.font = '700 41px Georgia, serif'; l.forEach((t, j) => g.fillText(t, 64, 42 + j * 46, 108)); }));
  at(768, 384, () => { g.fillStyle = '#1f3558'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#eef1f4'; g.font = '600 27px Arial'; g.fillText('MERCADO CENTRAL', 128, 24, 236); });
  const scales = (X, tone, line, rib) => at(X, 512, () => { g.fillStyle = line; g.fillRect(0, 0, 512, 512); const W = 32, H = 26; for (let j = 20; j >= -1; j--) for (let i = -1; i < 17; i++) { const x = i * W + (j % 2 ? W / 2 : 0), y = j * H; g.fillStyle = tone(rand(i * 31 + j * 7 + X), j); g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + W - 1.5, y - 4); g.lineTo(x + W - 1.5, y + H * 0.7); g.quadraticCurveTo(x + W / 2, y + H * 1.5, x, y + H * 0.7); g.fill(); } if (rib) for (const x of [0, 128, 256, 384, 512]) { g.fillStyle = rib[1]; g.fillRect(x - 13, 0, 26, 512); g.fillStyle = rib[0]; g.fillRect(x - 9, 0, 15, 512); } });
  scales(0, (r) => { const v = 158 + r * 46; return `rgb(${v},${v * 0.965},${v * 0.9})`; }, '#7a766c');
  scales(512, (r) => `rgb(${44 + r * 40},${62 + r * 44},${86 + r * 52})`, '#171f2a', ['#d9d5c8', '#8f8c82']);
  // the painted names of the doctors on the front of San Nicolás
  at(0, 384, () => { g.clearRect(0, 0, 512, 128); g.fillStyle = g.strokeStyle = '#96543f'; g.textAlign = 'center'; g.font = '400 22px Georgia, serif'; g.fillText('M·F·CVGATVR', 150, 20, 200); g.font = '400 24px Georgia, serif'; g.fillText('FVRRIONVS', 92, 58, 170); g.fillText('ESANSV', 60, 98, 110); g.font = '400 29px Georgia, serif'; g.fillText('M·FARBVATV', 370, 50, 260); g.font = '400 34px Georgia, serif'; g.fillText('MB·ARINVR', 350, 92, 290); g.lineWidth = 3; g.beginPath(); g.moveTo(255, 26); g.bezierCurveTo(285, 0, 300, 44, 268, 34); g.moveTo(262, 12); g.lineTo(280, 0); g.moveTo(130, 92); g.bezierCurveTo(170, 60, 190, 90, 160, 106); g.stroke(); });
  at(768, 448, () => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#7f7362'; g.font = '700 25px Georgia, serif'; g.fillText('TEATRO', 128, 18); g.fillText('PRINCIPAL', 128, 46); });
  at(640, 384, () => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, 128, 128); [['#b23a48', 8, 8, 52, 70], ['#2f5d8a', 68, 8, 52, 70], ['#e0a63a', 8, 86, 34, 34], ['#4d7f5b', 47, 86, 34, 34], ['#6b4a86', 86, 86, 34, 34]].forEach(([c2, x, y, w, h]) => { g.fillStyle = c2; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 5, y + h - 12, w - 10, 3); g.fillRect(x + 5, y + h - 7, w - 20, 2); }); });
  return tex(c, { srgb: true, aniso: 8 });
}
