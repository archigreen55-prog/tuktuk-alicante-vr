// Alicante at Christmas, December 2026 (?look=real&time=navidad), after the city's list and press photos of that year: a tree of 19 m and
// a star to walk through on Avinguda de la Constitució, a ball and a golden ring on the Explanada, an arch of gift boxes on La Muntanyeta,
// garlands over the avenues, ribbons on the lamp posts, angels, the Belén Gigante. Photos are models for the drawing; none of them is in the game.
// The number and the exact places of the garlands are not known: they hang at even distances along the streets that have them.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintNight } from './night.js';
import { buildBelen, buildAngels } from './belen.js';
import { Leds } from './led.js';
import { giftArch, moonSeat, palaceShow, goldCurtain, palmLights, picketFence } from './displays.js';
import { fair, marketLight } from './fair.js';
import { MARKET } from '../real/market.js';
import { RIDE } from '../real/canalejas.js';
import { storeWall } from '../real/avenue.js';
import { pairs } from '../geo.js';

const GOLD = [1.5, 0.98, 0.36], SOFT = [0.95, 0.66, 0.3], WHITE = [0.95, 1.0, 1.15], ART = [1.0, 1.0, 1.0], ROPE = [1.0, 0.86, 0.55], CHAMPAGNE = [205, 160, 98];
const TREE = [55.5, -95.5], STAR = [9.5, -184.5], RING = [283, 249], GIFT = [-195, 122.5, 0.78, 0.63], MOON = [42.5, -123.5, -0.87, 0.494], SHOW = [-588, 18.2, 0.907, -0.421], ANGELS = [[180, -95, 2.2, 1.45], [-535, -214, 1.0, 1.45], [104.2, -714.1, -0.623, 1.45]];

// garlands: motif, width and height of the panel, the lowest edge above the street, metres between two
const KINDS = { stars: { w: 15, h: 2.8, y: 7.4, gap: 34 }, flake: { w: 12.5, h: 2.8, y: 6.6, gap: 32 }, baubles: { w: 13, h: 2.9, y: 7.6, gap: 30 }, small: { art: 'flake', w: 7.6, h: 1.75, y: 5.4, gap: 24 }, spray: { w: 7.6, h: 4.5, y: 6.0, gap: 30 },
  pets: { w: 15, h: 2.7, y: 7.2, gap: 34, rows: [['wreath', 'wreath', 'cart', 'wreath', 'cat'], ['cat', 'cart', 'wreath', 'cart', 'wreath', 'wreath']] } };
const STREETS = [
  [/^Avinguda Alfons el Savi$/, 'pets', [[96, -264], [-14, -213], [-233, -112], [-350, -56]]],
  [/^Rambla de Méndez Núñez$/, 'baubles', [[272, 224], [248, 172], [209, 82], [181, 21], [150, -45], [132, -132], [112, -206], [101, -253]]],
  [/^Avinguda de Maisonnave$/, 'spray', [[-275, 245], [-357, 253], [-464, 261], [-590, 270], [-700, 279]]],
  [/^Avinguda de Federico Soto$/, 'stars', [[-388, 10], [-341, 90], [-300, 160], [-264, 226]]], [/^Avinguda del Doctor Gadea$/, 'flake'], [/^Avinguda de l'Estació$/, 'stars'], [/^Avinguda de Benito Pérez Galdós$/, 'flake'], [/^Avinguda del General Marvá$/, 'flake'], [/^Carrer de Sant Ferran$/, 'flake'], [/^Avinguda d'Òscar Esplà$/, 'stars'],
  [/^(Carrer de Castaños|Carrer Major|Carrer de Sant Francesc|Carrer Bailén|Carrer de Bailén|Carrer del Teatre|Carrer de Bazán|Carrer del Capità Segarra)$/, 'small'],
];

export function buildXmas({ city, H, low, lamps, shops, palms = [], keepClear = [] }) {
  const group = new THREE.Group(); group.name = 'xmas'; const led = new Leds(), solid = [], footprints = [], pools = [], notes = {};
  const put = (geo, color, x = 0, y = 0, z = 0) => { const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); if (x || y || z) g.translate(x, y, z); solid.push(g); };
  const pool = (x, z, r, c = CHAMPAGNE) => pools.push({ x, z, r, c });
  const round = (x, z, r, n = 12) => footprints.push(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]).flat());
  const clear = (name, x, z) => { let d = 99; for (const [a, b] of keepClear) d = Math.min(d, Math.hypot(a - x, b - z)); notes[name] = +d.toFixed(1); };
  // corners of an upright panel: centre, direction along it, width, bottom, height
  const panel = (x, z, ux, uz, w, y, h) => [[x - ux * w / 2, y, z - uz * w / 2], [x + ux * w / 2, y, z + uz * w / 2], [x + ux * w / 2, y + h, z + uz * w / 2], [x - ux * w / 2, y + h, z - uz * w / 2]];

  // ---------- garlands over the streets ----------
  const hung = []; let count = 0;
  const line = (p, kind) => { const K = KINDS[kind]; let s = K.gap * 0.5; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.5) continue; const ux = (bx - ax) / l, uz = (bz - az) / l;
    for (; s < l; s += K.gap) { const x = ax + ux * s, z = az + uz * s; if (hung.some(([a, b]) => Math.hypot(a - x, b - z) < K.gap * 0.72)) continue; hung.push([x, z]); const y = H(x, z) + K.y, nx = -uz, nz = ux; if (K.rows) { const row = K.rows[count % 2], W = row.map((n) => K.h * (n === 'wreath' ? 1 : n === 'cat' ? 1.2 : 1.3)), all = W.reduce((a, b) => a + b, 0); for (const f of [1, -1]) { let u = -all / 2; row.forEach((n, j) => { const c = (u + W[j] / 2) * f, big = n === 'cart' ? 0.35 : 0; led.art(n, panel(x + nx * c + ux * f * -0.03, z + nz * c + uz * f * -0.03, nx * f, nz * f, W[j], y - big, K.h + big), ART); u += W[j]; }); if (low) break; } } else led.art(K.art || kind, panel(x, z, nx, nz, K.w, y, K.h), ART); pool(x, z, K.w); count++; const c = K.w / 2 + (kind === 'small' ? 1.5 : 5), t = 0.025; for (const d of [K.h * 0.92, K.h * 0.3]) put(new THREE.BoxGeometry(c * 2, t, t).rotateY(Math.atan2(-nz, nx)), '#1c1a1e', x, y + d, z); }   // two steel cables
    s -= l; } };
  for (const [re, kind, path] of STREETS) { if (path) { line(path, kind); continue; } for (const r of city.roads) if (re.test(r.n || '') && r.k !== 'service') line(pairs(r.p), kind); }
  // "Felices Fiestas" where one drives into the centre
  for (const [x, z, a] of [[330, 268, -0.46], [-372, -20, 1.0], [214, 92, 0.4], [-262, 262, 1.3]]) { const y = H(x, z) + 7.2; led.art('sign', panel(x, z, Math.cos(a + 1.57), Math.sin(a + 1.57), 11, y, 2.1), GOLD); pool(x, z, 11); }

  // ---------- the tree: 19 m, strings of gold on a steel cone ----------
  { const [x, z] = TREE, y = H(x, z), R = 4.3, TOP = 17.6, N = 28; clear('tree', x, z);
    for (const [k, c] of [[1, GOLD], [0.72, SOFT]]) for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, y0 = 0.9 + j * TOP / 6, y1 = 0.9 + (j + 1) * TOP / 6, r0 = R * k * (1 - j / 6) + 0.12, r1 = R * k * (1 - (j + 1) / 6) + 0.12, u = (t) => t * 6.2832 * R * 0.6 / N, P = (q, r, h) => [x + Math.cos(q) * r, y + h, z + Math.sin(q) * r]; led.strings([P(a, r0, y0), P(b, r0, y0), P(b, r1, y1), P(a, r1, y1)], [[u(i), y0], [u(i + 1), y0], [u(i + 1), y1], [u(i), y1]], c); }
    put(new THREE.ConeGeometry(R * 0.6, TOP * 0.97, 18, 1, true), '#3a2c12', x, y + 0.9 + TOP * 0.485, z); for (let j = 0; j < 6; j++) put(new THREE.TorusGeometry(R * (1 - j / 6) + 0.1, 0.06, 5, 26).rotateX(Math.PI / 2), '#4a4030', x, y + 0.9 + j * TOP / 6, z);
    put(new THREE.CylinderGeometry(R + 0.15, R + 0.15, 0.95, 26, 1, true), '#9c1520', x, y + 0.47, z);
    for (let j = 0; j < 7; j++) { const h = 2.6 + j * 2.0, r = R * (1 - (h - 0.9) / TOP) + 0.25, n = Math.max(3, Math.round(r * 2.6)); for (let i = 0; i < n * 2; i++) { const a = (i + j * 0.5) / (n * 2) * 6.2832, c = Math.cos(a), s = Math.sin(a), wide = i % 2 ? 0.75 : 0.62, tall = i % 2 ? 1.5 : 2.1, lean = R / TOP, X = x + c * r, Z = z + s * r, V = panel(X, Z, -s, c, wide * 2, y + h - tall / 2, tall); for (const [k, d] of [[0, 1], [1, 1], [2, -1], [3, -1]]) { V[k][0] += c * d * lean * tall / 2; V[k][2] += s * d * lean * tall / 2; } led.art(i % 2 ? 'burst' : 'loop', V, i % 2 ? WHITE : ART); } }
    for (const a of [0, 1.05, 2.1]) led.art('burst', panel(x, z, Math.cos(a), Math.sin(a), 2.5, y + 17.9, 2.5), [1.3, 1.3, 1.5]); led.glow([x, y + 8, z], 13, [0.34, 0.22, 0.08]); led.glow([x, y + 19.1, z], 3.4, [0.3, 0.45, 0.7]); round(x, z, R + 0.3); pool(x, z, 26, [255, 196, 112]); pool(x, z, 12, [120, 90, 50]); }

  // ---------- the star to walk through ----------
  { const [x, z] = STAR, a0 = Math.atan2(TREE[1] - z, TREE[0] - x), y = H(x, z), nx = Math.cos(a0), nz = Math.sin(a0), ux = -nz, uz = nx, R = 6.7, cy = 2.25; clear('star', x, z);
    const pt = (i, k) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? R * 0.47 : R) * k; return [Math.cos(a) * r, cy + Math.sin(a) * r]; }, W = ([u, v], d) => [x + ux * u + nx * d, y + Math.max(0, v), z + uz * u + nz * d];
    for (let i = 1; i < 9; i++) { const A = pt(i, 1), B = pt(i + 1, 1), a = pt(i, 0.73), b = pt(i + 1, 0.73); if (A[1] < 0 && B[1] < 0) continue;
      for (const d of [-0.45, 0.45]) { const v = [W(a, d), W(b, d), W(B, d), W(A, d)], s = Math.sign(d); led.art('squiggle', v.map((q) => [q[0] + nx * s * 0.04, q[1], q[2] + nz * s * 0.04]), WHITE, [0, 0.32]); }
      const box = (p, q, c, k) => { const g = new THREE.BufferGeometry(), v = [W(p, -0.45), W(q, -0.45), W(q, 0.45), W(p, 0.45)]; g.setAttribute('position', new THREE.Float32BufferAttribute([...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]], 3)); g.computeVertexNormals(); put(g, c); if (k) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); led.strings(v, [[0, 0], [0, l], [0.9, l], [0.9, 0]], GOLD); } };
      box(a, b, '#b5801c', true); box(A, B, '#c9c4b6', false); led.tube([W(A, 0.47), W(B, 0.47)], 0.045, WHITE); led.tube([W(A, -0.47), W(B, -0.47)], 0.045, WHITE); led.tube([W(a, 0.47), W(b, 0.47)], 0.05, GOLD); led.tube([W(a, -0.47), W(b, -0.47)], 0.05, GOLD); }
    for (const s of [-1, 1]) { const [px, , pz] = W([s * 5.3, 0], 0); round(px, pz, 0.8, 8); clear('star foot', px, pz); } led.glow([x, y + 4, z], 9, [0.16, 0.15, 0.13]); pool(x, z, 15, [150, 130, 100]); }

  // ---------- the Explanada: a free spot under the palms for the ball, the golden ring at the foot of the Rambla ----------
  const ex = city.plazas.find((p) => p.k === 'explanada'), palmNear = (x, z) => { let d = 99; for (let i = 0; i < city.palms.length; i += 2) d = Math.min(d, Math.hypot(city.palms[i] - x, city.palms[i + 1] - z)); return d; };
  const lampNear = (x, z) => Math.min(99, ...lamps.map(([a, b]) => Math.hypot(a - x, b - z)));
  const wallNear = (x, z) => { let d = 99; for (const b of city.buildings) { if (Math.abs(b.p[0] - x) > 90 || Math.abs(b.p[1] - z) > 90) continue; const p = pairs(b.p); p.forEach(([ax, az], i) => { const [cx, cz] = p[(i + 1) % p.length], ex = cx - ax, ez = cz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); }); } return d; };
  if (ex) { const c = Math.cos(ex.axis), s = Math.sin(ex.axis); let best = null; for (let q = -150; q <= -60; q += 3) for (let o = -9; o <= 9; o += 1.5) { const x = ex.centre[0] + c * q - s * o, z = ex.centre[1] + s * q + c * o, d = Math.min(palmNear(x, z), lampNear(x, z) + 1) - Math.abs(o) * 0.1 - Math.max(0, 14 - wallNear(x, z)); if (!best || d > best[2]) best = [x, z, d]; }
    const [x, z] = best, y = H(x, z), R = 2.6, cy = y + 2.25, N = 26, M = 16, open = Math.atan2(s, c); clear('ball', x, z); notes.ballAt = best.map((v) => +v.toFixed(1));
    const P = (i, j, r = R) => { const a = i / N * 6.2832, b = -Math.PI / 2 + j / M * Math.PI; return [x + Math.cos(a) * Math.cos(b) * r, cy + Math.sin(b) * r, z + Math.sin(a) * Math.cos(b) * r]; }, gone = (p) => { const u = Math.abs(-(p[0] - x) * Math.sin(open) + (p[2] - z) * Math.cos(open)); return Math.hypot(u, p[1] - y - 1.35) < 1.42 || p[1] < y; };   // a round way through, along the promenade
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const v = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], m = v[0].map((_, k) => (v[0][k] + v[2][k]) / 2); if (gone(m)) continue; const q = (t, h) => [t * 0.62, h * 0.51]; led.strings(v, [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], WHITE); if (i % 2 === 0) led.tube([v[0], v[3]], 0.018, [0.4, 0.43, 0.5]); if (j % 3 === 0) led.tube([v[0], v[1]], 0.018, [0.4, 0.43, 0.5]); }
    for (const k of [-1, 1]) led.tube(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * 6.2832, u = Math.cos(a) * 1.45, v = Math.max(0.05, 1.35 + Math.sin(a) * 1.45), r = Math.sqrt(Math.max(0.1, R * R - u * u - (y + v - cy) ** 2)); return [x + Math.cos(open) * k * r - Math.sin(open) * u, y + v, z + Math.sin(open) * k * r + Math.cos(open) * u]; }), 0.05, WHITE);
    put(new THREE.CylinderGeometry(0.5, 0.56, 0.55, 14), '#cfd3da', x, cy + R + 0.15, z); led.tube(Array.from({ length: 15 }, (_, i) => [x + Math.cos(i / 14 * 6.2832) * 0.42 * Math.cos(open + 1.57), cy + R + 0.85 + Math.sin(i / 14 * 6.2832) * 0.42, z + Math.cos(i / 14 * 6.2832) * 0.42 * Math.sin(open + 1.57)]), 0.05, WHITE); led.glow([x, cy, z], 6, [0.2, 0.21, 0.24]); round(x, z, R - 0.1); pool(x, z, 15, [205, 210, 225]); }
  { const [x, z] = RING, y = H(x, z), a0 = Math.atan2(215 - 249, 268 - 283), nx = Math.cos(a0), nz = Math.sin(a0), ux = -nz, uz = nx, RO = 4.7, RI = 3.55, cy = 3.6, N = 36, D = 0.55; clear('ring', x, z);
    const W = (a, r, d) => [x + ux * Math.cos(a) * r + nx * d, y + Math.max(0.1, cy + Math.sin(a) * r), z + uz * Math.cos(a) * r + nz * d], from = -Math.PI / 2 + 0.72, to = 1.5 * Math.PI - 0.72;
    const flat = (v, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]], 3)); g.computeVertexNormals(); put(g, c); };
    for (let i = 0; i < N; i++) { const a = from + (to - from) * i / N, b = from + (to - from) * (i + 1) / N, l0 = a * RO, l1 = b * RO; for (const d of [-D, D]) { const v = [W(a, RI, d), W(b, RI, d), W(b, RO, d), W(a, RO, d)]; flat(v, '#8f6416'); const e = Math.sign(d) * 0.03; led.strings(v.map((q) => [q[0] + nx * e, q[1], q[2] + nz * e]), [[0, l0], [0, l1], [1.15, l1], [1.15, l0]], GOLD); for (const r of [RI, RO]) led.tube([W(a, r, d), W(b, r, d)], 0.05, ROPE); }
      for (const r of [RI, RO]) { const v = [W(a, r, -D), W(b, r, -D), W(b, r, D), W(a, r, D)]; flat(v, '#8f6416'); led.strings(v, [[0, l0], [0, l1], [1.1, l1], [1.1, l0]], SOFT); } }
    for (const [a, k] of [[2.05, 1], [2.72, 1.05]]) for (const d of [-D - 0.25, D + 0.25]) { const [px, py, pz] = W(a, 4.7, d); led.art('bauble', panel(px, pz, ux, uz, 1.75 * k, py - 1.1, 2.85 * k), ART); }
    for (const s of [-1, 1]) { const [px, , pz] = W(s > 0 ? from : to, 4.1, 0); round(px, pz, 0.85, 8); clear('ring foot', px, pz); } led.glow([x, y + 3.6, z], 8, [0.24, 0.16, 0.06]); pool(x, z, 18, [235, 178, 98]); }

  // ---------- what the owner's pictures of 23 December 2026 show (displays.js) ----------
  const kit = { led, put, pool, round, H }; giftArch(kit, ...GIFT); clear('gift', GIFT[0], GIFT[1]); moonSeat(kit, ...MOON); clear('moon', MOON[0], MOON[1]);
  footprints.push(...palaceShow(kit, ...SHOW)); clear('palace', SHOW[0], SHOW[1]);
  { const W = storeWall(city, H); if (W) goldCurtain(kit, W, 6.3, 25.7, 2.35); }
  // ---------- after press photos: the market on Federico Soto, the pink Mercado Central, the tree that is a ride (ride.js) ----------
  footprints.push(...fair(kit, lamps)); { const b = city.buildings.find((q) => q.id === MARKET); if (b) marketLight(kit, b); }
  pool(RIDE[0], RIDE[1], 17, [120, 150, 190]); led.glow([RIDE[0], H(...RIDE) + 6.5, RIDE[1]], 9, [0.07, 0.1, 0.16]);
  palmLights(led, H, palms, low); for (const [x, z] of palms) pool(x, z, 7, [120, 84, 40]);
  for (const r of [9, 20]) pool(-409, -28.3, r, [120, 112, 96]);   // the fountain of Luceros is floodlit

  // ---------- ribbons on the lamp posts of Constitució, swags on the arcades of the town hall square ----------
  { const p = [[-3, -206], [1, -199], [46, -118], [80, -57]]; let s = 16; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l; for (; s < l; s += 17) for (const e of [-1, 1]) { const x = ax + ux * s - uz * e * 5.6, z = az + uz * s + ux * e * 5.6, y = H(x, z); if (Math.hypot(x - TREE[0], z - TREE[1]) < 7 || Math.hypot(x - STAR[0], z - STAR[1]) < 7) continue; put(new THREE.CylinderGeometry(0.06, 0.12, 5.4, 7), '#17181a', x, y + 2.7, z); put(new THREE.CylinderGeometry(0.2, 0.26, 0.7, 8), '#17181a', x, y + 0.35, z); led.art('ribbon', panel(x + uz * e * 0.62, z - ux * e * 0.62, -uz, ux, 0.95, y + 2.7, 2.7), WHITE); led.glow([x, y + 5.7, z], 1.5, [1.0, 0.72, 0.4]); put(new THREE.SphereGeometry(0.2, 8, 6), '#fff2cc', x, y + 5.6, z); pool(x, z, 8, [120, 92, 56]); } s -= l; } }
  const belen = buildBelen({ H, low }), [bx, bz] = belen.centre; group.add(...belen.meshes); pools.push(...belen.light); footprints.push(belen.footprint); clear('belen', bx, bz);
  for (const b of city.buildings) { const p = pairs(b.p); if (Math.hypot(p[0][0] - bx, p[0][1] - bz) > 90 || /Ajuntament/.test(b.n || '')) continue; const mx = p.reduce((a, q) => a + q[0], 0) / p.length, mz = p.reduce((a, q) => a + q[1], 0) / p.length; p.forEach((a, i) => { const c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l; let nx = -uz, nz = ux; const x = (a[0] + c[0]) / 2, z = (a[1] + c[1]) / 2; if ((x - mx) * nx + (z - mz) * nz < 0) { nx = -nx; nz = -nz; } const d = Math.hypot(bx - x, bz - z); if (l < 9 || d > 36 || ((bx - x) * nx + (bz - z) * nz) / d < 0.72) return; const n = Math.max(1, Math.round(l / 8.4)); for (let k = 0; k < n; k++) { const t = (k + 0.5) * l / n, X = a[0] + ux * t + nx * 0.7, Z = a[1] + uz * t + nz * 0.7; led.art('swag', panel(X, Z, ux, uz, l / n - 0.3, H(X, Z) + 4.3, 1.75), SOFT); } pool(x + nx * 3, z + nz * 3, 12, [150, 115, 70]); }); }

  // ---------- angels ----------
  const angels = buildAngels({ H, low, at: ANGELS }); group.add(...angels); for (const [x, z] of ANGELS) { round(x, z, 1.5, 8); clear('angel', x, z); pool(x, z, 9, [200, 170, 130]); put(new THREE.CylinderGeometry(1.4, 1.5, 0.3, 16), '#8d8a84', x, H(x, z) + 0.1, z); }
  picketFence({ put, H }, ...ANGELS[2], 1.95, 1.75);   // the one at the bullring stands on the pavement, to the right of the gate, behind a low wooden fence (the owner's photos of 24 December 2026)

  // ---------- the light map ----------
  const warm = [122, 86, 54], strips = city.roads.map((r) => ({ p: r.p, w: r.w + 8, c: warm })); if (ex) { const c = Math.cos(ex.axis), s = Math.sin(ex.axis); strips.push({ p: [-240, -120, 0, 120, 240].flatMap((q) => [ex.centre[0] + c * q, ex.centre[1] + s * q]), w: 30, c: [130, 96, 62] }); }
  for (const [x, z] of lamps) pool(x, z, 9, [150, 104, 58]); for (const s of shops) pool(s.x + s.nx * 1.5, s.z + s.nz * 1.5, 5.5, [105, 82, 54]);
  for (const w of city.walls || []) if (w.p.length > 40) for (let i = 0; i < w.p.length; i += 4) pool(w.p[i], w.p[i + 1], 14, [90, 66, 38]);   // the castle is floodlit
  paintNight({ strips, pools, H });

  const lamb = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); lamb.defines = { REAL_AMB: '0.30' }; const steel = new THREE.Mesh(mergeGeometries(solid), lamb); steel.name = 'xmas frames'; steel.frustumCulled = false; group.add(steel, ...led.build(low));
  const near = [[belen.meshes, bx, bz], ...angels.map((m, i) => [[m], ANGELS[i][0], ANGELS[i][1]])];
  group.updateMatrixWorld(true); group.updateMatrixWorld = () => {};
  return { group, footprints, stats: { garlands: count, palms: palms.length, belen: belen.tris, angel: angels[0].geometry.index.count / 3, panels: led.a.i.length / 6, strings: led.s.i.length / 6, frames: steel.geometry.attributes.position.count / 3, notes },
    update(eye) { for (const [l, x, z] of near) { const v = (eye.x - x) ** 2 + (eye.z - z) ** 2 < 260 ** 2; for (const m of l) m.visible = v; } }, tick() {} };
}
