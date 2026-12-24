// The posters of the kiosks (0.78.0, src/city/real/kiosk.js), drawn by code: flat colours like old travel posters, no logos and no photos. The same drawing is the
// picture on the card (ui/placeDetail.js). An event without a drawing of its own gets a plain one with its sign. Words on a poster are Spanish, as in the street.
import { COL } from './mapLook.js';

export const POSTER = { w: 512, h: 768 };   // the units of a poster
const PICT = 552, TAU = Math.PI * 2, FONT = '"Avenir Next Condensed", "Roboto Condensed", "sans-serif-condensed", "Arial Narrow", "Liberation Sans Narrow", system-ui, sans-serif';   // PICT: the picture ends here, the words begin
const noise = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------- small tools ----------
const sky = (g, stops, y1 = PICT) => { const q = g.createLinearGradient(0, 0, 0, y1); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, 512, PICT); };
const poly = (g, pts, fill) => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); };
const shape = (g, d, fill) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
const disc = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
const line = (g, pts, w, c) => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const soft = (g, x, y, w, h, r, fill) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); };
const glow = (g, x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0, 0, 0, 0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };
const at = (g, x, y, k, draw, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); draw(); g.restore(); };
const stars = (g, n, y1, seed = 0) => { for (let i = 0; i < n; i++) disc(g, noise(i + seed) * 512, noise(i * 3 + seed + 7) * y1, 0.9 + noise(i * 5 + seed) * 1.7, `rgba(255, 250, 225, ${0.45 + noise(i * 7 + seed) * 0.5})`); };
// one line of words as large as fits
function words(g, s, x, y, px, w, { fill = '#fff', weight = 800, align = 'center', gap = 0 } = {}) { const f = (q) => { g.font = `${weight} ${q}px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = `${gap}px`; }; f(px); const m = g.measureText(s).width; if (m > w) f(px * w / m); g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = fill; g.fillText(s, x, y); if ('letterSpacing' in g) g.letterSpacing = '0px'; }

// the rock with the castle of Santa Bárbara; its foot at (0, 0), 240 wide
const rock = (g, x, y, k, c, lit = '') => at(g, x, y, k, () => {
  shape(g, 'M-150 0C-118-10-104-32-82-42-66-52-58-78-40-86-26-92-20-100-8-103L34-105C52-101 58-88 72-80 92-66 98-40 122-26 134-14 146-6 168 0Z', c); shape(g, 'M-52-82v-14h6v-5h5v5h6v-5h5v5h6v-19h5v-5h5v5h5v-5h5v5h6v16h9v-26h6v-5h5v5h6v-5h5v5h5v26h9v-10h5v-4h5v4h6v-4h5v4h5v17h7v9l-20 6h-92z', c);
  if (lit) for (const [a, b] of [[-14, -108], [21, -118], [30, -118], [45, -98], [-40, -92]]) { g.fillStyle = lit; g.fillRect(a, b, 3.4, 5); }
});
const palm = (g, x, y, k, trunk, leaf) => at(g, x, y, k, () => { shape(g, 'M-4 0C-2-40-3-70 1-112h6C4-70 6-40 6 0Z', trunk); for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.02 + i / 8 * 0.96), c = Math.cos(a), s = Math.sin(a), ex = 4 + c * 56, ey = -112 + s * 30 + 20; g.beginPath(); g.moveTo(4, -112); g.quadraticCurveTo(4 + c * 30, -124 + s * 38, ex, ey); g.quadraticCurveTo(4 + c * 26, -112 + s * 26, 4, -112); g.fillStyle = leaf; g.fill(); } });
const swell = (g, y, a, n, shift, c) => { g.beginPath(); g.moveTo(0, PICT); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin((x / 512) * n * TAU + shift) * a); g.lineTo(512, PICT); g.closePath(); g.fillStyle = c; g.fill(); };

// ---------- the pictures ----------
const PICTURES = {
  // the Three Kings come into the harbour by boat
  reyes(g) {
    sky(g, ['#0a1236', '#152457', '#2f3f85', '#b4637c', '#f3a765'], 446); stars(g, 70, 300);
    at(g, 132, 116, 1, () => { g.globalAlpha = 0.9; for (const [w, c] of [[30, 'rgba(255, 214, 120, .16)'], [18, 'rgba(255, 226, 150, .25)'], [8, 'rgba(255, 244, 205, .55)']]) { g.beginPath(); g.moveTo(0, -w / 2); g.quadraticCurveTo(170, 10 - w / 2, 318, 128); g.quadraticCurveTo(160, 34 + w / 2, 0, w / 2); g.closePath(); g.fillStyle = c; g.fill(); } g.globalAlpha = 1; });
    glow(g, 132, 116, 120, 'rgba(255, 214, 120, .55)'); for (const [n, R, r, a, c] of [[4, 62, 9, 0, '#ffe08a'], [4, 34, 8, Math.PI / 4, '#ffcf5c']]) { const p = []; for (let i = 0; i < n * 2; i++) { const t = a + i * Math.PI / n, q = i % 2 ? r : R; p.push(132 + Math.sin(t) * q, 116 - Math.cos(t) * q); } poly(g, p, c); } disc(g, 132, 116, 10, '#fff8dc');
    rock(g, 388, 448, 1.45, '#1a1c45', '#ffd67a'); g.fillStyle = '#23285c'; for (let i = 0; i < 22; i++) { const h = 14 + noise(i * 9) * 26; g.fillRect(i * 24 - 6, 448 - h, 25, h); } for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255, 214, 122, ${0.5 + noise(i) * 0.5})`; g.fillRect(noise(i * 11) * 512, 424 + noise(i * 13) * 20, 3, 4); }
    swell(g, 448, 0, 1, 0, '#13204f'); for (let i = 0; i < 60; i++) { const y = 452 + noise(i * 3) * 100, w = 14 + noise(i * 5) * 50; g.fillStyle = `rgba(${noise(i) < 0.5 ? '255, 196, 110' : '120, 150, 220'}, ${0.1 + noise(i * 7) * 0.3})`; g.fillRect(noise(i * 17) * 540 - 20, y, w, 2.4); }
    // the kings: robe, cape, head, beard, crown, present
    const king = (x, k, robe, cape, skin, beard, gift) => at(g, x, 486, k, () => {
      shape(g, 'M-34 0C-32-54-28-92-15-112L15-112C28-92 32-54 34 0Z', cape); shape(g, 'M-20 0C-18-48-14-84-8-108L8-108C14-84 18-48 20 0Z', robe); g.fillStyle = '#ffd97a'; g.fillRect(-2.5, -104, 5, 104); g.fillRect(-19, -58, 38, 5); shape(g, 'M-27-112C-18-100-9-97 0-97S18-100 27-112L17-120H-17Z', '#fff6e2');
      disc(g, 0, -132, 14, skin); if (beard) shape(g, 'M-13-134C-13-112-6-104 0-102 6-104 13-112 13-134 6-127-6-127-13-134Z', beard); shape(g, 'M-15-141 -18-166 -9-155 0-171 9-155 18-166 15-141Z', '#ffcf4a'); g.fillStyle = '#e8a92e'; g.fillRect(-15, -145, 30, 5); for (const [a, b] of [[-18, -167], [0, -172], [18, -167]]) disc(g, a, b, 2.6, '#fff3c4');
      shape(g, 'M-26-84C-14-74 14-74 26-84L22-68H-22Z', cape); shape(g, gift ? 'M-11-90h22v18h-22z' : 'M-9-90C-14-78-10-70 0-70S14-78 9-90Z', '#ffc94d'); g.fillStyle = '#c8452f'; g.fillRect(-2, -91, 4, 20);
    });
    king(174, 1, '#fff1d8', '#c8323f', '#f0c8a2', '#f7f3ea', 1); king(338, 1, '#f6dca0', '#1f7f63', '#8a5637', '#2b1a14', 0); king(256, 1.1, '#fbe9c2', '#5b3fa3', '#edbf97', '#8a4a24', 1);
    shape(g, 'M86 470C120 480 160 484 256 484S392 480 428 468C424 500 402 526 372 530H142C108 526 92 502 86 470Z', '#f8ecd2'); shape(g, 'M90 488C130 499 180 502 256 502S390 498 425 486L421 498C388 510 330 514 256 514S124 512 94 501Z', '#d9572f'); shape(g, 'M142 530H372C350 540 170 540 142 530Z', 'rgba(8, 14, 44, .5)');
    line(g, [414, 470, 414, 392], 4, '#f8ecd2'); poly(g, [414, 392, 458, 404, 414, 418], '#ffcf4a'); disc(g, 104, 462, 6, '#fff0b8'); glow(g, 104, 462, 46, 'rgba(255, 214, 120, .7)');
    swell(g, 536, 4, 5, 0.6, '#0e1940');
  },
  // the start of the race round the world: a racing yacht flies past the castle
  vela(g) {
    sky(g, ['#0b5f9c', '#2f97c6', '#9fdbe6', '#fdeec0'], 420); disc(g, 392, 128, 62, '#fff4c9'); glow(g, 392, 128, 170, 'rgba(255, 236, 170, .35)');
    for (const [x, y, w] of [[60, 96, 120], [250, 62, 90], [330, 226, 150], [18, 214, 96]]) for (const [a, b, c] of [[0, 0, 1], [0.18, -9, 0.55], [0.1, 9, 0.7]]) soft(g, x + w * a, y + b, w * c, 11, 5.5, 'rgba(255, 255, 255, .55)');
    rock(g, 92, 402, 1.1, '#5f8f9e'); g.fillStyle = '#7fa9b0'; for (let i = 0; i < 24; i++) { const h = 8 + noise(i * 4) * 20; g.fillRect(i * 22, 404 - h, 21, h); }
    swell(g, 402, 3, 4, 0, '#1f86ad'); const small = (x, y, k, c) => at(g, x, y, k, () => { shape(g, 'M0-6C14-40 16-78 6-112 26-84 36-44 34-6Z', '#fff'); shape(g, 'M-3-6C-8-40-4-76 4-106-20-72-30-36-30-6Z', c); shape(g, 'M-34-4H40L30 8H-22Z', '#173a54'); }, 0.12); small(66, 432, 0.5, '#f6c445'); small(446, 440, 0.62, '#e4572e'); small(382, 424, 0.36, '#2fb3a5');
    swell(g, 440, 6, 3, 1.2, '#14709a');
    at(g, 250, 486, 1.22, () => {
      shape(g, 'M10-20C52-96 58-214 8-338 86-250 118-122 112-24Z', '#ffffff'); for (const [d, c] of [['M20-52C70-54 96-56 112-58L113-40C92-38 60-36 14-34Z', '#e4572e'], ['M46-150C74-156 92-162 104-166L107-148C94-142 74-136 47-132Z', '#123a5c'], ['M43-206C62-214 76-220 88-226L93-210C80-202 62-196 44-190Z', '#123a5c']]) shape(g, d, c);
      shape(g, 'M-2-22C-14-110-10-222 5-318-62-222-104-112-112-26Z', '#ff8b3d'); shape(g, 'M-2-22C-14-110-10-222 5-318-34-228-52-118-52-24Z', '#ffa75e'); line(g, [4, -12, 6, -340], 5, '#0d2236'); line(g, [6, -338, -124, -20], 1.5, '#0d2236');
      shape(g, 'M-138-24C-60-14 60-12 134-20L120 14C60 26-60 24-104 8Z', '#0d2236'); shape(g, 'M-124-14C-60-4 60-2 128-10L125 0C60 9-60 8-112-3Z', '#e4572e'); for (const x of [40, 62, 84]) { disc(g, x, -30, 6, x === 62 ? '#ffd166' : '#ff8b3d'); shape(g, `M${x - 8}-14C${x - 8}-26 ${x + 8}-26 ${x + 8}-14Z`, '#d63f2a'); }
    }, 0.17);
    for (let i = 0; i < 46; i++) disc(g, 74 + noise(i * 3) * 180, 520 - noise(i * 7) * 74 * (1 - noise(i * 3) * 0.6), 1.5 + noise(i) * 5, `rgba(255, 255, 255, ${0.35 + noise(i * 5) * 0.55})`);
    swell(g, 498, 9, 2.5, 0.4, '#0f5c84'); shape(g, 'M60 512C120 486 210 492 300 508S440 520 480 508C440 536 330 536 240 526S110 520 60 512Z', 'rgba(255, 255, 255, .8)'); swell(g, 524, 7, 4, 2, '#0a4a6e');
    for (const [x, y, k] of [[150, 176, 1], [196, 152, 0.7], [118, 140, 0.6]]) at(g, x, y, k, () => line(g, [-18, -5, -8, -10, 0, 0, 8, -10, 18, -5], 3, '#0d2f4a'));
  },
  // New Year's Eve: twelve strokes of the clock, twelve grapes
  uvas(g) {
    sky(g, ['#120a34', '#2d1463', '#5d1f7c', '#8d2f7f']); stars(g, 40, 420, 5);
    for (const [x, y, r, c, n] of [[96, 118, 88, '#ffd166', 22], [430, 92, 74, '#6ee7d8', 18], [448, 330, 66, '#ff7aa8', 18], [58, 344, 58, '#9bd0ff', 16]]) { glow(g, x, y, r * 1.2, 'rgba(255, 200, 150, .25)'); for (let i = 0; i < n; i++) { const a = i / n * TAU, m = r * (0.8 + noise(i + x) * 0.3); line(g, [x + Math.cos(a) * r * 0.24, y + Math.sin(a) * r * 0.24, x + Math.cos(a) * m, y + Math.sin(a) * m], 2.6, c); disc(g, x + Math.cos(a) * m, y + Math.sin(a) * m, 3.6, '#fff7dd'); } }
    glow(g, 256, 214, 230, 'rgba(255, 196, 110, .35)'); disc(g, 256, 214, 142, '#c8973a'); disc(g, 256, 214, 131, '#fff8e4'); disc(g, 256, 214, 120, '#f6e7c0'); disc(g, 256, 214, 116, '#fffaf0');
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * TAU; g.save(); g.translate(256 + Math.sin(a) * 93, 214 - Math.cos(a) * 93); g.rotate(a); g.font = '700 27px Georgia, "Noto Serif", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b1748'; g.fillText(s, 0, 0); g.restore(); }); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r = i % 5 ? 110 : 106; line(g, [256 + Math.sin(a) * r, 214 - Math.cos(a) * r, 256 + Math.sin(a) * 114, 214 - Math.cos(a) * 114], i % 5 ? 1.4 : 3, '#2b1748'); }
    poly(g, [249, 224, 251, 152, 256, 140, 261, 152, 263, 224], '#2b1748'); poly(g, [251, 232, 253.5, 122, 256, 110, 258.5, 122, 261, 232], '#c8323f'); disc(g, 256, 214, 9, '#c8973a');
    const G = [[212, 424], [256, 420], [300, 424], [190, 458], [234, 456], [278, 456], [322, 458], [212, 491], [256, 491], [300, 491], [234, 521], [278, 521]]; line(g, [256, 424, 261, 392, 276, 378], 7, '#6b4a2a'); shape(g, 'M260 396C286 368 332 368 350 392 326 414 286 416 260 396Z', '#3f8f4e'); shape(g, 'M260 396C294 385 322 385 344 391', '#2f7440');
    G.forEach(([x, y], i) => { disc(g, x, y + 3, 24, 'rgba(20, 8, 44, .4)'); const q = g.createRadialGradient(x - 8, y - 10, 2, x, y, 25); q.addColorStop(0, '#f4ffc0'); q.addColorStop(0.45, i % 3 ? '#a9d64b' : '#98cb45'); q.addColorStop(1, '#4e8a2b'); disc(g, x, y, 23, q); disc(g, x - 8, y - 9, 4.5, 'rgba(255, 255, 255, .85)'); });
  },
  // Holy Week: candles on the stairs of Santa Cruz, the white palm of Palm Sunday
  velas(g) {
    sky(g, ['#1c1140', '#432062', '#a34a72', '#f2a56b'], 470); stars(g, 46, 220, 11); disc(g, 392, 104, 44, '#fff1cf'); glow(g, 392, 104, 150, 'rgba(255, 230, 180, .35)'); rock(g, 118, 300, 1.35, '#3a1c55', '#ffd67a');
    // white houses on both sides of the stairs, the chapel above them
    const house = (x, y, w, h, c, door) => { g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(40, 14, 60, .2)'; g.fillRect(x, y, w, 7); g.fillStyle = door; g.fillRect(x + w * 0.36, y + h - 58, w * 0.28, 58); g.fillStyle = '#ffcf7a'; g.fillRect(x + w * 0.16, y + 26, w * 0.2, 28); g.fillRect(x + w * 0.64, y + 26, w * 0.2, 28); };
    house(-8, 262, 118, 180, '#e6d6ee', '#2a5fa8'); house(82, 226, 86, 150, '#f3e4ea', '#1f7f8f'); house(402, 262, 118, 180, '#ead6e6', '#2a5fa8'); house(344, 226, 86, 150, '#f6e6e6', '#8f3b4a');
    poly(g, [206, 236, 206, 172, 256, 132, 306, 172, 306, 236], '#fff4e2'); poly(g, [198, 176, 256, 128, 314, 176, 306, 180, 256, 140, 206, 180], '#c46a4a'); shape(g, 'M240 236V200C240 178 272 178 272 200V236Z', '#5a2b3c'); line(g, [256, 128, 256, 98], 5, '#fff4e2'); line(g, [245, 109, 267, 109], 5, '#fff4e2'); disc(g, 256, 166, 7, '#ffcf7a');
    for (let i = 0; i < 12; i++) { const t = i / 12, u = (i + 1) / 12, y0 = 236 + 316 * t ** 1.35, y1 = 236 + 316 * u ** 1.35, w0 = 50 + 172 * t ** 1.1, w1 = 50 + 172 * u ** 1.1, m = y0 + (y1 - y0) * 0.5; poly(g, [256 - w0, y0, 256 + w0, y0, 256 + w1, m, 256 - w1, m], ['#f0cfa2', '#e8c294'][i % 2]); poly(g, [256 - w1, m, 256 + w1, m, 256 + w1, y1, 256 - w1, y1], '#b98667'); }
    for (let i = 1; i < 9; i++) for (const s of [-1, 1]) { const t = i / 9.4, y = 238 + 316 * t ** 1.35, x = 256 + s * (44 + 160 * t ** 1.1), k = 0.34 + t * 0.95; glow(g, x, y - 46 * k, 40 * k, 'rgba(255, 178, 80, .5)'); g.fillStyle = '#fff6e0'; g.fillRect(x - 5 * k, y - 36 * k, 10 * k, 38 * k); shape(g, `M${x} ${y - 62 * k}C${x + 9 * k} ${y - 48 * k} ${x + 6 * k} ${y - 37 * k} ${x} ${y - 37 * k}S${x - 9 * k} ${y - 48 * k} ${x} ${y - 62 * k}Z`, '#ffd55e'); }
    at(g, 34, 574, 1.1, () => { line(g, [0, 0, 84, -170, 142, -340], 7, '#e9cf7c'); for (let i = 0; i < 24; i++) { const t = 0.14 + i / 28, x = t < 0.5 ? 168 * t : 84 + 116 * (t - 0.5), y = -340 * t, L = 96 * (1 - t * 0.66); for (const s of [-1, 1]) { const a = -1.18 + s * (0.62 + t * 0.1), ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 + s * 9, (y + ey) / 2, ex, ey); g.quadraticCurveTo((x + ex) / 2 - s * 1, (y + ey) / 2 + 6, x, y + 5); g.fillStyle = i % 2 ? '#fff0b0' : '#f3dc8c'; g.fill(); } } }, -0.4);
  },
  // the pilgrimage of Santa Faz: canes with rosemary, the monastery at the end of the road
  romeria(g) {
    sky(g, ['#6db9d8', '#b6e0e4', '#fdeebf', '#ffd98f'], 380); for (let i = 0; i < 16; i++) { const a = Math.PI + (i + 0.5) / 16 * Math.PI, b = a + 0.09; poly(g, [360, 262, 360 + Math.cos(a) * 640, 262 + Math.sin(a) * 640, 360 + Math.cos(b) * 640, 262 + Math.sin(b) * 640], 'rgba(255, 248, 210, .32)'); } disc(g, 360, 262, 52, '#fff6d2');
    shape(g, 'M0 330C80 286 150 300 220 312S400 268 512 300V552H0Z', '#9fc07a'); shape(g, 'M0 388C120 340 240 366 330 350S460 330 512 340V552H0Z', '#7ea85c'); shape(g, 'M0 452C120 418 260 442 380 420S480 404 512 410V552H0Z', '#628f49');
    at(g, 356, 340, 1.05, () => { g.fillStyle = '#fbf0d9'; g.fillRect(-64, -58, 104, 62); poly(g, [-70, -58, -12, -88, 46, -58], '#c9764f'); g.fillRect(-70, -60, 116, 4); g.fillStyle = '#fbf0d9'; g.fillRect(40, -122, 30, 126); g.fillStyle = '#efd9b2'; g.fillRect(62, -122, 8, 126); shape(g, 'M38-122C38-146 72-146 72-122Z', '#3f86a8'); line(g, [55, -140, 55, -158], 3, '#5a4632'); line(g, [49, -152, 61, -152], 3, '#5a4632'); shape(g, 'M48-98C48-108 62-108 62-98V-84H48Z', '#6a4a3a'); shape(g, 'M-22 4V-22C-22-36-2-36-2-22V4Z', '#7a4a34'); disc(g, -12, -50, 6, '#3f86a8'); });
    shape(g, 'M330 344C300 372 420 384 392 412 356 446 176 432 196 484 206 512 250 530 262 552H500C470 516 338 500 340 476 344 446 470 436 462 404 456 380 366 372 350 344Z', '#f6e3b8');
    // the walkers: black smock, white and blue kerchief, a cane with a green tuft
    const man = (x, y, k, flip = 1, skirt = 0) => at(g, x, y, k, () => { g.scale(flip, 1); line(g, [-5, 0, -4, -22], 7, '#3c4a63'); line(g, [6, 0, 3, -22], 7, '#3c4a63'); shape(g, skirt ? 'M-17-12L-9-58H9L17-12Z' : 'M-13-18L-11-58H11L13-18Z', '#22242c'); shape(g, 'M-11-60H11L4-46H-4Z', '#fff'); shape(g, 'M-11-60H11L8-55H-8Z', '#4aa3d8'); disc(g, 0, -69, 9, '#e8b98f'); shape(g, 'M-10-70C-10-84 10-84 10-70 4-75-4-75-10-70Z', skirt ? '#7a4a24' : '#3a2a20'); line(g, [9, -50, 20, -40], 5, '#22242c'); line(g, [21, 4, 21, -96], 3, '#d8b46a'); for (let i = 0; i < 7; i++) line(g, [21, -92 + i * 2, 21 + (i - 3) * 4.4, -112 + Math.abs(i - 3) * 4], 3.2, i % 2 ? '#3e7a3a' : '#56964a'); });
    for (const [x, y, k, f, w] of [[352, 372, 0.24, 1, 0], [366, 378, 0.25, 1, 1], [404, 396, 0.31, 1, 0], [388, 404, 0.33, -1, 1], [330, 424, 0.42, 1, 0], [286, 432, 0.45, 1, 1], [248, 440, 0.5, -1, 0], [226, 464, 0.62, 1, 1], [262, 482, 0.7, 1, 0], [232, 506, 0.86, 1, 0]]) man(x, y, k, f, w); man(372, 538, 1.18, 1, 1); man(300, 550, 1.32, 1, 0);
    at(g, 74, 566, 1, () => { line(g, [0, 0, 34, -470], 13, '#caa25a'); line(g, [2, 0, 36, -470], 5, '#ecd08c'); for (let i = 1; i < 6; i++) line(g, [i * 6 - 7, -i * 80, i * 6 + 7, -i * 80 - 1], 4, '#a57c3a'); for (let i = 0; i < 26; i++) { const a = -2.75 + i / 25 * 2.4, L = 92 + noise(i) * 54, x = 34, y = -452, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * 0.86; line(g, [x, y, ex, ey], 3.4, '#4f7d3a'); for (let j = 3; j < 12; j++) { const t = j / 12, u = x + (ex - x) * t, v = y + (ey - y) * t; for (const s of [-1, 1]) line(g, [u, v, u + Math.cos(a + s * 0.8) * 13, v + Math.sin(a + s * 0.8) * 13], 3, (i + j) % 3 ? '#5f9a49' : '#86b86a'); } if (i % 3 === 0) disc(g, ex, ey, 4, '#a9a0e0'); } shape(g, 'M22-444C36-436 44-436 52-446L56-424C44-416 32-416 20-424Z', '#4aa3d8'); shape(g, 'M30-420L14-364 28-372 36-358 42-420Z', '#fff'); shape(g, 'M44-420L62-368 48-372 42-360 38-420Z', '#4aa3d8'); });
  },
  // the bonfires of Saint John: the white palm of fireworks over the castle, the figures in flames
  fuego(g) {
    sky(g, ['#0b0a26', '#1c1246', '#4a1b4f', '#a33a3a'], 470); stars(g, 50, 260, 23);
    const P = (a, L, w, c, drop) => { const x = 256, y = 214, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * 0.8 + drop; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.72, y + Math.sin(a) * L * 1.12, ex, ey); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); return [ex, ey]; };
    glow(g, 256, 190, 260, 'rgba(255, 240, 200, .5)'); for (let i = 0; i < 21; i++) { const a = -Math.PI * (0.02 + i / 20 * 0.96), L = 172 + noise(i) * 42; P(a, L, 8, 'rgba(255, 226, 160, .35)', 46); const [x, y] = P(a, L, 3.4, '#fffbe6', 46); for (let j = 0; j < 3; j++) disc(g, x + (noise(i * 5 + j) - 0.5) * 16, y + j * 13, 3 - j * 0.7, '#ffe9ae'); } line(g, [256, 300, 256, 214], 5, 'rgba(255, 244, 205, .85)');
    rock(g, 246, 420, 1.62, '#170d33', '#ffd67a'); g.fillStyle = '#1d1136'; for (let i = 0; i < 18; i++) { const h = 18 + noise(i * 21) * 42; g.fillRect(i * 30 - 8, 430 - h, 31, h + 8); } for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255, 200, 110, ${0.45 + noise(i) * 0.5})`; g.fillRect(noise(i * 31) * 512, 396 + noise(i * 33) * 34, 4, 5); }
    glow(g, 256, 540, 300, 'rgba(255, 110, 30, .7)');
    const flame = (x, y, k, c) => at(g, x, y, k, () => shape(g, 'M0 0C-54-8-66-54-44-92-40-74-30-68-24-66-34-108-12-140 8-172 6-140 22-128 34-108 40-116 40-128 38-138 60-112 72-74 56-38 46-14 26 0 0 0Z', c));
    for (const [c, k, o] of [['#c4261d', 1, 0], ['#ee5a1f', 0.8, 5]]) for (const [x, s] of [[30, 1.05], [118, 1.2], [394, 1.2], [482, 1.05]]) flame(x, 562 + o, s * k, c);
    // the monument: a striped foot with waves, two fish round a ball, the sun on top
    at(g, 256, 548, 1.12, () => {
      poly(g, [-62, 0, -46, -66, 46, -66, 62, 0], '#fff3dc'); for (let i = 0; i < 4; i++) { const a = -62 + i * 31 + 8, b = -46 + i * 23 + 6; poly(g, [a, 0, b, -66, b + 11.5, -66, a + 15.5, 0], '#e4406b'); } soft(g, -54, -76, 108, 13, 6, '#ffc93c');
      disc(g, 0, -104, 31, '#2fb3a5'); shape(g, 'M-31-104C-20-94-10-94 0-104S20-114 31-104C31-84 16-73 0-73S-31-84-31-104Z', '#1c8a92'); disc(g, -11, -117, 7, 'rgba(255, 255, 255, .5)');
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); shape(g, 'M30-80C74-92 92-134 70-174 66-152 52-136 34-128 48-118 48-96 30-80Z', '#ff8b3d'); shape(g, 'M70-174C92-186 104-204 100-222 86-214 74-212 60-220 56-200 60-184 70-174Z', '#ffc93c'); shape(g, 'M78-138C96-140 106-128 106-112 94-116 84-114 76-108Z', '#ffc93c'); for (const [x, y] of [[62, -140], [64, -122], [56, -106]]) disc(g, x, y, 5, '#e4572e'); disc(g, 42, -96, 6, '#fff'); disc(g, 43, -96, 3, '#22153a'); g.restore(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly(g, [Math.cos(a - 0.17) * 32, -172 + Math.sin(a - 0.17) * 32, Math.cos(a) * 54, -172 + Math.sin(a) * 54, Math.cos(a + 0.17) * 32, -172 + Math.sin(a + 0.17) * 32], i % 2 ? '#ff8b3d' : '#ffc93c'); }
      disc(g, 0, -172, 34, '#ffe27a'); for (const s of [-1, 1]) { disc(g, s * 12, -178, 4.6, '#5a2413'); disc(g, s * 20, -164, 6, '#ff9f6b'); } g.beginPath(); g.arc(0, -170, 15, 0.35, Math.PI - 0.35); g.lineWidth = 4; g.strokeStyle = '#5a2413'; g.lineCap = 'round'; g.stroke();
    });
    for (const [c, k, o] of [['#ee5a1f', 1, 6], ['#ffa62b', 0.66, 9], ['#ffe27a', 0.34, 12]]) for (const [x, s] of [[66, 0.8], [150, 0.86], [212, 0.62], [262, 0.5], [312, 0.62], [366, 0.86], [450, 0.8]]) flame(x, 562 + o, s * k, c);
    for (let i = 0; i < 70; i++) disc(g, noise(i * 3) * 512, 300 + noise(i * 7) * 240, 0.8 + noise(i) * 2.4, `rgba(255, ${150 + Math.floor(noise(i * 5) * 100)}, 70, ${0.4 + noise(i * 9) * 0.6})`);
  },
  // the half marathon: a morning by the sea, the runners on the waves of the Explanada
  carrera(g) {
    sky(g, ['#1c7fb6', '#6fc4e2', '#ffe9bd', '#ffd08a'], 330); glow(g, 398, 214, 210, 'rgba(255, 226, 150, .55)'); disc(g, 398, 214, 46, '#fff6d2'); for (const [x, y, w] of [[36, 74, 130], [286, 58, 104], [180, 132, 84]]) for (const [a, b, c] of [[0, 0, 1], [0.18, -9, 0.55], [0.1, 9, 0.7]]) soft(g, x + w * a, y + b, w * c, 11, 5.5, 'rgba(255, 255, 255, .6)');
    rock(g, 128, 322, 1.4, '#c98f5e'); rock(g, 134, 326, 1.28, '#dfa86f'); g.fillStyle = '#2f9cc4'; g.fillRect(240, 296, 272, 40); for (let i = 0; i < 16; i++) { g.fillStyle = 'rgba(255, 240, 200, .6)'; g.fillRect(330 + noise(i * 5) * 130, 299 + noise(i * 3) * 30, 12 + noise(i) * 26, 2); } g.fillStyle = '#f3ead8'; for (let i = 0; i < 9; i++) { const h = 12 + noise(i * 7) * 22; g.fillRect(i * 27 - 4, 330 - h, 26, h); }
    for (const [x, k] of [[474, 1.5], [22, 1.36], [300, 0.72], [352, 0.62]]) palm(g, x, 338 + k * 6, k, '#7a5638', '#3b8a45');
    // the mosaic: cream, red and black waves, wider and higher the nearer they come
    let y = 330; for (let i = 0; y < 560; i++) { const h = 7 + i * 3.1; swell(g, y, 1.5 + i * 0.95, 3.4 - i * 0.13, i * 0.5, ['#f5ecd9', '#b9382d', '#f5ecd9', '#23252d'][i % 4]); y += h; }
    // a runner to the right, 164 high: the far arm and leg are darker
    const run = (x, y0, k, [skin, far], top, shorts, hair, shoe, n, tail = 0) => { g.fillStyle = 'rgba(20, 14, 20, .28)'; g.beginPath(); g.ellipse(x + 2 * k, y0 + 3 * k, 46 * k, 5 * k, 0, 0, TAU); g.fill(); at(g, x, y0, k, () => {
      line(g, [16, -122, 37, -103, 51, -122], 9, far); line(g, [-2, -76, -18, -44, -49, -40], 13, far); shape(g, 'M-46-50C-54-52-62-48-66-40L-60-22C-56-20-52-22-52-26L-50-34-44-36Z', shoe);
      line(g, [6, -76, 36, -64, 33, -24], 14, skin); shape(g, 'M25-28L41-28C46-20 56-18 60-12 61-8 58-6 54-6H27C23-12 23-20 25-28Z', shoe); g.fillStyle = '#fff'; g.fillRect(26, -9, 33, 3); shape(g, 'M-13-86L19-88 42-68C40-60 35-55 29-54L10-64-6-46C-14-46-22-50-25-55Z', shorts);
      shape(g, 'M-13-82C-14-104-6-124 3-132 10-136 20-135 26-129 29-114 23-98 19-83Z', top); g.save(); g.translate(5, -104); g.rotate(0.14); soft(g, -11, -9, 23, 17, 2, '#fff'); g.font = `800 12px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#20222a'; g.fillText(n, 0.5, 0.5); g.restore();
      line(g, [15, -130, 20, -143], 9, skin); if (tail) shape(g, 'M12-160C-2-166-14-160-22-148-12-150-6-146 2-148 8-150 12-154 14-156Z', hair); disc(g, 23, -152, 12.5, skin); shape(g, 'M9-150C8-168 34-172 36-157 28-160 22-158 19-152 17-146 11-144 9-150Z', hair); line(g, [9, -124, -14, -104, 6, -88], 9.5, skin);
    }); };
    for (const [x, y0, k, c, t] of [[214, 352, 0.3, '#ffd166', 1], [246, 354, 0.32, '#2fb3a5', 0], [284, 356, 0.34, '#e4572e', 1], [180, 358, 0.37, '#fff', 0], [330, 360, 0.38, '#5b3fa3', 0]]) run(x, y0, k, ['#dca67c', '#b98560'], c, '#20222a', '#3a2418', '#e4572e', '', t);
    run(112, 494, 1.62, ['#8a5637', '#6b4028'], '#ffc62e', '#1f3a55', '#1b1210', '#e4572e', '10', 0); run(408, 500, 1.68, ['#f0c29a', '#cf9b74'], '#2f78bf', '#1d2430', '#d8a24a', '#ffd166', '21', 1); run(250, 536, 1.98, ['#e0a87e', '#bd8259'], '#e4572e', '#23252d', '#4a2a1a', '#2fb3a5', '21', 0);
  },
  // no event: a ride through the town
  tuk(g) {
    sky(g, ['#1f86c4', '#6cc3e6', '#fdf0c8'], 400); disc(g, 96, 104, 46, '#fff2b8'); rock(g, 288, 352, 1.75, '#c98f5e'); rock(g, 300, 358, 1.6, '#e0ab74');
    const house = (x, w, h, c, d) => { g.fillStyle = c; g.fillRect(x, 470 - h, w, h); g.fillStyle = 'rgba(255, 255, 255, .85)'; g.fillRect(x, 470 - h, w, 8); shape(g, `M${x + w * 0.36} 470V414C${x + w * 0.36} 390 ${x + w * 0.66} 390 ${x + w * 0.66} 414V470Z`, d); for (const a of [0.14, 0.62]) { g.fillStyle = '#fff'; g.fillRect(x + w * a - 4, 470 - h + 32, w * 0.24 + 8, 48); g.fillStyle = d; g.fillRect(x + w * a, 470 - h + 36, w * 0.24, 40); g.fillStyle = '#d84f6a'; for (let i = 0; i < 5; i++) disc(g, x + w * a + i * w * 0.06, 470 - h + 82 + (i % 2) * 4, 6, i % 2 ? '#e8577a' : '#3f8f4e'); } };
    house(-12, 122, 196, '#2f78bf', '#8c4a2c'); house(110, 106, 152, '#fbf6ea', '#1f6fae'); house(300, 104, 160, '#fdf8ee', '#2c8f8a'); house(404, 120, 208, '#4a9bd4', '#7a3f28'); palm(g, 258, 474, 1.75, '#7a5638', '#3b8a45');
    g.fillStyle = '#d9c7a4'; g.fillRect(0, 468, 512, 84); g.fillStyle = '#c4af88'; for (let i = 0; i < 9; i++) poly(g, [i * 66 - 20, 552, i * 60 + 6, 468, i * 60 + 10, 468, i * 66 - 13, 552], '#c4af88'); g.fillStyle = 'rgba(60, 40, 30, .28)'; g.beginPath(); g.ellipse(256, 534, 172, 13, 0, 0, TAU); g.fill();
    at(g, 256, 530, 1, () => {
      shape(g, 'M-150-166C-150-184-138-190-120-190H104C126-190 138-180 144-162L150-150H-150Z', '#1f7f56'); g.fillStyle = '#f6efdc'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(-138 + i * 25, -150, 12.6, 0, Math.PI); g.fillStyle = i % 2 ? '#f6efdc' : '#1f7f56'; g.fill(); } for (const x of [-140, -30, 84]) line(g, [x, -150, x + (x === 84 ? 20 : 0), -66], 6, '#2b2b2b');
      for (const [x, s, h, c] of [[-104, '#f0c29a', '#5a3420', '#e4572e'], [-64, '#e8b48a', '#d8b25a', '#2f78bf'], [22, '#d79a6c', '#241a14', '#fff']]) { shape(g, `M${x - 20}-62C${x - 20}-96 ${x + 20}-96 ${x + 20}-62Z`, c); disc(g, x, -104, 15, s); shape(g, `M${x - 16}-104C${x - 16}-126 ${x + 16}-126 ${x + 16}-104 ${x + 8}-113 ${x - 8}-113 ${x - 16}-104Z`, h); }
      shape(g, 'M-156-74H52L96-128H120C140-104 158-72 162-34 162-24 156-18 146-18H-146C-156-18-160-26-160-36Z', '#ffc62e'); shape(g, 'M-160-44H160L162-34C162-24 156-18 146-18H-146C-156-18-160-26-160-36Z', '#e8952a'); shape(g, 'M100-120H116C128-106 138-90 144-74H66Z', '#bfe6f2'); disc(g, 150, -48, 11, '#fff7d2'); g.fillStyle = '#fff'; g.fillRect(-150, -66, 196, 5); g.font = `800 24px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#1f3a55'; g.fillText('ALICANTE', -52, -49 + 6);
      for (const x of [-104, 112]) { disc(g, x, -14, 29, '#26262a'); disc(g, x, -14, 15, '#d7dade'); disc(g, x, -14, 6, '#6a6f76'); }
    });
  },
  // an event without a picture of its own: its sign on rays of colour
  plain(g, e) {
    const [a, b, c] = e.colors || ['#0f6f8f', '#1b8fae', '#ffd166']; g.fillStyle = a; g.fillRect(0, 0, 512, PICT); for (let i = 0; i < 24; i += 2) { const t = i / 24 * TAU, u = t + TAU / 24; poly(g, [256, 262, 256 + Math.cos(t) * 600, 262 + Math.sin(t) * 600, 256 + Math.cos(u) * 600, 262 + Math.sin(u) * 600], b); } disc(g, 256, 262, 176, c); disc(g, 256, 262, 160, '#fff8e6'); rock(g, 262, PICT + 2, 1.3, 'rgba(8, 26, 40, .35)');
    g.font = '190px system-ui, "Noto Color Emoji", "Apple Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16324a'; g.fillText(e.icon || '🎉', 256, 276);
  },
};

// the map of the centre, in the colours of the map in the game (ui/mapLook.js); city: { buildings, roads, sea, parks }, pins: [[x, z, sign], ...]
export const POSTERS = Object.keys(PICTURES);   // the drawings that an event may name
const VIEW = { x: 190, z: 20, s: 0.37 };   // the middle of the poster in metres of the game, px per metre
function cityMap(g, { city, pins = [] }) {
  const X = (x) => 256 + (x - VIEW.x) * VIEW.s, Z = (z) => PICT / 2 + (z - VIEW.z) * VIEW.s, seen = (p, m = 40) => { for (let i = 0; i < p.length; i += 2) if (X(p[i]) > -m && X(p[i]) < 512 + m && Z(p[i + 1]) > -m && Z(p[i + 1]) < PICT + m) return true; return false; }, trace = (p, shut = true) => { for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X(p[i]), Z(p[i + 1])); if (shut) g.closePath(); };
  g.fillStyle = COL.land; g.fillRect(0, 0, 512, PICT); const fill = (list, c) => { g.beginPath(); for (const p of list) if (seen(p, 400)) trace(p); g.fillStyle = c; g.fill('evenodd'); }; const rings = (v) => (!v ? [] : typeof v[0] === 'number' ? [v] : v.map((q) => (typeof q[0] === 'number' ? q : q.p)).filter(Boolean));
  fill(rings(city.sea), COL.sea); fill(rings(city.parks), COL.park); fill(rings(city.plazas), COL.plaza); 
  const homes = city.buildings.filter(({ p }) => X(p[0]) > -30 && X(p[0]) < 542 && Z(p[1]) > -30 && Z(p[1]) < PICT + 30); g.fillStyle = '#e2d3b8'; for (let i = 0; i < homes.length; i += 80) { g.beginPath(); for (const b of homes.slice(i, i + 80)) trace(b.p); g.fill(); }   // in small heaps: one path of all the houses is slow
  for (const [k, w, c] of [[/pedestrian|residential|living/, 2.4, '#fff'], [/tertiary|secondary|primary/, 5, '#ffd98a']]) { g.beginPath(); for (const r of city.roads) if (k.test(r.k) && seen(r.p)) trace(r.p, false); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
  words(g, 'Mar Mediterráneo', 262, 524, 21, 170, { fill: '#4a87a2', weight: 600 });
  const at = []; for (const [x, z, sign] of pins) { const a = X(x), b = Z(z); if (a < 30 || a > 482 || b < 32 || b > PICT - 26 || at.some((q) => Math.hypot(q[0] - a, q[1] - b) < 43)) continue; at.push([a, b]); g.textAlign = 'center'; g.textBaseline = 'middle'; disc(g, a, b, 20, '#1f4a63'); disc(g, a, b, 17, '#fffaf0'); g.font = '21px system-ui, "Noto Color Emoji", "Apple Color Emoji", sans-serif'; g.fillStyle = '#222'; g.fillText(sign, a, b + 1.5); }
}

// ---------- the poster ----------
// what: an event of data/events.json, 'map' or 'tuk'; g: a canvas whose units are those of POSTER; world: { city, pins } for the map
const BLOCK = { reyes: ['#101b45', '#ffd166'], vela: ['#0a3553', '#ffb05c'], uvas: ['#1a0d3f', '#b6e05a'], velas: ['#2a1450', '#ffd98a'], romeria: ['#2f5a33', '#ffe08a'], fuego: ['#2a0b18', '#ff9a3c'], carrera: ['#123a5c', '#ffd166'], plain: ['#12324a', '#ffd166'], map: ['#1f4a63', '#ffd166'], tuk: ['#1f4a63', '#ffd166'] };
export function drawPoster(g, what, world = {}) {
  const e = typeof what === 'string' ? null : what, kind = e ? (PICTURES[e.poster] ? e.poster : 'plain') : what, [ground, accent] = BLOCK[kind], C = e ? e.cartel : what === 'map' ? { title: 'ALICANTE', date: 'PLANO DEL CENTRO', lines: ['Toca el mapa y elige un lugar'] } : { title: 'ALICANTE', date: 'EN TUK-TUK', lines: ['El castillo, el barrio, el mar'] };
  g.save(); g.beginPath(); g.rect(0, 0, 512, PICT); g.clip(); if (kind === 'map' && world.city) cityMap(g, world); else (PICTURES[kind] || PICTURES.tuk)(g, e || {}); g.restore();
  g.fillStyle = ground; g.fillRect(0, PICT, 512, 768 - PICT); g.fillStyle = accent; g.fillRect(0, PICT, 512, 6); words(g, C.title, 256, 624, 72, 470, { gap: 1 }); words(g, C.date, 256, 681, 52, 470, { fill: accent, gap: 1 });
  C.lines.slice(0, 2).forEach((s, i) => words(g, s, 256, C.lines.length > 1 ? 714 + i * 28 : 722, 25, 470, { fill: '#f3ecdc', weight: 600 })); g.lineWidth = 12; g.strokeStyle = '#fbf3e0'; g.strokeRect(6, 6, 500, 756);
}
// the band round the top of a kiosk: the name of the town and golden palms, three times round
export function drawBand(g, w, h) {
  g.fillStyle = '#14493a'; g.fillRect(0, 0, w, h); for (const y of [5, h - 9]) { g.fillStyle = '#e0a838'; g.fillRect(0, y, w, 4); }
  for (let i = 0; i < 3; i++) { const x = w * (i + 0.5) / 3; words(g, 'ALICANTE', x, h * 0.72, h * 0.62, w * 0.22, { fill: '#ffe3a0', gap: 7 }); palm(g, w * i / 3 + 4, h * 0.84, h * 0.0049, '#e0a838', '#e0a838'); }
}
