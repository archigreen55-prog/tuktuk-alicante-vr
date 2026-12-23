// The way up to the Castillo de Santa Bárbara on foot: the lines of the paths, their heights and what stops a walker. No three.js: tools/test-castle-walk.mjs
// runs it in Node; castleWalk.js draws it. Lines: OpenStreetMap (ODbL), ways 1110722524, 33177515, 123245951, 28769825, 123245935, 824569844, 28769826,
// 643948264, 454062362, 375662996, 517658704, 28769865. The 5 m height grid has no paths in it: each one gets a smooth profile of its own, cut into the hill.
import { levelHouses } from './castleData.js';
const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]);

// kind: ramp (washed concrete with stone bands), steps, gravel, dirt, cobble. w: half the width, m. up: the wall on the uphill side: +1 right, -1 left as one
// climbs; h: at least so high above the path. from / to: the ends that take the height of a path built before.
const LINES = [
  { id: 'alto', kind: 'ramp', w: 1.95, up: 1, h: 0.9, cut: 0.5, pts: [[526.2, -131.9], [516.4, -145.3], [590.6, -159.5], [594.4, -161.5], [595.5, -165], [594.8, -167.3], [587.4, -171.2], [584.9, -172], [520.8, -190.6], [488, -208.9], [456.2, -229.5], [414.2, -295], [401.6, -314.6], [392.9, -326.2]] },
  { id: 'castle', kind: 'ramp', w: 1.95, up: -1, h: 1.4, cut: 0.6, from: 'alto', pts: [[392.9, -326.2], [405, -326.6], [433.2, -325.2], [444.2, -323.9], [448.3, -321.4], [456.2, -313.5], [494.4, -273.6]] },
  { id: 'upper', kind: 'ramp', w: 1.95, up: 1, h: 3.4, cut: 0.7, from: 'castle', pts: [[494.4, -273.6], [493.5, -281], [477.3, -335.3], [470.1, -362.9]] },
  { id: 'steps', kind: 'steps', w: 1.5, up: 1, h: 0.5, cut: 0.2, from: 'upper', pts: [[470.1, -362.9], [489.9, -370.8], [496.4, -372.4], [517.1, -374.1], [523, -375.5], [525.6, -376.3]] },
  { id: 'albacar', kind: 'gravel', w: 1.6, cut: 0.1, from: 'steps', pts: [[525.6, -376.3], [530.7, -378.6], [534.2, -381.1], [534.8, -385.1], [535.4, -391.4], [537.3, -395.4], [541.6, -401.6], [558.3, -406.1], [571.6, -407], [579.2, -410.2], [585, -414.2], [591.9, -413.6], [597.3, -406.6], [604.4, -399.2], [615.2, -397.3], [637.2, -395.8], [653.1, -401.8], [662.5, -407.4]] },
  { id: 'bajo', kind: 'dirt', w: 1.3, cut: 0.25, from: 'alto', to: 'alto', pts: [[516.4, -145.3], [496.9, -153.4], [409.6, -239.1], [397.5, -268], [402, -281], [406.9, -290.1], [414.2, -295]] },
  { id: 'mirador', kind: 'dirt', w: 1.1, cut: 0.25, from: 'castle', pts: [[494.4, -273.6], [498, -266], [513.4, -254.1], [525.6, -244.1], [538.3, -234.9], [547, -229.5]] },
  { id: 'gate', kind: 'cobble', w: 1.9, cut: 0.05, pts: [[723.5, -437.5], [728.5, -417.8], [702.2, -391.6], [679, -376.7]] },
  { id: 'stairs', kind: 'steps', w: 1.6, cut: 0.3, from: 'gate', pts: [[679, -376.7], [658.1, -364.8], [642.6, -357.2], [632.1, -352.2]] },
  { id: 'macho', soft: 7, kind: 'cobble', w: 1.8, cut: 0.2, from: 'stairs', pts: [[632.1, -352.2], [628, -347.7], [619.4, -341.8], [610.7, -336.5], [603.9, -329.6], [599, -329.8], [591, -335.6], [587.6, -336.6], [585.4, -334.6], [587, -327], [588.9, -320], [586, -315.8], [577, -315], [566, -315.6]] },
];
export const EDGE = 0.45, RISER = 0.165, LAND = 1.3, FLIGHT = 12;   // m: the thickness of a parapet; the steps: a landing after every twelve
const STEP = 2, CELL = 8, BUMP = 6, REACH = 8.5, CAP = 3.7;                                  // m between the stations of a path; the index; how far behind a wall the ground is raised
// gates in the walls: an arch where the path goes through; every other wall a path meets only opens
const ARCHES = ['albacar', 'macho'];
// long houses of the map that are really walls standing on a slope, and two pavilions of the park whose height the map does not know (one floor)
export const WALL_HOUSES = ['way/123245940', 'way/204550904', 'way/1315131249', 'way/264345906'], HALLS = ['way/1349812575', 'way/1352500155'];

const MACHO = 'way/264345906';   // the top of the castle: the map has a house there, in reality it is a flat open terrace on the rock
const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [d, e] = r[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

// stations every two metres; corners are rounded a little so that the edges do not fold
function stations(pts) {
  let p = pts; for (let k = 0; k < 2; k++) { const q = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], f = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]), t = Math.min(0.3, 1.8 / l); return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; }; q.push(f(b, a), f(b, c)); } q.push(p[p.length - 1]); p = q; }
  const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = at[at.length - 1], n = Math.max(2, Math.round(L / STEP)), out = []; let j = 1;
  for (let i = 0; i <= n; i++) { const s = L * i / n; while (j < p.length - 1 && at[j] < s) j++; const t = (s - at[j - 1]) / (at[j] - at[j - 1] || 1); out.push({ s, x: lerp(p[j - 1][0], p[j][0], t), z: lerp(p[j - 1][1], p[j][1], t) }); }
  out.forEach((q, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; q.dx = (b.x - a.x) / l; q.dz = (b.z - a.z) / l; });   // right of the way up: (-dz, dx)
  return { list: out, L };
}

export class CastlePaths {
  constructor(old, summit = null) {   // old(x, z): the hill as the height grid has it
    this.old = old; this.cells = new Map(); this.paths = [];
    for (const D of LINES) {
      const { list, L } = stations(D.pts), P = { ...D, list, L, n: list.length - 1 }; P.up = D.up || 0; P.joint = [!!D.from, !!D.to]; P.h = D.h || 0;
      const raw = list.map((q) => old(q.x, q.z)), sig = D.soft || 4;
      list.forEach((q, i) => { let a = 0, w = 0; for (let k = -14; k <= 14; k++) { const j = clamp(i + k, 0, P.n), g = Math.exp(-k * k / (2 * sig * sig)); a += raw[j] * g; w += g; } q.y = a / w - D.cut; });
      const pin = (i, id) => { const q = list[i], v = id ? this.on(q.x, q.z).y : D.id === 'macho' && i ? summit ?? raw[i] : raw[i], d = v - q.y; for (const r of list) r.y += d * (1 - smooth(Math.abs(r.s - q.s) / Math.min(24, L * 0.45))); };
      pin(0, D.from); pin(P.n, D.to);
      if (D.kind === 'steps') { const y0 = list[0].y, rise = list[P.n].y - y0; P.steps = Math.max(1, Math.round(rise / RISER)); P.y0 = y0; P.rise = rise / P.steps; const lands = Math.ceil(P.steps / FLIGHT) - 1; P.tread = (L - lands * LAND) / P.steps; for (const q of list) q.y = y0 + (this.stair(P, q.s) + 0.5) * P.rise; list[0].y = y0; list[P.n].y = y0 + rise; }
      this.paths.push(P); this.index(P);
    }
    const ends = (P) => [P.list[0], P.list[P.n]]; for (const P of this.paths) for (const Q of this.paths) if (P !== Q) ends(P).forEach((a, i) => { if (ends(Q).some((b) => Math.hypot(a.x - b.x, a.z - b.z) < 0.5)) P.joint[i] = true; });
    for (const P of this.paths) for (const q of P.list) { q.edge = [-1, 1].map((sd) => { const o = (P.w + EDGE) * sd; return old(q.x - q.dz * o, q.z + q.dx * o); }); }
  }
  // how many steps are below the place s metres up a flight
  stair(P, s) { const block = FLIGHT * P.tread + LAND, k = Math.floor(s / block); return clamp(k * FLIGHT + Math.min(FLIGHT, Math.floor((s - k * block) / P.tread + 1e-6) + 1), 0, P.steps); }
  index(P) { for (let i = 0; i < P.n; i++) { const a = P.list[i], b = P.list[i + 1], r = 11; for (let u = Math.floor((Math.min(a.x, b.x) - r) / CELL); u <= Math.floor((Math.max(a.x, b.x) + r) / CELL); u++) for (let v = Math.floor((Math.min(a.z, b.z) - r) / CELL); v <= Math.floor((Math.max(a.z, b.z) + r) / CELL); v++) { const k = u * 4096 + v; let c = this.cells.get(k); if (!c) this.cells.set(k, (c = [])); c.push([P, i]); } } }
  // the nearest place on each path about: [{ P, s, d (to the axis), side (+1 right), y, off (past its end) }]
  near(x, z) {
    const c = this.cells.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)); if (!c) return []; const best = new Map();
    for (const [P, i] of c) { const a = P.list[i], b = P.list[i + 1], ex = b.x - a.x, ez = b.z - a.z, l2 = ex * ex + ez * ez, t0 = ((x - a.x) * ex + (z - a.z) * ez) / l2, t = clamp(t0, 0, 1), d = Math.hypot(x - a.x - ex * t, z - a.z - ez * t), o = best.get(P); if (o && o.d <= d) continue; best.set(P, { P, i, t, d, s: a.s + (b.s - a.s) * t, y: a.y + (b.y - a.y) * t, cap: (i === 0 && t0 < 0) || (i === P.n - 1 && t0 > 1), side: ex * (z - a.z) - ez * (x - a.x) >= 0 ? 1 : -1, off: (!P.joint[0] && i === 0 && t0 < -0.02) || (!P.joint[1] && i === P.n - 1 && t0 > 1.02) }); }
    return [...best.values()];
  }
  level(q) { return q.P.kind === 'steps' ? q.P.y0 + this.stair(q.P, q.s) * q.P.rise : q.y; }
  // the path underfoot, or null
  on(x, z, pad = EDGE) { let b = null; for (const q of this.near(x, z)) if (!q.off && q.d <= q.P.w + pad && (!b || q.d - q.P.w < b.d - b.P.w)) b = q; return b; }
  wallTop(P, s) { return P.h * smooth(Math.min(s, P.L - s) / 7); }
  // the ground beside the paths: the old hill, raised behind the walls and cut back where a wall would stand too high
  beside(x, z, list = this.near(x, z)) {
    const o = this.old(x, z); let up = 0;
    for (const q of list) { if (q.off) continue; const t = q.d - q.P.w - EDGE; if (t > REACH) continue; const l = this.lift(q.P, q.i, q.t, q.side), far = l > 0 ? BUMP : REACH, v = l * (1 - smooth(t / far)) * (t < 0 ? 0.5 + 0.5 * smooth(q.d / (q.P.w + EDGE)) : 1); if (Math.abs(v) > Math.abs(up)) up = v; }
    return o + up;
  }
  // how much the ground at the edge of a path is raised or cut
  lift(P, i, t, side) { const a = P.list[i], b = P.list[i + 1], k = side > 0 ? 1 : 0, y = lerp(a.y, b.y, t), e = lerp(a.edge[k], b.edge[k], t), least = side === P.up ? y + this.wallTop(P, lerp(a.s, b.s, t)) : -1e9; return clamp(e, least, y + CAP) - e; }
  // under a foot; null: nothing of ours is near
  height(x, z) { if (x < 375 || x > 745 || z < -455 || z > -118) return null; const l = this.near(x, z); if (!l.length) return null; const q = this.on(x, z); return q ? this.level(q) : this.beside(x, z, l); }
  // outside the edge of the nearest path, m (negative: on it)
  clear(x, z, l = this.near(x, z)) { let b = 99; for (const q of l) b = Math.min(b, q.d - q.P.w - EDGE); return b; }

  // the rim of a joint: pieces of the circle round the end of a path that no path runs through; [{ a, b, n (outwards), y, tops, top, ground }]
  rim(P, e) {
    const q = P.list[e ? P.n : 0], r = P.w + EDGE, N = 28, out = []; for (let j = 0; j < N; j++) {
      const at = (k, o = r) => [q.x + Math.cos(k / N * 6.2832) * o, q.z + Math.sin(k / N * 6.2832) * o], m = at(j + 0.5, r - 0.1); if (this.near(...m).some((n) => !n.cap && n.d < n.P.w + EDGE + 0.05)) continue;
      const g = this.beside(...at(j + 0.5, r + 0.05)), tops = [j, j + 1].map((k) => Math.max(q.y + 0.55, this.beside(...at(k, r + 0.05)) + 0.18)); out.push({ a: at(j), b: at(j + 1), a1: at(j, r - 0.4), b1: at(j + 1, r - 0.4), n: [Math.cos((j + 0.5) / N * 6.2832), Math.sin((j + 0.5) / N * 6.2832)], y: q.y, ground: g, tops, top: Math.max(...tops) });
    } return out;
  }

  // The sides of a path, station by station: y of the way, of the ground outside and of the top of the wall between them; null where another path joins
  sides(P, sd) {
    const low = { ramp: 0.55, steps: 0.8, gravel: 0.12, dirt: 0.3, cobble: 0.6 }[P.kind];
    return P.list.map((q) => {
      const at = (o) => [q.x - q.dz * o * sd, q.z + q.dx * o * sd], out = P.w + EDGE, [x, z] = at(out + 0.03), [mx, mz] = at(P.w + 0.2);
      for (const n of this.near(mx, mz)) if (n.P !== P && n.d < n.P.w + 0.35 && !(n.off && n.d > 0.6)) return null;
      const m = this.near(mx, mz).find((n) => n.P === P); if (m && Math.abs(m.s - q.s) > 5 && m.d < P.w - 0.1) return null;   // the inner side of a hairpin
      const ground = this.beside(x, z), flat = P.kind === 'gravel' || (P.kind === 'dirt' && ground > q.y - 0.05); return { in: at(P.w), out: at(out), mid: at(P.w + 0.22), y: q.y, ground, top: Math.max(q.y + (flat ? 0.12 : low), ground + 0.18), s: q.s };
    });
  }
}

// Before the city is built: the heights, the walls (opened where a path goes through, own: drawn by castleWalk.js) and the solid parapets
export function prepareCastle(terrain, city) {
  const old = terrain.height.bind(terrain), gates = [], house = city.buildings.find((b) => b.id === MACHO), ring = house && pairs(house.p); let terrace = null;
  if (ring) { let y = 0; for (let x = 530; x < 582; x += 2) for (let z = -360; z < -262; z += 2) if (inRing(ring, x, z)) y = Math.max(y, old(x, z) + 0.05); terrace = { ring, y }; }
  const C = new CastlePaths(old, terrace && terrace.y);
  terrain.height = (x, z) => (terrace && x > 530 && x < 581 && z > -360 && z < -263 && inRing(ring, x, z) ? terrace.y : C.height(x, z) ?? old(x, z));
  // walls of the castle and of the hill
  const out = [];
  for (const w of city.walls || []) {
    let p = pairs(w.p); const mine = w.h >= 2.5 && p.some(([x, z]) => x > 225 && x < 850 && z > -470 && z < -150) && !(w.h < 3 && p[0][0] > 800);
    if (Math.abs(p[0][0] - 396.3) < 0.1 && w.h < 3) continue;   // the wall of the first ramp: it is rebuilt with it
    if (!mine) { out.push(w); continue; }
    if (w.closed) p = [...p, p[0]];
    let run = [p[0]]; const ring = w.closed || Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.3; const parts = [], done = () => { if (run.length > 1) parts.push(run); };
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; let open = false, g0 = null;
      const at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], n = Math.max(1, Math.ceil(l / 0.2));
      for (let k = 0; k <= n; k++) { const q = at(k / n), hit = C.on(...q, 0.3); if (hit && !open) { open = true; g0 = q; run.push(q); done(); run = []; gates.push({ a: q, b: q, path: hit.P.id, s: hit.s, h: w.h }); } else if (hit) gates[gates.length - 1].b = q; else if (open) { open = false; run = [q]; } }
      if (!open) run.push(b);
    }
    done(); for (const r of parts) out.push({ p: r.flat(), h: w.h, closed: 0, own: true, ring: ring && parts.length === 1 });
  }
  const walls = out.filter((w) => w.own);
  const solid = (a, b, h) => out.push({ p: [...a, ...b], h, closed: 0, own: true, solid: true });
  for (const P of C.paths) for (const e of [0, 1]) if (P.joint[e]) for (const w of C.rim(P, e)) solid(w.a1, w.b1, Math.max(0.52, w.top - w.y));
  for (const P of C.paths) for (const sd of [-1, 1]) { const S = C.sides(P, sd); for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i]; if (a && b && Math.min(a.top - a.y, b.top - b.y) > 0.54) solid(a.mid, b.mid, Math.max(0.52, Math.min(a.top - a.y, b.top - b.y))); } }
  // one arch for the walls that a path crosses within a few metres
  const arches = []; for (const id of ARCHES) {
    const g = gates.filter((q) => q.path === id && Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]) > 2.5).sort((a, b) => a.s - b.s)[0]; if (!g) continue;
    const l = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]), u = [(g.b[0] - g.a[0]) / l, (g.b[1] - g.a[1]) / l], m = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2], q = C.on(...m, 1) || { y: old(...m) }, at = (o) => [m[0] + u[0] * o, m[1] + u[1] * o];
    arches.push({ a: at(-l / 2 - 0.6), b: at(l / 2 + 0.6), y: q.y, id }); for (const t of [-1, 1]) solid(at(t * (l / 2 + 0.6)), at(t * 1.25), 5);
  }
  // the parapet of the terrace, open where the path comes in
  if (terrace) { terrace.edge = []; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let k = 0; k < n; k++) { const p = [lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)], q = [lerp(a[0], b[0], (k + 1) / n), lerp(a[1], b[1], (k + 1) / n)], open = [p, q, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]].some((v) => C.on(...v, 0.2)); terrace.edge.push({ a: p, b: q, open }); if (!open) solid(p, q, 1.05); } }); }
  city.walls = out;
  for (const b of city.buildings) { if (WALL_HOUSES.includes(b.id)) b.h = 0.1; if (HALLS.includes(b.id)) b.h = Math.max(...pairs(b.p).map((q) => old(...q))) + 3.6 - b.y; }
  levelHouses(city, terrain.height);
  // the lawn of the map is dry scrub in reality
  for (const p of city.parks) if (pairs(p).some(([x, z]) => x > 440 && x < 600 && z > -300 && z < -140)) p.own = true;
  city.footways = C.paths.map((P) => ({ p: P.list.flatMap((q) => [q.x, q.z]), w: P.w * 2 }));
  // the ground mesh is left out here (footprint.js): castleWalk.js draws a finer one
  city.cuts = C.paths.flatMap((P) => P.list.slice(1).map((b, i) => { const a = P.list[i], deep = [-1, 1].some((sd) => C.lift(P, i, 0.5, sd) < -0.15); (P.deep ||= [])[i] = deep; return { p: [a.x, a.z, b.x, b.z], w: (P.w + EDGE + (deep ? REACH - 1 : 1.6)) * 2 }; }));
  return { C, walls, arches, gates, terrace };
}
