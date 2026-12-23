// Draws the stairs of the Barrio de Santa Cruz (cruzWays.js has their heights) by eye after two open photos of Calle San Rafael by Varondán (Wikimedia
// Commons, CC BY-SA 4.0): broad steps of pale limestone from wall to wall, landings of large slabs with a drain, big plants in pots along the walls and
// lanterns on iron arms. Which pot stands where is our choice.
import { rand } from '../geo.js';
import { col } from './kit.js';
import { cruzWays } from './cruzWays.js';

const TREAD = col('#ffe3bb', 1.45), RISER = col('#f0d9b6', 1.7), NOSE = col('#ffe9c8', 1.55), SLAB = col('#ffe2b8', 1.4), ROUGH = col('#d9bf98', 1), COPE = col('#e2d3b4', 1.35), DRAIN = col('#4b4f52'), IRON = col('#1d2023'), GLOW = col('#fff0cf', 1.25), UP = Array(4).fill([0, 1, 0]), PLANTS = ['bush', 'agave', 'red', 'basil', 'pink', 'bush', 'mixed', 'agave'];
const NIB = 0.03, PIECE = 1.2, IN = 0.3;   // m: the edge of a step stands out over its face; the longest piece of a landing; how far the paving goes into the wall of a house

// g: { bin(x, z) -> { k: drawn near, far: drawn far }, H, pot(kit, x, z, y, size, r, blue, cell), lamps: [[x, z]], low }
export function drawStairs({ bin, H, pot, lamps, low }) {
  const W = cruzWays(); if (!W) return;
  W.list.forEach((f, id) => {
    const lift = 0.02 + id * 0.004, edge = (s, k) => { const w = f.width(s, k); return w.wall ? w.d + IN : w.d; }, pt = (q, o) => [q.x + q.nx * o, q.z + q.nz * o], uv = (o) => o.map((v) => v / 2.6);   // the slabs lie along the steps: uv of metres across, metres along
    // how much higher the hill stands beside the stairs; a slope that rises there is not paved
    const by = (s, k, d = 1) => { const w = f.width(s, k), q = f.at(s), [x, z] = pt(q, (w.d + d) * (k ? 1 : -1)); return W.old(x, z) - f.level(s); }, off = (s, k) => Math.abs(by(s, k)) > 0.3, rises = (s, k) => by(s, k) > 0.3 || by(s, k, 3.4) > 0.8;
    // ---- the treads and landings, piece by piece; between two steps the stone lies level
    const cuts = [{ s: 0, y0: f.level(0), y1: f.level(0) }, ...f.steps, { s: f.L, y0: f.level(f.L), y1: f.level(f.L) }];
    for (let i = 1; i < cuts.length; i++) {
      const A = cuts[i - 1], B = cuts[i], l = B.s - A.s; if (l < 1e-3) continue; const n = Math.ceil(l / PIECE), wide = l > 0.75, up = B.y1 > B.y0;
      for (let j = 0; j < n; j++) {
        const s0 = A.s + l * j / n, s1 = A.s + l * (j + 1) / n, y0 = A.y1 + (B.y0 - A.y1) * j / n + lift, y1 = A.y1 + (B.y0 - A.y1) * (j + 1) / n + lift, p = f.at(s0), q = f.at(s1), K = bin(p.x, p.z), m = (s0 + s1) / 2, L0 = Math.max(edge(s0, 0), f.width(m, 0).wall ? edge(m, 0) : 0), L1 = Math.max(edge(s1, 0), f.width(m, 0).wall ? edge(m, 0) : 0), R0 = Math.max(edge(s0, 1), f.width(m, 1).wall ? edge(m, 1) : 0), R1 = Math.max(edge(s1, 1), f.width(m, 1).wall ? edge(m, 1) : 0);
        const a = pt(p, -L0), b = pt(p, R0), c = pt(q, R1), d = pt(q, -L1), P = [[a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]]; K.far.quad('stone', P, UP, uv([-L0, s0, R0, s0, R1, s1, -L1, s1]), wide ? SLAB : TREAD);
        // where no house ends them: the side of the stairs, and paving from there to the next wall
        for (const [k, u, v, sg] of [[0, a, d, -1], [1, b, c, 1]]) {
          const w = f.width(m, k); if (w.wall) continue; const N = Array(4).fill([p.nx * sg, 0, p.nz * sg]), to = w.far < 8 ? w.far + IN : w.d + (rises(m, k) ? 0.6 : 3.4), e = Math.max(1, Math.round((to - w.d) / 1.1));
          if (!W.other(f, u[0], u[1]) || !W.other(f, v[0], v[1])) K.far.quad('stone', [[u[0], y0 - 1.1, u[1]], [v[0], y1 - 1.1, v[1]], [v[0], y1, v[1]], [u[0], y0, u[1]]], N, [0, 0, (s1 - s0) / 2.6, 0, (s1 - s0) / 2.6, 0.42, 0, 0.42], ROUGH);
          const at = (Q, o, y) => { const [x, z] = pt(Q, o * sg); return [x, o - w.d < 0.05 || W.square(x, z) ? y - 0.004 : Math.min(H(x, z) + 0.05, y + 0.25), z]; };
          for (let g = 0; g < e; g++) { const o0 = w.d + (to - w.d) * g / e, o1 = w.d + (to - w.d) * (g + 1) / e, S = [at(p, o0, y0), at(p, o1, y0), at(q, o1, y1), at(q, o0, y1)]; if (W.other(f, (S[0][0] + S[2][0]) / 2, (S[0][2] + S[2][2]) / 2) || (w.far >= 8 && S.some(([x, , z]) => W.other(f, x, z)))) continue; if (Math.max(...S.map((q) => q[1])) - Math.min(...S.map((q) => q[1])) > 0.7) continue;   // it would lean against the wall like a board
            K.far.quad('stone', S, UP, uv([o0 * sg, s0, o1 * sg, s0, o1 * sg, s1, o0 * sg, s1]), SLAB); }
          if (w.far >= 8) { const S = [at(p, to, y0), at(q, to, y1)]; if (![S[0], S[1]].some(([x, , z]) => W.other(f, x, z))) K.far.quad('stone', [[S[0][0], S[0][1] - 1, S[0][2]], [S[1][0], S[1][1] - 1, S[1][2]], S[1], S[0]], N, [0, 0, 0.5, 0, 0.5, 0.4, 0, 0.4], ROUGH); }
        }
      }
      // ---- the face of the step at the end of this piece
      if (i < cuts.length - 1) {
        const q = f.at(B.s), K = bin(q.x, q.z), sg = up ? -1 : 1, lo = Math.min(B.y0, B.y1) - 0.04 + lift, hi = Math.max(B.y0, B.y1) + lift, L = Math.max(edge(B.s - 0.1, 0), edge(B.s + 0.1, 0)), R = Math.max(edge(B.s - 0.1, 1), edge(B.s + 0.1, 1)), N = Array(4).fill([q.dx * sg, 0, q.dz * sg]), face = (kit, o, y0, y1, c) => { const a = pt(q, -L), b = pt(q, R), x = q.dx * sg * o, z = q.dz * sg * o; kit.quad('stone', [[a[0] + x, y0, a[1] + z], [b[0] + x, y0, b[1] + z], [b[0] + x, y1, b[1] + z], [a[0] + x, y1, a[1] + z]], N, [0, 0, (L + R) / 2.6, 0, (L + R) / 2.6, (y1 - y0) / 2.6, 0, (y1 - y0) / 2.6], c); };
        face(K.far, 0, lo, hi, RISER); if (!low) { face(K.k, NIB, hi - 0.045, hi, NOSE); const a = pt(q, -L), b = pt(q, R), x = q.dx * sg * NIB, z = q.dz * sg * NIB, P = [[a[0], hi, a[1]], [b[0], hi, b[1]], [b[0] + x, hi, b[1] + z], [a[0] + x, hi, a[1] + z]]; K.k.quad('stone', P, UP, uv([-L, B.s, R, B.s, R, B.s + NIB, -L, B.s + NIB]), NOSE); }
      }
    }
    // ---- a low wall of rubble where the stairs lie open to the hill; none at the crossings
    for (const k of [0, 1]) {
      if (k === f.bare) continue; const n = Math.max(1, Math.round(f.L)), t = f.L / n, sg = k ? 1 : -1;
      const open = (a, b) => a >= -1e-6 && b <= f.L + 1e-6 && [a, (a + b) / 2, b].every((s) => !f.width(s, k).wall) && (off(a, k) || off(b, k)) && !f.level0.some(([v, d]) => Math.abs((a + b) / 2 - v) < d + 0.9);
      for (let i = 0; i < n; i++) {
        const s0 = i * t, s1 = s0 + t; if (!open(s0, s1)) continue; const p = f.at(s0), q = f.at(s1), K = bin(p.x, p.z).far, o = f.width(s0, k).d * sg, w = o - 0.32 * sg, P = (Q, o1, y) => { const [x, z] = pt(Q, o1); return [x, y, z]; }, y0 = f.level(s0) + lift, y1 = f.level(s1) + lift, T = 0.48, wall = (o1, dn, dir) => K.quad('stone', [P(p, o1, y0 - dn), P(q, o1, y1 - dn), P(q, o1, y1 + T), P(p, o1, y0 + T)], Array(4).fill([p.nx * dir, 0, p.nz * dir]), [s0 / 2.6, 0, s1 / 2.6, 0, s1 / 2.6, (dn + T) / 2.6, s0 / 2.6, (dn + T) / 2.6], ROUGH);
        wall(w, 0.25, -sg); wall(o + 0.03 * sg, 1.1, sg); const C = [P(p, w - 0.04 * sg, y0 + T), P(q, w - 0.04 * sg, y1 + T), P(q, o + 0.07 * sg, y1 + T), P(p, o + 0.07 * sg, y0 + T)]; K.quad('stone', C, UP, uv([s0, 0, s1, 0, s1, 0.43, s0, 0.43]), COPE);
        for (const [Q, y, end, dir] of [[p, y0, !open(s0 - t, s0), -1], [q, y1, !open(s1, s1 + t), 1]]) if (end) K.quad('stone', [P(Q, w, y - 0.25), P(Q, o, y - 0.25), P(Q, o, y + T), P(Q, w, y + T)], Array(4).fill([Q.dx * dir, 0, Q.dz * dir]), [0, 0, 0.12, 0, 0.12, 0.28, 0, 0.28], ROUGH);
        if (rand(id * 41 + i * 3 + k) < 0.4) { const [x, z] = pt(f.at((s0 + s1) / 2), (o + w) / 2), r = rand(i * 19 + k + id); pot(bin(x, z).k, x, z, (y0 + y1) / 2 + T, 0.72 + r * 0.4, r, r < 0.25, PLANTS[Math.floor(r * 97) % 8]); }
      }
    }
    // ---- drains on the landings
    for (let i = 1, last = -9; i < cuts.length; i++) { const A = cuts[i - 1], B = cuts[i]; if (B.s - A.s < 1 || A.s - last < 6) continue; last = A.s; const s = (A.s + B.s) / 2, q = f.at(s), y = f.level(s) + lift + 0.008, P = [[-0.3, -0.16], [0.3, -0.16], [0.3, 0.16], [-0.3, 0.16]].map(([o, d]) => [q.x + q.nx * o + q.dx * d, y, q.z + q.nz * o + q.dz * d]); bin(q.x, q.z).k.quad('vertex', P, UP, [0, 0, 1, 0, 1, 1, 0, 1], DRAIN); }
    // ---- plants along the walls: the middle stays free for whoever climbs
    for (let s = 0.9 + rand(id) * 0.8, i = 0; s < f.L - 0.6; i++) {
      const q = f.at(s), a = f.width(s, 0), b = f.width(s, 1), all = a.d + b.d, both = all > 2.9;
      for (const k of both ? [0, 1] : [i % 2]) {
        const w = k ? b : a, r = rand(id * 31 + i * 7 + k * 3), near = f.level0.some(([v, d], j) => Math.abs(v - s) < d + 0.4 && (j === 0 || j === f.level0.length - 1 || !w.wall)); if (!w.wall || r > 0.74 || near || (f.own && s > f.own[0] && s < f.own[1])) continue;
        const size = (all > 3.2 ? 0.95 : 0.7) + r * 0.85, o = (w.d - 0.1 - 0.2 * size) * (k ? 1 : -1), [x, z] = pt(q, o), cell = PLANTS[Math.floor(rand(id * 5 + i * 3 + k) * 8)];
        pot(bin(x, z).k, x, z, f.level(s) + lift - 0.04, size, rand(i * 11 + id + k), rand(i + k * 9 + id * 17) < 0.3, cell);
      }
      s += 1 + rand(id * 13 + i) * 1.1;
    }
    // ---- lanterns on the walls of the houses, now on one side, now on the other
    for (let s = 5, i = 0; s < f.L - 2; s += 11, i++) for (const k of [i % 2, 1 - (i % 2)]) { const w = f.width(s, k), q = f.at(s), sg = k ? 1 : -1; if (!w.wall || w.d > 3 || W.garden(q.x + q.nx * sg * (w.d + 0.4), q.z + q.nz * sg * (w.d + 0.4)) !== null) continue; const [x, z] = pt(q, w.d * sg), y = f.level(s); lantern(bin(x, z).k, x, z, -q.nx * sg, -q.nz * sg, y + 3.1); lamps.push([q.x, q.z]); break; }
  });
}
// an iron arm out of the wall with a lantern on it; (nx, nz): away from the wall
function lantern(k, x, z, nx, nz, y) {
  const P = (o, h) => [x + nx * o, y + h, z + nz * o], X = x + nx * 0.6, Z = z + nz * 0.6; for (const d of [1, -1]) { const N = Array(4).fill([nz * d, 0, -nx * d]), u = [0, 0, 1, 0, 1, 1, 0, 1]; k.quad('vertex', [P(0, 0), P(0.64, 0), P(0.64, 0.05), P(0, 0.05)], N, u, IRON); k.quad('vertex', [P(0, -0.42), P(0, -0.34), P(0.42, 0.03), P(0.42, -0.03)], N, u, IRON); k.quad('vertex', [P(0, -0.5), P(0.04, -0.5), P(0.04, 0.12), P(0, 0.12)], N, u, IRON); }
  k.revolve('vertex', X, Z, y, [[0.02, 0.04], [0.09, 0.08], [0.17, 0.46]], 4, GLOW); k.revolve('vertex', X, Z, y, [[0.2, 0.46], [0.08, 0.62], [0.02, 0.72]], 4, IRON);
}
