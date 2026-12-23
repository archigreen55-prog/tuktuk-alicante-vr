// More monuments of the town, after open photos (docs/report-real-look.md). Same form as in monuments.js: [name, x, z, turn, draw, radius that stops a car].
// Places from OpenStreetMap: quijano, heroes, archer, cannon, sempere. The knights stand on the terrace of the castle, where the ground is flat. The others stand where their photos show them, to a few metres.
import { col } from './kit.js';

const WHITE = col('#f1ede4', 1), PALE = col('#e9ddc6', 0.98), STONE = col('#e2c6a0', 0.95), GREY = col('#a8a297', 0.9), DARK = col('#35342f', 0.7), BRONZE = col('#4b4a40', 0.75), RUST = col('#6b4a36', 0.75), CORTEN = col('#7b4a30', 0.85), STEEL = col('#c3c8ca', 1.05), SLATE = col('#4a5058', 0.9), PLINTH = col('#d9cdb4', 1), WATER = col('#6fa9a6', 0.9);

// a straight tube between two points in the frame of the monument
function rod(q, a, b, r, c, mat = 'vertex', n = 6) {
  if (q.k.lite) n = 3; const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, u = d.map((v) => v / l), t = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = (p, s) => [p[1] * s[2] - p[2] * s[1], p[2] * s[0] - p[0] * s[2], p[0] * s[1] - p[1] * s[0]];
  let e = x(u, t); const el = Math.hypot(...e); e = e.map((v) => v / el); const f = x(u, e), O = q.P(0, 0, 0), dir = (v) => q.P(v[0], v[1], v[2]).map((w, i) => w - O[i]);
  for (let i = 0; i < n; i++) { const A = (i / n) * 6.2832, B = ((i + 1) / n) * 6.2832, m = (g) => e.map((v, j) => v * Math.cos(g) + f[j] * Math.sin(g)), p = (o, g) => { const w = m(g); return q.P(...o.map((v, j) => v + w[j] * r)); }; q.k.quad(mat, [p(a, A), p(a, B), p(b, B), p(b, A)], [dir(m(A)), dir(m(B)), dir(m(B)), dir(m(A))], [0, 0, 1, 0, 1, 1, 0, 1], c); }
}
const sheet = (q, pts, n, c, mat = 'vertex') => { const O = q.P(0, 0, 0), N = q.P(...n).map((v, i) => v - O[i]); for (const s of [1, -1]) q.k.quad(mat, pts.map((p) => q.P(p[0] + n[0] * 0.015 * s, p[1], p[2] + n[2] * 0.015 * s)), Array(4).fill(N.map((v) => v * s)), [0, 0, 1, 0, 1, 1, 0, 1], c); };

// the pantheon of the governor Quijano (1857): an obelisk on a tall chest, four mourning virtues at its corners, a low iron fence
function quijano(q) {
  q.square('stone', 3.2, -0.4, 0.35, GREY); q.square('trim', 2.7, 0.35, 0.75, WHITE); q.square('trim', 2.15, 0.75, 1.9, WHITE, 0.12); q.square('trim', 2.2, 1.9, 2.1, WHITE, 0.1);
  for (const a of [0, 1, 2, 3]) { const c = Math.cos(a * 1.5708), s = Math.sin(a * 1.5708); q.turn3('trim', c * 2.05 - s * 2.05, s * 2.05 + c * 2.05, 0.75, [[0.75, 0], [0.7, 0.75], [0.5, 0.85], [0, 0.86]], 8, WHITE); q.figure('mourner', 'trim', c * 1.95 - s * 1.95, 1.55, s * 1.95 + c * 1.95, a * 1.5708 + 0.785, 1.25, WHITE);
    const pl = (d, h0, h1, wd, col_) => sheet(q, [[c * d - s * -wd, h0, s * d + c * -wd], [c * d - s * wd, h0, s * d + c * wd], [c * d - s * wd, h1, s * d + c * wd], [c * d - s * -wd, h1, s * d + c * -wd]], [c, 0, s], col_); pl(2.12, 0.95, 1.7, 0.75, SLATE); pl(1.31, 2.8, 4.1, 0.6, SLATE); }
  q.square('trim', 1.42, 2.1, 2.5, WHITE, 0.06); q.square('trim', 1.32, 2.5, 4.5, WHITE, 0.05); q.square('trim', 1.42, 4.5, 4.72, WHITE, -0.12); q.square('trim', 1.6, 4.72, 4.95, WHITE, 0.02); q.square('trim', 1.15, 4.95, 5.7, WHITE, 0.2);
  for (const a of [-1, 1]) for (const b of [-1, 1]) q.turn3('trim', a * 1.25, b * 1.25, 4.95, [[0.28, 0], [0.32, 0.25], [0.2, 0.5], [0.02, 0.62]], 8, WHITE);
  q.square('trim', 0.8, 5.7, 5.95, WHITE); q.square('trim', 0.66, 5.95, 12.6, WHITE, 0.24); q.square('trim', 0.42, 12.6, 13.0, WHITE, 0.36); for (const y of [8.1, 9.6]) q.box('vertex', 0.4, 0.66 - (y - 5.95) * 0.034, -0.4, 0.4, y, y + 0.09, DARK);
  if (q.k.lite) return; const R = 3.9, n = 26; for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1]]) { for (let i = 0; i < n; i++) { const t = -R + (2 * R * i) / n, p = (y, tt = t) => (ax ? [tt, y, sg * R] : [sg * R, y, tt]); rod(q, p(-0.1), p(0.95), 0.016, DARK, 'iron', 4); } for (const y of [0.2, 0.8]) rod(q, ax ? [-R, y, sg * R] : [sg * R, y, -R], ax ? [R, y, sg * R] : [sg * R, y, R], 0.02, DARK, 'iron', 4); }
}
// the stone frog of the Parque de Quijano
function frog(q) { const c = PALE; q.turn3('stone', 0, 0, 0, [[0.62, -0.2], [0.6, 0.35], [0.52, 0.42], [0, 0.43]], 10, STONE); q.figure('frog', 'trim', 0, 0.42, 0, 0, 1, c, 0, 0.7); }
// Ruperto Chapí in front of the theatre: a cream bust with a cloak over its shoulder, lilies round the foot
function chapi(q) { q.square('trim', 0.62, -0.2, 0.25, PLINTH); q.square('trim', 0.47, 0.25, 2.1, PLINTH, 0.05); q.box('vertex', 0.455, 0.47, -0.27, 0.27, 0.45, 0.95, SLATE); if (!q.k.lite) for (const [y, w] of [[1.7, 0.2], [1.5, 0.3], [1.28, 0.32]]) q.box('vertex', 0.44, 0.452, -w, w, y, y + 0.07, STONE); q.figure('bust', 'trim', 0, 2.1, 0, 0, 1.35, PLINTH, { beard: 1, hair: 1 }, 0.5); lilies(q, 1.7, 34); }
const lilies = (q, R, n) => { if (q.k.lite) return; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.75 + (R - 0.75) * ((i * 0.618) % 1), x = Math.cos(a) * r, s = Math.sin(a) * r; for (let j = 0; j < 5; j++) { const t = a * 3 + j * 1.2566, dx = Math.cos(t) * 0.34, ds = Math.sin(t) * 0.34, w = [-Math.sin(t) * 0.03, Math.cos(t) * 0.03], c = col(j % 2 ? '#4d6b33' : '#3d5a2b', 0.9); sheet(q, [[x - w[0], 0, s - w[1]], [x + w[0], 0, s + w[1]], [x + dx * 0.7 + w[0], 0.42, s + ds * 0.7 + w[1]], [x + dx, 0.5, s + ds]], [Math.cos(t), 0.3, Math.sin(t)], c); } } };
// Carlos Arniches (Daniel Bañuls): a tall block with his medal, the figures of his theatre standing out of the stone above
function arniches(q) { q.square('stone', 1.05, -0.2, 0.12, GREY); q.square('trim', 0.8, 0.12, 0.8, PALE); q.square('trim', 0.5, 0.8, 3.0, PALE, 0.02); if (!q.k.lite) { for (const y of [1.55, 2.3]) q.box('vertex', -0.505, 0.505, -0.505, 0.505, y, y + 0.015, STONE); q.box('trim', 0.49, 0.53, -0.2, 0.2, 2.42, 2.9, WHITE); q.box('trim', 0.49, 0.51, -0.3, 0.3, 1.0, 2.2, WHITE); } q.box('trim', -0.42, 0.0, -0.42, 0.42, 3.0, 5.0, PALE, 0.03); q.figure('mourner', 'trim', 0.12, 3.0, 0.16, 0.1, 1.3, PALE, 0, 0.6); q.figure('mourner', 'trim', 0.06, 3.35, -0.18, -0.4, 1.1, PALE, 0, 0.6); }
// Francisco Javier Balmis: a dark bronze bust on a leaning pillar of rusted steel with a glass plate
function balmis(q) { q.box('vertex', -0.2, 0.2, -0.42, 0.42, -0.1, 1.85, CORTEN); q.box('vertex', 0.2, 0.215, -0.3, 0.3, 0.75, 1.72, col('#8f9a9e', 0.95)); q.figure('bust', 'vertex', 0, 1.85, 0, 0, 1.25, DARK, { hair: 1 }, 0.5); }
// Eugenio Barrejón: a small black bust on a white pillar in three steps
function barrejon(q) { q.square('trim', 1.0, -0.2, 0.3, WHITE); q.square('trim', 0.8, 0.3, 0.75, WHITE, 0.1); q.square('trim', 0.56, 0.75, 2.6, WHITE, 0.06); q.square('trim', 0.66, 2.6, 2.8, WHITE, 0.04); q.square('trim', 0.4, 2.8, 3.2, WHITE, 0.08); q.box('vertex', 0.53, 0.56, -0.3, 0.3, 1.2, 1.9, DARK); q.turn3('vertex', 0, 0, 3.2, [[0.2, 0], [0.12, 0.12], [0.16, 0.25]], 10, DARK); q.figure('bust', 'vertex', 0, 3.42, 0, 0, 1.2, DARK, { beard: 1 }, 0.5); }
// "Gracias Alicante", from the French of Algeria (Toni Marí Sart, 2014): one arrives with two suitcases, the other opens his arms
function pieds(q) {
  const c = RUST; q.figure('thinMan', 'vertex', -0.75, 0, 0.2, 0.0, 1.25, c, { bags: 1 }); q.figure('thinMan', 'vertex', 0.95, 0, -0.2, 3.1416, 1.2, c, {});
  for (const s of [0.42, -0.42]) { q.box('vertex', -1.05, -0.35, 0.2 + s * 1.25 - 0.1, 0.2 + s * 1.25 + 0.1, 0.35, 0.88, c); }
  q.turn3('vertex', 0, 0, 0, [[2.35, -0.1], [2.3, 0.16], [0, 0.2]], 24, col('#5a7f3a', 0.85)); if (q.k.lite) return;
  q.plants(2.2, 0.42, 60, ['mixed', 'red', 'bush', 'pink', 'mixed'], 0.3); q.plants(2.3, 0.8, 9, ['agave', 'basil', 'agave'], 2.0);
}
// To the heroes of the War of Independence: a fluted column with a stone cone in the middle of the roundabout below San Fernando
function heroes(q) {
  q.square('stone', 1.3, -0.4, 0.5, GREY); q.square('stone', 0.95, 0.5, 2.0, PALE, 0.05); q.square('trim', 1.02, 2.0, 2.2, PALE, 0.1); q.turn3('trim', 0, 0, 2.2, [[0.62, 0], [0.66, 0.12], [0.5, 0.25]], 16, PALE); q.turn3('trim', 0, 0, 2.4, [[0.46, 0], [0.4, 5.2]], q.k.lite ? 8 : 20, STONE); if (!q.k.lite) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; rod(q, [Math.cos(a) * 0.46, 2.5, Math.sin(a) * 0.46], [Math.cos(a) * 0.4, 7.5, Math.sin(a) * 0.4], 0.035, PALE, 'trim', 4); }
  q.turn3('trim', 0, 0, 7.6, [[0.4, 0], [0.5, 0.15], [0.62, 0.4]], 16, PALE); q.square('trim', 0.66, 8.0, 8.2, PALE); q.turn3('trim', 0, 0, 8.2, [[0.3, 0], [0.24, 0.15], [0.44, 0.45], [0.46, 0.8], [0.34, 1.2], [0.12, 1.45], [0.02, 1.5]], 14, STONE);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + 0.3, r = 3.0; q.turn3('vertex', Math.cos(a) * r, Math.sin(a) * r, 0, [[1.0, 0], [1.25, 0.6], [1.05, 1.25], [0.5, 1.55], [0, 1.6]], 8, col(i % 2 ? '#3f5a2c' : '#4a6632', 0.85)); }
}
// the iron warriors of the castle
const helm = (q, x, s, y) => { q.turn3('vertex', x, s, y, [[0.17, 0], [0.18, 0.25], [0.12, 0.4], [0.02, 0.48]], 8, RUST); };
function knights(q) {
  for (const [x, t, sh] of [[-1.35, 0, 0], [1.35, 3.1416, 1]]) { const m = Math.cos(t); q.turn3('vertex', x, 0, -0.1, [[0.95, 0], [0.95, 0.14], [0, 0.141]], 20, RUST); q.figure('warrior', 'vertex', x, 0.04, 0, t, 1.25, RUST, { arms: [[[0.2, 1.2, 0.34], [0.45, 1.3, 0.2]], [[0.1, 1.15, -0.36], [0.42, 1.22, -0.18]]] }); helm(q, x, 0, 2.0); rod(q, [x + m * 0.5, 1.6, 0.12 * m], [x + m * 1.15, 3.0, 0.5 * m], 0.045, RUST, 'vertex', 4); rod(q, [x + m * 0.45, 1.75, -0.12], [x + m * 0.7, 1.72, 0.38], 0.03, RUST, 'vertex', 4); if (sh) sheet(q, [[x + 0.25, 1.35, 0.35], [x + 0.25, 1.35, 0.95], [x + 0.3, 2.25, 0.95], [x + 0.3, 2.25, 0.35]], [1, 0, 0], RUST); }
}
function archer(q) {
  q.turn3('vertex', 0, 0, -0.1, [[0.8, 0], [0.8, 0.14], [0, 0.141]], 20, RUST); q.figure('warrior', 'vertex', 0, 0.04, 0, 1.5708, 1.25, RUST, { arms: [[[-0.05, 1.42, 0.45], [0, 1.5, 0.75]], [[-0.05, 1.42, -0.42], [0.08, 1.48, -0.12]]] }); helm(q, 0, 0, 2.0);
  const B = Array.from({ length: 13 }, (_, i) => { const a = -1.15 + (i / 12) * 2.3; return [-0.15 - Math.cos(a) * 0.95, 1.9 + Math.sin(a) * 1.25, 0]; }); for (let i = 1; i < 13; i++) rod(q, B[i - 1], B[i], 0.025, RUST, 'vertex', 4); rod(q, B[0], [0.1, 1.88, 0], 0.008, DARK, 'vertex', 3); rod(q, [0.1, 1.88, 0], B[12], 0.008, DARK, 'vertex', 3); rod(q, [0.15, 1.86, 0], [-1.5, 1.98, 0], 0.016, RUST, 'vertex', 4);
}
function lancer(q) { q.turn3('vertex', 0, 0, -0.1, [[0.8, 0], [0.8, 0.14], [0, 0.141]], 20, RUST); q.figure('warrior', 'vertex', 0, 0.04, 0, 0, 1.25, RUST, { arms: [[[0.1, 1.2, 0.36], [0.35, 1.15, 0.4]], [[-0.1, 1.55, -0.36], [0.02, 1.85, -0.3]]] }); helm(q, 0, 0, 2.0); rod(q, [-1.2, 1.75, -0.37], [1.7, 2.8, -0.37], 0.025, RUST, 'vertex', 4); sheet(q, [[0.5, 0.95, 0.2], [0.5, 0.95, 0.75], [0.5, 1.95, 0.85], [0.5, 1.95, 0.1]], [1, 0, 0], RUST); }
function cannon(q) { for (const x of [-0.55, 0.45]) q.box('stone', x - 0.2, x + 0.2, -0.4, 0.4, -0.2, 0.55, STONE); const pr = [[-1.1, 0.24], [-0.95, 0.27], [0.2, 0.2], [1.2, 0.15], [1.3, 0.21], [1.4, 0.19]]; for (let i = 1; i < pr.length; i++) { const [a, r0] = pr[i - 1], [b, r1] = pr[i]; rod(q, [a, 0.78, 0], [b, 0.78, 0], (r0 + r1) / 2, DARK, 'vertex', 10); } rod(q, [-1.25, 0.78, 0], [-1.1, 0.78, 0], 0.09, DARK, 'vertex', 8); }
// "Como una estrella" (Eusebio Sempere, 1978): a twelve-sided body of polished steel tubes on an axis over the round fountain of the Glorieta de la Estrella
function sempere(q) {
  // the dry fountain of the roundabout (photos: Zarateman, Varondán): a low wall in a shallow ring, a sloping roof of slabs, grass round the foot
  const S = q.k.lite ? 24 : 48, SLAB = col('#a98f70', 1.02), TURF = col('#55803a'); q.turn3('stone', 0, 0, 0, [[10.3, -0.3], [10.3, 0.22], [9.9, 0.24], [9.5, 0.1], [8.9, 0.1]], S, GREY); q.turn3('stone', 0, 0, 0, [[8.6, 0], [8.75, 0.55]], S, GREY); q.turn3('stone', 0, 0, 0, [[8.95, 0.55], [8.95, 0.85], [8.8, 0.9]], S, SLAB); q.turn3('stone', 0, 0, 0, [[8.8, 0.9], [4.3, 1.55], [4.3, 1.7]], S, SLAB, { around: 24 }); q.turn3('vertex', 0, 0, 0, [[4.3, 1.62], [3.6, 1.86], [0, 1.95]], S, TURF); q.turn3('vertex', 0, 0, 0, [[0.6, 1.8], [0.55, 2.15], [0.09, 2.2], [0.08, 4.4]], 10, DARK);
  const ax = [[0, 1, 0], [0, -1, 0]]; for (let i = 0; i < 5; i++) for (const m of [1, -1]) { const a = (i + (m > 0 ? 0 : 0.5)) / 5 * 6.2832; ax.push([0.894 * Math.cos(a), 0.447 * m, 0.894 * Math.sin(a)]); } const cy = 4.5;
  for (const v of ax) { const l = Math.hypot(...v), u = v.map((w) => w / l), t = Math.abs(u[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]; let e = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; const el = Math.hypot(...e); e = e.map((w) => w / el); const f = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], n = q.k.lite ? 6 : 16;
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = 0.33 * (1 - 0.12 * Math.abs(Math.sin(a * 2.5))), len = 0.85 + (u[1] > 0.8 ? 1.5 : 0) + 0.2 * Math.cos(a * 5), p = (d) => [0, 1, 2].map((j) => u[j] * d + (e[j] * Math.cos(a) + f[j] * Math.sin(a)) * r + (j === 1 ? cy : 0)); rod(q, p(0.45), p(0.45 + len), 0.026, STEEL, 'metal', 5); } }
}
// 25 May 1938, the bombing of the market: a steel plate with three hundred holes in the pavement behind it
function may25(q) { const W = 2.6, H = 2.1; q.box('metal', -H, H, -W, W, -0.1, 0.035, STEEL); if (q.k.lite) return; const y = 0.042, up = Array(4).fill([0, 1, 0]), mark = (x, s, a, b, t) => { const c = Math.cos(t), d = Math.sin(t); q.k.quad('vertex', [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => q.P(x + u * c - v * d, y, s + u * d + v * c)), up, [0, 0, 1, 0, 1, 1, 0, 1], DARK); }; for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) mark(-H + 0.35 + i * 0.33, -W + 0.25 + j * 0.3, 0.07, 0.014, (i * 7 + j * 5) % 4 * 0.7); for (const [x, w] of [[1.35, 1.9], [1.6, 2.2], [1.85, 1.1]]) for (let j = 0; j < 18; j++) if (j % 6 !== 5) mark(x, -w + (j + 0.5) * (2 * w / 18), 0.06, w / 26, 0); }
// "Despertar" (Margot González, 2002) below the castle lift, her face to the sea: bronze with green streaks of patina, on a low drum of concrete with its plate
function despertar(q) {
  q.turn3('stone', 0, 0, 0, [[0.92, -0.35], [0.9, 0.72], [0.86, 0.75], [0, 0.752]], q.k.lite ? 10 : 28, col('#a39c8d', 0.95)); q.box('vertex', 0.86, 0.915, -0.29, 0.29, 0.2, 0.58, DARK);
  const from = (q.k.bufs.get('vertex') || { c: [] }).c.length; q.figure('despertar', 'vertex', 0, 0.74, 0, 0, 1.02, col('#ffffff'), 0, 0.6);
  const { p, c } = q.k.bufs.get('vertex'), O = q.P(0, 0.74, 0), A = col('#8c8778', 0.95), B = col('#7fb8a4', 1.05);
  for (let i = from; i < c.length; i += 3) { const y = p[i + 1] - O[1], a = Math.atan2(p[i + 2] - O[2], p[i] - O[0]), w = Math.sin(a * 9 + Math.sin(y * 2.3) * 1.4) * 0.5 + Math.sin(a * 23 + y * 1.7) * 0.3 + Math.sin(y * 7 + a * 3) * 0.2, m = Math.min(1, Math.max(0, 0.75 - y * 0.24 + w * 0.42)); c[i] *= A.r + (B.r - A.r) * m; c[i + 1] *= A.g + (B.g - A.g) * m; c[i + 2] *= A.b + (B.b - A.b) * m; }
}

// the fallen of the Air Force: a rough block and a pale pillar, a dark sail, the winged crest and three airmen behind the hedge
function airmen(q) {
  const LIGHT = col('#f0dcc4', 1.02), ROUGH = col('#e3c8a4', 0.98), DARK = col('#5b5c52', 0.8), n = Array(4).fill([q.c, 0, q.s]), m = Array(4).fill([-q.c, 0, -q.s]);
  q.box('stone', -1.6, 1.0, -1.6, 1.9, -0.3, 0.5, ROUGH); q.box('trim', -0.9, 0.7, -1.0, 1.0, 0.5, 1.2, LIGHT); q.box('stone', -1.3, -0.4, -1.3, -0.6, 0.5, 3.1, ROUGH, 0.06); q.box('stone', -1.2, -0.4, 0.05, 0.75, 0.5, 5.0, ROUGH, 0.05);
  q.box('trim', -1.35, -0.45, -0.72, 0.1, 0.5, 3.4, LIGHT, 0, 0.0); q.box('trim', -1.35, -0.45, -0.72, 0.1, 3.4, 4.0, LIGHT, 0.1, 0.14); q.box('trim', -1.25, -0.55, -0.58, -0.04, 4.0, 9.0, LIGHT, 0.03);
  for (const [x, w] of [[0.12, n], [0.04, m]]) q.k.quad('vertex', [q.P(x, 2.9, 0.3), q.P(x, 4.6, 1.5), q.P(x, 8.0, 0.75), q.P(x, 5.2, 0.42)], w, [0, 0, 1, 0, 1, 1, 0, 1], DARK); q.turn3('vertex', 0.08, 0.36, 2.6, [[0.1, 0], [0.16, 0.12], [0.06, 0.3]], 8, DARK);
  // the crest: a shield between two wings, laurel to its side
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.k.quad('vertex', [q.P(0.75, 2.3 + i * 0.1, 0.4 + s * 0.1), q.P(0.7, 2.25 + i * 0.16, 0.4 + s * (0.75 + i * 0.12)), q.P(0.66, 2.42 + i * 0.16, 0.4 + s * (0.85 + i * 0.13)), q.P(0.75, 2.42 + i * 0.1, 0.4 + s * 0.1)], n, [0, 0, 1, 0, 1, 1, 0, 1], i % 2 ? BRONZE : DARK);
  q.k.quad('vertex', [q.P(0.75, 1.2, 0.25), q.P(0.75, 1.2, 0.55), q.P(0.8, 2.45, 1.0), q.P(0.8, 2.45, -0.2)], n, [0, 0, 1, 0, 1, 1, 0, 1], DARK); q.turn3('vertex', 0.8, 0.4, 2.35, [[0.02, -0.16], [0.14, 0], [0.02, 0.16]], 8, BRONZE); q.box('vertex', 0.45, 0.62, 1.05, 1.7, 1.2, 3.1, DARK, 0.03, 0.22);
  for (const [x, s, t] of [[1.5, -0.35, 0.1], [1.35, 1.55, 0.35], [1.0, 2.25, 0.6]]) q.person('vertex', x, 0, s, t, 1.12, BRONZE, { jacket: 1, arms: [[[0.03, 1.15, 0.27], [0.16, 0.95, 0.2]], [[-0.02, 1.15, -0.27], [0.08, 0.9, -0.27]]], ...(s > 0 ? { hat: 1 } : {}) });
}

// the Nativity (association of crib makers, 1984) on the boulevard of Óscar Esplà: a frame of ochre bronze with a comet and a ribbon, the family inside, on a block of washed concrete.
// After open photos (Wikimedia Commons: Varondán); the place is read off the photos (the bank and the arcade behind it), to some twenty metres
function nativity(q) {
  const G = col('#b08a45', 1.05), L = col('#c9a667', 1.05), U = (px, py, d = 0) => [d, 1.2 + (1290 - py) / 522, -(px - 627) / 522], line = (P, r, c, d = 0) => { const n = q.k.lite ? 1 : 5, out = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, e, f] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let j = 0; j < n; j++) { const t = j / n; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (e[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * e[k] - f[k]) * t * t + (3 * b[k] - a[k] - 3 * e[k] + f[k]) * t ** 3))); } } out.push(P[P.length - 1]);
    for (let i = 1; i < out.length; i++) { const t = (i - 0.5) / (out.length - 1), over = (u, v) => [u[0] + (u[0] - v[0]) * 0.12, u[1] + (u[1] - v[1]) * 0.12]; rod(q, U(...over(out[i - 1], out[i]), d), U(...over(out[i], out[i - 1]), d), r * (0.8 + 0.45 * t), c, 'vertex', 8); } };
  q.square('trim', 0.4, -0.2, 0.18, GREY); q.square('trim', 0.46, 0.18, 1.2, col('#c8b9a0', 0.95), 0.01); q.box('vertex', 0.455, 0.48, -0.28, 0.28, 0.55, 1.03, G);
  for (const m of [1, -1]) { q.box('vertex', -0.14, 0.02, m * 0.215 - 0.068, m * 0.215 + 0.068, 1.2, 3.0, G); q.box('vertex', -0.14, 0.02, m * 0.13 - 0.05, m * 0.13 + 0.05, 2.78, 3.0, G); } q.box('vertex', -0.14, 0.02, -0.283, 0.283, 2.86, 3.0, G);
  for (const [w, y0, y1, d] of [[0.055, 2.55, 3.36, 0.03], [0.034, 2.55, 3.46, 0.045], [0.014, 2.5, 3.58, 0.06]]) q.box('vertex', -0.02, d, -w, w, y0, y1, L);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + 1.5708, b = (h) => [0.05, 2.43 + Math.sin(a + h) * 0.045, Math.cos(a + h) * 0.045], t = [0.05, 2.43 + Math.sin(a) * (i === 3 ? 0.2 : 0.14), Math.cos(a) * 0.14]; sheet(q, [b(-0.6), t, t, b(0.6)], [1, 0, 0], L); }
  for (let i = 0; i < 8; i++) { const f = (j) => { const t = j / 4 - 1; return [0.09 - 0.04 * t * t, 2.62 + 0.08 * t * t, t * 0.34]; }, a = f(i), b = f(i + 1); sheet(q, [[a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[0], b[1] + 0.11, b[2]], [a[0], a[1] + 0.11, a[2]]], [1, 0, 0], L); }
  const ball = (px, py, r, d) => { const [x, y, z] = U(px, py, d); q.turn3('vertex', x, z, y, [[0, -r * 1.2], [r * 0.8, -r * 0.75], [r, 0], [r * 0.8, r * 0.75], [0, r * 1.15]], 8, L); };
  ball(604, 855, 0.055, 0.1); line([[600, 895], [560, 930], [540, 1010], [548, 1090], [545, 1170], [505, 1285]], 0.048, L, 0.1); line([[610, 895], [622, 960], [600, 1010]], 0.04, L, 0.09); line([[545, 1060], [580, 1090]], 0.035, L, 0.13); line([[545, 1190], [600, 1260], [660, 1292]], 0.04, L, 0.1);
  ball(642, 988, 0.052, 0.13); line([[655, 965], [695, 1020], [722, 1100], [715, 1170], [660, 1130]], 0.05, L, 0.1); line([[715, 1170], [680, 1220], [720, 1290]], 0.045, L, 0.1); line([[655, 1130], [605, 1170], [585, 1240]], 0.03, L, 0.12);
  ball(600, 1048, 0.034, 0.17); line([[605, 1070], [635, 1105]], 0.042, L, 0.16); line([[610, 1070], [632, 1030]], 0.015, L, 0.17); line([[598, 1075], [570, 1088]], 0.015, L, 0.17);
}

export const STATUES = [
  ['quijano', 146, -632, 1.2, quijano, 4.2], ['frog', 158, -625, 2.4, frog, 0.7], ['chapi', 41.3, -38.6, 1.19, chapi, 1], ['arniches', -52, 497, 0.8, arniches, 1.1], ['balmis', -117, 293, 2.2, balmis, 0.6], ['barrejon', -205, 243, 1.3, barrejon, 1.1],
  ['pieds noirs', 6.4, 439, 2.4, pieds, 1.9], ['heroes', -449, -791, 0.6, heroes, 1.5], ['knights', 558, -316, 0.6, knights, 2.3], ['archer', 555, -353, 0.4, archer, 0.9], ['lancer', 545, -338, 0.3, lancer, 0.9], ['cannon', 535, -376, -0.9, cannon, 1.2],
  ['caidos aire', 519.6, 166.6, 1.5, airmen, 1.9], ['sempere', -738, 277, 0, sempere, 10.2], ['25 de mayo', -26, -319, 1.5708, may25, 0], ['despertar', 840, -101, 0.65, despertar, 1], ['natividad', -738.4, 353, -0.19, nativity, 0.6],
];
