// Edificio Montreal, "La Pirámide" (OSM way/266286896): the ochre slab with two sails and a gap between them, by the Avenida de Denia. The storeys, lift
// towers and low shop wings follow the OpenStreetMap parts, the faces were redrawn by eye after open photos (docs/report-real-look.md).
// It stands beyond the edge of the play area and is there to be seen from afar, so it is one light model without a second version.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { col } from './kit.js';

export const PYRAMID = { id: 'way/266286896', x: 1166, z: -1168 };
const F = 2.85, V0 = -17.5, V1 = -7.5, UNDER = 2 * F, TILE_U = 24, ROWS = 8;   // a storey; the rear and front face; the slab stands on beams two storeys up; one picture is 24 m by eight storeys
// the outline of the slab: metres along it from south-west to north-east, storeys
const TOP = [[-77.6, 1.2], [-69.4, 7.1], [-14.5, 7.1], [30.6, 25], [30.6, 16], [40.6, 16], [40.6, 22.4], [59, 12.8], [90.5, 2.4]];
const CORES = [[-70.8, -67.4, 9], [-49.4, -46.2, 9], [-27.6, -24.4, 9], [-6.2, -2, 16.6], [15.3, 19.4, 24.2], [57.8, 61.8, 17], [79.4, 83, 9.4]];   // lift towers at the back: from, to, storeys
const WINGS = [[-12.8, -3, V1, 30.6, 2], [29.9, 39.7, V1, 30.6, 2], [57.8, 67.6, V1, 23.6, 2], [73.7, 83.4, V1, -0.4, 2], [-71.6, -61.5, -29, V0, 2], [-27.9, -18.5, -29, V0, 1.3]];
const OCHRE = col('#e0b27a', 1.06), SHADE = col('#d6a76e', 1.04), PINK = col('#e0bd97', 1.05), ROOF = col('#9c5140'), TREAD = col('#b9a48a'), RED = col('#a3242c'), DARK = col('#3b342e'), WHITE = col('#dcd8ce'), GLASS = col('#59666c'), YELLOW = col('#d9b566'), GREEN = col('#5f7a3c'), ONE = col('#ffffff');
const heightAt = (a, b, u) => a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]);

const WARM = ['#ffcf87', '#f2b566', '#ffe0ae'];
function canvas(w, h, draw, lit) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  draw({ w, h, lit, g, R: (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, rnd: (i) => rand(i * 3.71 + 9) });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// concrete: faint streaks and patches
function concrete({ w, h, lit, R, rnd, g }, c) { R(0, 0, w, h, lit ? '#000' : c); if (lit) return; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.05; R(rnd(i) * w, rnd(i + 0.3) * h, 4 + rnd(i + 0.6) * 60, 10 + rnd(i + 0.8) * 90, i % 2 ? '#7a4f22' : '#fff0cf'); } g.globalAlpha = 1; }
// the sunny face: one shadow line per storey, broad windows with white blinds and pairs of small ones
const FRONT = [[0.5, 3.4], [4.9, 0.7], [6.1, 0.7], [7.7, 3], [11.6, 0.6], [12.9, 1.5], [15.1, 3.4], [19.3, 0.7], [20.7, 2.5]];
const front = (p) => {
  const { w, h, lit, R, rnd } = p, S = h / ROWS, m = w / TILE_U; concrete(p, '#eeb566');
  for (let f = 0; f < ROWS; f++) {
    const y = f * S; if (!lit) { R(0, y, w, 4, '#99692f'); R(0, y + 4, w, 3, '#efc07a'); }
    FRONT.forEach(([u, b], q) => {
      const s = f * 11 + q, x = u * m, W = b * m, H = S * (b < 1 ? 0.34 : 0.44), t = y + S * 0.24;
      if (lit) { if (rnd(s) < 0.17) R(x, t, W, H, WARM[q % 3]); return; }
      R(x - 2, t - 2, W + 4, H + 5, '#b98748'); R(x, t, W, H, '#35424a');
      const n = Math.max(1, Math.round(b / 0.85)); for (let i = 0; i < n; i++) { const k = rnd(s + i * 0.17); if (k < 0.86) { const d = k < 0.6 ? 1 : 0.35 + k * 0.6; R(x + i * W / n + 1, t, W / n - 2, H * d, i % 2 ? '#f3efe6' : '#e6e0d3'); for (let l = 5; l < H * d; l += 6) R(x + i * W / n + 1, t + l, W / n - 2, 1, '#cfc7b8'); } else R(x + i * W / n, t, 3, H, '#e9e6df'); }
      if (b > 2 && rnd(s + 0.41) < 0.14) { R(x - 3, t - 3, W + 6, H * 0.62, '#e9dcc0'); R(x - 3, t + H * 0.56, W + 6, 5, '#8c7350'); }   // an awning
      if (rnd(s + 0.77) < 0.24) { R(x + W + 4, t + H * 0.5, 30, 24, '#eceae4'); R(x + W + 9, t + H * 0.5 + 4, 15, 15, '#9a9a96'); R(x + W + 4, t + H * 0.5 + 24, 34, 5, '#8a6236'); }   // an air conditioner and its shadow
    });
  }
};
// the back: ribs from top to bottom, slits, lattices of the kitchens, washing
const back = (p) => {
  const { w, h, lit, R, rnd } = p, S = h / ROWS, m = w / TILE_U; concrete(p, '#d8a566');
  if (!lit) for (const [u, b, c] of [[2.6, 0.5, '#b07d40'], [6.8, 1.4, '#c08d50'], [11.9, 0.5, '#b07d40'], [15.8, 0.4, '#a57236'], [19.6, 1.6, '#c08d50']]) { R(u * m, 0, b * m, h, c); R((u + b) * m, 0, 4, h, '#ecbd7c'); }
  for (let f = 0; f < ROWS; f++) {
    const y = f * S; if (!lit) R(0, y, w, 2, '#b8864a');
    [[0.7, 1.2, 0], [3.8, 0.55, 0], [5.2, 0.8, 0], [8.8, 1.5, 1], [13.1, 0.55, 0], [14.3, 0.9, 0], [16.8, 1.5, 1], [22, 1.1, 0]].forEach(([u, b, lattice], q) => {
      const s = f * 13 + q + 300, x = u * m, W = b * m, H = S * (lattice ? 0.6 : 0.4), t = y + S * 0.22;
      if (lit) { if (!lattice && rnd(s) < 0.16) R(x, t, W, H, WARM[q % 3]); return; }
      R(x, t, W, H, lattice ? '#5b4a3a' : '#3d474c'); if (lattice) for (let l = 0; l < H; l += 9) R(x, t + l, W, 4, '#dcb27a'); else if (rnd(s) < 0.6) R(x + 2, t, W - 4, H * (0.4 + rnd(s + 0.2) * 0.6), '#ece6da');
      if (rnd(s + 0.6) < 0.16) for (let i = 0; i < 4; i++) R(x - 6 + i * 13, t + H + 6, 10, 16 + rnd(s + i) * 14, ['#e8ecef', '#6f8fae', '#c75f5a', '#f4efe2'][i]);
    });
  }
};
// the shop wings: two storeys of pale concrete, ribbons of windows and shutters
const wing = (p) => {
  const { w, h, lit, R, rnd } = p, m = w / 12; concrete(p, '#dcb890'); if (!lit) { R(0, 0, w, h * 0.12, '#e6c8a4'); R(0, h * 0.12, w, 3, '#8c6a49'); R(0, h * 0.52, w, 3, '#a58460'); }
  for (let q = 0; q < 4; q++) { const x = (q * 3 + 0.35) * m, W = 2.3 * m; if (lit) { if (rnd(q + 70) < 0.5) R(x, h * 0.2, W, h * 0.24, WARM[q % 3]); continue; } R(x, h * 0.2, W, h * 0.24, '#46525a'); R(x + W * 0.5, h * 0.2, 3, h * 0.24, '#e8e2d6'); if (q % 2) R(x, h * 0.2, W * 0.5, h * 0.15, '#eee9de'); R(x, h * 0.6, W, h * 0.4, q === 2 ? '#c9c4ba' : '#39444a'); R(x, h * 0.6, W, 5, '#8c2028'); }
};

export function buildPyramid({ H, T }) {
  const group = new THREE.Group(); group.name = 'real pyramid'; group.position.set(PYRAMID.x, H(PYRAMID.x, PYRAMID.z), PYRAMID.z); group.rotation.y = Math.PI / 4;   // x runs along the slab to the north-east, z to the south-east
  const bufs = {}, buf = (m) => (bufs[m] ||= { p: [], n: [], uv: [], c: [], i: [] });
  // the long faces look south-east and north-west and never meet the sun of the game: they are lifted, as the real ones shine
  // a flat four-corner face; `n` tells which side is outside
  const quad = (m, P, n, c, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => {
    const b = buf(m), k = b.p.length / 3, e = (i, j) => P[i].map((v, a) => v - P[j][a]), x = e(1, 0), y = e(2, 0), lift = Math.abs(n[2]) > 0.7 ? 3.1 : 1.05, d = (x[1] * y[2] - x[2] * y[1]) * n[0] + (x[2] * y[0] - x[0] * y[2]) * n[1] + (x[0] * y[1] - x[1] * y[0]) * n[2];
    P.forEach((q, i) => { b.p.push(...q); b.n.push(...n); b.uv.push(...uv[i]); b.c.push(c.r * lift, c.g * lift, c.b * lift); }); b.i.push(...(d >= 0 ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2]));
  };
  // an upright face along the slab whose top may slope
  const face = (m, u0, u1, y0, ya, yb, z, s, c) => quad(m, [[u0, y0, z], [u1, y0, z], [u1, yb, z], [u0, ya, z]], [0, 0, s], c, [[u0, y0], [u1, y0], [u1, yb], [u0, ya]].map(([u, y]) => [u * s / TILE_U, y / (ROWS * F)]));
  const cross = (u, y0, y1, z0, z1, s, c, m = 'plain') => quad(m, [[u, y0, z0], [u, y0, z1], [u, y1, z1], [u, y1, z0]], [s, 0, 0], c);
  const flat = (u0, u1, y, z0, z1, c, s = 1) => quad('plain', [[u0, y, z0], [u1, y, z0], [u1, y, z1], [u0, y, z1]], [0, s, 0], c);
  const box = (u0, u1, y0, y1, z0, z1, c, roof = c) => { quad('plain', [[u0, y0, z1], [u1, y0, z1], [u1, y1, z1], [u0, y1, z1]], [0, 0, 1], c); quad('plain', [[u0, y0, z0], [u1, y0, z0], [u1, y1, z0], [u0, y1, z0]], [0, 0, -1], c); cross(u0, y0, y1, z0, z1, -1, c); cross(u1, y0, y1, z0, z1, 1, c); flat(u0, u1, y1, z0, z1, roof); };

  const IN = 0.35;
  TOP.slice(1).forEach((b, i) => {
    const a = TOP[i], ya = a[1] * F, yb = b[1] * F;
    if (a[0] === b[0]) { const lo = Math.min(ya, yb) - 0.2, hi = Math.max(ya, yb); cross(a[0], lo, hi, V0, V1, ya > yb ? 1 : -1, SHADE); return; }   // the walls of the gap
    const y0 = i === 0 ? 0 : UNDER, low = (y) => Math.max(y0, y);
    face('front', a[0], b[0], y0, low(ya), low(yb), V1, 1, ONE); face('back', a[0], b[0], y0, low(ya), low(yb), V0, -1, ONE);
    const slope = (yb - ya) / (b[0] - a[0]), l = Math.hypot(1, slope), n = [-slope / l, 1 / l, 0];
    for (const [z0, z1, inner, s] of [[V1 - IN, V1, V1 - IN, -1], [V0, V0 + IN, V0 + IN, 1]]) { quad('plain', [[a[0], ya, z0], [b[0], yb, z0], [b[0], yb, z1], [a[0], ya, z1]], n, WHITE); quad('plain', [[a[0], ya - F, inner], [b[0], yb - F, inner], [b[0], yb, inner], [a[0], ya, inner]], [0, 0, s], SHADE); }
    if (Math.abs(slope) < 0.01) { flat(a[0], b[0], ya - 0.7, V0, V1, ROOF); return; }
    // terraces between the two walls, one per storey: a floor, a glazed front and a white rail
    const up = Math.sign(slope), at = (k) => a[0] + (k * F - ya) / slope, u0 = Math.min(a[0], b[0]), u1 = Math.max(a[0], b[0]);
    for (let k = Math.floor(Math.min(ya, yb) / F); k <= Math.ceil(Math.max(ya, yb) / F); k++) {
      const p = at(k), q = at(k + 1), lo = Math.max(u0, Math.min(p, q)), hi = Math.min(u1, Math.max(p, q)); if (hi - lo < 0.05) continue;
      const y = Math.max(0.2, k * F) - 0.02, wall = up > 0 ? hi : lo, edge = up > 0 ? lo : hi; flat(lo, hi, y, V0 + IN, V1 - IN, TREAD); cross(wall, y, y + F, V0 + IN, V1 - IN, -up, WHITE);
      cross(wall - up * 0.03, y + 0.25, y + 2.2, V1 - 5.2, V1 - 0.9, -up, GLASS); for (const z of [-3.8, -2.3]) cross(wall - up * 0.05, y + 0.25, y + 2.2, V1 + z, V1 + z + 0.12, -up, WHITE);
      if (Math.abs(q - p) > 1) for (const h of [0.35, 0.65, 0.95]) cross(edge + up * 0.1, y + h, y + h + 0.09, V0 + IN, V1 - IN, -up, WHITE);
    }
  });
  // beneath the slab: beams, red posts and the set-back ground floor
  flat(-69.4, 86, UNDER, V0, V1, DARK, -1);
  box(-60, 84, 0, UNDER, V0 + 2.5, V1 - 2.2, col('#8d7a62')); for (let u = -58; u < 84; u += 6) box(u, u + 0.7, 0, UNDER, V1 - 0.9, V1 - 0.2, RED);
  for (let u = -57; u < 82; u += 3) quad('plain', [[u, 0.4, V1 - 2.18], [u + 2.3, 0.4, V1 - 2.18], [u + 2.3, 3.4, V1 - 2.18], [u, 3.4, V1 - 2.18]], [0, 0, 1], GLASS);
  // lift towers: blind walls, a round hole near the top, one slit per storey; a lower shoulder towards the front
  const hole = (u, y, z, s) => { const b = buf('plain'), k = b.p.length / 3, N = 12; for (let i = 0; i < N; i++) { const t = i / N * 2 * Math.PI; b.p.push(u + s * 0.04, y + Math.sin(t) * 0.62, z + Math.cos(t) * 0.62); b.n.push(s, 0, 0); b.uv.push(0, 0); b.c.push(DARK.r, DARK.g, DARK.b); } for (let i = 1; i < N - 1; i++) b.i.push(...(s < 0 ? [k, k + i, k + i + 1] : [k, k + i + 1, k + i])); };
  for (const [u0, u1, n] of CORES) {
    const y = n * F, z = -12.6; box(u0, u1, 0, y, -19.6, z, OCHRE, ROOF); box(u0 + 0.05, u1 - 0.05, UNDER, y - 2.6 * F, z, -9.9, SHADE, ROOF);
    for (const [u, s] of [[u0, -1], [u1, 1]]) { hole(u, y - 1.5 * F, z - 2.2, s); for (let k = 1; k < n - 1; k++) cross(u + s * 0.03, k * F + 0.8, k * F + 2.1, -18.9, -18.4, s, DARK); }
  }
  // ribs of the back
  for (let u = -60; u < 84; u += 10.7) { let y = 0; TOP.slice(1).forEach((b, i) => { const a = TOP[i]; if (u >= a[0] && u < b[0]) y = Math.min(heightAt(a, b, u), heightAt(a, b, Math.min(b[0], u + 1.6))) * F; }); if (y > 9) box(u, u + 1.5, 0, y - 0.4, V0 - 0.9, V0, OCHRE); }
  for (const [u0, u1, z0, z1, n] of WINGS) {
    const y = n * 3.2, k = (d) => d / 12, side = (P, N, l) => quad('wing', P, N, ONE, [[0, 0], [k(l), 0], [k(l), 1], [0, 1]]);
    side([[u0, 0, z1], [u1, 0, z1], [u1, y, z1], [u0, y, z1]], [0, 0, 1], u1 - u0); side([[u1, 0, z0], [u0, 0, z0], [u0, y, z0], [u1, y, z0]], [0, 0, -1], u1 - u0); side([[u0, 0, z0], [u0, 0, z1], [u0, y, z1], [u0, y, z0]], [-1, 0, 0], z1 - z0); side([[u1, 0, z1], [u1, 0, z0], [u1, y, z0], [u1, y, z1]], [1, 0, 0], z1 - z0);
    flat(u0 + 0.3, u1 - 0.3, y - 0.35, z0, z1, ROOF); for (const u of [u0, u1 - 0.3]) box(u, u + 0.3, y - 0.36, y + 0.02, z0, z1, PINK);
  }
  // the garden in front: a yellow wall with a red rail, lawns, trees
  // the garden lies on the ground and ends before the service road of the house (local z 26 to 39); the wall stands beyond it
  const floor = (u, z) => H(PYRAMID.x + (u + z) * Math.SQRT1_2, PYRAMID.z + (z - u) * Math.SQRT1_2) - group.position.y;
  const lay = (u0, u1, y, z0, z1, c) => { const nu = Math.ceil((u1 - u0) / 3), nz = Math.ceil((z1 - z0) / 3); for (let i = 0; i < nu; i++) for (let j = 0; j < nz; j++) { const a = u0 + (u1 - u0) * i / nu, b = u0 + (u1 - u0) * (i + 1) / nu, p = z0 + (z1 - z0) * j / nz, q = z0 + (z1 - z0) * (j + 1) / nz; quad('plain', [[a, floor(a, p) + y, p], [b, floor(b, p) + y, p], [b, floor(b, q) + y, q], [a, floor(a, q) + y, q]], [0, 1, 0], c); } };
  for (let u = -22; u < 88; u += 5) { const y = floor(u + 2.5, 42), e = Math.min(88, u + 5); box(u, e, y - 1, y + 1.1, 42, 42.4, YELLOW); for (const h of [1.5, 1.95, 2.4]) box(u, e, y + h, y + h + 0.11, 42.15, 42.25, RED); box(u - 0.09, u + 0.09, y + 1.1, y + 2.7, 42.1, 42.3, RED); }
  lay(-62, 88, 0.08, V1, 23, col('#cdb692')); for (const [a, b] of [[-60, -15], [0, 27], [43, 55], [70, 86]]) lay(a, b, 0.14, 2, 22, GREEN);
  const blob = (u, y, z, r, h, seed, c) => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, b = buf('plain'), k = b.p.length / 3; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], j = 0.82 + 0.3 * rand(seed + Math.round(q[0] * 97) + Math.round(q[1] * 57) * 3 + Math.round(q[2] * 31) * 7), l = 0.62 + 0.42 * (q[1] * 0.5 + 0.5) + 0.12 * j; b.p.push(u + q[0] * r * j, y + q[1] * h * j, z + q[2] * r * j); b.n.push(...q); b.uv.push(0, 0); b.c.push(c.r * l, c.g * l, c.b * l); b.i.push(k + i); } };
  const LEAF = [col('#5d7a36'), col('#6f8a3e'), col('#4c6a34')], tree = (u, z, r, s) => { const y = floor(u, z); box(u - 0.18, u + 0.18, y - 0.3, y + r * 1.5, z - 0.18, z + 0.18, col('#6b5642')); blob(u, y + r * 1.7, z, r, r * 0.8, s, LEAF[Math.floor(s) % 3]); blob(u + r * 0.6, y + r * 1.45, z + r * 0.3, r * 0.65, r * 0.55, s + 5, LEAF[Math.floor(s + 1) % 3]); };
  let s = 1; for (const [a, b] of [[-58, -17], [2, 26], [44, 55], [71, 85]]) for (let u = a; u < b; u += 9) { tree(u + rand(s) * 4, 6 + rand(s + 0.5) * 12, 2.6 + rand(s + 0.2) * 1.4, s); s += 2; }
  for (let u = -56; u < 84; u += 7.5) { s += 1; blob(u + rand(s) * 3, 4.4, -24 - rand(s + 0.3) * 4, 1, 4.6, s, LEAF[2]); }   // cypresses at the back

  // seen from the castle a kilometre away the haze must not swallow it: two thirds of the fog
  const clear = (m) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', THREE.ShaderChunk.fog_fragment.replaceAll('vFogDepth', '( vFogDepth * 0.66 )')); }; m.customProgramCacheKey = () => 'pyramid'; return m; };
  const night = T.lamps > 1, sheet = (draw, w, h) => clear(new THREE.MeshLambertMaterial({ vertexColors: true, map: canvas(w, h, draw, false), ...(night ? { emissive: 0xffffff, emissiveMap: canvas(w, h, draw, true), emissiveIntensity: 1 } : {}) }));
  const mats = { front: () => sheet(front, 1024, 1024), back: () => sheet(back, 1024, 1024), wing: () => sheet(wing, 512, 256), plain: () => clear(new THREE.MeshLambertMaterial({ vertexColors: true })) };
  let tris = 0;
  for (const [m, b] of Object.entries(bufs)) { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', b.p, 3], ['normal', b.n, 3], ['uv', b.uv, 2], ['color', b.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(b.i); tris += b.i.length / 3; const o = new THREE.Mesh(g, mats[m]()); o.name = 'real pyramid ' + m; group.add(o); }
  return { group, tris };
}
