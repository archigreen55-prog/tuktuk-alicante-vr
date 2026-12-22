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
// photo set (color.jpg, normal.jpg, rough.jpg) or the drawn stand-in
export async function surfaceSet(name, aniso) {
  if (!PHOTO[name]) return drawn(name, aniso);
  const load = async (f, srgb) => { const t = await new THREE.TextureLoader().loadAsync(`assets/real/${name}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; };
  try { const [map, normalMap, roughnessMap] = await Promise.all([load('color', true), load('normal'), load('rough')]); const [mean, want] = PHOTO[name]; return { map, normalMap, roughnessMap, color: new THREE.Color(...want.map((w, i) => w / mean[i])) }; }
  catch (e) { console.warn(`assets/real/${name}: ${e.message || 'not loaded'}`); return drawn(/bark/.test(name) ? 'plaster' : name, aniso); }
}

// a single colour photo for the wide city; without the file a plain colour
export async function photo(name, aniso) {
  let t; try { t = await new THREE.TextureLoader().loadAsync(`assets/real/${name}/color.jpg`); } catch (e) { console.warn(`assets/real/${name}: not loaded`); const c = canvas(4), g = c.getContext('2d'); g.fillStyle = { grass: '#514320', earth: '#96754f', rock: '#6b5334', roof: '#97522c' }[name]; g.fillRect(0, 0, 4, 4); t = new THREE.CanvasTexture(c); }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.colorSpace = THREE.SRGBColorSpace; return t;
}
// ---------- rooms behind the glass ----------
export const ROOM = { cols: 4, rows: 2, lit: 3 }, SHOP = { cols: 4, rows: 2 };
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
export function shopAtlas() {   // 8 shop windows with shelves, lamps and goods
  const W = 512, H = 384, c = canvas(W * 4, H * 2), g = c.getContext('2d');
  for (let k = 0; k < 8; k++) {
    g.save(); g.translate((k % 4) * W, Math.floor(k / 4) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    const warm = k % 3 !== 1, bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, warm ? '#f7d9a4' : '#e6eef0'); bg.addColorStop(0.55, warm ? '#a8743f' : '#8c9a9c'); bg.addColorStop(1, '#2e2119');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(40,25,15,.45)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.17, H * 0.14); g.lineTo(W * 0.17, H * 0.72); g.lineTo(0, H); g.moveTo(W, 0); g.lineTo(W * 0.83, H * 0.14); g.lineTo(W * 0.83, H * 0.72); g.lineTo(W, H); g.fill();
    for (let r = 0; r < 4; r++) {   // shelves on the back wall
      const y = H * (0.24 + r * 0.125); g.fillStyle = 'rgba(50,30,18,.85)'; g.fillRect(W * 0.18, y + 34, W * 0.64, 5);
      for (let i = 0, x = W * 0.19; x < W * 0.8; i++) { const w = 7 + rand(k * 99 + r * 31 + i) * 20, h = 12 + rand(k * 7 + r * 13 + i * 3) * 20; g.fillStyle = `hsl(${rand(i + k * 55 + r) * 360},${8 + rand(i * 3 + k) * 26}%,${30 + rand(i * 5 + r) * 38}%)`; g.fillRect(x, y + 34 - h, w, h); x += w + 2; }
    }
    g.fillStyle = 'rgba(48,29,17,.95)'; g.fillRect(W * 0.1, H * 0.74, W * 0.5, H * 0.26);
    for (let i = 0; i < 6; i++) { const X = W * (0.12 + i * 0.152); const l = g.createRadialGradient(X, H * 0.09, 2, X, H * 0.09, 44); l.addColorStop(0, '#fffdf2'); l.addColorStop(0.18, 'rgba(255,240,200,.9)'); l.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = l; g.fillRect(X - 44, 0, 88, H * 0.25); }
    for (let i = 0; i < 2 + k % 2; i++) { const X = W * (0.24 + 0.27 * i + 0.05 * rand(k * 3 + i)); g.fillStyle = 'rgba(24,18,16,.92)'; g.beginPath(); g.ellipse(X, H * 0.47, 12, 15, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(X - 25, H); g.lineTo(X - 27, H * 0.58); g.quadraticCurveTo(X, H * 0.48, X + 27, H * 0.58); g.lineTo(X + 25, H); g.fill(); }
    g.restore();
  }
  return tex(c, { srgb: true, repeat: false, aniso: 8 });
}
export const SIGNS = ['CAFETERÍA', 'FARMACIA', 'PANADERÍA', 'HELADERÍA', 'ÓPTICA', 'LIBRERÍA', 'ZAPATERÍA', 'FLORISTERÍA'];
export function signAtlas() {
  const c = canvas(1024, 1024), g = c.getContext('2d'), bg = ['#23201d', '#f1efe6', '#5b2b1c', '#e9e2d2', '#1f2c38', '#2f4534', '#2b2526', '#ece4d4'], fg = ['#f3dfb4', '#1c8a4c', '#f6e3bd', '#b3424a', '#eef4f8', '#efe6c8', '#e5c98d', '#3e5b3d'];
  SIGNS.forEach((s, i) => { g.fillStyle = bg[i]; g.fillRect(0, i * 128, 1024, 128); g.fillStyle = fg[i]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${i % 2 ? '600' : '500'} 74px ${i % 3 ? 'Georgia, serif' : 'Helvetica, Arial, sans-serif'}`; g.fillText(s.split('').join('\u200a'), 512, i * 128 + 68, 900); });
  return tex(c, { srgb: true, repeat: false, aniso: 8 });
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
    g.strokeStyle = `rgb(${92 * v},${112 * v},${50 * v})`; g.lineWidth = 6.5; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * l * 0.6, y - 26, 128 + s * l, y - 62); g.stroke();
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
