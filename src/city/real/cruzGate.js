// The way into the Barrio de Santa Cruz from the street: the blue front on the left, the white house with the stone foot on the right, the raised
// pavement, the yard with its low wall, the bollard. Redrawn by eye after photos 08 and 09 of "Calle San Antonio, Alicante" by Varondán (Wikimedia Commons, CC BY-SA 4.0);
// the private name on the tiles beside the blue door is left out. The yard is cut into the hill by cruzLevel.js.
import { pairs } from '../geo.js';
import { Wall, col } from './kit.js';
import { part } from './santaCruzArt.js';
import { COPE, DARK, IRON, LEAF, RUBBLE, TILE, lantern, pot, ring, rubble, trough, wallPot } from './cruzParts.js';
import { YARD } from './cruzLevel.js';

const BLUE = col('#1c62e0', 1.45), SNOW = col('#f8f6f0', 1.55), SPLIT = col('#d9bd98', 1.35), OCHRE = col('#e9d3a4', 1.25), RUST = col('#8a4634'), SIGN = col('#3d7fd0', 1.2), GREY = col('#d9d8d2', 1.2), BOX = col('#c9c8c2', 1.2), PAVED = col('#fff1da', 1.45);
const cable = (S, u, y0, y1) => S.box('vertex', u - 0.015, u + 0.015, y0, y1, 0, 0.03, IRON);
const cat = [[0, 0, 0.17, 0.05], [0.02, 0.04, 0.15, 0.2], [0.035, 0.2, 0.13, 0.36], [0.05, 0.36, 0.11, 0.44], [0.03, 0.43, 0.13, 0.54], [0.03, 0.54, 0.06, 0.6], [0.1, 0.54, 0.13, 0.6], [0.15, 0.02, 0.21, 0.05], [0.2, 0.03, 0.23, 0.2]];   // from the seat to the ears, and the tail

// the blue front: a white pier with a cat of black iron, the door behind its grille, the window with the bellied grille under a white awning, painted pots all over
function blueFront({ k, S, F, at, T, pa, r, L }) {
  const top = T + pa, g = at(1.8), d0 = 1.38, d1 = 2.28, w0 = Math.min(3.05, L - 1.35), w1 = w0 + 0.95, v = F.open({ u0: d0, u1: d1, y0: g - 0.05, y1: g + 2.3, rise: 0, d: 0.22 }), h = F.window((w0 + w1) / 2, w1 - w0, g + 1.0, g + 2.15, { frame: col('#eceae4'), shutter: col('#e2ded4'), d: 0.2, seed: 3 });
  F.lay(0, L, [[-12, top, 'plaster', SNOW]]);
  // blue between the pier and the end, around the door and the window; a white band goes from one to the other
  const y1 = g + 2.72; for (const [a, b, c, e] of [[0.8, d0 - 0.13, -12, y1], [d1 + 0.13, w0 - 0.1, -12, y1], [w0 - 0.1, w1 + 0.1, -12, g + 0.95], [w1 + 0.1, L - 0.06, -12, y1], [d0 - 0.13, d1 + 0.13, g + 2.43, y1], [w0 - 0.1, w1 + 0.1, g + 2.25, y1]]) S.rect('plaster', a, b, c, e, 0.015, BLUE);
  ring(S, v, 0.13, SNOW); S.rect('vertex', d1 + 0.13, L - 0.06, g + 0.93, g + 1.03, 0.022, SNOW); S.rect('vertex', d0, d1, g - 0.05, g + 2.3, k.lite ? 0.03 : -0.2, DARK);
  S.profile('trim', 0, L, [[0, y1 + 0.02], [0.1, y1 + 0.06], [0.12, y1 + 0.2], [0.24, y1 + 0.27], [0.24, y1 + 0.36], [0.05, y1 + 0.4], [0, top]], SNOW); S.box('trim', 0, 0.78, -6, y1, 0, 0.1, SNOW); if (k.lite) return;
  for (let i = 0; i <= 7; i++) { const u = d0 + 0.03 + i * (d1 - d0 - 0.06) / 7; S.box('vertex', u - 0.011, u + 0.011, g, g + 2.28, -0.05, -0.025, IRON); } for (const y of [0.06, 0.95, 1.12, 2.2]) S.box('vertex', d0, d1, g + y, g + y + 0.045, -0.06, -0.015, IRON); S.rect('vertex', d0 + 0.02, d1 - 0.02, g, g + 0.95, -0.055, col('#34383c'));
  for (const [a, b, c, e] of cat) S.rect('vertex', 0.28 + a, 0.28 + c, g + 1.55 + b, g + 1.55 + e, 0.115, DARK); S.image('cruz', 0.16, 0.66, g + 1.18, g + 1.42, 0.112, part('tilesB', 0, 0, 0.5, 0.25), LEAF); S.box('vertex', 0.1, 0.7, g + 2.28, g + 2.46, 0.1, 0.12, SIGN);
  S.box('trim', 0.62, 0.95, y1 - 0.08, y1 + 0.5, 0.1, 0.24, GREY); S.box('trim', 0.66, 0.92, y1 - 0.42, y1 - 0.12, 0.1, 0.2, GREY); for (const u of [0.72, 0.78, 0.86]) cable(S, u, y1 + 0.5, top + 0.4); S.strip('vertex', 0.9, L, y1 - 0.06, 0.03, y1 - 0.03, 0.05, 0.3, 0.9, IRON);
  // the grille and the small white awning over it, scalloped
  S.strip('cruz', h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.1, 0.1, h.y0 + 0.35, 0.3, 0, 1, LEAF, part('belly', 0, 0, 1, 0.4)); S.strip('cruz', h.u0 - 0.1, h.u1 + 0.1, h.y0 + 0.35, 0.3, h.y1, 0.05, 0.1, 1, LEAF, part('belly', 0, 0.4, 1, 1));
  S.strip('trim', h.u0 - 0.25, h.u1 + 0.3, h.y1 + 0.02, 0.62, h.y1 + 0.38, 0.03, 0.8, 0.6, SNOW); for (let u = h.u0 - 0.25; u < h.u1 + 0.25; u += 0.14) S.strip('trim', u, u + 0.125, h.y1 - 0.08, 0.62, h.y1 + 0.02, 0.62, 0, 1, SNOW);
  lantern(k, S, d1 + 0.3, g + 2.12); S.box('vertex', L - 0.55, L - 0.2, g + 0.25, g + 0.7, 0.015, 0.04, BLUE); for (const [u, y] of [[1.02, 2.12], [1.23, 1.86], [1.0, 1.38], [1.24, 1.52], [2.55, 1.98], [2.62, 1.28], [L - 0.16, 1.95], [L - 0.16, 1.45], [L - 0.2, 1.05]]) wallPot(S, u, g + y, r(300 + u * 9 + y), true); trough(S, d0 + 0.3, d1 - 0.05, g + 1.2, 0.2, r(330));
  // in front: a big clay pot of rosemary at the corner, small trees, a row on bricks under the window
  for (const [u, o, n, c, b] of [[0.35, 0.75, 1.5, 'basil', false], [0.85, 0.45, 1.75, 'bush', false], [1.15, 0.8, 1.0, 'agave', false], [2.5, 0.42, 0.95, 'red', false], [2.8, 0.38, 1.5, 'bush', true], [3.2, 0.42, 1.0, 'mixed', false], [3.55, 0.4, 1.35, 'basil', false], [L - 0.35, 0.42, 1.8, 'bush', false], [L - 0.1, 0.75, 0.9, 'red', true]]) { const q = S.P(u, 0, o); pot(k, q[0], q[2], S.base + at(u) + 0.16, n, r(340 + u * 7), b, c); }
  S.box('stone', 2.6, L - 0.2, g + 0.02, g + 0.17, 0.2, 0.62, col('#a9543c')); S.box('plaster', L, L + 0.03, -6, top, -0.3, 0.02, SNOW);
}

// the white house opposite: a foot of split stone, the door in a dark recess, ochre bands round the balcony doors, tiles on the eaves with three lanterns under them
function whiteCorner({ k, S, F, at, T, pa, wall, r, L }) {
  const x = (m) => L - m, g = at(x(3.3)), y = Math.max(g + 2.95, T - 2.75), o = { frame: col('#4a4f55'), shutter: col('#e9e6de'), d: 0.2 }, e = [[x(4.35), x(3.55)]], v = F.open({ u0: e[0][0], u1: e[0][1], y0: g - 0.05, y1: g + 2.15, rise: 0, d: 0.5 });
  const a = F.window(x(1.75), 1.15, g + 1.15, g + 2.3, { ...o, seed: 1 }), b = F.window(x(2.85), 0.5, g + 1.45, g + 1.95, { ...o, seed: 2 }), c = F.window(x(2.2), 0.95, y + 0.08, y + 2.2, { ...o, leaves: 'closed', seed: 4 }), d = F.window(x(3.6), 0.95, y + 0.08, y + 2.2, { ...o, leaves: 'closed', seed: 5 }), f = F.window(x(5.05), 0.8, y + 0.9, y + 2.0, { ...o, frame: col('#3d2f28'), seed: 6 });
  F.lay(0, L, [[-12, T + pa, 'plaster', wall]]); for (const h of [c, d, f]) ring(S, h, 0.14, OCHRE); S.rect('wood', v.u0, v.u1, v.y0, v.y1, k.lite ? 0.03 : -0.48, col('#4a3a30'));
  for (const [p, q] of [[0, v.u0], [v.u1, L]]) if (q > p) rubble(S, p, q, -12, g + 1.02, 0.04, SPLIT); if (!k.lite) for (let i = 0; i < 9; i++) for (const [p, q] of [[0, v.u0], [v.u1, L]]) S.rect('vertex', p, q, g + i * 0.115, g + i * 0.115 + 0.012, 0.045, col('#8f7552'));
  S.box('trim', x(4.2), x(1.6), y - 0.12, y + 0.02, 0, 0.62, wall); S.rail(x(4.18), x(1.62), y + 0.02, 0.6, 1.0, IRON); S.strip('tile', -0.05, L + 0.1, T + pa - 0.12, 0.46, T + pa + 0.16, -0.05, 0.85, 0.5, TILE); S.flat('trim', 0, L, T + pa - 0.13, 0, 0.44, -1, wall); if (k.lite) return;
  S.image('cruz', a.u0 - 0.03, a.u1 + 0.03, a.y0 - 0.05, a.y1 + 0.03, 0.06, part('belly', 0, 0, 1, 1), LEAF); S.box('trim', x(3.75), x(1.0), g + 2.52, g + 2.66, 0, 0.16, col('#e8dcc2', 1.3)); S.box('vertex', x(0.78), x(0.36), g + 2.45, g + 2.85, 0, 0.03, col('#e3e6e4', 1.3)); S.image('cruz', x(0.74), x(0.4), g + 2.49, g + 2.81, 0.032, part('tilesA', 0, 0, 0.5, 0.5), LEAF);
  for (const u of [1.05, 2.55, 4.4]) lantern(k, S, x(u), T - 0.62); for (const [u, h] of [[0.72, 1.35], [0.72, 1.85], [2.45, 1.5], [2.45, 1.95], [3.2, 1.45], [3.2, 1.9]]) wallPot(S, x(u), g + h, r(400 + u + h)); trough(S, a.u0 + 0.05, a.u1 - 0.05, a.y0 - 0.02, 0.2, r(410));
  for (const [u, n, c2, b2] of [[0.75, 1.5, 'mixed', false], [4.75, 1.25, 'agave', false], [5.2, 1.5, 'bush', false], [5.6, 1.1, 'red', true]]) if (u < L) { const q = S.P(x(u), 0, 0.45); pot(k, q[0], q[2], S.base + at(x(u)) + 0.05, n, r(420 + u * 3), b2, c2); }
  S.box('vertex', v.u1 + 0.25, v.u1 + 0.45, g + 1.35, g + 1.6, 0.04, 0.08, BOX);
}
export const GATE = { 'way/269351336': blueFront, 'way/269365843': whiteCorner };

// ---------- the ground between them ----------
const wallOf = (k, a, b, base = 0, seed = 1) => new Wall(k, { a, b, seed }, base);
// the raised pavement goes along these fronts: outline, side
const RAISED = [['way/269351336', 1], ['way/269351340', 2]];
// H: heights of the ground; k: the near kit of this place, far: the one that stays
export function drawGate({ k, far, H, city }) {
  const y = YARD.y, R = YARD.ring, up = [0, 1, 0];
  far.plate('paving', [R[0], R[1], R[2], R[3]].map(([x, z]) => [x, y + 0.03, z]), PAVED, [R[0], R[1], R[2], R[3]].flatMap(([x, z]) => [x / 2.4, z / 2.4])); far.plate('paving', [R[0], R[3], R[4], R[4]].map(([x, z]) => [x, y + 0.03, z]), PAVED, [R[0], R[3], R[4], R[4]].flatMap(([x, z]) => [x / 2.4, z / 2.4]));
  // the side of the blue house on the yard is blue too, with a hedge of pots before it
  const S = wallOf(far, R[1], R[0]); S.rect('plaster', 0.02, S.L - 0.02, y - 0.5, y + 3.0, 0.03, BLUE); S.rect('vertex', 0, S.L, y + 0.98, y + 1.06, 0.035, SNOW);
  for (let i = 0; i < 7; i++) { const q = S.P(0.5 + i * 0.75, 0, 0.45 + (i % 2) * 0.35); pot(k, q[0], q[2], y + 0.03, [1.3, 1.0, 1.5, 0.9, 1.4, 1.1, 1.6][i], i * 0.137, i % 3 === 1, ['bush', 'agave', 'basil', 'red', 'bush', 'pink', 'basil'][i]); }
  // towards the street a low wall of rough stones and a white fence on it; towards the hill a high one with a hedge
  const low = (a, b, h, fence) => { const F = wallOf(far, a, b, 0, 2), B = wallOf(far, b, a, 0, 3), g = Math.min(H(...a), H(...b), y) - 1.2; rubble(F, 0, F.L, g, y + h, 0.22, RUBBLE); rubble(B, 0, F.L, g, y + h, 0.22, RUBBLE); F.flat('stone', 0, F.L, y + h, -0.22, 0.22, 1, COPE); F.side('stone', 0, g, y + h, -0.22, 0.22, -1, RUBBLE); F.side('stone', F.L, g, y + h, -0.22, 0.22, 1, RUBBLE);
    if (fence) { const N = wallOf(k, a, b); for (let u = 0.1; u < N.L - 0.1; u += 0.17) N.box('vertex', u, u + 0.09, y + h, y + h + 0.62, -0.02, 0.02, SNOW); for (const t of [0.15, 0.42]) N.box('vertex', 0.05, N.L - 0.05, y + h + t, y + h + t + 0.06, -0.04, -0.02, SNOW); } };
  low(R[2], R[3], 0.45, true); low(R[3], R[4], 0.45, false);
  // paving from the yard down to the lane
  const f = [R[0], R[4], [240.9, -198.4], [244.6, -201.2]].map(([x, z], i) => [x, i < 2 ? y + 0.03 : H(x, z) + 0.05, z]); far.quad('paving', f, Array(4).fill(up), f.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVED); far.quad('paving', [f[3], f[2], f[1], f[0]], Array(4).fill(up), [f[3], f[2], f[1], f[0]].flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVED);
  // on the right, where the ground falls away: a low wall of rough stones and a rusty rail
  const e = [[248.1, -199.1], [245.6, -197.2], [243.6, -194.6]]; for (let i = 1; i < e.length; i++) { const [a, b] = [e[i - 1], e[i]], h = Math.max(H(...a), H(...b)); low(b, a, h - y + 0.6, false); const N = wallOf(k, b, a), t = h + 0.6; for (const u of [0.05, N.L / 2, N.L - 0.1]) N.box('vertex', u, u + 0.05, t, t + 0.75, -0.03, 0.03, RUST); for (const v of [0.25, 0.48, 0.7]) N.box('vertex', 0, N.L, t + v, t + v + 0.035, -0.02, 0.02, RUST); }
}
// the lower side of the street where it ends: a wall of rough stones with the same rusty rail carries the pavement over the slope, from the rail beside the lane on
export const EDGE = [[243.6, -194.6], [241.7, -192.6], [237.4, -191.2], [223.2, -196.8], [216.6, -198.9]];
export function drawEdge({ k, far, H }) {
  for (let i = 1; i < EDGE.length; i++) {
    const a = EDGE[i - 1], b = EDGE[i], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2), at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let j = 0; j < n; j++) {
      const p = at(j / n), q = at((j + 1) / n), y = Math.max(H(...p), H(...q)) + 0.42, g = Math.min(H(...p), H(...q)) - 3;
      for (const [u, v, s] of [[p, q, 2], [q, p, 3]]) { const F = new Wall(far, { a: u, b: v, seed: s + j }, 0); rubble(F, 0, F.L, g, y, 0.2, RUBBLE); F.flat('stone', 0, F.L, y, -0.2, 0.24, 1, COPE); for (const e of [0, F.L]) F.side('stone', e, g, y, -0.2, 0.2, e ? 1 : -1, RUBBLE); }
      // the pavement ends a little before the wall: a strip along its foot, towards the middle of the street
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = [(q[1] - p[1]) / l * 1.2, -(q[0] - p[0]) / l * 1.2], d = m[0] * (232 - p[0]) + m[1] * (-200 - p[1]) > 0 ? 1 : -1, f = [p, q, [q[0] + m[0] * d, q[1] + m[1] * d], [p[0] + m[0] * d, p[1] + m[1] * d]].map(([x, z]) => [x, H(x, z) + 0.055, z]);
      if (d > 0) f.reverse(); far.quad('paving', f, Array(4).fill([0, 1, 0]), f.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVED);
      const N = new Wall(k, { a: p, b: q, seed: j }, 0); N.box('vertex', 0, 0.05, y, y + 0.75, -0.03, 0.03, RUST); for (const v of [0.25, 0.48, 0.7]) N.box('vertex', 0, N.L, y + v, y + v + 0.035, -0.02, 0.02, RUST);
    }
  }
}
// along the uphill side of the street outside: a wall of rough stones with a clipped hedge on it, as far as the hill is steep there; line: where it runs, from the yard on
const HILL = [[235.9, -204.9], [230.5, -205.6], [224, -207.9], [217.5, -210.2], [211.5, -212.3]];
export function drawHill({ far, H }) {
  const P = [YARD.ring[1], ...HILL], out = [], GREEN = col('#7fa352', 1.1);
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.6));
    for (let j = 0; j < n; j++) {
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = at(j / n), q = at((j + 1) / n), F = new Wall(far, { a: q, b: p, seed: i * 3 + j }, 0), m = F.P(F.L / 2, 0, 1), y = i === 1 ? YARD.y : H(m[0], m[2]), u = F.P(F.L / 2, 0, -2.6), top = y + Math.max(1.3, Math.min(2.6, H(u[0], u[2]) - y - 0.4));
      rubble(F, 0, F.L, y - 1.5, top, 0.05 + (j % 2) * 0.03, RUBBLE); F.flat('stone', 0, F.L, top, -0.5, 0.08, 1, COPE);
      F.strip('cruz', -0.05, F.L + 0.05, top - 0.05, -0.12, top + 1.05, -0.2, 0.1, 1, GREEN, part('bush', 0.2, 0.25, 0.8, 0.8)); F.strip('cruz', -0.05, F.L + 0.05, top + 1.05, -0.2, top + 0.95, -1.5, 1, 0.1, GREEN, part('bush', 0.2, 0.25, 0.8, 0.8)); out.push(...p, ...q);
    }
  }
  return out;
}
// the raised pavement in front of the first fronts, the bollard, the drains and the low wall with a rail on the right
export function drawPavement({ k, far, H, city }) {
  for (const [id, e] of RAISED) { const b = city.buildings.find((q) => q.id === id), p = pairs(b.p), S = new Wall(far, { a: p[(e + 1) % p.length], b: p[e], seed: 5 }, 0), n = Math.max(1, Math.round(S.L / 1.2)); for (let i = 0; i < n; i++) {
      const u0 = S.L * i / n, u1 = S.L * (i + 1) / n, h = (u, z) => { const q = S.P(u, 0, 0.7); return H(q[0], q[2]) + z; }, top = (z0, z1, d) => { const P = [S.P(u0, h(u0, d), z1), S.P(u1, h(u1, d), z1), S.P(u1, h(u1, d), z0), S.P(u0, h(u0, d), z0)]; far.quad('paving', P, Array(4).fill([0, 1, 0]), P.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVED); }, face = (z, d) => { const P = [S.P(u0, h(u0, d) - 0.8, z), S.P(u1, h(u1, d) - 0.8, z), S.P(u1, h(u1, d), z), S.P(u0, h(u0, d), z)], N = S.N(0); far.quad('paving', P, [N, N, N, N], [u0 / 2.4, 0, u1 / 2.4, 0, u1 / 2.4, 0.3, u0 / 2.4, 0.3], PAVED); };
      top(-0.05, 1.25, 0.2); face(1.25, 0.2); top(1.25, 1.62, 0.1); face(1.62, 0.1);
    }
    S.side('paving', 0, H(...S.o.a) - 0.6, H(...S.o.a) + 0.2, -0.05, 1.25, -1, PAVED); S.side('paving', 0, H(...S.o.a) - 0.6, H(...S.o.a) + 0.1, 1.25, 1.62, -1, PAVED);
  }
  const [x, z] = [243.2, -200.3], y = H(x, z); for (let i = 0; i < 8; i++) k.revolve('vertex', x, z, y, [[0.07, i * 0.12], [0.07, (i + 1) * 0.12]], 10, i % 2 ? col('#d8c14a') : DARK); k.revolve('vertex', x, z, y, [[0.09, 0.96], [0.09, 1.0], [0, 1.03]], 10, DARK);
  for (const [a, b, s] of [[246.2, -201.6, 0.35], [249, -203.8, 0.25], [244.8, -199.5, 0.25]]) { const h = Math.max(H(a, b), H(a + s, b), H(a, b + s)) + 0.1; k.plate('vertex', [[a - s, h, b - s], [a + s, h, b - s], [a + s, h, b + s], [a - s, h, b + s]], col('#6f6c66')); }
}
