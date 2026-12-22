// Plaça de Santa Maria, the square in front of the basilica (OpenStreetMap way/22560739, the stairs way/334476495; the look after open
// photos, docs/report-real-look.md). The 5 m height grid turns it into a crooked slope; in reality it is an even stone platform: a few
// steps and a railed terrace on the side of Carrer de la Vila Vella, a wall and a long flight of stairs down to Carrer de Jorge Juan.
// Frame of the square: u along Vila Vella from its western corner towards the church, v across, away from that street.
import * as THREE from 'three';
import { Kit, Wall, col } from './kit.js';

const W = [547.2, -45.1], N = [564.7, -54.4], B = [580.4, -26.2], A = [562.2, -15.9], C = [560, -20], D = [554.3, -31], RING = [N, B, A, C, D, W];
const norm = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1], inRing = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const E = norm(N[0] - W[0], N[1] - W[1]), S = [-E[1], E[0]], LEN = Math.hypot(N[0] - W[0], N[1] - W[1]), uv = (x, z) => [dot([x - W[0], z - W[1]], E), dot([x - W[0], z - W[1]], S)], at = (u, v) => [W[0] + E[0] * u + S[0] * v, W[1] + E[1] * u + S[1] * v];
const BAND = 4, STEPS_U = 9, TERRACE_U = 14.2, RISE = 0.165, TREAD = 0.31;   // the strip along Vila Vella: level ground, steps, terrace
// the long flight: along the houses, from the southern corner to the west; a: metres down the flight, o: metres from the wall over the street
const DOWN = norm(-0.861, 0.508), IN = [DOWN[1] * -1, DOWN[0]], O0 = 0.35, O1 = 4.6, ao = (x, z) => [dot([x - A[0], z - A[1]], DOWN), dot([x - A[0], z - A[1]], IN)], ap = (a, o) => [A[0] + DOWN[0] * a + IN[0] * o, A[1] + DOWN[1] * a + IN[1] * o];
const plane = (u, v) => 12.45 - 0.04 * u - 0.035 * v;

const WALL = Math.hypot(B[0] - A[0], B[1] - A[1]);
let state = null;
// no trees, lamps or parked cars on the stairs, at their foot and in front of the steps
export const reserved = (x, z) => { const [a, o] = ao(x, z), [u, v] = uv(x, z); return (a > -1 && a < 20 && o > -2.5 && o < 5.5) || (u > 7 && u < LEN && v > -4.5 && v < 5); };
// Called before the city is built: the heights of the square become its own, the ground and the paving of the old slope go away
export function levelSquare(terrain, city) {
  const grid = terrain.height.bind(terrain), street = Array.from({ length: 23 }, (_, i) => { const [x, z] = at(i, -0.6); return grid(x, z); });
  const top = plane(...uv(...A)), low = 4.95, n = Math.round((top - low) / RISE), half = n >> 1, LAND = 1.3, long = n * TREAD + LAND;
  const streetAt = (u) => { const i = Math.max(0, Math.min(21, Math.floor(u))), f = Math.max(0, Math.min(1, u - i)); return street[i] + (street[i + 1] - street[i]) * f + 0.06; };
  const flightAt = (a) => { const a1 = half * TREAD, t = a <= a1 ? a / TREAD : a <= a1 + LAND ? half : (a - LAND) / TREAD; return top - Math.min(n, Math.max(0, t)) * (top - low) / n; };
  const few = (u) => Math.max(1, Math.round((streetAt(u) - plane(u, 2.5)) / RISE));
  const height = (x, z) => {
    if (x < 545 || x > 585 || z < -58 || z > 0) return null;
    const [a, o] = ao(x, z); if (a > 0 && a <= long && o > 0 && o < O1 + 0.3 && !inRing(RING, x, z)) return flightAt(a);
    // the pavement of the lower street ends at the foot of the wall
    if (!inRing(RING, x, z) || (x - A[0]) * (B[1] - A[1]) - (z - A[1]) * (B[0] - A[0]) < 0.4 * WALL) return null; const [u, v] = uv(x, z), p = plane(u, v); if (v >= BAND) return p; const y = streetAt(u);
    if (u < STEPS_U) { const t = v / BAND; return y + (p - y) * t * t * (3 - 2 * t); }
    if (u < TERRACE_U) { const k = few((STEPS_U + TERRACE_U) / 2), t = Math.max(0, Math.min(1, (v - 0.9) / (k * TREAD))); return y + (plane(u, 0.9 + k * TREAD) - y) * t; }
    return v < 2.7 ? y : p;
  };
  // the old slope is pushed down, out of sight: under the platform, behind the wall and under the stairs
  for (let j = 0; j < terrain.rows; j++) for (let i = 0; i < terrain.cols; i++) {
    const x = terrain.x0 + i * terrain.dx, z = terrain.z0 + j * terrain.dz; if (x < 540 || x > 590 || z < -60 || z > 5) continue; const [u, v] = uv(x, z), [a, o] = ao(x, z), h = terrain.at(i, j);
    if (a > -24 && a < long + 4 && o > -3.5 && o < (a > 0 ? 7 : 4)) terrain.set(i, j, Math.min(h, low)); else if (inRing(RING, x, z) && v > BAND) terrain.set(i, j, Math.min(h, plane(u, v) - 0.5));
  }
  terrain.raw = Object.assign(Object.create(Object.getPrototypeOf(terrain)), terrain);   // the ground mesh keeps to the grid
  terrain.height = (x, z) => height(x, z) ?? grid(x, z);
  for (const p of city.plazas) if (p.n === 'Plaça de Santa Maria') p.own = true; for (const r of city.roads) if (r.n === 'Plaça de Santa Maria') r.own = true;
  state = { top, low, n, half, LAND, long, streetAt, flightAt, few };
}

const PAVE = col('#fff0da', 1.3), STEP = col('#ffeed6', 1.45), EDGE = col('#f0dcc0', 1.2), ROUGH = col('#c9b193', 0.95), COPE = col('#f3e2c8', 1.05), IRON = col('#24282a');
export function buildSquare({ mats, low }) {
  const { top, n, half, LAND, long, streetAt, flightAt, few, low: foot } = state, k = new Kit(false), walk = new Kit(false), UP = [0, 1, 0], up4 = [UP, UP, UP, UP];
  const flat = (K, pts, c, lift = 0.04) => { const p = pts.map(([x, z, y]) => [x, y + lift, z]), q = pts.length === 3 ? [p[0], p[1], p[2], p[2]] : p; K.quad('paving', q, up4, q.flatMap(([x, , z]) => { const [u, v] = uv(x, z); return [u / 2.4, v / 2.4]; }), c); };
  // ---- the platform: the even part, then the strip along the street
  const cross = (p, q) => { const a = uv(...p), b = uv(...q), t = (BAND - a[1]) / (b[1] - a[1]); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }, ring = [cross(N, B), B, A, C, D, cross(D, W)];
  for (const f of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) flat(k, f.map((i) => [...ring[i], plane(...uv(...ring[i]))]), PAVE);
  const smooth = (u, v) => { const t = v / BAND, y = streetAt(u), p = plane(u, v); return y + (p - y) * t * t * (3 - 2 * t); }, P = (u, v, y) => [...at(u, v), y];
  for (let u = -0.1; u < STEPS_U - 0.01; u += (STEPS_U + 0.1) / 6) for (let v = 0; v < BAND; v++) { const w = u + (STEPS_U + 0.1) / 6; flat(k, [P(u, v, smooth(u, v)), P(w, v, smooth(w, v)), P(w, v + 1, smooth(w, v + 1)), P(u, v + 1, smooth(u, v + 1))], PAVE); }
  // ---- a flight: treads (walkable) and risers with a paler nosing. at2(a, s): a down the flight, s across; tops(i): height of tread i at both sides
  const flight = (at2, dir, m, s0, s1, tops, c0) => {
    let a = c0; for (let i = 1; i <= m; i++) {
      const y0 = tops(i - 1), y1 = tops(i), d = i === half && m === n ? TREAD + LAND : TREAD, q = [at2(a, s0), at2(a, s1), at2(a + d, s1), at2(a + d, s0)], N3 = [dir[0], 0, dir[1]];
      k.quad('stone', [[q[0][0], y1[0], q[0][1]], [q[1][0], y1[1], q[1][1]], [q[1][0], y0[1], q[1][1]], [q[0][0], y0[0], q[0][1]]], [N3, N3, N3, N3], [0, 0, (s1 - s0) / 2.6, 0, (s1 - s0) / 2.6, 0.07, 0, 0.07], EDGE);
      walk.quad('stone', q.map(([x, z], e) => [x, y1[e === 0 || e === 3 ? 0 : 1], z]), up4, [0, a / 2.6, (s1 - s0) / 2.6, a / 2.6, (s1 - s0) / 2.6, (a + d) / 2.6, 0, (a + d) / 2.6], STEP); a += d;
    }
  };
  flight(ap, DOWN, n, O0, O1 + 0.3, (i) => { const y = top + 0.04 - i * (top - foot) / n; return [y, y]; }, 0);
  const m = few((STEPS_U + TERRACE_U) / 2), v0 = 0.9, vEnd = v0 + m * TREAD, tops = (i) => [STEPS_U, TERRACE_U].map((u) => { const y = streetAt(u); return y + 0.04 + (plane(u, vEnd) - y) * i / m; });
  flat(k, [P(STEPS_U, 0, streetAt(STEPS_U)), P(TERRACE_U, 0, streetAt(TERRACE_U)), P(TERRACE_U, v0, streetAt(TERRACE_U)), P(STEPS_U, v0, streetAt(STEPS_U))], PAVE);
  flight((a, s) => at(s, a), S, m, STEPS_U, TERRACE_U, tops, v0); flat(k, [P(STEPS_U, vEnd, plane(STEPS_U, vEnd)), P(TERRACE_U, vEnd, plane(TERRACE_U, vEnd)), P(TERRACE_U, BAND, plane(TERRACE_U, BAND)), P(STEPS_U, BAND, plane(STEPS_U, BAND))], PAVE);
  // ---- the terrace beside the church: a wall with a railing
  const R = LEN + 0.1; flat(k, [P(TERRACE_U, 0, streetAt(TERRACE_U)), P(R, 0, streetAt(R)), P(R, 2.7, streetAt(R)), P(TERRACE_U, 2.7, streetAt(TERRACE_U))], PAVE); flat(k, [P(TERRACE_U, 2.7, plane(TERRACE_U, 2.7)), P(R, 2.7, plane(R, 2.7)), P(R, BAND, plane(R, BAND)), P(TERRACE_U, BAND, plane(TERRACE_U, BAND))], PAVE);
  const bar = (p, q, w, c = IRON) => {   // a thin square bar between two points
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), t = Math.abs(d[1]) > l * 0.9 ? [1, 0, 0] : norm(-d[2], d[0]), a = t.length === 3 ? t : [t[0], 0, t[1]], b = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]].map((v) => v / l), h = w / 2;
    for (const [n1, n2] of [[a, b], [b, a.map((v) => -v)], [a.map((v) => -v), b.map((v) => -v)], [b.map((v) => -v), a]]) { const c0 = (o, s) => o.map((v, i) => v + n1[i] * h + n2[i] * h * s); k.quad('metal', [c0(p, 1), c0(p, -1), c0(q, -1), c0(q, 1)], [n1, n1, n1, n1], [0, 0, 1, 0, 1, 1, 0, 1], c); k.quad('metal', [c0(q, 1), c0(q, -1), c0(p, -1), c0(p, 1)], [n1, n1, n1, n1], [0, 0, 1, 0, 1, 1, 0, 1], c); }
  };
  const handrail = (pts, posts, h = 0.95) => { pts.forEach((p, i) => { if (i) for (const y of [h, h * 0.52]) bar([pts[i - 1][0], pts[i - 1][2] + y, pts[i - 1][1]], [p[0], p[2] + y, p[1]], y === h ? 0.055 : 0.03); }); for (const p of posts) bar([p[0], p[2] - 0.05, p[1]], [p[0], p[2] + h, p[1]], 0.045); };
  const face = (p0, p1, y0a, y0b, y1a, y1b, c) => { const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), nn = [-(p1[1] - p0[1]) / l, 0, (p1[0] - p0[0]) / l]; k.quad('stone', [[p0[0], y0a, p0[1]], [p1[0], y0b, p1[1]], [p1[0], y1b, p1[1]], [p0[0], y1a, p0[1]]], [nn, nn, nn, nn], [0, y0a / 2.6, l / 2.6, y0b / 2.6, l / 2.6, y1b / 2.6, 0, y1a / 2.6], c); };
  face(at(R, 2.7), at(TERRACE_U, 2.7), 10.5, 10.5, streetAt(R) + 0.04, streetAt(TERRACE_U) + 0.04, COPE); face(at(TERRACE_U, 2.7), at(TERRACE_U, 0), 10.5, 10.5, streetAt(TERRACE_U) + 0.04, streetAt(TERRACE_U) + 0.04, COPE); face(at(STEPS_U, 0), at(STEPS_U, BAND), 10.5, 10.5, smooth(STEPS_U, 0) + 0.04, smooth(STEPS_U, BAND) + 0.04, COPE);
  for (const [i0, i1] of [[at(R, 2.7), at(TERRACE_U, 2.7)]]) { const l = Math.hypot(i1[0] - i0[0], i1[1] - i0[1]), q = (t) => [i0[0] + (i1[0] - i0[0]) * t, i0[1] + (i1[1] - i0[1]) * t, streetAt(R + (TERRACE_U - R) * t) + 0.04], c = Math.round(l / 1.1); handrail([q(0), q(1)], Array.from({ length: c + 1 }, (_, i) => q(i / c))); }
  for (const u of [STEPS_U + 0.15, TERRACE_U - 0.12]) { const q = (v) => { const t = Math.max(0, Math.min(1, (v - v0) / (vEnd - v0))), y = streetAt(u); return [...at(u, v), y + (plane(u, vEnd) - y) * t + 0.04]; }; handrail([q(0.5), q(v0), q(vEnd), q(vEnd + 0.4)], [q(0.5), q((v0 + vEnd) / 2), q(vEnd + 0.4)]); }
  // ---- the wall over Carrer de Jorge Juan: rough stone, a coping, stone posts with iron railings between them
  const F = new Wall(k, { a: A, b: B }, 0), yB = plane(...uv(...B)), hAt = (u) => top + (yB - top) * u / F.L, posts = 6;
  face(A, B, foot - 1.2, foot - 1.2, top - 0.1, yB - 0.1, ROUGH); F.profile('stone', 0, F.L, [[0, foot - 1.2], [0.14, foot - 1.2], [0.14, foot + 0.55], [0, foot + 0.65]], ROUGH);
  for (let i = 0; i < posts; i++) { const u0 = F.L * i / posts, u1 = F.L * (i + 1) / posts, y = hAt((u0 + u1) / 2); F.box('stone', u0, u1, y - 0.14, y + 0.12, -0.3, 0.1, COPE); F.box('stone', u0 + (i ? -0.24 : 0), u0 + 0.24, y, y + 1.12, -0.3, 0.08, COPE); F.box('stone', u0 + (i ? -0.3 : 0), u0 + 0.3, y + 1.12, y + 1.24, -0.35, 0.13, COPE); F.rail(u0 + 0.24, u1 - 0.24, y + 0.12, -0.1, 0.92, IRON, false); }
  { const y = hAt(F.L); F.box('stone', F.L - 0.4, F.L, y, y + 1.12, -0.3, 0.08, COPE); }
  // ---- the parapet of the long flight, stepping down with it, and its iron handrail; another one along the houses
  const cuts = [0, half * TREAD, half * TREAD + LAND, long];
  for (let i = 1; i < cuts.length; i++) {
    const [a0, a1] = [cuts[i - 1], cuts[i]], y0 = flightAt(a0) + 0.42, y1 = flightAt(a1) + 0.42; face(ap(a1, 0), ap(a0, 0), foot - 1.2, foot - 1.2, y1, y0, ROUGH); face(ap(a0, O0), ap(a1, O0), foot - 1.2, foot - 1.2, y0, y1, COPE);
    const q = [[a0, -0.06, y0], [a1, -0.06, y1], [a1, O0 + 0.05, y1], [a0, O0 + 0.05, y0]].map(([a, o, y]) => { const [x, z] = ap(a, o); return [x, y, z]; }); k.quad('stone', q.map(([x, y, z]) => [x, y + 0.01, z]), up4, [0, 0, 1, 0, 1, 0.2, 0, 0.2], COPE); k.quad('stone', [q[1], q[0], q[3], q[2]].map(([x, y, z]) => [x, y + 0.01, z]), up4, [0, 0, 1, 0, 1, 0.2, 0, 0.2], COPE);
  }
  face(ap(long, O0), ap(long, 0), foot - 1.2, foot - 1.2, flightAt(long) + 0.42, flightAt(long) + 0.42, COPE);
  for (const [o, lift, h] of [[O0 / 2, 0.42, 0.6], [O1 - 0.1, 0.03, 0.95]]) { const q = (a) => [...ap(a, o), flightAt(a) + lift], ps = []; for (let a = 0.15; a < long; a += 1.35) ps.push(q(a)); handrail(cuts.map(q), ps, h); }

  const group = new THREE.Group(); group.name = 'real square'; const g = k.build(mats, 'real square Santa Maria'); group.add(g);
  const steps = walk.build(mats, 'real steps Santa Maria'), walkable = steps.children.slice(); for (const w of walkable) group.add(w);
  for (const o of [...g.children, ...walkable]) { o.castShadow = /stone|metal/.test(o.name) && !low; if (/stone$/.test(o.name)) o.castShadow = true; }
  // what stops the tuk-tuk (a man walks over these lines)
  const flatRing = (l) => l.flatMap((p) => p), fences = [{ p: flatRing([B, A, C]), closed: false }, { p: flatRing([ap(0, 0), ap(long, 0), ap(long, O1 + 0.3)]), closed: false }, { p: flatRing([at(STEPS_U, -0.1), at(R, -0.1), at(R, Math.max(vEnd, 2.8)), at(STEPS_U, Math.max(vEnd, 2.8))]), closed: true }];
  group.updateMatrixWorld(true); return { group, walkable, fences };
}
