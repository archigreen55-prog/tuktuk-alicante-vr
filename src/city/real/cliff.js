// The foot of the cliff along the Carrer de Jovellanos, by the Postiguet beach, redrawn by eye after open street photos (Đuro Jiří, Panoramax; docs/report-real-look.md):
// the rock with its rubble wall, the dark office block, the long building with the orange bands that carries the street above, the white tubular footbridge
// with its glass lift, the white tubes along the kerb and the barriers on the side of the sea. Lengths come from the map and the photos, heights are judged by eye.
import * as THREE from 'three';
import { pairs } from '../geo.js';
import { Terrain } from '../terrain.js';
import { Kit, col } from './kit.js';
import { BentWall } from './estels.js';
import { Front, spread } from './rambla.js';
import { ribbon } from './corners.js';

// the carriageway under the cliff, west to east; `s` is the way along it, `o` the way off its middle: + uphill, - to the sea
const ROAD = [[801, -100], [844, -143], [880, -177], [931, -228], [974, -267], [1015, -298], [1030, -309], [1056, -330]], AT = [0];
for (let i = 1; i < ROAD.length; i++) AT.push(AT[i - 1] + Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]));
const LEN = AT[AT.length - 1], FRONT = 9.4, WALL = [78, 176], OFFICE = [176, 193], ORANGE = [193, 293], UPPER = 12.8, BRIDGE = 66;
const point = (s, o) => {
  let i = 0; while (i < ROAD.length - 2 && s > AT[i + 1]) i++; const [ax, az] = ROAD[i], [bx, bz] = ROAD[i + 1], l = AT[i + 1] - AT[i], dx = (bx - ax) / l, dz = (bz - az) / l, t = s - AT[i];
  return [ax + dx * t + dz * o, az + dz * t - dx * o];
};
const line = (s0, s1, o) => { const at = [s0, ...AT.filter((s) => s > s0 + 2 && s < s1 - 2), s1]; return at.map((s) => point(s, o)); };
const place = (x, z) => {   // [s, o] of a point
  let best = null; for (let i = 1; i < ROAD.length; i++) { const [ax, az] = ROAD[i - 1], l = AT[i] - AT[i - 1], dx = (ROAD[i][0] - ax) / l, dz = (ROAD[i][1] - az) / l, t = Math.min(l, Math.max(0, (x - ax) * dx + (z - az) * dz)), ex = x - ax - dx * t, ez = z - az - dz * t, d = Math.hypot(ex, ez); if (!best || d < best[2]) best = [AT[i - 1] + t, (ex * dz - ez * dx >= 0 ? 1 : -1) * d, d]; }
  return best;
};
// the grid of heights averages the cliff and lifts the road under it: the road runs level there
export function levelCliff(terrain, city) {
  // the street above keeps its old heights where the lowered cells would let it sag
  const old = new Terrain({ ...terrain.meta(), h: terrain.h.slice() }), now = terrain.height.bind(terrain);
  terrain.height = (x, z) => { if (x < 880 || x > 1070 || z > -170 || z < -360) return now(x, z); const [s, o] = place(x, z); return s > 162 && s < LEN - 14 && o > UPPER && o < 32 ? old.height(x, z) : now(x, z); };
  for (let j = 0; j < terrain.rows; j++) for (let i = 0; i < terrain.cols; i++) {
    const x = terrain.x0 + i * terrain.dx, z = terrain.z0 + j * terrain.dz; if (x < 800 || x > 1075 || z < -350 || z > -90) continue;
    const [s, o, d] = place(x, z); if (s < 8 || s > LEN - 14 || d > 24 || o > (s < 168 ? 13.4 : s < ORANGE[1] ? 15.8 : 17.8)) continue;
    const top = 2.3 + Math.max(0, s - 230) * 0.008; if (terrain.at(i, j) > top) terrain.set(i, j, top);
  }
  city.walls = (city.walls || []).filter((w) => Math.abs(w.p[0] - 851.8) > 0.2 || Math.abs(w.p[1] + 171.1) > 0.2);   // the retaining wall is drawn here
}

const WHITE = col('#f2efe8', 1.16), SHADE = col('#b9b6ae'), RUBBLE = col('#ecd2a6', 1.6), PAVE = col('#d8d2c6'), COPE = col('#dccba9', 1.5), CREAM = col('#f0e6cc', 1.5), ORANGE_C = col('#efac75', 1.6), BLACK = col('#5a6068', 1.1), SLIT = col('#1b1a19'), IRON = col('#2c2f32'), CONC = col('#d6cdbb', 1.15), GLASS = col('#8fb3ad'), STEEL = col('#59655f'), LEAF = [col('#4c6a35'), col('#5d7a3c'), col('#3f5a30')], DECK = col('#bdb2a0');

// a round tube through points [x, y, z]
function tube(k, pts, r, c, seg = 10) {
  if (k.lite) seg = 5; const n = pts.length, rings = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t = d.map((v) => v / l), h = Math.hypot(t[0], t[2]) || 1, side = [t[2] / h, 0, -t[0] / h], up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]]; return Array.from({ length: seg + 1 }, (_, j) => { const w = (j / seg) * Math.PI * 2, nn = [0, 1, 2].map((q) => side[q] * Math.cos(w) + up[q] * Math.sin(w)); return [p.map((v, q) => v + nn[q] * r), nn]; }); });
  for (let i = 1; i < n; i++) for (let j = 0; j < seg; j++) { const [a, b, d, e] = [rings[i - 1][j], rings[i][j], rings[i][j + 1], rings[i - 1][j + 1]]; k.quad('vertex', [a[0], b[0], d[0], e[0]], [a[1], b[1], d[1], e[1]], [0, 0, 1, 0, 1, 1, 0, 1], c); }
}

// the ground under the street above, where the cells of the grid are too coarse. It is drawn before the flat layers and hides the avenue below, which would else be painted over the street
function terrace(k, H) {
  const up = [0, 1, 0]; for (let s = WALL[0]; s < ORANGE[1] - 0.1; s += 2) { const e = Math.min(ORANGE[1], s + 2), o0 = s < WALL[1] ? 14.4 : UPPER + 0.02, n = 5; for (let i = 0; i < n; i++) { const a = o0 + ((26 - o0) * i) / n, b = o0 + ((26 - o0) * (i + 1)) / n, q = [[s, a], [e, a], [e, b], [s, b]].map(([v, o]) => { const [x, z] = point(v, o); return [x, H(x, z) - 0.22, z]; }); k.quad('stone', q, [up, up, up, up], q.flatMap(([x, , z]) => [x / 2.6, z / 2.6]), PAVE); } }
}
function wallAndHouses(k, H) {
  const top = (s) => H(...point(s, 22)) + 0.05, ledge = (s) => H(...point(s, 17.5)) + 0.05, back = FRONT - UPPER - 0.1;
  // the rock with the rubble wall on it: the wall steps down with the street behind
  for (let s = WALL[0]; s < WALL[1] - 1; s += 7) {
    const e = Math.min(WALL[1], s + 7), y = Math.max(ledge(s), ledge(e)), o = 14.6, low = Math.min(H(...point(s, o)), H(...point(e, o))) - 1.2, W = new BentWall(k, line(s, e, o), 0), z = 0.35;
    W.rect('stone', 0, W.L, low, y + 0.9, 0, RUBBLE); W.box('stone', 0, W.L, y + 0.9, y + 1.05, -z, 0.08, COPE); W.rect('stone', 0, W.L, y - 1, y + 0.9, -z, COPE);
  }
  const y0 = H(...point(200, 0)) - 0.4, yo = top(184), yb = Math.max(top(200), top(240), top(285));
  { // the office block
    const W = new BentWall(k, line(...OFFICE, FRONT), y0), F = new Front(W), h = yo - y0 + 1.6, f = (h - 0.7) / 4, L = W.L;
    for (let r = 0; r < 4; r++) for (const u of spread(0.8, L - 0.8, 2.6)) F.window(u, 1.9, r * f + 1.15, r * f + f - 0.45, { frame: col('#c9ced0'), seed: r * 7 + u, lit: 0.3 });
    F.lay(0, L, [[0, h, 'plaster', BLACK]]); for (let r = 1; r <= 4; r++) W.box('plaster', 0, L, r * f - 0.1, r * f + 0.12, 0, 0.14, BLACK.clone().multiplyScalar(1.5));
    W.side('plaster', 0, 0, h, back, 0, -1, BLACK); W.side('plaster', L, 0, h, back, 0, 1, BLACK); W.flat('stone', 0, L, h, back, 0, 1, DECK); W.strip('plaster', 0, L, h - 4, back, h, back, 0, -1, BLACK);
  }
  { // the long building: shops and yards, a floor of offices, two orange decks, the railing of the street above
    const W = new BentWall(k, line(...ORANGE, FRONT), y0), F = new Front(W), L = W.L, h = yb - y0, d = (h - 6.9) / 2;
    spread(1, L - 1, 5.2).forEach((u, i) => { if (i % 6 === 3) { F.open({ u0: u - 2.1, u1: u + 2.1, y0: 0, y1: 2.7, rise: 0, d: 1.6 }); W.rect('vertex', u - 2.1, u + 2.1, 0, 2.7, -1.5, SLIT); } else F.window(u, i % 3 ? 3 : 2, 0.95, 2.45, { frame: col('#dfe3e4'), seed: i, lit: 0.4 }); });
    F.lay(0, L, [[0, 3.3, 'plaster', WHITE]]);
    for (const [y, z] of [[3.3, 0.5], [3.95, 0.8], [6.35, 0.8]]) W.profile('plaster', 0, L, [[0, y], [z, y + 0.12], [z, y + 0.5], [0, y + 0.52]], CREAM);
    W.rect('plaster', 0, L, 3.8, 6.9, 0, CREAM); for (const u of spread(0.6, L - 0.6, 9.6)) ribbon(W, u - 4.3, u + 4.3, 4.75, 6.05, 1.35, col('#c9ccca'), col('#8d9496'), Math.round(u), 0.03);
    if (!k.lite) for (const u of spread(2, L - 2, 7.3)) W.box('vertex', u - 0.42, u + 0.42, 4.5, 5.05, 0.04, 0.4, col('#cfd0cc'));   // air conditioners
    for (let r = 0; r < 2; r++) { const y = 6.9 + r * d; W.rect('plaster', 0, L, y, y + d * 0.62, 0.25, ORANGE_C); W.rect('vertex', 0, L, y + d * 0.62, y + d, -0.9, SLIT); W.flat('plaster', 0, L, y + d * 0.62, -0.9, 0.25, 1, CREAM); W.box('plaster', 0, L, y + d * 0.86, y + d + 0.05, -0.9, 0.45, CREAM); }
    W.box('plaster', 0, L, h, h + 0.35, -0.2, 0.45, CREAM); W.rail(0, L, h + 0.35, 0.2, 0.8, IRON, false); W.flat('stone', 0, L, h, back, -0.2, 1, PAVE);
    W.strip('plaster', 0, L, h - 4, back, h, back, 0, -1, CREAM); W.side('plaster', 0, 0, h, back, 0.25, -1, CREAM); W.side('plaster', L, 0, h, back, 0.25, 1, CREAM);
    // the blue sign of the house of the Galicians, as a plain plate
    W.box('vertex', L * 0.52, L * 0.52 + 5, 4.05, 4.65, 0.8, 0.95, col('#4b9ed6', 1.1));
  }
}

function footbridge(k, H) {
  const y = H(...point(BRIDGE, 0)) + 5.9, P = (s, o, h) => { const [x, z] = point(s, o); return [x, h, z]; }, R = 6.5, c = -47;
  const deck = [P(BRIDGE, 14.5, y), P(BRIDGE, 6, y), P(BRIDGE, -10, y + 0.15), P(BRIDGE, -28, y + 0.1), P(BRIDGE, c, y)]; for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI; deck.push(P(BRIDGE - R + Math.cos(a) * R, c - Math.sin(a) * R, y - i * 0.06)); }
  const foot = H(...point(BRIDGE - 2 * R, c + 16)), stairs = [deck[deck.length - 1], P(BRIDGE - 2 * R, c + 3, y - 0.6), P(BRIDGE - 2 * R, c + 16, foot + 0.3)];
  tube(k, deck, 0.95, WHITE, 12); tube(k, stairs, 0.75, WHITE, 10);
  for (const [s, o, h] of [[BRIDGE, 8, y], [BRIDGE, -19, y], [BRIDGE, -33, y], [BRIDGE - R, c - R, y - 0.3]]) { const [x, z] = point(s, o), g = H(x, z) - 0.3; k.revolve('vertex', x, z, g, [[0.42, 0], [0.3, 2.4], [0.34, h - g - 1.6], [0.85, h - g - 0.7]], 10, WHITE, { smooth: true }); }
  // glass sides over the tube
  const pane = (q, h) => { for (let i = 1; i < q.length; i++) for (const e of [-0.85, 0.85]) { const [a, b] = [q[i - 1], q[i]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, n = [-(b[2] - a[2]) / l, 0, (b[0] - a[0]) / l], m = (p, t) => [p[0] + n[0] * e, p[1] + t, p[2] + n[2] * e]; k.quad('vertex', [m(a, h), m(b, h), m(b, h + 0.09), m(a, h + 0.09)], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], STEEL); if (!k.lite) k.quad('vertex', [m(a, 0.5), m(b, 0.5), m(b, h), m(a, h)], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], GLASS); } };
  pane(deck, 1.75); pane(stairs, 1.55);
  // the lift: a steel frame with green glass, a landing to the street above
  const g = H(...point(BRIDGE + 2.6, 12)) - 1, T = Math.max(H(...point(BRIDGE + 2.6, 20)) + 3.4, y + 4), q = [[1.2, 10.8], [4, 10.8], [4, 13.6], [1.2, 13.6]].map(([s, o]) => point(BRIDGE + s, o));
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l], f = (u, h, z = 0) => [a[0] + (b[0] - a[0]) * u + n[0] * z, h, a[1] + (b[1] - a[1]) * u + n[2] * z], bar = (u0, u1, h0, h1, z, c2) => k.quad('vertex', [f(u0, h0, z), f(u1, h0, z), f(u1, h1, z), f(u0, h1, z)], [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], c2); bar(0, 1, g, T, 0, GLASS); for (const u of [0, 0.47, 0.94]) bar(u, u + 0.06, g, T, 0.03, STEEL); for (let h = g + 2.3; h < T; h += 2.1) bar(0, 1, h, h + 0.1, 0.03, STEEL); bar(0, 1, T - 0.5, T, 0.05, STEEL); }
  k.plate('vertex', q.map(([x, z]) => [x, T, z]), STEEL); return q.flat();
}

// white tubes on the kerb under the cliff with a hedge behind them; gaps where a street or a crossing comes in
function kerbs(k, H, city, zebras, lines) {
  const main = [[654, 21], [735, -39], [751, -52], [766, -66], [801, -100], ...ROAD.slice(1, 6)], sea = [[836, -120], [914, -198], [939, -215], [975, -247]], solid = [];
  const others = city.roads.filter((r) => !['primary', 'secondary'].includes(r.k)).map((r) => [pairs(r.p), (r.w || 5) / 2]);
  const near = (x, z, d) => zebras.some(([a, b]) => Math.hypot(a - x, b - z) < d + 3) || lines.some(([a, b]) => Math.hypot(a - x, b - z) < 4) || others.some(([p, w]) => p.some((q, i) => { if (!i) return false; const a = p[i - 1], dx = q[0] - a[0], dz = q[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < w + d; }));
  const run = (P, o, step, draw) => { let n = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], l = Math.hypot(P[i][0] - ax, P[i][1] - az), dx = (P[i][0] - ax) / l, dz = (P[i][1] - az) / l, m = Math.max(1, Math.round(l / step)); for (let j = 0; j < m; j++) { const at = (t, q = 0) => { const v = (l * (j + t)) / m; return [ax + dx * v + dz * (o + q), az + dz * v - dx * (o + q)]; }, c = at(0.5); if (near(...c, 3.2)) continue; const a = at(0.01), b = at(0.99); draw(a, b, at, n++, H(...a), H(...b)); solid.push([...at(0, -0.25), ...at(1, -0.25), ...at(1, 0.25), ...at(0, 0.25)]); } } };
  run(main, 7.1, 4, (a, b, at, n, ya, yb) => {
    tube(k, [[a[0], ya + 0.36, a[1]], [b[0], yb + 0.36, b[1]]], 0.34, WHITE, 8);
    if (n % 5 === 4) return; const c = LEAF[n % 3], p = [at(0, 0.45), at(1, 0.45), at(1, 1.25), at(0, 1.25)], up = [0, 1, 0], f = [at(0.5, 0)[0] - at(0.5, 1)[0], 0.35, at(0.5, 0)[1] - at(0.5, 1)[1]], h = 0.62 + ((n * 7) % 5) * 0.07, y = [ya, yb, yb, ya];
    k.quad('stone', [[p[0][0], y[0] - 0.1, p[0][1]], [p[1][0], y[1] - 0.1, p[1][1]], [p[1][0], y[1] + h, p[1][1]], [p[0][0], y[0] + h, p[0][1]]], [f, f, f, f], [0, 0, 1.6, 0, 1.6, 0.4, 0, 0.4], c); k.quad('stone', p.map((q, i) => [q[0], y[i] + h, q[1]]), [up, up, up, up], [0, 0, 1.6, 0, 1.6, 0.4, 0, 0.4], c);
  });
  let first = 0;
  run(sea, -7.1, 3.6, (a, b, at, n, ya, yb) => {
    if (first++ < 21) { for (const [h, r] of [[0.85, 0.13], [0.45, 0.1]]) tube(k, [[a[0], ya + h, a[1]], [b[0], yb + h, b[1]]], r, IRON, 7); k.revolve('vertex', a[0], a[1], ya, [[0.09, 0], [0.09, 0.8]], 5, IRON); return; }
    // concrete blocks, wider at the foot
    const S = [[-0.3, 0], [-0.3, 0.1], [-0.12, 0.42], [-0.08, 0.95], [0.08, 0.95], [0.12, 0.42], [0.3, 0.1], [0.3, 0]], q = (t, i) => { const [x, z] = at(t, S[i][0]); return [x, (t < 0.5 ? ya : yb) + S[i][1], z]; };
    for (let i = 1; i < S.length; i++) { const e = [S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]], l = Math.hypot(...e), o0 = at(0, 0), o1 = at(0, 1), v = [o1[0] - o0[0], o1[1] - o0[1]], nn = [(-e[1] / l) * v[0], e[0] / l, (-e[1] / l) * v[1]]; k.quad('plaster', [q(0.015, i - 1), q(0.985, i - 1), q(0.985, i), q(0.015, i)], [nn, nn, nn, nn], [0, S[i - 1][1] / 2, 1.4, S[i - 1][1] / 2, 1.4, S[i][1] / 2, 0, S[i][1] / 2], CONC); }
  });
  return solid;
}

export function buildCliff({ H, mats, low, city, zebras = [], keepClear = [] }) {
  const group = new THREE.Group(); group.name = 'real cliff'; const footprints = []; let tris = 0;
  const lines = keepClear.filter(([x, z]) => x > 640 && z < 40);   // the lines of the race drivers stay open
  const make = (lite) => { const k = new Kit(lite); wallAndHouses(k, H); const lift = footbridge(k, H), solid = kerbs(k, H, city, zebras, lines); if (!lite) { footprints.push(lift, ...solid); for (const [s, e, o] of [[...WALL, 14.6], [OFFICE[0], ORANGE[1], FRONT]]) { const a = line(s, e, o), b = line(s, e, o + 0.6); footprints.push([...a, ...b.reverse()].flat()); } } return k; };
  const near = make(false).build(mats, 'real cliff'), far = make(true).build(mats, 'real cliff far', true), lod = new THREE.LOD(); const [cx, cz] = point(150, 0);
  for (const g of [near, far]) { for (const m of g.children) { m.position.set(-cx, 0, -cz); m.updateMatrix(); } tris += g.userData.tris; }
  lod.position.set(cx, 0, cz); lod.addLevel(near, 0); lod.addLevel(far, low ? 190 : 330); for (const m of near.children) { m.receiveShadow = true; m.castShadow = !low; } for (const m of far.children) m.receiveShadow = true;
  const tk = new Kit(false); terrace(tk, H); const under = tk.build(mats, 'real cliff terrace'); under.renderOrder = -40; tris += under.userData.tris; for (const m of under.children) { m.renderOrder = -40; m.castShadow = false; }
  group.add(lod, under); return { group, footprints, tris };
}
