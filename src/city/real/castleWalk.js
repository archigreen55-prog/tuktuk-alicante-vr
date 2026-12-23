// The way up to the Castillo de Santa Bárbara, drawn: ramps of washed concrete with stone bands, a rubble and an ashlar wall on the uphill side, low stone
// parapets on the other, flights of steps, the arches in the walls, a fine piece of ground beside the paths, the walls of the castle and the scrub of the hill.
// Lines, heights and what stops a walker: castlePath.js. The look after open photos of the ascent (docs/report-castle-walk.md); no photo is used as a texture.
import * as THREE from 'three';
import { rand, pairs } from '../geo.js';
import { groundColor } from '../ground.js';
import { Kit, Wall, col } from './kit.js';
import { EDGE, LAND, FLIGHT } from './castlePath.js';
import { buildHouses } from './castleHouses.js';
import { CASTLE_HOUSES } from './castleData.js';

const CONCRETE = col('#ffffff', 1).setRGB(6.1, 5.2, 4.1), DIRT = col('#ffffff').setRGB(5.2, 4.1, 2.9), GRAVEL = col('#ffffff').setRGB(5.2, 4.7, 3.9), PALE = col('#fff1dc', 1.25), STEP = col('#efe4d2', 1.15), RISE = col('#d3c5ae', 0.95), ASHLAR = col('#d6c4a6', 0.92), RUBBLE = col('#d0bd9c', 0.95), COPE = col('#f6e6cc', 1.18), CASTLE = col('#efcf9f', 1.0), CASTLE_LOW = col('#efcf9f', 0.84), CASTLE_TOP = col('#f3dab2', 1.05), COBBLE = col('#e9dfce', 1.0), IRON = col('#2b2c2c');
const UP = [0, 1, 0], up4 = [UP, UP, UP, UP], CHUNK = 20, AREA = 260, BLOCKS = 1.7;   // stations in one piece; m, the pieces of one mesh; m, one tile of the masonry

export function buildCastleWalk({ C, walls, arches, terrace, city, mats, low, H }) {
  const group = new THREE.Group(); group.name = 'real castle walk'; const fences = [];
  const add = (k, name) => { const g = k.build(mats, name); for (const m of g.children) { m.castShadow = /stone2?$/.test(m.name); } group.add(g); };
  const P3 = ([x, z], y) => [x, y, z];
  const face = (k, mat, a, b, ya0, yb0, ya1, yb1, out, c, u = 0, c2 = c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [out[0], 0, out[1]], m = BLOCKS; k.quad(mat, [P3(a, ya0), P3(b, yb0), P3(b, yb1), P3(a, ya1)], [n, n, n, n], [u / m, ya0 / m, (u + l) / m, yb0 / m, (u + l) / m, yb1 / m, u / m, ya1 / m], c, c2); };
  const areas = new Map(), kit = (x, z) => { const q = Math.floor(x / AREA) + ',' + Math.floor(z / AREA); let k = areas.get(q); if (!k) areas.set(q, (k = new Kit(false))); return k; };
  for (const P of C.paths) for (let c0 = 0; c0 < P.n; c0 += CHUNK) {
    const c1 = Math.min(P.n, c0 + CHUNK), L = P.list, k = kit(L[(c0 + c1) >> 1].x, L[(c0 + c1) >> 1].z);
    // ---- the way itself
    const [mat, tint, tile] = { ramp: ['asphalt', CONCRETE, 1.6], gravel: ['asphalt', GRAVEL, 2.2], dirt: ['asphalt', DIRT, 2.4], cobble: ['paving', COBBLE, 2.4], steps: ['stone', STEP, 2.6] }[P.kind], at = (q, o) => [q.x - q.dz * o, q.z + q.dx * o];
    const strip = (m, a, b, o0, o1, lift, c, t) => k.quad(m, [P3(at(a, o0), a.y + lift), P3(at(a, o1), a.y + lift), P3(at(b, o1), b.y + lift), P3(at(b, o0), b.y + lift)], up4, [o0 / t, a.s / t, o1 / t, a.s / t, o1 / t, b.s / t, o0 / t, b.s / t], c);
    const between = (s) => { const f = Math.max(0, Math.min(P.n - 1e-6, s / P.L * P.n)), i = Math.floor(f), t = f - i, a = L[i], b = L[i + 1], m = (n) => a[n] + (b[n] - a[n]) * t; return { x: m('x'), z: m('z'), y: m('y'), dx: m('dx'), dz: m('dz'), s }; };
    if (P.kind === 'steps') {
      const block = FLIGHT * P.tread + LAND;
      for (let i = 0; i < P.steps; i++) { const s = Math.floor(i / FLIGHT) * block + (i % FLIGHT) * P.tread, e = s + (i % FLIGHT === FLIGHT - 1 && i < P.steps - 1 ? P.tread + LAND : P.tread), a = between(s), b = between(Math.min(P.L, e)), y = P.y0 + (i + 1) * P.rise; if (a.s < L[c0].s || a.s >= L[c1].s) continue; a.y = b.y = y + 0.01; strip(mat, a, b, -P.w, P.w, 0, STEP, tile); face(k, 'stone', at(a, -P.w), at(a, P.w), y - P.rise, y - P.rise, y + 0.01, y + 0.01, [-a.dx, -a.dz], RISE); }
    } else for (let i = c0; i < c1; i++) {
      const a = L[i], b = L[i + 1], kerb = P.kind === 'ramp' ? 0.28 : 0; strip(mat, a, b, -P.w + kerb, P.w - kerb, P.kind === 'dirt' ? 0.012 : P.kind === 'gravel' ? 0.018 : 0.03, tint, tile);
      if (kerb) for (const s of [-1, 1]) strip('stone', a, b, s * P.w, s * (P.w - kerb), 0.035, PALE, 2.6);
    }
    // a joint with another path: a round plate under both
    [0, P.n].forEach((i, e) => { if (!P.joint[e] || P.kind === 'steps' || i < c0 || i > c1 || (i === c0 && c0)) return; const q = L[i], N = 14, p = (a) => [q.x + Math.cos(a) * (P.w + EDGE + 0.05), q.y + (P.kind === 'dirt' ? 0.006 : 0.022), q.z + Math.sin(a) * (P.w + EDGE + 0.05)]; for (let j = 0; j < N; j++) { const a = p(j / N * 6.2832), b = p((j + 1) / N * 6.2832), m = [q.x, q.y + (P.kind === 'dirt' ? 0.006 : 0.022), q.z]; k.quad(mat, [m, a, b, b], up4, [m, a, b, b].flatMap((v) => [v[0] / tile, v[2] / tile]), tint); } });
    [0, P.n].forEach((i, e) => { if (P.joint[e] && i >= c0 && i <= c1 && !(i === c0 && c0)) for (const w of C.rim(P, e)) { const inn = w.n.map((v) => -v), y = Math.min(w.y, w.ground) - 0.6; face(k, 'stone', w.a1, w.b1, w.y - 0.3, w.y - 0.3, ...w.tops, inn, RUBBLE); face(k, 'stone', w.a, w.b, y, y, ...w.tops, w.n, RUBBLE); k.quad('stone', [P3(w.a1, w.tops[0]), P3(w.b1, w.tops[1]), P3(w.b, w.tops[1]), P3(w.a, w.tops[0])], up4, [0, 0, 0.2, 0, 0.2, 0.17, 0, 0.17], COPE); } });
    // a sharp bend in the middle of a path: the same plate, and a face up to the ground round its outer corner
    if (P.kind !== 'steps') for (let i = Math.max(1, c0); i < c1; i++) {
      const q = L[i], a = L[i - 1], b = L[i + 1], u = [q.x - a.x, q.z - a.z], v = [b.x - q.x, b.z - q.z]; if ((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) > 0.8) continue;
      const r = P.w + EDGE + 0.05, N = 24, p = (j, o = r) => [q.x + Math.cos(j / N * 6.2832) * o, q.z + Math.sin(j / N * 6.2832) * o];
      for (let j = 0; j < N; j++) { const e = p(j), f = p(j + 1), y = q.y + 0.018, m = [q.x, y, q.z]; k.quad(mat, [m, P3(e, y), P3(f, y), P3(f, y)], up4, [m, P3(e, y), P3(f, y), P3(f, y)].flatMap((w) => [w[0] / tile, w[2] / tile]), tint);
        if (C.clear(...p(j + 0.5, r + 0.04)) < 0) continue; const g = [e, f].map((w) => C.beside(...w) + 0.04), n = [q.x - e[0], q.z - e[1]].map((w) => w / r); for (const t of [1, -1]) face(k, 'stone', e, f, Math.min(g[0], y) - 0.4, Math.min(g[1], y) - 0.4, Math.max(g[0], y), Math.max(g[1], y), n.map((w) => w * t), RUBBLE); }
    }
    if (P.kind === 'ramp') for (let s = Math.ceil((L[c0].s + 0.5) / 5.2) * 5.2; s < L[c1].s - 0.4; s += 5.2) strip('stone', between(s), between(s + 0.34), -P.w + 0.28, P.w - 0.28, 0.042, PALE, 2.6);
    // ---- its sides: a parapet or a retaining wall, whichever the ground asks for
    for (const sd of [-1, 1]) {
      const S = C.sides(P, sd), big = P.h > 3 && sd === P.up;
      for (let i = c0 + 1; i <= c1; i++) {
        const a = S[i - 1], b = S[i], q = L[i]; if (!a || !b) {
          // no wall here (another path joins): paving out to where the ground begins, and a face down to it
          const g = L[i - 1], w = P.w + EDGE + 0.06, o = at(g, w * sd), u = at(q, w * sd), ga = C.beside(...o), gb = C.beside(...u); if (P.kind !== 'steps') strip(mat, g, q, P.w * sd, w * sd, 0.012, tint, tile);
          if (![o, u, [(o[0] + u[0]) / 2, (o[1] + u[1]) / 2]].some((e) => C.near(...e).some((n) => n.P !== P && !n.cap && n.d < n.P.w + EDGE - 0.02))) for (const v of [-1, 1]) face(k, 'stone', o, u, Math.min(ga, g.y) - 0.3, Math.min(gb, q.y) - 0.3, Math.max(ga, g.y), Math.max(gb, q.y), [q.dz * v, -q.dx * v], RUBBLE);
          const e = a || b; if (e) { const r = [q.dx, q.dz]; face(k, 'stone', e.in, e.out, Math.min(e.y, e.ground) - 0.6, Math.min(e.y, e.ground) - 0.6, e.top, e.top, a ? r : r.map((v) => -v), RUBBLE); } continue; }
        const inn = [q.dz * sd, -q.dx * sd], c = a.top - a.y > 1.1 ? (big ? ASHLAR : RUBBLE) : P.kind === 'ramp' ? COPE : RUBBLE, dark = c.clone().multiplyScalar(0.82), hi = Math.max(a.ground, b.ground);
        face(k, 'stone', a.in, b.in, a.y - 0.4, b.y - 0.4, a.top, b.top, inn, dark, a.s, c);
        k.quad('stone', [P3(a.in, a.top), P3(b.in, b.top), P3(b.out, b.top), P3(a.out, a.top)], up4, [a.s / 2.6, 0, b.s / 2.6, 0, b.s / 2.6, 0.17, a.s / 2.6, 0.17], COPE);
        if (hi < Math.max(a.top, b.top) - 0.05) face(k, 'stone', a.out, b.out, a.ground - 0.6, b.ground - 0.6, a.top, b.top, inn.map((v) => -v), dark, a.s, c);
      }
      for (const [i, e] of [[0, -1], [P.n, 1]]) if (S[i] && i >= c0 && i <= c1) { const q = L[i], w = S[i]; face(k, 'stone', w.in, w.out, Math.min(w.y, w.ground) - 0.6, Math.min(w.y, w.ground) - 0.6, w.top, w.top, [q.dx * e, q.dz * e], RUBBLE); }
    }
  }
  for (const [q, k] of areas) add(k, 'real castle ' + q);

  // ---- the arches: a block of the wall with a round-headed passage
  const kg = new Kit(false);
  for (const A of arches) {
    const D = 0.7, top = 5.6, span = 2.5, W = [new Wall(kg, { a: A.a, b: A.b }, A.y), new Wall(kg, { a: A.b, b: A.a }, A.y)];
    for (const w of W) { const n = w.n; w.o = { a: [w.o.a[0] + n[0] * D, w.o.a[1] + n[1] * D], b: [w.o.b[0] + n[0] * D, w.o.b[1] + n[1] * D] }; const h = { u0: (w.L - span) / 2, u1: (w.L + span) / 2, y0: -1.5, y1: 3.5, rise: span / 2 - 0.01, d: D }; w.holes('stone', 0, w.L, -1.5, top, [h], CASTLE); w.arch('stone', h, 0.55, 0.07, COPE); w.box('stone', 0, w.L, top, top + 0.22, -D, 0.1, CASTLE_TOP); w.side('stone', 0, -1.5, top, -D, 0, -1, CASTLE); w.side('stone', w.L, -1.5, top, -D, 0, 1, CASTLE); }
  }
  // ---- stone bollards at the two ends
  const ends = [[C.paths[0], 0, 1], [C.paths.find((p) => p.id === 'albacar'), 1, -1], [C.paths.find((p) => p.id === 'gate'), 0, 1]];
  for (const [P, e, dir] of ends) { const q = P.list[e ? P.n : 0], o = 0.9 * dir, r = P.w + 0.3; for (const t of [-0.62, 0, 0.62]) kg.revolve('stone', q.x + q.dx * o - q.dz * t * P.w, q.z + q.dz * o + q.dx * t * P.w, q.y, [[0.15, -0.3], [0.15, 0.7], [0.19, 0.74], [0.19, 0.84], [0.1, 0.93], [0.001, 0.95]], 10, PALE); fences.push({ p: [q.x + q.dx * o + q.dz * r, q.z + q.dz * o - q.dx * r, q.x + q.dx * o - q.dz * r, q.z + q.dz * o + q.dx * r], closed: false }); }
  add(kg, 'real castle gates');

  // ---- the walls of the castle and the long wall over the old town
  const kw = new Kit(false);
  for (const w of walls) {
    const pts = []; for (let i = 0; i < w.p.length - 2; i += 2) { const a = [w.p[i], w.p[i + 1]], b = [w.p[i + 2], w.p[i + 3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 7)); for (let j = 0; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } pts.push([w.p[w.p.length - 2], w.p[w.p.length - 1]]);
    const g = pts.map(([x, z]) => C.old(x, z)), top = g.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(g.length - 1, i + 2); j++) { s += g[j]; n++; } return Math.max(g[i] + w.h * 0.8, s / n + w.h); });
    let area = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
    let u = 0; for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.2) continue; const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], half = w.ring ? 0 : 0.45;
      for (const s of w.ring ? [Math.sign(area) || 1] : [-1, 1]) { const e0 = i > 1 && half ? 0.35 : 0, e1 = i < pts.length - 1 && half ? 0.35 : 0, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = ([x, z], e) => [x + n[0] * half * s + d[0] * e, z + n[1] * half * s + d[1] * e], m = [n[0] * s, n[1] * s]; face(kw, 'stone', o(a, -e0), o(b, e1), g[i - 1] - 2.5, g[i] - 2.5, top[i - 1], top[i], m, CASTLE_LOW, u - e0, CASTLE); }
      const o = (p, s) => P3([p[0] + n[0] * s, p[1] + n[1] * s], 0), T = w.ring ? 0.3 : 0.55, q = [o(a, -T), o(b, -T), o(b, T), o(a, T)]; q[0][1] = q[3][1] = top[i - 1] + 0.02; q[1][1] = q[2][1] = top[i] + 0.02; kw.quad('stone', q, up4, [u / 2.6, 0, (u + l) / 2.6, 0, (u + l) / 2.6, 0.4, u / 2.6, 0.4], CASTLE_TOP); u += l;
    }
    if (w.ring && pts.length > 4) for (const f of THREE.ShapeUtils.triangulateShape(pts.slice(0, -1).map(([x, z]) => new THREE.Vector2(x, z)), [])) { const q = [f[0], f[1], f[2], f[2]].map((i) => P3(pts[i], top[i])); kw.quad('stone', q, up4, q.flatMap(([x, , z]) => [x / 2.6, z / 2.6]), CASTLE_TOP); }
  }
  if (terrace) summit(kw, terrace, C, face);
  add(kw, 'real castle walls');
  const kh = new Kit(false); buildHouses(kh, city, H, face); add(kh, 'real castle houses');

  const kf = new Kit(false), roads = city.roads.map((r) => ({ p: pairs(r.p), w: r.w / 2 })).filter((r) => r.p.some(([x, z]) => x > 340 && x < 780 && z > -490 && z < -90)); group.add(...finerGround(C, roads, (a, b, a0, a1, b0, b1, n) => face(kf, 'stone', a, b, a0, b0, a1, b1, n, RUBBLE))); kerbs(kf, C, city, H); add(kf, 'real castle cuts'); group.updateMatrixWorld(true); let tris = 0; group.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = false; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, fences, stats: { tris: Math.round(tris) } };
}

// The top of the castle: a flat pale terrace with a parapet, nine metres of masonry under it and the bare rock below, a tall mast in the middle
const CLIFF = col('#d9b98e', 0.92), CLIFF_LOW = col('#b99a78', 0.8);
function summit(k, { ring, y, edge }, C, face) {
  let area = 0; ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; area += a[0] * b[1] - b[0] * a[1]; }); const w = Math.sign(area) || 1, up = [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]];
  for (const f of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const q = [f[0], f[1], f[2], f[2]].map((i) => [ring[i][0], y + 0.02, ring[i][1]]); k.quad('asphalt', q, up, q.flatMap(([x, , z]) => [x / 2.2, z / 2.2]), GRAVEL); }
  // the foot of the rock stands out from the wall, unevenly; the same at both ends of neighbouring pieces
  const N = edge.length, norm = edge.map(({ a, b }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [w * (b[1] - a[1]) / l, -w * (b[0] - a[0]) / l]; });
  const foot = edge.map(({ a }, i) => { const n = norm[i], m = norm[(i + N - 1) % N], h = [(n[0] + m[0]) / 2, (n[1] + m[1]) / 2], out = (o) => [a[0] + h[0] * o, a[1] + h[1] * o], g = C.old(...out(2.5)), mid = Math.max(g, y - 8.5 - rand(i * 3.7) * 1.5), deep = Math.max(0, mid - g); return { mid, g: g - 1.5, p1: out(deep > 0.5 ? 0.5 + rand(i * 5.1) * Math.min(2.2, deep * 0.4) : 0), p2: out(deep > 0.5 ? 1.2 + rand(i * 9.3) * Math.min(3.2, deep * 0.4) : 0) }; });
  let u = 0; edge.forEach(({ a, b, open }, i) => {
    const f = foot[i], g = foot[(i + 1) % N], n = norm[i], top = open ? y : y + (i % 3 === 2 ? 0.55 : 1.15), half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], inn = (p) => [p[0] - n[0] * 0.5, p[1] - n[1] * 0.5]; face(k, 'stone', a, b, f.mid - 0.4, g.mid - 0.4, top, top, n, CASTLE_LOW, u, CASTLE);
    const slab = (p, q, r, t, y0, y1, y2, y3, c, d) => k.quad('stone', [[p[0], y0, p[1]], [q[0], y1, q[1]], [r[0], y2, r[1]], [t[0], y3, t[1]]], Array(4).fill([n[0] * 0.92, 0.39, n[1] * 0.92]), [u / 7, y0 / 7, (u + 2) / 7, y1 / 7, (u + 2) / 7, y2 / 7, u / 7, y3 / 7], c, d);
    if (f.mid - f.g > 1.8 || g.mid - g.g > 1.8) { const m0 = (f.mid + f.g) / 2, m1 = (g.mid + g.g) / 2; slab(f.p1, g.p1, b, a, m0, m1, g.mid, f.mid, CLIFF, CLIFF); slab(f.p2, g.p2, g.p1, f.p1, f.g, g.g, m1, m0, CLIFF_LOW, CLIFF); }
    if (!open) { face(k, 'stone', inn(a), inn(b), y, y, top, top, n.map((v) => -v), CASTLE_LOW, u, CASTLE); k.quad('stone', [a, b, inn(b), inn(a)].map((p) => [p[0], top, p[1]]), up, [u / 2.6, 0, (u + 2) / 2.6, 0, (u + 2) / 2.6, 0.2, u / 2.6, 0.2], CASTLE_TOP); }
    if (!open && i % 3 === 2) for (const [e, t] of [[a, 1], [b, -1]]) { const q = [(b[0] - a[0]) / 2 * t, (b[1] - a[1]) / 2 * t]; face(k, 'stone', e, inn(e), top, top, y + 1.15, y + 1.15, q, CASTLE_LOW, 0, CASTLE); }   // the cheeks of an embrasure
    u += Math.hypot(b[0] - a[0], b[1] - a[1]);
  });
  k.revolve('iron', 556, -302, y, [[0.5, 0], [0.5, 0.35], [0.14, 0.4], [0.1, 8], [0.05, 17], [0.001, 17.1]], 8, PALE);
}

// the street where the climb begins lies on the slope like a board: a kerb closes the gap along its edges
function kerbs(k, C, city, H) {
  const all = city.roads.map((r) => [pairs(r.p), r.w / 2]), on = (x, z, me) => all.some(([p, w], n) => n !== me && p.some((b, i) => { if (!i) return false; const a = p[i - 1], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t) < w; }));
  city.roads.forEach((r, me) => { const p = pairs(r.p); if (r.k !== 'pedestrian' || !p.some(([x, z]) => Math.hypot(x - 526, z + 132) < 6)) return;
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = Math.max(1, Math.round(l / 1.5)); if (!(l > 0.1)) continue;
      for (const s of [1, -1]) for (let j = 0; j < n; j++) { const at = (t, o) => [a[0] + d[0] * t * l / n - d[1] * o * s, a[1] + d[1] * t * l / n + d[0] * o * s], w = r.w / 2, m = at(j + 0.5, w + 0.1); if (on(...m, me) || C.clear(...m) < 0.1) continue;
        const e = at(j - 0.05, w - 0.12), f = at(j + 1.05, w - 0.12), g = at(j + 1.05, w + 0.14), h = at(j - 0.05, w + 0.14), y0 = H(...at(j, 0)) + 0.13, y1 = H(...at(j + 1, 0)) + 0.13, q = (v, y) => [v[0], y, v[1]], o = [-d[1] * s, 0, d[0] * s];
        k.quad('stone', [q(e, y0), q(f, y1), q(g, y1), q(h, y0)], Array(4).fill([0, 1, 0]), [0, 0, 0.6, 0, 0.6, 0.1, 0, 0.1], COPE); k.quad('stone', [q(h, y0 - 1), q(g, y1 - 1), q(g, y1), q(h, y0)], Array(4).fill(o), [0, 0, 0.6, 0, 0.6, 0.4, 0, 0.4], RUBBLE); } }
  });
}

// The ground beside the paths on a 1.6 m grid, cut exactly along their edges: the 5 m grid of the city cannot follow a path
function finerGround(C, roads, wall) {
  // under a road of the city the ground stays a little lower, or its coarse triangles come through the asphalt
  const segs = roads.flatMap(({ p, w }) => p.slice(1).map((b, i) => [p[i], b, w + 2.4])), under = (x, z) => segs.some(([a, b, w]) => { const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t) < w; });
  const S = 1.6, seen = new Set(), chunks = new Map(), V = new Map(), c = new THREE.Color(), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vertex = (i, j) => { const k = i * 32768 + j; let v = V.get(k); if (!v) { const x = i * S, z = j * S, l = C.near(x, z); let out = 99, side = 0, deep = false; for (const q of l) { const d = q.off ? Math.max(q.d - q.P.w - EDGE, 0.02) : q.d - q.P.w - EDGE; if (d < out) out = d; if (!q.off) { const f = C.lift(q.P, q.i, q.t, q.side); if (Math.abs(f) > 0.05) side = 1; if (f < -0.1) deep = true; } if (q.P.deep.slice(Math.max(0, q.i - 5), q.i + 6).some(Boolean)) deep = true; } const road = l.length > 0 && under(x, z), y = C.beside(x, z, l) - (out > 0.5 && road ? 0.16 : 0), end = deep || road ? 9 : side ? 6 : 3.2; // low: just under the way, for the bed below the paving
      let low = 1e9, any = 1e9; for (const q of l) { const h = (q.P.kind === 'steps' ? Math.min(q.y, C.level(q)) - 0.28 : q.y - 0.07); any = Math.min(any, q.d > q.P.w + 3 ? 1e9 : h); if (!q.off && q.d < q.P.w + EDGE + 0.1) low = Math.min(low, h); } if (low > 1e8) low = any > 1e8 ? y : any;
      V.set(k, (v = { x, z, out, low, end, y: out > end ? y - Math.min(1.2, (out - end) * 0.6) : y })); } return v; };
  const put = (list) => { const [a, b, d] = list, key = Math.floor(a.x / 180) + ',' + Math.floor(a.z / 180); let g = chunks.get(key); if (!g) chunks.set(key, (g = { p: [], n: [], c: [] })); const s = (b.z - a.z) * (d.x - a.x) - (b.x - a.x) * (d.z - a.z) >= 0 ? [a, b, d] : [a, d, b];
    for (const v of s) { const e = 0.8, gx = (C.beside(v.x + e, v.z) - C.beside(v.x - e, v.z)) / (2 * e), gz = (C.beside(v.x, v.z + e) - C.beside(v.x, v.z - e)) / (2 * e), l = Math.hypot(gx, 1, gz); groundColor(c, v.y, Math.hypot(gx, gz)); g.p.push(v.x, v.y, v.z); g.n.push(-gx / l, 1 / l, -gz / l); g.c.push(c.r, c.g, c.b); } };
  const raw = (a, b, d, n) => { const key = Math.floor(a.x / 180) + ',' + Math.floor(a.z / 180); let g = chunks.get(key); if (!g) chunks.set(key, (g = { p: [], n: [], c: [] })); for (const v of [a, b, d]) { groundColor(c, v.y, 0); g.p.push(v.x, v.y, v.z); g.n.push(...n); g.c.push(c.r, c.g, c.b); } };
  // an upright face between two heights along a line, seen from both sides
  const upright = (a, b, a0, a1, b0, b1) => { if (Math.abs(a1 - a0) < 0.004 && Math.abs(b1 - b0) < 0.004) return; const l = Math.hypot(b.x - a.x, b.z - a.z); if (!(l > 1e-3)) return; for (const s of [1, -1]) wall([a.x, a.z], [b.x, b.z], Math.min(a0, a1), Math.max(a0, a1), Math.min(b0, b1), Math.max(b0, b1), [(b.z - a.z) / l * s, (a.x - b.x) / l * s]); };
  // a triangle: outside the paths the ground, inside them a bed under the paving, and a face between the two along the cut. So nothing is left open, whatever the paving and the walls do there
  const cut = (tri) => {
    const o = [], w = [], line = []; for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3]; (a.out >= 0 ? o : w).push(a); if ((a.out >= 0) !== (b.out >= 0)) { const t = a.out / (a.out - b.out), m = (k) => a[k] + (b[k] - a[k]) * t, v = { x: m('x'), y: m('y'), z: m('z'), low: m('low'), out: 0 }; o.push(v); w.push(v); line.push(v); } }
    for (let i = 2; i < o.length; i++) put([o[0], o[i - 1], o[i]]);
    const L = w.map((v) => ({ x: v.x, y: v.low, z: v.z })); for (let i = 2; i < L.length; i++) { const [a, b, d] = [L[0], L[i - 1], L[i]], s = (b.z - a.z) * (d.x - a.x) - (b.x - a.x) * (d.z - a.z) >= 0; raw(a, s ? b : d, s ? d : b, [0, 1, 0]); }
    if (line.length === 2) upright(line[0], line[1], line[0].low - 0.02, line[0].y, line[1].low - 0.02, line[1].y);
  };
  const crowded = (i, j) => C.near((i + 0.5) * S, (j + 0.5) * S).filter((n) => n.d < n.P.w + 2.6).length > 1;
  // the seam between a cell of 0.4 m and one of 1.6 m: the two surfaces do not meet exactly
  const seam = (A, B, fine) => { const N = 16, top = (v) => (v.out >= 0 ? v.y : v.low), mix = (a, b, t) => { const m = (k) => a[k] + (b[k] - a[k]) * t; return { x: m('x'), z: m('z'), y: m('y'), low: m('low'), out: m('out') }; }; let a = null; for (let n = 0; n <= N; n++) { const u = Math.min(3, Math.floor(n / 4)), f = top(mix(fine[u], fine[u + 1], n / 4 - u)), v = mix(A, B, n / N), g = top(v), b = { x: v.x, z: v.z, lo: Math.min(f, g) - 0.03, hi: Math.max(f, g) }; if (a) upright(a, b, a.lo, a.hi, b.lo, b.hi); a = b; } };
  for (const P of C.paths) for (const q of P.list) { const R = Math.ceil(14 / S), ci = Math.round(q.x / S), cj = Math.round(q.z / S); for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) {
    const k = i * 4096 + j; if (seen.has(k)) continue; seen.add(k); const a = vertex(i, j), b = vertex(i + 1, j), d = vertex(i + 1, j + 1), e = vertex(i, j + 1); if (Math.min(a.out - a.end, b.out - b.end, d.out - d.end, e.out - e.end) > 1.2 || Math.max(a.out, b.out, d.out, e.out) > 50) continue;
    // where two paths meet the edge has corners: a grid of 0.4 m there, or the cut leaves holes
    if (!crowded(i, j)) { cut([a, b, d]); cut([a, d, e]); continue; }
    for (let u = 0; u < 4; u++) for (let v = 0; v < 4; v++) { const f = (m, n) => vertex(i + m / 4, j + n / 4), A = f(u, v), D = f(u + 1, v + 1); cut([A, f(u + 1, v), D]); cut([A, D, f(u, v + 1)]); }
    const Q = [0, 1, 2, 3, 4].map((n) => n / 4); if (!crowded(i, j - 1)) seam(a, b, Q.map((n) => vertex(i + n, j))); if (!crowded(i, j + 1)) seam(e, d, Q.map((n) => vertex(i + n, j + 1))); if (!crowded(i - 1, j)) seam(a, e, Q.map((n) => vertex(i, j + n))); if (!crowded(i + 1, j)) seam(b, d, Q.map((n) => vertex(i + 1, j + n))); } }
  return [...chunks].map(([k, g]) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); b.computeBoundingSphere(); const m = new THREE.Mesh(b, mat); m.name = 'ground castle ' + k; m.receiveShadow = true; return m; });
}

// Lamps along the ramps, olives and pines in the park, scrub up to the rock and on the side of the sea. put, H, site: wideProps.js
export const SCRUB = ['#c9d0a8', '#b7c49a', '#d8d2a6', '#a9b78e', '#cfc79c'].map((h) => new THREE.Color(h).multiplyScalar(1.6));
// a pine from afar: a stem and three flat clumps, 66 triangles
export function pineFar() {
  const v = [], n = [], add = (g, x, y, z, sx, sy, sz) => { const q = (g.index ? g.toNonIndexed() : g), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], l = Math.hypot(a[0] / sx, a[1] / sy, a[2] / sz) || 1; v.push(a[0] * sx + x, a[1] * sy + y, a[2] * sz + z); n.push(a[0] / sx / l, a[1] / sy / l, a[2] / sz / l); } };
  const ico = new THREE.IcosahedronGeometry(1, 0); add(new THREE.CylinderGeometry(1, 1, 1, 3, 1, true), 0, 1.6, 0, 0.16, 3.4, 0.16); add(ico, 0.2, 4.6, 0, 2.3, 1.5, 2.1); add(ico, -1.2, 3.8, 0.8, 1.7, 1.1, 1.8); add(ico, 1.1, 3.7, -0.9, 1.8, 1.1, 1.6);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
// a shrub from afar: the upper half of a rough ball, 15 triangles
export function shrubFar() { const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, v = [], n = []; for (let i = 0; i < p.count; i += 3) { const t = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]); if (t.every((a) => a[1] < 0)) continue; for (const a of t) { v.push(a[0] * 0.95, Math.max(-0.1, a[1] * 0.85 + 0.08), a[2] * 0.95); n.push(a[0] * 0.7, 0.75, a[2] * 0.7); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return b; }
export const pineMaterial = () => new THREE.MeshLambertMaterial({ color: 0x4c5a2c });
export const DARK = new THREE.Color('#a9b28a'); export const PINE = ['#dfe8c4', '#c6d6ae', '#f4efca'].map((h) => new THREE.Color(h));
export function plantCastle({ C, walls, city, put, H, site }) {
  const homes = city.buildings.filter((b) => CASTLE_HOUSES.includes(b.id)).map((b) => pairs(b.p)), inHouse = (x, z) => homes.some((r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; });
  for (const P of C.paths) if (P.kind === 'ramp') for (let s = 14; s < P.L - 8; s += 24) { const q = P.list[Math.round(s / P.L * P.n)], sd = -P.up, o = (P.w + EDGE + 0.35) * sd, x = q.x - q.dz * o, z = q.z + q.dx * o; if (C.clear(x, z) > 0.05) put('lamp', x, z, Math.atan2(q.dx * sd, q.dz * sd) + Math.PI, 0.6, H(x, z) - 0.1); }
  // tall shrubs close to the parapets, as in the photos: thick below the way, thinner on top of the wall above it
  for (const P of C.paths) { if (P.kind === 'cobble' || P.id === 'stairs') continue; for (let s = 5; s < P.L - 4; s += 1.5) for (const sd of [-1, 1]) {
    const r = (n) => rand(s * 13.7 + sd * 5 + P.L + n * 3.1), q = P.list[Math.round(s / P.L * P.n)], above = sd === P.up; if (r(1) > (above ? 0.4 : 0.95) * (0.65 + 0.5 * Math.sin(s * 0.13 + sd))) continue; const o = (P.w + EDGE + 1.1 + r(2) * r(3) * 3) * sd, x = q.x - q.dz * o, z = q.z + q.dx * o; if (C.clear(x, z) < 0.7 || !site.wallFree(x, z, 1.5)) continue; put('scrub', x, z, r(4) * 6.28, 1.3 + r(5) * 1.3, H(x, z) - 0.15, SCRUB[Math.floor(r(6) * 5)]); put('scrubFar', x, z, r(4) * 6.28, 1.3 + r(5) * 1.3, H(x, z) - 0.15, SCRUB[Math.floor(r(6) * 5)]);
  } }
  // the pines between the houses of the castle
  for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) { const r = (n) => rand(i * 53 + j * 19 + n * 4.7), x = 600 + (i + r(1)) * 6, z = -350 + (j + r(2)) * 6; if (r(3) > 0.66 + 0.25 * Math.sin(x * 0.07) || C.clear(x, z) < 1.6 || !site.wallFree(x, z, 2.5) || !site.roadFree(x, z, 3) || C.old(x, z) > 158 || inHouse(x, z)) continue; const a = [x, z, r(4) * 6.28, 0.7 + r(5) * 0.5, H(x, z) - 0.3, PINE[Math.floor(r(6) * 3)]]; put('pine', ...a.slice(0, 5), DARK); put('pineFar', ...a); }
  const S = 4.8; for (let i = 0; i < 106; i++) for (let j = 0; j < 72; j++) {
    const r = (n) => rand(i * 131 + j * 17 + n * 7.3), x = 375 + (i + r(1)) * S, z = -470 + (j + r(2)) * S; if (z > -128) continue; const y = H(x, z), slope = Math.hypot(H(x + 2, z) - H(x - 2, z), H(x, z + 2) - H(x, z - 2)) / 4, clear = C.clear(x, z); if (slope > 1.25 || y < 34 || (y > 148 && x > 530 && x < 700) || clear < 0.9 || !site.wallFree(x, z, 2.2) || !site.roadFree(x, z, 2)) continue;
    const park = x < 600 && z > -330 && y < 92; if (r(3) < (park ? 0.11 : 0.025) && clear > 2.4 && slope < 0.7 && !inHouse(x, z)) put('tree', x, z, r(4) * 6.28, 0.45 + r(5) * 0.4); else if (r(3) < (park ? 0.78 : 0.5) && !inHouse(x, z)) { const a = [x, z, r(4) * 6.28, 0.55 + r(5) * r(6) * 1.4, y - 0.12, SCRUB[Math.floor(r(7) * 5)]]; put('scrub', ...a); put('scrubFar', ...a); }
  }
  // the pines of the shaded side, north of the castle and of the wall: dense, dark; kept off the road, the paths and the walls
  const segs = walls.flatMap(({ p }) => p.slice(3).flatMap((_, i) => (i % 2 ? [] : [[p[i], p[i + 1], p[i + 2] - p[i], p[i + 3] - p[i + 1]]])));
  const nearWall = (x, z) => segs.some(([a, b, u, v]) => { const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t) < 2.6; });
  for (let i = 0; i < 74; i++) for (let j = 0; j < 40; j++) {
    const r = (n) => rand(i * 97 + j * 31 + n * 5.9), x = 330 + (i + r(1)) * 6.6, z = -640 + (j + r(2)) * 6.6, y = H(x, z); if (y < 38 || y > 134) continue;
    const north = H(x, z + 5) - H(x, z - 5), slope = Math.hypot(north, H(x + 5, z) - H(x - 5, z)) / 10; if (north < 0.8 || slope > 1.1 || C.clear(x, z) < 2.2 || !site.wallFree(x, z, 3) || !site.roadFree(x, z, 3.5) || nearWall(x, z)) continue;
    const grove = Math.sin(x * 0.045 + 1.3) + Math.sin(z * 0.06 + x * 0.02) + Math.sin((x - z) * 0.11) * 0.6; if (r(3) < 0.62 + grove * 0.22) { const a = [x, z, r(4) * 6.28, 0.6 + r(5) * 0.5, y - 0.3, PINE[Math.floor(r(6) * 3)]]; put('pine', ...a.slice(0, 5), DARK); put('pineFar', ...a); }
  }
}
