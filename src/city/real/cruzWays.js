// The stairs between the lanes of the Barrio de Santa Cruz (OpenStreetMap, highway=steps; data/city.json has only the level lanes): where they run, how wide
// they are between the houses and how high every step lies. The ground takes these heights, so the man, the tuk-tuk, the houses and the pots all stand
// on them. No three.js here: tools/test-cruz-walk.mjs climbs them in Node. cruzStairs.js draws them.
import { levelLanes } from './cruzLevel.js';

// p: the way from end to end; x: the points where another lane crosses, e: the ends: level for so many metres on each side; near: the steps go on to a wall that stands so many
// metres farther than half of the stairs; own: from metre to metre cruzPostcard.js puts the plants; bare: no low wall on that side (0 left, 1 right);
// hill: [metre, height]: the lane by the photo where the height map, too coarse for it, has the steep part a few metres lower down
export const STAIRS = [
  { n: 'Carrer de Sant Rafael', x: { 2: 2, 5: 2.2 }, e: [1.1, 3], near: 2.4, own: [43, 63], hill: [[66, 33.7], [75.5, 35.3], [87, 41.2], [96, 43.7]], p: [[305.7, -163.4], [311, -181.9], [314.9, -197.7], [318.7, -210], [321.8, -215.9], [324.7, -221.7], [336.2, -235.5], [352.6, -255.6]] },   // the map has the last stretch as a lane; the photo shows steps there too
  { n: 'Carrer de Sant Antoni', x: {}, e: [2.4, 3.2], bare: 1, p: [[339.7, -252.6], [341.1, -253.4], [349.1, -258.6], [352.6, -255.6]] },
  { n: 'Carrer de Sant Isidor', x: { 1: 2.6, 2: 0.9 }, e: [0.8, 0.5], p: [[315.3, -226.6], [324.7, -221.7], [339.6, -216.8], [342.2, -216.3]] },
  { n: 'Carrer del Degà Martí', x: {}, e: [1.7, 1.7], p: [[276, -222.1], [281.5, -211.1]] },
  { n: 'Carrer de Sant Bartomeu', x: {}, e: [1.8, 1.8], p: [[286.8, -213.2], [289.7, -203.2]] },
  { n: 'Carrer de Santa Llúcia', x: {}, e: [1.1, 2], p: [[292.3, -164.6], [284.1, -194.2], [282, -201]] },
  { n: 'Carrer dels Navios', x: {}, e: [2, 1.4], p: [[337.1, -169.4], [339.1, -178.3], [330.8, -181.5], [333.9, -201.4], [339.6, -216.8]] },
  { n: 'Carrer de Sant Roc', x: {}, e: [1.1, 0.8], p: [[322.4, -163.2], [322.7, -172.3], [331.9, -170.6]] },
];
// the square on Carrer de Sant Antoni: a level terrace; its first side has steps to the lane, the others a parapet over the next lane, 7 m lower
export const SQUARE = { y: 44.7, ring: [[278.9, -222.7], [299.2, -232.3], [298, -226], [295.6, -222.4], [281.3, -215.9]] };
// the garden beside the top of Carrer de Sant Rafael: a wall of rubble holds it over the stairs. wall: its foot from the white house uphill, with the height of its
// top (by eye after the photo); ring: the garden as far as the wall of the upper lane
export const GARDEN = { wall: [[335.4, -235.4, 41.2], [336.5, -237.9, 41.3], [338.1, -240.4, 41.7], [340.7, -244.1, 42.7], [343.4, -247.7, 43.9], [345.2, -250.1, 44.7], [348.2, -254.2, 46.1], [342.6, -250.9, 46.4]], ring: [[335.4, -235.4], [336.5, -237.9], [338.1, -240.4], [340.7, -244.1], [343.4, -247.7], [345.2, -250.1], [348.2, -254.2], [342.6, -250.9], [335.3, -247], [330.4, -242.4], [332, -240.2]] };
export const SQUARE_STEPS = { n: 4, d: 0.36 };   // between the square and its lane
const CORE = 2.4, NEAR = 1.3, FAR = 8, RISE = 0.165, TREADS = [0.34, 0.31, 0.28], GROUP = 5, STEP = 0.25, BOX = 0.4;   // m: half of the stairs; a wall that near ends them; paving goes on to a wall this far; the rise of a step and its depth, the best first; steps in a row before a landing; sampling
const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]), lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const inRing = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

class Flight {
  constructor({ n, x, e, p, near = NEAR, own = null, bare = -1, hill = null }, old, segs) {
    this.n = n; this.own = own; this.bare = bare; this.hill = hill; this.p = p; this.s = [0]; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.L = this.s[p.length - 1];
    this.N = Math.ceil(this.L / STEP); this.side = [[], []];   // the width to the left and to the right, sample by sample: { d, wall }
    for (let i = 0; i <= this.N; i++) { const q = this.at(this.L * i / this.N); for (const k of [0, 1]) { const sg = k ? 1 : -1, d = cast(segs, q.x, q.z, q.nx * sg, q.nz * sg, FAR); this.side[k].push(d < CORE + near ? { d, wall: true, far: d } : { d: CORE, wall: false, far: d }); } }
    // from crossing to crossing: whole steps between the two heights, laid where the hill climbs
    this.steps = []; const stops = [[0, e[0]], ...Object.entries(x).map(([i, d]) => [this.s[i], d]), [this.L, e[1]]]; this.knots = [[0, old(...p[0])]]; this.level0 = stops;
    for (let j = 1; j < stops.length; j++) this.lay(...stops[j - 1], ...stops[j], old);
  }
  // the point s metres along, with the direction and the normal to the right of it; bends are rounded off a little
  at(s) {
    s = Math.max(0, Math.min(this.L, s)); let i = 1; while (i < this.p.length - 1 && this.s[i] < s) i++; const a = this.p[i - 1], b = this.p[i], l = this.s[i] - this.s[i - 1], t = (s - this.s[i - 1]) / l; let dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    const turn = (o, k) => { const c = this.p[o], e = this.p[o + 1]; if (!c || !e) return; const m = Math.hypot(e[0] - c[0], e[1] - c[1]); dx = lerp(dx, (e[0] - c[0]) / m, k); dz = lerp(dz, (e[1] - c[1]) / m, k); };
    const e = Math.min(1.5, l / 2), u = s - this.s[i - 1], v = this.s[i] - s; if (u < e && i > 1) turn(i - 2, 0.5 * (1 - u / e)); else if (v < e && i < this.p.length - 1) turn(i, 0.5 * (1 - v / e)); const m = Math.hypot(dx, dz);
    return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), dx: dx / m, dz: dz / m, nx: -dz / m, nz: dx / m };
  }
  lay(s0, e0, s1, e1, old) {
    const K = this.hill, H = (s) => { if (K) for (let i = 1; i < K.length; i++) if (s >= K[i - 1][0] && s <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (s - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); const q = this.at(s); return old(q.x, q.z); }, y0 = H(s0), y1 = H(s1), n = Math.round(Math.abs(y1 - y0) / RISE), l = s1 - s0, up = Math.sign(y1 - y0); if (!n) { this.knots.push([s1, y1]); return; }
    const m = Math.ceil(l / STEP), h = Array.from({ length: m + 1 }, (_, i) => (H(s0 + l * i / m) - y0) * up), lo = h.slice(), hi = h.slice(); for (let i = 1; i <= m; i++) lo[i] = Math.max(lo[i], lo[i - 1]); for (let i = m - 1; i >= 0; i--) hi[i] = Math.min(hi[i], hi[i + 1]);   // the hill without its dips
    const rise = Math.abs(y1 - y0) / n, find = (y) => { let i = 0; while (i < m && (lo[i] + hi[i]) / 2 < y) i++; return s0 + l * i / m; }, a = s0 + e0, b = s1 - e1;
    // a few steps, a landing, a few steps: the longest landings with which the stairs still keep to the hill
    const place = ([want, land]) => {
      const at = [], tread = Math.min(want, (b - a) / n), gap = (q) => tread + (q.first ? land : 0); for (let g = 0; g < n; g += GROUP) { const c = Math.min(GROUP, n - g), mid = find((g + c / 2) * rise); for (let k = 0; k < c; k++) at.push({ s: mid + (k - (c - 1) / 2) * tread, first: k === 0 }); }
      at.forEach((q, i) => { q.s = Math.max(q.s, i ? at[i - 1].s + gap(q) : a + tread / 2); }); for (let i = at.length - 1; i >= 0; i--) at[i].s = Math.min(at[i].s, i < at.length - 1 ? at[i + 1].s - gap(at[i + 1]) : b - tread / 2);
      let off = 0; at.forEach((q, i) => { off = Math.max(off, Math.abs(h[Math.round((q.s - s0) / l * m)] - rise * (i + 0.5))); }); return { at, off, tread };
    }, tries = TREADS.flatMap((w) => [1, 0.75, 0.5, 0.25, 0].map((d) => [w, d])).filter(([w, d]) => !d || n * w + d * (Math.ceil(n / GROUP) - 1) <= b - a).map(place), least = Math.min(...tries.map((t) => t.off)), { at, tread } = tries.find((t) => t.off < Math.max(0.45, least + 0.05));
    at.forEach((q, i) => {
      const y = y0 + up * rise * i, half = tread / 2, before = i ? at[i - 1].s : s0 - 9, after = i < n - 1 ? at[i + 1].s : s1 + 9; this.steps.push({ s: q.s, y0: y, y1: y + up * rise });
      if (q.s - before > tread * 1.5) this.knots.push([q.s - half, y]); this.knots.push([q.s, y + up * rise / 2]); if (after - q.s > tread * 1.5) this.knots.push([q.s + half, y + up * rise]);
    }); this.knots.push([s1, y1]);
  }
  // the height s metres along: a slope over the steps, level on the landings
  level(s) { const k = this.knots; let i = 1; while (i < k.length - 1 && k[i][0] < s) i++; const [a, ya] = k[i - 1], [b, yb] = k[i]; return b - a < 1e-6 ? yb : lerp(ya, yb, Math.max(0, Math.min(1, (s - a) / (b - a)))); }
  width(s, k) { const v = this.side[k][Math.max(0, Math.min(this.N, Math.round(s / this.L * this.N)))]; return v; }
  // where a point lies: metres along, metres to the right
  find(x, z) {
    let best = null; for (let i = 1; i < this.p.length; i++) { const [ax, az] = this.p[i - 1], ex = this.p[i][0] - ax, ez = this.p[i][1] - az, l2 = ex * ex + ez * ez, t = ((x - ax) * ex + (z - az) * ez) / l2, c = Math.max(0, Math.min(1, t)), d = Math.hypot(x - ax - ex * c, z - az - ez * c); if ((i === 1 && t < -0.001) || (i === this.p.length - 1 && t > 1.001)) continue; if (!best || d < best.d) best = { d, s: this.s[i - 1] + Math.sqrt(l2) * c, o: Math.sign(ex * (z - az) - ez * (x - ax)) * d }; } return best;
  }
}
// metres from a point to the first wall of a house
function cast(segs, x, z, dx, dz, far) { let t = far; for (const [ax, az, bx, bz] of segs) { const ex = bx - ax, ez = bz - az, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) continue; const u = ((ax - x) * ez - (az - z) * ex) / D, v = ((ax - x) * dz - (az - z) * dx) / D; if (u > 0 && u < t && v >= 0 && v <= 1) t = u; } return t; }

export class CruzWays {
  constructor(old, city, terrace = SQUARE) {
    const segs = []; this.walls = []; for (const b of city.buildings) { const p = pairs(b.p); if (!p.some(([x, z]) => x > 226 && x < 455 && z > -310 && z < -108)) continue; const near = p.some(([x, z]) => x > 230 && x < 360 && z > -270 && z < -140); p.forEach((a, i) => { const q = [...a, ...p[(i + 1) % p.length]]; this.walls.push(q); if (near) segs.push(q); }); }
    this.old = old; this.terrace = terrace; const r = terrace.ring; for (let i = 1; i < r.length; i++) segs.push([...r[i], ...r[(i + 1) % r.length]]); for (let i = 1; i < GARDEN.wall.length; i++) segs.push([...GARDEN.ring[i - 1], ...GARDEN.ring[i]]); this.list = STAIRS.map((f) => new Flight(f, old, segs));
    const [a, c] = r, l = Math.hypot(c[0] - a[0], c[1] - a[1]); this.front = { a, u: [(c[0] - a[0]) / l, (c[1] - a[1]) / l], n: [(c[1] - a[1]) / l, -(c[0] - a[0]) / l], l };
    this.box = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of [...this.list.flatMap((f) => f.p), ...r]) { this.box[0] = Math.min(this.box[0], x - FAR - 2); this.box[1] = Math.min(this.box[1], z - FAR - 2); this.box[2] = Math.max(this.box[2], x + FAR + 2); this.box[3] = Math.max(this.box[3], z + FAR + 2); }
    // which stairs are near a point: a grid, so that a height costs little
    this.nx = Math.ceil((this.box[2] - this.box[0]) / 4); this.nz = Math.ceil((this.box[3] - this.box[1]) / 4); this.cells = Array.from({ length: this.nx * this.nz }, () => []);
    this.list.forEach((f) => { const seen = new Set(); for (let s = 0; s <= f.L; s += 1) { const q = f.at(s); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const k = this.key(q.x + i * 4, q.z + j * 4); if (k >= 0 && !seen.has(k)) { seen.add(k); this.cells[k].push(f); } } } });
  }
  key(x, z) { const i = Math.floor((x - this.box[0]) / 4), j = Math.floor((z - this.box[1]) / 4); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  // the stairs under a point: { f, s, o, out: metres outside the steps (on the paving beside them) } or null; pad: metres more on both sides
  on(x, z, pad = 0) {
    const k = this.key(x, z); if (k < 0) return null; let best = null;
    for (const f of this.cells[k]) { const q = f.find(x, z); if (!q) continue; const w = f.width(q.s, q.o > 0 ? 1 : 0), a = Math.abs(q.o); if (a > (w.wall ? w.d + BOX : Math.min(FAR, w.far + BOX)) + pad) continue; const out = w.wall ? 0 : Math.max(0, a - w.d); if (!best || out < best.out - 1e-6 || (out === best.out && a < Math.abs(best.o))) best = { f, s: q.s, o: q.o, out }; }
    return best;
  }
  // how far the next house stands from a point in front of a wall: nothing hangs out over the narrowest passages
  ahead(x, z, dx, dz, far = 6) { return cast(this.walls, x, z, dx, dz, far); }
  // the stairs with their crossings, without the level ends: no other paving there
  steep(x, z) { const q = this.on(x, z); return !!q && !q.out && ![q.f.level0[0], q.f.level0.at(-1)].some(([v, d]) => Math.abs(q.s - v) < d - 0.2); }
  // are the steps of another flight here
  other(f, x, z) { const q = this.on(x, z); return !!q && q.f !== f && !q.out; }
  // the square and the steps in front of it: 0 outside, 1 on it
  square(x, z) { const { ring } = this.terrace; if (x < 277 || x > 301 || z < -235 || z > -215) return 0; if (inRing(ring, x, z)) return 1; const { a, u, n, l } = this.front, s = (x - a[0]) * u[0] + (z - a[1]) * u[1], d = (x - a[0]) * n[0] + (z - a[1]) * n[1], w = SQUARE_STEPS.n * SQUARE_STEPS.d; return s > -0.2 && s < l + 0.2 && d >= 0 && d < w ? 1 - d / w : 0; }
  // the earth of the garden: level with the top of its wall, then up with the hill; null outside
  garden(x, z) { return x < 330 || x > 349 || z < -255 || z > -235 || !inRing(GARDEN.ring, x, z) ? null : this.earth(x, z).y; }
  earth(x, z) {   // d: metres to the wall. Every piece of the wall counts for the height, the near ones most: between two walls the earth slopes from one top to the other
    let d = 1e9, sum = 0, k = 0; const w = GARDEN.wall;
    for (let i = 1; i < w.length; i++) { const [ax, az, ay] = w[i - 1], ex = w[i][0] - ax, ez = w[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))), m = Math.hypot(x - ax - ex * t, z - az - ez * t), g = 1 / (m * m * m + 0.02); d = Math.min(d, m); sum += g * lerp(ay, w[i][2], t); k += g; }
    const top = sum / k; return { d, y: Math.max(top - 0.12 + Math.min(0.5, 0.1 * d), Math.min(this.old(x, z), top - 0.12 + 0.12 * d + Math.max(0, d - 4) * 0.6)) };
  }
  height(x, z) {
    const b = this.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) return null;
    const g = this.garden(x, z); if (g !== null) return g;
    const t = this.square(x, z); if (t === 1) return this.terrace.y; if (t > 0) return lerp(this.old(x, z), this.terrace.y, t);
    const q = this.on(x, z); if (!q || q.out > 1) return null; const y = q.f.level(q.s); return q.out ? lerp(y, this.old(x, z), smooth(q.out)) : y;
  }
}
// the level lanes of the quarter (data/city.json): santaCruz.js draws them, the city builder leaves them out
const LANE = /(Sant Antoni|Auset|Lluís|Sant Rafael|Bartomeu|Mutxamel|Degà Zaragoza|Sant Roc)$/;
export const inside = (x, z) => x > 236 && x < 445 && z < -118 && z > -300;
export const lanesOf = (city) => city.roads.filter((r) => r.k === 'pedestrian' && LANE.test(r.n || '') && inside(r.p[0], r.p[1]));
export function clearLanes(city) {
  const lanes = lanesOf(city).map((r) => { r.own = true; return pairs(r.p); }), near = (x, z) => lanes.some((p) => p.some((c, i) => { if (!i) return false; const a = p[i - 1], ex = c[0] - a[0], ez = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t) < 5; }));
  // a wall of the map that runs over a lane is cut there: buildLanes() draws the walls along the lanes
  city.walls = (city.walls || []).flatMap((w) => { const p = pairs(w.p); if (w.h > 4 || !p.some(([x, z]) => near(x, z))) return [w]; const out = []; let run = []; for (const q of p) { if (near(...q)) { if (run.length > 1) out.push({ ...w, p: run.flat() }); run = []; } else run.push(q); } if (run.length > 1) out.push({ ...w, p: run.flat() }); return out; });
}
let ways = null;
export const cruzWays = () => ways;
// Before the city is built, after the other modules that change the ground. The parapet of the square is solid for the man too: the lane below it lies 4 m lower
export function levelCruz(terrain, city, terrace = SQUARE) {
  for (const p of city.plazas) { const q = pairs(p.p), c = [0, 1].map((i) => q.reduce((a, v) => a + v[i], 0) / q.length); if (inRing(terrace.ring, ...c)) p.own = true; }   // santaCruz.js draws the square
  const old = levelLanes(terrain.height.bind(terrain), city, lanesOf(city), cast); ways = new CruzWays(old, city, terrace); terrain.height = (x, z) => ways.height(x, z) ?? old(x, z);
  // the coarse height map climbs to the square through its wall: before the wall and under the floor the ground stays at the height of the lane below
  { const r = terrace.ring, grid = Object.assign(Object.create(Object.getPrototypeOf(terrain)), terrain, { h: terrain.h.slice() }), cx = r.reduce((v, q) => v + q[0], 0) / r.length, cz = r.reduce((v, q) => v + q[1], 0) / r.length;
    for (let j = 0; j < terrain.rows; j++) for (let i = 0; i < terrain.cols; i++) {
      const x = terrain.x0 + i * terrain.dx, z = terrain.z0 + j * terrain.dz; if (Math.abs(x - cx) > 25 || Math.abs(z - cz) > 25) continue; let best = 6, low = 0, front = Infinity;
      r.forEach((a, e) => { const b = r[(e + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = Math.max(0, Math.min(l, (x - a[0]) * ux + (z - a[1]) * uz)), px = a[0] + ux * t, pz = a[1] + uz * t, d = Math.hypot(x - px, z - pz); if (e === 0) { front = d; return; } if (d < best) { best = d; const s = (cx - px) * -uz + (cz - pz) * ux > 0 ? -1 : 1; low = grid.height(px - uz * s * 7, pz + ux * s * 7); } });
      if (best < 5 && best < front) terrain.set(i, j, Math.min(terrain.at(i, j), low));
    } }
  city.footways = [...(city.footways || []), ...ways.list.map((f) => ({ p: f.p.flat(), w: 3.4 }))];   // for the maps
  const r = terrace.ring; for (let i = 1; i < r.length; i++) city.walls.push({ p: [...r[i], ...r[(i + 1) % r.length]], h: 1.3, closed: 0, own: true, solid: true, top: terrace.y + 1.3 });
  const g = GARDEN.wall; for (let i = 1; i < g.length; i++) city.walls.push({ p: [g[i - 1][0], g[i - 1][1], g[i][0], g[i][1]], h: 1, closed: 0, own: true, solid: true, top: Math.max(g[i - 1][2], g[i][2]) + 0.1 });
  return ways;
}
// no trees, lamps or parked cars on the stairs and in front of them
export const onStairs = (x, z) => !!ways && (!!ways.on(x, z, 0.5) || ways.list.some((f) => [f.p[0], f.p[f.p.length - 1]].some(([a, b]) => Math.hypot(x - a, z - b) < 3.6)));
