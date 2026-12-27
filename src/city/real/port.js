// The mole of the port round the Meliá (0.103.0): where the guided tour and every race start, and until now one bare sheet of paving with thin black
// strips on it. Drawn after OpenStreetMap (ways of the roads, footways, the Plaça del Port and the quay walk; © OpenStreetMap contributors, ODbL):
// the two carriageways with kerbs, lines and crossings, the planted strip between them, the pavements, the warm banded walk along the yacht basin with
// its bollards, the roundabout with its fountain, palms, lamps, café roofs and parked cars. Where the things stand along these lines is a guess.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, col } from './kit.js';

const inBox = (x, z) => x > 440 && x < 720 && z > 95 && z < 800;
const MOLE = 2;   // m: the height of the mole (IGN, where no house stands)
const WIDE = 5.8, NARROW = 4.6, KERB = 0.2;   // a carriageway of Passeig del Port, another way of the mole, the width of a kerb (m)
const ROUND = { x: 623.4, z: 551.7, r: 16.7 };   // the roundabout (way/370329321)
const PLAZA = [[545.3, 230.5], [549.9, 244], [551.9, 248.9], [574.1, 311.9], [582.1, 332.6], [580.3, 333.2], [581.9, 337.4], [572.7, 341.7], [574.3, 347.5], [543.9, 358.8], [520.6, 291.2], [510.7, 262.5], [527.2, 258.8], [522.2, 241.1], [516.4, 242.2], [510.5, 219.9], [501.7, 222.8], [497.7, 224.5], [491.5, 206.5], [512.7, 198.4], [537.6, 190.1], [545.8, 223.4], [532.9, 228.3], [533.7, 231.2], [534.3, 233.5]];
const QUAY = [[486.2, 202.6], [490.3, 217.8], [496.7, 237.8], [547, 385.7], [509.7, 399], [506.4, 405.9], [556.4, 550.7], [543.9, 554.9], [540.8, 559], [539.9, 563.2], [540.7, 567.1], [551.2, 580.6], [462.2, 665.8]];   // way/1210751825, 8 m
const WALKS = [   // pavements: [width, way]
  [2.8, [[609.4, 407], [591.6, 385.1], [572.3, 359.4], [569, 352.8], [549.4, 304.7], [514.1, 202.3]]],
  [2.8, [[654.2, 558.4], [649.5, 537.1], [643.8, 525.6], [637.3, 516.3], [630.8, 453.8], [630.9, 436.2], [626.7, 429]]],
  [2.6, [[622.8, 454.6], [630.8, 453.8], [642.4, 451.8], [699.6, 441.1], [663.5, 238.5], [659.7, 233.2], [652.2, 228.4], [643.8, 222.4], [637.8, 218], [632.7, 211.3], [611.6, 167.1], [606.3, 156]]],
];
const ZEBRAS = [[623.4, 423.9], [600.3, 338], [612.5, 333.5], [599.6, 262.8], [626, 519.4], [617.4, 522.1], [577.2, 270], [599.8, 357.9], [616.2, 402], [648, 564.7]];
// planted beds of the open ground: [x, z, length, width, turn in degrees]; one that would touch a road, a wall or a race line is left out
const BEDS = [
  [520, 212, 16, 7, -20], [528, 248, 10, 6, -20], [540, 280, 22, 8, 70], [556, 322, 18, 8, 70], [562, 298, 9, 5, 70],
  [593, 395, 14, 5, 62], [597, 455, 20, 6, 87], [598, 490, 10, 6, 87], [590, 520, 8, 8, 0], [636, 447, 12, 4, -8],
  [646, 500, 18, 8, 75], [668, 560, 20, 10, 80], [670, 620, 24, 10, 82], [592, 600, 18, 9, -50], [622, 610, 14, 10, 0], [634, 645, 20, 9, 75], [560, 615, 14, 8, -45],
];
const PARKING = [   // rows of bays: [x, z of the first, turn of the row in degrees, how many]; the cars stand across the row
  [586, 580, 135, 9], [577, 571, 135, 9], [638, 590, 80, 16], [630, 592, 80, 16], [588, 626, 135, 12], [676, 500, 82, 20], [603, 372, 62, 4], [521, 232, -20, 5],
];
const TERRACES = [[549, 402, 72], [553, 414, 72], [558, 428, 72], [545, 438, 72], [549, 450, 72], [566, 452, 72], [562, 470, 72], [556, 486, 72], [572, 540, 20], [556, 560, -40], [533, 586, -46], [520, 600, -46], [506, 614, -46], [492, 628, -46]];

const CREAM = col('#d9c8a8'), ROSE = col('#b98670'), SLAB = col('#b9b2a4'), WALK = col('#cfc5b1'), STONE = col('#cbc4b3'), ASPHALT = col('#b4b6ba'), WHITE = col('#ffffff'), SOIL = col('#6b4c33'), IRON = col('#2c3033'), WATER = col('#2f7f9e'), FOAM = col('#e8f4f8');
const GRASS = new THREE.Color(1.35, 3.0, 1.5);

const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const lineDist = (x, z, p) => { let d = 1e9; for (let i = 1; i < p.length; i++) d = Math.min(d, segDist(x, z, p[i - 1], p[i])); return d; };
const inside = (ring, x, z) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [d, e] = ring[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
// the ways of the mole the game already has (city.json), each with the width it is drawn with here
const roadsOf = (city) => city.roads.filter((r) => r.k === 'service' && !r.own).map((r) => ({ p: pairs(r.p), w: /Passeig del Port/.test(r.n || '') ? WIDE : NARROW })).filter((r) => r.p.every(([x, z]) => inBox(x, z)));
// how far the edge of the nearest carriageway is (negative: on it)
const roadGap = (roads, x, z) => roads.reduce((d, r) => Math.min(d, lineDist(x, z, r.p) - r.w / 2), 1e9);
// points every `step` m along a line: [x, z, dx, dz]
function walk(p, step, first = step / 2) {
  const out = []; let at = 0, next = first;
  for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], l = Math.hypot(p[i][0] - ax, p[i][1] - az), dx = (p[i][0] - ax) / l, dz = (p[i][1] - az) / l; for (; next < at + l; next += step) out.push([ax + dx * (next - at), az + dz * (next - at), dx, dz]); at += l; }
  return out;
}
// the line cut into pieces of at most `step` m, with the direction across at every point (mitred at the bends)
function fine(p, step = 4) {
  const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let k = 1; k <= n; k++) q.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
  const closed = Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < 0.1;
  return q.map(([x, z], i) => { const a = q[i - 1] || (closed ? q[q.length - 2] : q[i]), b = q[i + 1] || (closed ? q[1] : q[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, z, nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l }; });
}

// The mole is flat: the height grid takes the roofs of its houses for hills (up to 2 m over the road). Lowered to the level of the quay, blended
// into the town over 40 m at its root, before anything is built on it: the road, the ground and what stands there read the same grid.
export function levelPort(terrain) {
  for (let j = 0; j < terrain.rows; j++) {
    const z = terrain.z0 + j * terrain.dz; if (z < 215 || z > 790) continue; const k = Math.min(1, Math.max(0, (z - 215) / 40));
    for (let i = 0; i < terrain.cols; i++) { const x = terrain.x0 + i * terrain.dx; if (x < 440 || x > 715) continue; const h = terrain.at(i, j); if (h > MOLE) terrain.set(i, j, h - (h - MOLE) * k); }
  }
}

export function buildPort({ city, H, mats, low, grass, keepClear = [] }) {
  const group = new THREE.Group(); group.name = 'real port'; const k = new Kit(false), roads = roadsOf(city), sea = pairs(city.sea), fences = [], UP = [0, 1, 0];
  const lawn = new (low ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial)({ map: grass, vertexColors: true }), TILE = { paving: 3, asphalt: 3, lawn: 2.6, paint: 1, stone: 2.6, vertex: 1, metal: 1 };
  const uv = (m, x, z) => [x / TILE[m], z / TILE[m]];
  // a flat triangle laid on the ground, cut finer where the ground bends
  // (cut to pieces of 4 m, every corner on the ground: these layers are drawn over the ground, which must not come through them)
  const flat = (m, a, b, c, lift, color) => { const p = [a, b, c].map(([x, z]) => [x, H(x, z) + lift, z]); k.quad(m, [p[0], p[1], p[2], p[2]], [UP, UP, UP, UP], [...uv(m, ...a), ...uv(m, ...b), ...uv(m, ...c), ...uv(m, ...c)], color); };
  const tri = (m, a, b, c, lift, color) => {
    const l = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, r]) => ({ d: Math.hypot(q[0] - p[0], q[1] - p[1]), p, q, r })).sort((u, v) => v.d - u.d)[0];
    if (l.d <= 4) return flat(m, a, b, c, lift, color);
    const mid = [(l.p[0] + l.q[0]) / 2, (l.p[1] + l.q[1]) / 2]; tri(m, l.p, mid, l.r, lift, color); tri(m, mid, l.q, l.r, lift, color);
  };
  const quad = (m, a, b, c, d, lift, color) => { tri(m, a, b, c, lift, color); tri(m, a, c, d, lift, color); };
  // a strip along a line, from l to r metres across it, coloured by the metres gone; nothing is drawn where skip says so
  const strip = (m, p, l, r, lift, color, skip, step = 4) => {
    const q = fine(p, step); let s = 0;
    for (let i = 1; i < q.length; i++) {
      const A = q[i - 1], B = q[i], P = (v, o) => [v.x + v.nx * o, v.z + v.nz * o], c = [P(A, l), P(B, l), P(B, r), P(A, r)], mx = (c[0][0] + c[2][0]) / 2, mz = (c[0][1] + c[2][1]) / 2;
      if (!(skip && skip(mx, mz))) quad(m, ...c, lift, typeof color === 'function' ? color(s) : color);
      s += Math.hypot(B.x - A.x, B.z - A.z);
    }
  };
  const wet = (x, z) => inside(sea, x, z);
  // an upright face between two points, from the ground up, seen from the side away from `from` (a point on the solid side)
  const wall = (m, a, b, y0, y1, color, from) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = (b[1] - a[1]) * (from[0] - a[0]) - (b[0] - a[0]) * (from[1] - a[1]) > 0 ? 1 : -1, n = [-(b[1] - a[1]) / l * s, 0, (b[0] - a[0]) / l * s], A = H(...a), B = H(...b); k.quad(m, [[a[0], A + y0, a[1]], [b[0], B + y0, b[1]], [b[0], B + y1, b[1]], [a[0], A + y1, a[1]]], Array(4).fill(n), [0, 0, l / 2.6, 0, l / 2.6, 0.2, 0, 0.2], color); };

  // ---------- the square and the walk by the yachts ----------
  const ring = PLAZA.map((q) => new THREE.Vector2(...q));
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ring, [])) tri('paving', PLAZA[a], PLAZA[b], PLAZA[c], 0.05, SLAB);
  for (let i = 1; i < 12; i++) {   // bands across the square, clear of its edge
    const t = i / 12, a = [491.5 + (543.9 - 491.5) * t, 206.5 + (358.8 - 206.5) * t], pts = [];
    for (let s = 0; s < 70; s += 2) { const x = a[0] + 0.945 * s, z = a[1] - 0.327 * s; if (inside(PLAZA, x, z)) pts.push([x, z]); else if (pts.length > 1) break; }
    if (pts.length > 2) strip('paving', [pts[0], pts[pts.length - 1]], -0.7, 0.7, 0.07, ROSE);
  }
  strip('paving', QUAY, -4, 4, 0.08, (s) => (Math.floor(s / 3) % 2 ? ROSE : CREAM), wet, 3);
  for (const [w, p] of WALKS) {
    strip('paving', p, -w / 2, w / 2, 0.09, WALK, (x, z) => wet(x, z) || roadGap(roads, x, z) < -0.6);
    for (const o of [-w / 2 - 0.08, w / 2 + 0.08]) strip('stone', p, o - 0.08, o + 0.08, 0.11, STONE, (x, z) => wet(x, z) || roadGap(roads, x, z) < 0.1, 2);
  }

  // ---------- the carriageways ----------
  roads.forEach((r, id) => {
    const h = r.w / 2, others = roads.filter((q, j) => j !== id), onOther = (x, z) => roadGap(others, x, z) < 0.05;
    strip('asphalt', r.p, -h, h, 0.1 + id * 0.0006, ASPHALT);
    for (const s of [-1, 1]) {
      strip('paint', r.p, s * (h - 0.36) - 0.07, s * (h - 0.36) + 0.07, 0.125, WHITE, onOther, 3);
      // the kerb: a low stone edge, open where another way comes in
      const q = fine(r.p, 3.5);
      for (let i = 1; i < q.length; i++) {
        const P = (v, o) => [v.x + v.nx * o, v.z + v.nz * o], a = P(q[i - 1], s * h), b = P(q[i], s * h), c = P(q[i], s * (h + KERB)), d = P(q[i - 1], s * (h + KERB));
        if (onOther((a[0] + c[0]) / 2, (a[1] + c[1]) / 2) || wet(...c)) continue;
        quad('stone', a, b, c, d, 0.2, STONE); wall('stone', a, b, 0.05, 0.2, STONE, c); wall('stone', d, c, 0.05, 0.2, STONE, a);
      }
    }
    if (r.w >= WIDE) for (const [x, z, dx, dz] of walk(r.p, 7)) if (!onOther(x, z)) strip('paint', [[x - dx * 1.5, z - dz * 1.5], [x + dx * 1.5, z + dz * 1.5]], -0.07, 0.07, 0.126, WHITE);
  });
  // the crossings of the map: bars along the way, across its whole width
  for (const [x, z] of ZEBRAS) {
    let best = null; for (const r of roads) for (let i = 1; i < r.p.length; i++) { const d = segDist(x, z, r.p[i - 1], r.p[i]); if (!best || d < best.d) { const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], l = Math.hypot(bx - ax, bz - az), t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l))); best = { d, w: r.w, dx: (bx - ax) / l, dz: (bz - az) / l, x: ax + (bx - ax) * t, z: az + (bz - az) * t }; } }
    if (!best || best.d > 3) continue;
    const { dx, dz, w } = best;
    for (let o = -w / 2 + 0.55; o < w / 2 - 0.4; o += 0.95) strip('paint', [[best.x - dz * o - dx * 1.6, best.z + dx * o - dz * 1.6], [best.x - dz * o + dx * 1.6, best.z + dx * o + dz * 1.6]], -0.26, 0.26, 0.135, WHITE);
  }
  // the strip between the two carriageways of Passeig del Port: grass in a kerb, where there is room for it
  const long = roads.filter((r) => r.w >= WIDE && r.p.length > 10), atZ = (p, z) => { for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i]; if ((az - z) * (bz - z) <= 0 && az !== bz) return ax + (bx - ax) * (z - az) / (bz - az); } return null; };
  const median = [];
  if (long.length === 2) {
    let prev = null;
    for (let z = 186; z < 530; z += 2) {
      const a = atZ(long[0].p, z), b = atZ(long[1].p, z); let cur = null;
      if (a !== null && b !== null) { const x0 = Math.min(a, b) + WIDE / 2 + KERB + 0.15, x1 = Math.max(a, b) - WIDE / 2 - KERB - 0.15, mid = (x0 + x1) / 2; if (x1 - x0 > 0.7 && x1 - x0 < 16 && roadGap(roads, mid, z) > 0.5 && !ZEBRAS.some(([, q]) => Math.abs(q - z) < 3.5)) cur = { x0, x1, z, mid }; }
      if (cur && prev) { quad('lawn', [prev.x0, prev.z], [cur.x0, z], [cur.x1, z], [prev.x1, prev.z], 0.17, GRASS); for (const q of ['x0', 'x1']) wall('stone', [prev[q], prev.z], [cur[q], z], 0.05, 0.22, STONE, [cur.mid, z]); median.push([cur.mid, z, cur.x1 - cur.x0]); }
      else if (cur || prev) { const e = cur || prev; wall('stone', [e.x0, e.z], [e.x1, e.z], 0.05, 0.22, STONE, [e.mid, e.z + (cur ? 2 : -2)]); }
      prev = cur;
    }
  }
  // ---------- the planted beds ----------
  for (const b of bedsOf(city, roads, keepClear)) {
    quad('lawn', ...b.c, 0.24, GRASS);
    b.c.forEach((a, i) => { const q = b.c[(i + 1) % 4]; wall('stone', a, q, 0, 0.34, STONE, [b.x, b.z]); });
  }
  // ---------- the roundabout: its garden and the fountain ----------
  {
    const { x, z, r } = ROUND, R = r - NARROW / 2 - KERB - 0.6, y = H(x, z), N = 32, at = (i, q) => [x + Math.cos(i / N * Math.PI * 2) * q, z + Math.sin(i / N * Math.PI * 2) * q];
    for (let i = 0; i < N; i++) { quad('lawn', at(i, 5.4), at(i, R), at(i + 1, R), at(i + 1, 5.4), 0.22, GRASS); wall('stone', at(i, R), at(i + 1, R), 0, 0.3, STONE, [x, z]); }
    k.revolve('stone', x, z, y, [[5.4, 0], [5.4, 0.7], [5.0, 0.7], [5.0, 0.35]], 28, STONE);
    for (let i = 0; i < 28; i++) { const a = [x + Math.cos(i / 28 * Math.PI * 2) * 5, z + Math.sin(i / 28 * Math.PI * 2) * 5], b = [x + Math.cos((i + 1) / 28 * Math.PI * 2) * 5, z + Math.sin((i + 1) / 28 * Math.PI * 2) * 5]; k.quad('vertex', [[x, y + 0.5, z], [a[0], y + 0.5, a[1]], [b[0], y + 0.5, b[1]], [x, y + 0.5, z]], [UP, UP, UP, UP], [0, 0, 0, 0, 0, 0, 0, 0], WATER); }
    k.revolve('stone', x, z, y, [[1.1, 0.4], [0.5, 1.2], [1.7, 1.5], [1.6, 1.62], [0.2, 1.5]], 16, STONE);
    k.revolve('vertex', x, z, y, [[0.22, 1.5], [0.12, 3.3], [0.34, 3.6], [0.02, 3.9]], 8, FOAM);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.revolve('vertex', x + Math.cos(a) * 3.4, z + Math.sin(a) * 3.4, y, [[0.14, 0.5], [0.06, 1.3], [0.16, 1.45], [0.01, 1.6]], 6, FOAM); }
    fences.push({ p: Array.from({ length: 16 }, (_, i) => at(i * 2, R)).flat(), closed: true });
  }
  // ---------- bollards along the water of the yacht basin ----------
  const posts = [];
  sea.forEach((a, i) => {
    const b = sea[(i + 1) % sea.length]; if (![a, b].every(([x, z]) => x > 440 && x < 570 && z > 228 && z < 670)) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 6) return;
    const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; let nx = -dz, nz = dx; if (wet((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz)) { nx = -nx; nz = -nz; }
    for (let s = 1.6; s < l - 1; s += 3.2) { const x = a[0] + dx * s + nx * 1.1, z = a[1] + dz * s + nz * 1.1; if (wet(x, z)) continue; posts.push([x, z]); k.revolve('metal', x, z, H(x, z), [[0.13, 0], [0.1, 0.65], [0.17, 0.75], [0.02, 0.86]], 4, IRON); }
  });

  const m = k.build({ ...mats, lawn }, 'real port'); m.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = false; o.matrixAutoUpdate = false; o.updateMatrixWorld(true); } }); group.add(m);
  // one mesh per material, so it is drawn or left out as a whole: from far off the thin plain roads under it say the same
  const far = low ? 230 : 600, update = (p) => { group.visible = Math.hypot(Math.max(470 - p.x, 0, p.x - 700), Math.max(190 - p.z, 0, p.z - 700)) < far; };
  return { group, update, fences, stats: { tris: m.userData.tris, median: median.length, bollards: posts.length } };
}

// the beds that have room, with their corners; a line a race driver takes through a bed leaves it out
function bedsOf(city, roads, line = []) {
  const houses = city.buildings.map((b) => pairs(b.p)).filter((p) => p.some(([x, z]) => inBox(x, z))), sea = pairs(city.sea);
  return BEDS.map(([x, z, l, w, turn]) => {
    const a = turn * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), P = (s, o) => [x + ux * s - uz * o, z + uz * s + ux * o];
    const c = [P(-l / 2, -w / 2), P(l / 2, -w / 2), P(l / 2, w / 2), P(-l / 2, w / 2)], test = [];
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) test.push(P(-l / 2 + l * i / 4, -w / 2 + w * j / 2));
    return { x, z, l, w, turn: a, c, P, ok: test.every(([qx, qz]) => roadGap(roads, qx, qz) > 1.2 && !inside(sea, qx, qz) && !houses.some((h) => inside(h, qx, qz) || lineDist(qx, qz, [...h, h[0]]) < 1.2)) && !line.some(([px, pz]) => Math.abs((px - x) * ux + (pz - z) * uz) < l / 2 + 1 && Math.abs((pz - z) * ux - (px - x) * uz) < w / 2 + 1) };
  }).filter((b) => b.ok);
}

// what stands on it: put(layer, x, z, turn, scale, y, colour) of wideProps.js
export function plantPort({ city, H, put, wallFree, foot, lampAt, seats, keepClear }) {
  const roads = roadsOf(city), sea = pairs(city.sea), line = keepClear.filter(([x, z]) => inBox(x, z)), taken = [];
  const clear = (x, z, d) => !line.some(([a, b]) => Math.abs(a - x) < d && Math.abs(b - z) < d);
  // room for a thing of radius d: off the carriageways and the water, away from walls and from what already stands
  const free = (x, z, d, gap = d) => roadGap(roads, x, z) > KERB + gap && !inside(sea, x, z) && wallFree(x, z, d) && Math.hypot(x - ROUND.x, z - ROUND.z) > 6.5 && !taken.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + d);
  const take = (x, z, d) => taken.push([x, z, d]);
  const palm = (x, z, i, s = 1) => { for (const l of ['palm', 'palmFar']) put(l, x, z, rand(i) * 6, s * (0.85 + rand(i + 1) * 0.3)); take(x, z, 1.2); };
  const lamp = (layer, x, z, turn) => { put(layer, x, z, turn, 1); lampAt(x, z); take(x, z, 0.5); };
  const beds = bedsOf(city, roads, keepClear);
  for (let i = 0; i < city.palms.length; i += 2) if (inBox(city.palms[i], city.palms[i + 1])) take(city.palms[i], city.palms[i + 1], 0.9);   // the palms of the map stand already
  // palms and low green in the beds
  beds.forEach((b, n) => {
    for (let s = -b.l / 2 + 2.5, i = 0; s < b.l / 2 - 1.5; s += 7, i++) { const [x, z] = b.P(s, (i % 2 ? 0.18 : -0.18) * b.w); palm(x, z, n * 31 + i, 0.9); }
    for (let s = -b.l / 2 + 1.2, i = 0; s < b.l / 2 - 0.8; s += 1.9, i++) for (const o of [-b.w / 2 + 0.9, b.w / 2 - 0.9]) { const [x, z] = b.P(s, o); put(i % 3 ? 'bush' : 'shrub', x, z, rand(n + i + o) * 6, 0.7 + rand(n * 7 + i) * 0.45, H(x, z) + 0.2); }
  });
  // the strip between the carriageways: palms with green under them (the same places the grass is laid)
  const long = roads.filter((r) => r.w >= WIDE && r.p.length > 10), atZ = (p, z) => { for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i]; if ((az - z) * (bz - z) <= 0 && az !== bz) return ax + (bx - ax) * (z - az) / (bz - az); } return null; };
  if (long.length === 2) for (let z = 190, i = 0; z < 528; z += 3.5, i++) {
    const a = atZ(long[0].p, z), b = atZ(long[1].p, z); if (a === null || b === null) continue; const x = (a + b) / 2, room = Math.abs(a - b) - WIDE - 2 * KERB;
    if (room < 1.3 || room > 16 || roadGap(roads, x, z) < 0.7 || !clear(x, z, 1.6) || ZEBRAS.some(([, q]) => Math.abs(q - z) < 4)) continue;
    if (i % 4 === 0) palm(x, z, i * 5 + 900, 0.9); else put('shrub', x, z, Math.PI / 2, 0.55, H(x, z) + 0.12);
  }
  // the roundabout
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = ROUND.x + Math.cos(a) * 9.6, z = ROUND.z + Math.sin(a) * 9.6; if (i % 2) palm(x, z, 700 + i, 0.8); else put('topiary', x, z, i, 1, H(x, z) + 0.2); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = ROUND.x + Math.cos(a) * 7.2, z = ROUND.z + Math.sin(a) * 7.2; put('bush', x, z, i, 0.7, H(x, z) + 0.2); }
  // lamps along both carriageways, on the outer side
  roads.filter((r) => r.w >= WIDE).forEach((r, n) => walk(r.p, 19, 6 + n * 9).forEach(([x, z, dx, dz]) => {
    for (const s of [-1, 1]) { const px = x - dz * s * (WIDE / 2 + 0.9), pz = z + dx * s * (WIDE / 2 + 0.9), back = roadGap(roads.filter((q) => q !== r), px, pz); if (back < 3.5 || !free(px, pz, 0.6, 0.3) || !clear(px, pz, 2)) continue; lamp('lamp', px, pz, Math.atan2(dz * s, -dx * s)); break; }
  }));
  // the walk by the yachts: lamps, benches that look at the water, planters
  walk(QUAY, 6.5).forEach(([x, z, dx, dz], i) => {
    const P = (o) => [x - dz * o, z + dx * o], side = inside(sea, ...P(9)) ? 1 : -1;   // the side of the water
    const [wx, wz] = P(side * 2.4), [hx, hz] = P(-side * 3);
    if (i % 2 === 0 && free(wx, wz, 0.7, 0.7) && clear(wx, wz, 2.5)) lamp('walkLamp', wx, wz, 0);
    else if (free(wx, wz, 1, 1) && clear(wx, wz, 3)) { const t = Math.atan2(-dz * side, dx * side); put('bench', wx, wz, t, 1); take(wx, wz, 1.2); }
    if (i % 2 && free(hx, hz, 1.1, 1) && clear(hx, hz, 3)) { put('planter', hx, hz, Math.atan2(-dz, dx), 1); put('shrub', hx, hz, Math.atan2(-dz, dx), [0.8, 0.9, 0.45], H(hx, hz) + 0.5); take(hx, hz, 1); }
  });
  // café terraces under canvas roofs
  TERRACES.forEach(([x, z, turn], i) => {
    const a = turn * Math.PI / 180; if (!free(x, z, 2.6, 1.8) || !clear(x, z, 4)) return; put('canopy', x, z, -a, 1); take(x, z, 3);
    for (const d of [-1.25, 1.25]) { const tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d; put('table', tx, tz, -a + (rand(i + d) - 0.5) * 0.3, 1); seats.push({ x: tx, z: tz, y: H(tx, tz) }); }
  });
  // a clipped hedge along the foot of the hotel, towards the town
  const hotel = city.buildings.find((b) => b.id === 'way/156841485');
  if (hotel) pairs(hotel.p).forEach((a, i, ring) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 8) return; const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; let nx = -dz, nz = dx;
    if (inside(ring, (a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz)) { nx = -nx; nz = -nz; }
    for (let s = 2, k = 0; s < l - 2; s += 1.7, k++) { const x = a[0] + dx * s + nx * 2.2, z = a[1] + dz * s + nz * 2.2; if (k % 5 !== 4 && x < 660 && free(x, z, 1.2, 0.7) && clear(x, z, 2.5)) { put('hedge', x, z, Math.atan2(nx, nz), 1); taken.push([x, z, 0.3]); } }
  });
  // parked cars in their bays
  const CARS = ['#d9d9d6', '#2b2e33', '#8d1f1b', '#24508a', '#e8e6df', '#6b6f73', '#c7c2b4', '#1f5c48'].map((h) => new THREE.Color(h));
  PARKING.forEach(([x0, z0, turn, count], n) => {
    const a = turn * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a);
    for (let i = 0; i < count; i++) {
      const x = x0 + ux * i * 2.8, z = z0 + uz * i * 2.8; if (rand(n * 41 + i) < 0.28 || !free(x, z, 2.4, 1.8) || !clear(x, z, 4)) continue;
      const fx = -uz, fz = ux;   // along the car
      put('car', x, z, Math.atan2(fx, fz) + (rand(n + i * 3) < 0.5 ? Math.PI : 0), 1, H(x, z) + 0.06, CARS[Math.floor(rand(n * 13 + i) * CARS.length)]);
      foot.push([[1, 2], [1, -2], [-1, -2], [-1, 2]].flatMap(([s, t]) => [x + ux * s * 0.86 + fx * t, z + uz * s * 0.86 + fz * t])); take(x, z, 1.6);
    }
  });
  // palms in a row along the walk of the outer quay, towards the open sea
  walk([[668, 262], [704, 438], [653, 462], [628, 576]], 15).forEach(([x, z], i) => { if (free(x, z, 1.4, 1.2) && clear(x, z, 3)) palm(x, z, 500 + i); });
}
