// Teatro Arniches (OpenStreetMap way/274134319), the corner of Avinguda d'Aguilera, redrawn after open photos (Wikimedia Commons: Zarateman, public
// domain; Varondán): a blind box of ribbed concrete over shop windows and the red deco letters, above it an L of offices with bulging bands.
// The offices run on over the yard to the west (way/274134323, which the city data has no block for). Heights are measured on the photos;
// the south and the west side are a guess, the posters are plain colours.
import { pairs, rand } from '../geo.js';
import { Wall, col } from './kit.js';

export const ARNICHES = 'way/274134319', ARNICHES_FRONT = [[2, 1]];
const FOOT = 3.5, SIGN = 4.6, BOX = 9.2, STEP = 3.05, ROWS = 7, TOP = BOX + STEP * ROWS, OUT = 0.5;   // metres above the pavement
const RIB = col('#e3c4a2', 1.05), BAND = col('#e2b98a', 1.1), GRANITE = col('#a39a8e'), BASE = col('#8a8178'), BLACK = col('#2b2a29'), RED = col('#d24a30', 1.7), FRAME = col('#f1f1ee'), DARK = col('#26292c'), GREY = col('#a9adae'), MESH = col('#c4c6c4'), DECK = col('#b3a896'), STEEL = col('#8e9294'), GLASS = col('#39474f'), PAPER = col('#e9eef0');
const TINTS = ['#7a4a3c', '#2f4a63', '#a8743a', '#3a3a44', '#8f2f35', '#5d7480', '#c9b38a', '#43583f'].map((c) => col(c));
// where the offices to the west end: the outline of the yard building
const YARD = [[-803.4, 289.8], [-802, 314.6]];
export const ARNICHES_YARD = [-803.4, 289.8, -789.1, 288.9, -788, 311.9, -802, 314.6];

// deco capitals in a box one unit wide and high, as quads [x0, y0, x1, y1, x2, y2, x3, y3] from the lower left corner
const bar = (a, b, c, d) => [a, c, b, c, b, d, a, d];
const FONT = {
  T: [bar(0, 0.9, 0.86, 1), bar(0.3, 0.62, 0, 0.86)], E: [bar(0, 0.32, 0, 1), bar(0.32, 0.78, 0.88, 1), bar(0.32, 0.66, 0.56, 0.67), bar(0.32, 0.78, 0, 0.12)],
  A: [[0, 0, 0.12, 0, 0.5, 1, 0.38, 1], [0.58, 0, 0.92, 0, 0.62, 1, 0.38, 1], bar(0.18, 0.64, 0.2, 0.31)], R: [bar(0, 0.32, 0, 1), bar(0.32, 0.72, 0.88, 1), bar(0.6, 0.74, 0.55, 0.88), bar(0.32, 0.72, 0.44, 0.55), [0.62, 0, 0.8, 0, 0.52, 0.44, 0.34, 0.44]],
  N: [bar(0, 0.12, 0, 1), bar(0.74, 0.86, 0, 1), [0.5, 0, 0.86, 0, 0.38, 1, 0, 1]], I: [bar(0, 0.32, 0, 1)], C: [bar(0, 0.32, 0.12, 0.88), bar(0.1, 0.8, 0.86, 1), bar(0.1, 0.8, 0, 0.14)],
  H: [bar(0, 0.32, 0, 1), bar(0.72, 0.84, 0, 1), bar(0.32, 0.72, 0.5, 0.62)], S: [bar(0.06, 0.74, 0.86, 1), bar(0, 0.3, 0.52, 0.9), [0.46, 0.4, 0.76, 0.4, 0.3, 0.62, 0, 0.62], bar(0.46, 0.76, 0.1, 0.46), bar(0, 0.68, 0, 0.14)],
};
const WIDE = { I: 0.44, A: 1.0 };
function write(k, W, text, u, y, h, z, c) {
  const n = [W.n[0], 0, W.n[1]], s = h * 0.98;
  for (const l of text) {
    if (l === ' ') { u += s * 1.1; continue; }
    for (const q of FONT[l]) k.quad('vertex', [0, 2, 4, 6].map((i) => W.P(u + q[i] * s, y + q[i + 1] * h, z)), [n, n, n, n], [0, 0, 1, 0, 1, 1, 0, 1], c);
    u += s * (WIDE[l] || 0.96);
  }
}

export function arniches(k, b, base) {
  const p = pairs(b.p), [NW0, NE, SE] = p, SW = YARD[1], NW = YARD[0], lite = k.lite;
  // a point of the plot: s from the south to the north side, t from the roundabout to the west
  const Q = (s, t) => { const a = [SE[0] + (NE[0] - SE[0]) * s, SE[1] + (NE[1] - SE[1]) * s], c = [SW[0] + (NW[0] - SW[0]) * s, SW[1] + (NW[1] - SW[1]) * s]; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; };
  const wall = (a, c, seed = 0) => new Wall(k, { a, b: c, seed }, base), E = wall(SE, NE, 1), N = wall(NE, NW, 2);

  // ---- the ground floor stands back under the concrete box
  for (const [W, blind] of [[E, 4.2], [N, 0]]) {
    const L = W === N ? W.L * 0.64 : W.L, B = -0.7, u0 = W === N ? 0.7 : 0, end = W === N ? L : L - 0.7;
    W.rect('stone', u0, end, -3, FOOT, B, GRANITE); W.box('vertex', u0, end, -3, 0.45, B, B + 0.14, BASE); W.box('vertex', u0, end, FOOT, SIGN, B, B + 0.16, BLACK); W.flat('vertex', 0, W.L, SIGN, B - 0.1, 0.1, -1, DARK);
    if (blind && !lite) for (let y = 0.3; y < 3.1; y += 0.24) W.rect('vertex', 0.5, blind - 0.5, y, y + 0.17, B + 0.02, STEEL);
    // shop windows with the programme: white sheets with rows of small pictures; the third bay of the avenue is blank stone with a notice board
    const bays = 4, w = (end - u0 - blind) / bays;
    for (let i = 0; i < bays; i++) {
      const a = u0 + blind + i * w + 0.45, c = a + w - 0.9; W.box('stone', a - 0.75, a - 0.12, 0.45, FOOT, B, B + 0.1, GRANITE);
      if ((W === N && i === 1) || (W === E && i === 0)) { if (W === N) W.box('vertex', a + 1.4, a + 2.5, 0.6, 2.7, B, B + 0.08, col('#b58a45')); continue; }
      W.rect('vertex', a, c, 0.6, FOOT - 0.15, B + 0.03, PAPER); if (lite) continue;
      for (let r = 0; r < 3; r++) for (let q = 0, n = Math.max(2, Math.round((c - a) / 0.75)); q < n; q++) { const s = (c - a - 0.3) / n, x = a + 0.15 + q * s; W.rect('vertex', x, x + s * 0.92, 0.95 + r * 0.8, 1.42 + r * 0.8, B + 0.05, TINTS[Math.floor(rand(i * 31 + r * 7 + q * 3.3 + W.L) * TINTS.length)]); }
    }
  }
  if (!lite) { write(k, E, 'TEATRE ARNICHES', 4.4, FOOT + 0.13, 0.84, -0.5, RED); write(k, N, 'TEATRE ARNICHES', 4.6, FOOT + 0.13, 0.84, -0.5, RED); }
  // the entrance of the offices on the avenue: open under the box, glass doors far behind
  { const u = N.L * 0.64; N.rect('vertex', u, N.L, -3, SIGN, -3.4, GLASS); N.side('stone', u, -3, SIGN, -3.4, -0.7, 1, GRANITE); N.flat('stone', u, N.L, 0.02, -3.4, 0, 1, GRANITE); if (!lite) for (let x = u + 1.6; x < N.L; x += 1.6) N.box('vertex', x - 0.05, x + 0.05, 0, SIGN, -3.4, -3.3, FRAME); for (const x of [u + 4, N.L - 0.8]) N.box('stone', x, x + 0.6, -1, SIGN, -0.8, -0.2, GRANITE); }

  // ---- the blind box: concrete in shallow ribs
  const ribs = (W, u0, u1) => {
    if (lite) { W.rect('trim', u0, u1, SIGN - 0.1, BOX, 0.1, RIB); return; } const n = Math.round((u1 - u0) / 0.85), w = (u1 - u0) / n, t = W.T(0);
    for (let i = 0; i < n; i++) for (const [a, c, za, zc] of [[0, 0.5, 0.03, 0.17], [0.5, 1, 0.17, 0.03]]) { const x = u0 + (i + a) * w, y = u0 + (i + c) * w, s = (za - zc) / (w / 2), l = Math.hypot(1, s), m = [(W.n[0] + t[0] * s) / l, 0, (W.n[1] + t[2] * s) / l]; k.quad('trim', [W.P(x, SIGN - 0.1, za), W.P(y, SIGN - 0.1, zc), W.P(y, BOX, zc), W.P(x, BOX, za)], [m, m, m, m], [x / 3, SIGN / 3, y / 3, SIGN / 3, y / 3, BOX / 3, x / 3, BOX / 3], RIB); }
  };
  ribs(E, 0, E.L); ribs(N, 0, N.L); for (const W of [E, N]) { W.box('trim', 0, W.L, BOX - 0.02, BOX + 0.12, -0.35, 0.16, RIB); if (!lite) for (const h of [0.55, 0.95]) W.box('vertex', 0.4, W.L - 0.4, BOX + h, BOX + h + 0.04, -0.3, -0.26, STEEL); }
  for (const [W, u, c, d] of [[E, E.L - 6.2, '#8d5a68', '#e6cfd2'], [N, 3.6, '#2c3b46', '#9fc6ae']]) { W.box('vertex', u, u + 3.6, SIGN + 0.35, BOX - 0.25, 0.1, 0.24, col(c)); if (!lite) { W.rect('vertex', u + 0.7, u + 2.9, SIGN + 0.9, BOX - 1.3, 0.26, col(d)); write(k, W, 'TEATRE', u + 0.45, BOX - 0.8, 0.42, 0.27, FRAME); } }
  const S = wall(SW, SE, 3), O = wall(NW, SW, 4); S.rect('trim', 0, S.L, -3, BOX, 0, RIB); O.rect('trim', 0, O.L, -3, BOX, 0, RIB); k.polygon('vertex', [NW, NE, SE, SW], base + BOX - 0.3, DECK);

  // ---- the offices: bands of concrete that bulge, rows of windows between white posts
  const A = 0.31, C = 0.35, a0 = 0.03;   // the wing over the south side, the front of the wing over the avenue
  const offices = (W, first, last, open = 0, plain = false) => {
    const n = Math.max(1, Math.round(W.L / 1.5)), w = W.L / n;
    for (let f = first; f <= last; f++) {
      const y = BOX + f * STEP, y1 = y + 1.7, top = y + STEP;
      if (f === first && first > 0) W.profile('trim', 0, W.L, [[0, y - 1.35], [OUT, y - 0.95], [OUT, y - 0.25], [0.12, y]], BAND);
      W.profile('trim', 0, W.L, [[0.12, y1], [OUT, y1 + 0.3], [OUT, top - 0.25], [0.12, top]], BAND);
      if (f === last && open) W.rect('vertex', Math.max(0, W.L - open), W.L, y, y1, -1.6, DARK);
      const m = f === last ? W.L - open : W.L; if (m <= 0) continue; if (lite || plain) { W.rect('vertex', 0, m, y, y1, 0.06, GLASS); if (!plain) W.rect('vertex', 0, m, y + 1.5, y1, 0.08, FRAME); continue; }
      for (let i = 0; i < n; i++) { const x = i * w; if (x >= m - 0.1) break; const q = rand(f * 17.3 + i * 3.1 + W.L), cell = q > 0.93 ? 5 + Math.floor(q * 100) % 3 : Math.floor(q * 40) % 5, cx = cell % 4, cy = 1 - Math.floor(cell / 4); W.image('room', x + 0.17, x + w - 0.17, y + 0.12, y1, -0.05, [cx / 4 + 0.004, cy / 2 + 0.004, (cx + 1) / 4 - 0.004, (cy + 1) / 2 - 0.004]); W.rect('vertex', x + 0.17, x + w - 0.17, y, y + 0.12, 0.02, FRAME); W.box('vertex', x - 0.17, x + 0.17, y, y1, -0.05, 0.06, FRAME); }
      W.box('vertex', m - 0.17, m, y, y1, -0.05, 0.06, FRAME);
    }
  };
  // a plain core behind the glass: it is never seen, the shadow of the house is its
  const core = (q, y0) => { for (let i = 0; i < 4; i++) { const W = wall(q[i], q[(i + 1) % 4]); W.rect('plaster', 0.3, W.L - 0.3, y0, TOP - 1, -0.3, DARK); } };
  const ring = (q, first) => { for (const y of [BOX + first * STEP - (first ? 1.35 : 0.3)]) k.quad('vertex', q.map(([x, z]) => [x, base + y, z]), Array(4).fill([0, -1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], DARK); k.polygon('vertex', q, base + TOP - 0.35, DECK); core(q, BOX + (first ? 2 : 0)); };
  offices(wall(Q(0, a0), Q(A, a0), 5), 1, ROWS - 1, 99); offices(wall(Q(A, a0), Q(A, C), 6), 1, ROWS - 1, 0); ring([Q(0, a0), Q(A, a0), Q(A, C), Q(0, C)], 1);
  // the loggia at the end of the wing: open on top, a pillar in the dark
  { const W = wall(Q(0, a0), Q(A, a0)), y = BOX + (ROWS - 1) * STEP; W.box('vertex', W.L * 0.5 - 0.12, W.L * 0.5 + 0.12, y, y + 1.7, -0.6, -0.35, FRAME); W.box('vertex', 0, W.L, y + 0.75, y + 0.8, 0.1, 0.14, STEEL); }
  offices(wall(Q(A + 0.07, C), Q(1, C), 7), 0, ROWS - 1, 2.6); offices(wall(Q(1, C), Q(1, 1), 8), 0, ROWS - 1, 0); offices(wall(Q(1, 1), Q(0, 1), 9), 0, ROWS - 1, 0, true); offices(wall(Q(0, 1), Q(0, a0), 10), 1, ROWS - 1, 0, true);
  ring([Q(A, C), Q(1, C), Q(1, 1), Q(A, 1)], 0); k.polygon('vertex', [Q(0, C), Q(A, C), Q(A, 1), Q(0, 1)], base + TOP - 0.35, DECK);
  // the grey joint between the wings, the stair box on the deck, the legs under the hanging end
  { const J = wall(Q(A, C + 0.02), Q(A + 0.07, C + 0.02), 11); J.rect('vertex', 0, J.L, BOX - 0.3, TOP, 0, GREY); if (!lite) for (let f = 0; f < ROWS; f++) J.rect('vertex', 0.2, J.L - 0.2, BOX + f * STEP + 0.4, BOX + f * STEP + 1.7, 0.05, GLASS); }
  const slab = (s0, s1, t0, t1, y0, y1, c, m = 'vertex') => { const q = [Q(s0, t0), Q(s1, t0), Q(s1, t1), Q(s0, t1)]; for (let i = 0; i < 4; i++) wall(q[i], q[(i + 1) % 4]).rect(m, 0, Math.hypot(q[i][0] - q[(i + 1) % 4][0], q[i][1] - q[(i + 1) % 4][1]), y0, y1, 0, c); k.polygon('vertex', q, base + y1, c); };
  slab(A * 0.15, A + 0.12, 0.12, C, BOX - 0.3, BOX + 1.75, GREY); slab(0.02, 0.05, 0.05, 0.065, BOX - 0.3, BOX + 1.8, GRANITE); slab(A - 0.04, A - 0.01, 0.05, 0.065, BOX - 0.3, BOX + 1.8, GRANITE);
  // on the roof: screens of metal mesh, the white cube of the sign on its steel legs
  slab(0.42, 0.86, C + 0.08, 0.92, TOP - 0.4, TOP + 2.1, MESH); slab(0.04, A - 0.03, 0.17, C + 0.03, TOP - 0.4, TOP + 1.5, MESH);
  { const s0 = 0.05, s1 = 0.2, t0 = 0.05, t1 = 0.14; for (const s of [s0, s1 - 0.012]) for (const t of [t0, t1 - 0.007]) slab(s, s + 0.012, t, t + 0.007, TOP - 0.4, TOP + 3.2, STEEL); slab(s0, s1, t0, t1, TOP + 3.2, TOP + 6.8, FRAME); const q = [Q(s0, t0), Q(s1, t0), Q(s1, t1), Q(s0, t1)]; k.quad('vertex', q.map(([x, z]) => [x, base + TOP + 3.2, z]), Array(4).fill([0, -1, 0]), [0, 0, 1, 0, 1, 1, 0, 1], DARK); }
}
