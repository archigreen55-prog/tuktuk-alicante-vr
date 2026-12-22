// The way up to the Castillo de Santa Bárbara, drawn: ramps of washed concrete with stone bands, a rubble and an ashlar wall on the uphill side, low stone
// parapets on the other, flights of steps, the arches in the walls, a fine piece of ground beside the paths, the walls of the castle and the scrub of the hill.
// Lines, heights and what stops a walker: castlePath.js. The look after open photos of the ascent (docs/report-castle-walk.md); no photo is used as a texture.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { groundColor } from '../ground.js';
import { Kit, Wall, col } from './kit.js';
import { EDGE, LAND, FLIGHT } from './castlePath.js';

const CONCRETE = col('#ffffff', 1).setRGB(6.1, 5.2, 4.1), DIRT = col('#ffffff').setRGB(5.2, 4.1, 2.9), GRAVEL = col('#ffffff').setRGB(5.2, 4.7, 3.9), PALE = col('#fff1dc', 1.25), STEP = col('#efe4d2', 1.15), RISE = col('#d3c5ae', 0.95), ASHLAR = col('#ecd2a8', 0.98), RUBBLE = col('#dfc59d', 1.02), COPE = col('#f6e6cc', 1.18), CASTLE = col('#efcf9f', 1.0), CASTLE_LOW = col('#efcf9f', 0.84), CASTLE_TOP = col('#f3dab2', 1.05), COBBLE = col('#e9dfce', 1.0), IRON = col('#2b2c2c');
const UP = [0, 1, 0], up4 = [UP, UP, UP, UP], CHUNK = 20, AREA = 260, BLOCKS = 1.7;   // stations in one piece; m, the pieces of one mesh; m, one tile of the masonry

export function buildCastleWalk({ C, walls, arches, mats, low }) {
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
  add(kw, 'real castle walls');

  group.add(...finerGround(C)); group.updateMatrixWorld(true); let tris = 0; group.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = false; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, fences, stats: { tris: Math.round(tris) } };
}

// The ground beside the paths on a 1.6 m grid, cut exactly along their edges: the 5 m grid of the city cannot follow a path
function finerGround(C) {
  const S = 1.6, seen = new Set(), chunks = new Map(), V = new Map(), c = new THREE.Color(), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vertex = (i, j) => { const k = i * 32768 + j; let v = V.get(k); if (!v) { const x = i * S, z = j * S, l = C.near(x, z); let out = 99, side = 0, deep = false; for (const q of l) { const d = q.off ? Math.max(q.d - q.P.w - EDGE, 0.02) : q.d - q.P.w - EDGE; if (d < out) out = d; if (!q.off) { const f = C.lift(q.P, q.i, q.t, q.side); if (Math.abs(f) > 0.05) side = 1; if (f < -0.1) deep = true; } } const y = C.beside(x, z, l), end = deep ? 9 : side ? 6 : 3.2; V.set(k, (v = { x, z, out, end, y: out > end ? y - Math.min(1.2, (out - end) * 0.6) : y })); } return v; };
  const put = (list) => { const [a, b, d] = list, key = Math.floor(a.x / 180) + ',' + Math.floor(a.z / 180); let g = chunks.get(key); if (!g) chunks.set(key, (g = { p: [], n: [], c: [] })); const s = (b.z - a.z) * (d.x - a.x) - (b.x - a.x) * (d.z - a.z) >= 0 ? [a, b, d] : [a, d, b];
    for (const v of s) { const e = 0.8, gx = (C.beside(v.x + e, v.z) - C.beside(v.x - e, v.z)) / (2 * e), gz = (C.beside(v.x, v.z + e) - C.beside(v.x, v.z - e)) / (2 * e), l = Math.hypot(gx, 1, gz); groundColor(c, v.y, Math.hypot(gx, gz)); g.p.push(v.x, v.y, v.z); g.n.push(-gx / l, 1 / l, -gz / l); g.c.push(c.r, c.g, c.b); } };
  const cut = (tri) => { const o = []; for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3]; if (a.out >= 0) o.push(a); if ((a.out >= 0) !== (b.out >= 0)) { const t = a.out / (a.out - b.out); o.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, out: 0 }); } } for (let i = 2; i < o.length; i++) put([o[0], o[i - 1], o[i]]); };
  for (const P of C.paths) for (const q of P.list) { const R = Math.ceil(14 / S), ci = Math.round(q.x / S), cj = Math.round(q.z / S); for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) {
    const k = i * 4096 + j; if (seen.has(k)) continue; seen.add(k); const a = vertex(i, j), b = vertex(i + 1, j), d = vertex(i + 1, j + 1), e = vertex(i, j + 1); if (Math.min(a.out - a.end, b.out - b.end, d.out - d.end, e.out - e.end) > 1.2 || Math.max(a.out, b.out, d.out, e.out) < 0 || Math.max(a.out, b.out, d.out, e.out) > 50) continue; 
    // where two paths meet the edge has corners: a grid of 0.4 m there, or the cut leaves holes
    if (C.near((i + 0.5) * S, (j + 0.5) * S).filter((n) => n.d < n.P.w + 2.6).length < 2) { cut([a, b, d]); cut([a, d, e]); continue; }
    for (let u = 0; u < 4; u++) for (let v = 0; v < 4; v++) { const f = (m, n) => vertex(i + m / 4, j + n / 4), A = f(u, v), D = f(u + 1, v + 1); cut([A, f(u + 1, v), D]); cut([A, D, f(u, v + 1)]); } } }
  return [...chunks].map(([k, g]) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); b.computeBoundingSphere(); const m = new THREE.Mesh(b, mat); m.name = 'ground castle ' + k; m.receiveShadow = true; return m; });
}

// Lamps along the ramps, olives and pines in the park, scrub up to the rock and on the side of the sea. put, H, site: wideProps.js
const SCRUB = ['#c9d0a8', '#b7c49a', '#d8d2a6', '#a9b78e', '#cfc79c'].map((h) => new THREE.Color(h));
export function plantCastle({ C, put, H, site }) {
  for (const P of C.paths) if (P.kind === 'ramp') for (let s = 14; s < P.L - 8; s += 24) { const q = P.list[Math.round(s / P.L * P.n)], sd = -P.up, o = (P.w + EDGE + 0.35) * sd, x = q.x - q.dz * o, z = q.z + q.dx * o; if (C.clear(x, z) > 0.05) put('lamp', x, z, Math.atan2(q.dx * sd, q.dz * sd) + Math.PI, 0.6, H(x, z) - 0.1); }
  const S = 4.8; for (let i = 0; i < 106; i++) for (let j = 0; j < 72; j++) {
    const r = (n) => rand(i * 131 + j * 17 + n * 7.3), x = 375 + (i + r(1)) * S, z = -470 + (j + r(2)) * S; if (z > -128) continue; const y = H(x, z), slope = Math.hypot(H(x + 2, z) - H(x - 2, z), H(x, z + 2) - H(x, z - 2)) / 4, clear = C.clear(x, z); if (slope > 1.25 || y < 34 || (y > 148 && x > 530 && x < 700) || clear < 0.9 || !site.wallFree(x, z, 2.2) || !site.roadFree(x, z, 2)) continue;
    const park = x < 600 && z > -330 && y < 92; if (r(3) < (park ? 0.11 : 0.025) && clear > 2.4 && slope < 0.7) put('tree', x, z, r(4) * 6.28, 0.45 + r(5) * 0.4); else if (r(3) < (park ? 0.72 : 0.5)) put('scrub', x, z, r(4) * 6.28, 0.55 + r(5) * r(6) * 1.2, y - 0.12, SCRUB[Math.floor(r(7) * 5)]);
  }
}
