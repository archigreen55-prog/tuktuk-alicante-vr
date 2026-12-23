// The houses of the picture postcard: Calle San Rafael from its landing at number 22, and two at its top, redrawn by eye after two photos of Varondán (Wikimedia
// Commons, CC BY-SA 4.0). Which outline is which house was found by fitting the photos to the map (docs/report-real-look.md). Only the fronts on the stairs are here; santaCruz.js
// draws the rest of each house. The lettering on the white house is a private name and is left out.
import { col } from './kit.js';
import { CRUZ, part } from './santaCruzArt.js';
import { COPE, DARK, IRON, LEAF, TILE, belly, pot, ring, rubble, trough, wallPot } from './cruzParts.js';

const BLUE = col('#2577c8'), BAND = col('#1f72cf', 1.35), MINT = col('#79d0bd', 1.1), POTS = col('#2f6fb8'), CEMENT = col('#b3b0a8', 1.1), CURTAIN = col('#8fa9c4'), GREEN = col('#1f7a3d', 1.05), SILL = col('#5b3a30'), OCHRE = col('#dba24a', 1.3);

// a door leaf at the back of its opening
const leaf = (S, h, d, c) => { if (S.k.lite) S.rect('vertex', h.u0, h.u1, h.y0, h.y1, 0.03, c); else S.rect('wood', h.u0, h.u1, h.y0, h.y1, -d, c); };
const pipe = (S, u, T, c) => { if (!S.k.lite) S.box('trim', u - 0.05, u + 0.05, -6, T, 0, 0.1, c); };

// number 22: a blue door under a striped awning with rows of painted pots beside it, the balcony under a second awning, a loggia at the top
function blue({ k, S, F, at, T, pa, wall, r, L }) {
  const d = L * 0.7, g = at(d), y = g + 3.15, v = F.open({ u0: d - 0.46, u1: d + 0.46, y0: g - 0.05, y1: g + 2.2, rise: 0, d: 0.24 }), top = T + pa; leaf(S, v, 0.22, BLUE); ring(S, v, 0.13, BLUE);
  const f = F.window(d - 0.25, 1.15, y + 0.05, y + 2.25, { frame: BLUE, shutter: col('#2b3542'), leaves: 'closed', d: 0.32 }); ring(S, f, 0.17, BLUE);
  const s = F.window(0.8, 0.5, y + 3.35, y + 4.2, { frame: BLUE, shutter: BLUE, d: 0.25, seed: 3 }); ring(S, s, 0.1, BLUE);
  const o = F.open({ u0: d - 1.25, u1: L - 0.18, y0: y + 3.25, y1: Math.min(top - 0.3, y + 5.5), rise: 0, d: 0.95 }); if (k.lite) S.rect('vertex', o.u0, o.u1, o.y0, o.y1, 0.03, DARK); else { S.rect('plaster', o.u0, o.u1, o.y0, o.y1, -0.95, wall.clone().multiplyScalar(0.7)); S.rect('vertex', d - 0.5, d + 0.3, o.y0, o.y0 + 1.95, -0.93, DARK); S.rail(o.u0, o.u1, o.y0, -0.02, 0.9, IRON, false); }
  F.lay(0, L, [[-12, top, 'plaster', wall]]); for (const [a, b] of [[0, v.u0 - 0.13], [v.u1 + 0.13, L]]) S.rect('plaster', a, b, -12, g + 1.12, 0.012, BAND);
  S.box('vertex', d - 1.5, d + 0.8, y - 0.05, y + 0.02, 0, 0.58, IRON); S.rail(d - 1.48, d + 0.78, y + 0.02, 0.55, 0.95, IRON); if (k.lite) return;
  S.rect('vertex', v.u0 + 0.05, v.u1 - 0.12, g + 0.12, g + 1.8, -0.1, CURTAIN); S.image('cruz', d - 0.13, d + 0.13, v.y1 + 0.17, v.y1 + 0.43, 0.04, part('tilesB', 0, 0, 0.25, 0.25), LEAF); const aw = v.y1 + 0.72; S.strip('cruz', d - 1.6, d + 0.84, aw - 0.72, 0.86, aw, 0.03, 0.7, 0.7, LEAF, part('stripes', 0, 0.3, 1, 1)); S.strip('cruz', d - 1.6, d + 0.84, aw - 0.92, 0.86, aw - 0.72, 0.86, 0, 1, LEAF, part('stripes', 0, 0, 1, 0.3));
  S.box('trim', d - 1.4, d + 0.82, y + 2.62, y + 2.8, 0.04, 0.24, wall); S.strip('cruz', d - 1.4, d + 0.82, y + 2.4, 0.3, y + 2.64, 0.22, 0.2, 1, LEAF, part('stripes', 0, 0, 1, 0.45));
  for (let j = 0; j < 3; j++) for (const u of [d - 0.86, d - 1.2, d + 0.78, d + 1.04]) if (u < L - 0.08 && u > 0.1) wallPot(S, u, g + 0.86 + j * 0.42 + (u > d ? 0.12 : 0), r(200 + j * 5 + u), true);
  for (const [u, h] of [[d - 1.36, 1.5], [d + 0.66, 1.75]]) wallPot(S, u, y + h, r(230 + h), true); pipe(S, L - 0.07, top, wall); S.box('trim', L - 0.42, L - 0.16, g + 2.35, g + 2.8, 0, 0.12, wall);
  for (const [u, n, c] of [[L - 0.2, 1.35, 'bush'], [L - 0.62, 0.95, 'agave'], [0.35, 1.2, 'bush'], [0.75, 0.85, 'red']]) { const q = S.P(u, 0, 0.36); pot(k, q[0], q[2], S.base + at(u) + 0.02, n, r(240 + u * 9), true, c); }
}

// the white house opposite: rough stone showing at the foot, a mint door, a grille of turned iron, deep openings without frames, a balcony on a moulding, a heavy cornice
function mint({ k, S, F, at, T, pa, wall, r, L }) {
  const d = L * 0.76, g = at(d), y = g + 3.4, o = { frame: col('#eceae4'), shutter: col('#e6e2d8'), lit: 0 }, v = F.open({ u0: d - 0.52, u1: d + 0.52, y0: g + 0.12, y1: g + 2.6, rise: 0, d: 0.08 }), w = L * 0.36, e = F.open({ u0: w - 0.46, u1: w + 0.46, y0: at(w) + 1.05, y1: at(w) + 2.85, rise: 0, d: 0.2 });
  leaf(S, v, 0.07, MINT); F.window(w, 0.92, y + 0.15, Math.min(T - 0.95, y + 2.3), { ...o, d: 0.5, seed: 2 }); F.window(d - 0.05, 0.98, y + 0.05, Math.min(T - 0.9, y + 2.3), { ...o, d: 0.42, seed: 5 }); F.lay(0, L, [[-12, T + pa, 'plaster', wall]]);
  rubble(S, 0, v.u0 - 0.06, -12, g + 0.95, 0.03); rubble(S, v.u1 + 0.06, L, -12, g + 1.25, 0.03);
  S.profile('trim', d - 1.05, Math.min(L, d + 1.05), [[0, y - 0.46], [0.34, y - 0.36], [0.48, y - 0.2], [0.62, y - 0.16], [0.62, y], [0, y]], wall); S.rail(d - 1, Math.min(L, d + 1.05) - 0.05, y, 0.57, 1.02, IRON);
  S.profile('trim', 0, L, [[0, T - 0.62], [0.1, T - 0.56], [0.14, T - 0.34], [0.3, T - 0.2], [0.36, T], [0.52, T + 0.08], [0.52, T + 0.2], [0, T + 0.2]], wall); if (k.lite) { S.rect('vertex', e.u0, e.u1, e.y0, e.y1, 0.03, DARK); return; }
  S.rect('vertex', e.u0, e.u1, e.y0, e.y1, -0.2, DARK); S.image('cruz', e.u0, e.u1, e.y0, e.y1, 0.05, CRUZ.belly, LEAF); for (const t of [0.12, 0.5, 0.88]) S.box('vertex', e.u0 - 0.05, e.u1 + 0.05, e.y0 + (e.y1 - e.y0) * t - 0.02, e.y0 + (e.y1 - e.y0) * t + 0.03, 0.02, 0.08, IRON);
  const m = d, c = col('#58ab99'); S.rect('vertex', m - 0.012, m + 0.012, v.y0, v.y1, -0.06, DARK); for (const q of [-0.27, 0.27]) for (const [a, b] of [[0.12, 0.85], [1.0, 2.25]]) for (const [u0, u1, y0, y1] of [[m + q - 0.17, m + q - 0.15, a, b], [m + q + 0.15, m + q + 0.17, a, b], [m + q - 0.17, m + q + 0.17, a, a + 0.02], [m + q - 0.17, m + q + 0.17, b - 0.02, b]]) S.rect('vertex', u0, u1, v.y0 + y0, v.y0 + y1, -0.062, c); S.box('vertex', m - 0.1, m - 0.04, v.y0 + 1.02, v.y0 + 1.07, -0.07, 0.02, IRON);
  S.box('stone', d - 0.7, d + 0.7, g - 0.6, g + 0.12, 0, 0.28, COPE); S.box('trim', 0.1, d + 0.7, v.y1 + 0.2, v.y1 + 0.3, 0, 0.12, wall); S.box('vertex', L - 0.32, L - 0.2, g + 1.5, g + 1.75, 0, 0.05, col('#dcdad2')); trough(S, d + 0.35, Math.min(L, d + 1.02), y + 0.72, 0.78, r(260));
  const q = S.P(L - 0.05, 0, 0.42); pot(k, q[0], q[2], S.base + at(L - 0.1) + 0.02, 1.5, r(262), false, 'agave'); const p = S.P(L + 0.7, 0, 0.55); pot(k, p[0], p[2], S.base + at(L) + 0.02, 1.9, r(264), true, 'bush');
}

// the next one up: a red edge of tiles, a tiled brow over the balcony door, blue pots hanging on the rail, a cement foot
function red({ k, S, F, at, T, pa, wall, r, L }) {
  const d = L * 0.42, g = at(d), y = g + 3.05, v = F.open({ u0: d - 0.46, u1: d + 0.46, y0: g - 0.05, y1: g + 2.3, rise: 0, d: 0.34 }); leaf(S, v, 0.32, col('#5b5750')); const f = F.window(d + 0.1, 0.95, y + 0.05, Math.min(T - 0.3, y + 2.15), { frame: col('#eceae4'), shutter: col('#d8d3c8'), d: 0.36, seed: 4 });
  F.lay(0, L, [[-12, T + pa, 'plaster', wall]]); for (const [a, b] of [[0, v.u0], [v.u1, L]]) S.rect('plaster', a, b, -12, g + 1.15, 0.012, CEMENT);
  S.box('vertex', d - 1.2, d + 1.25, y - 0.1, y + 0.02, 0, 0.75, col('#4a3a30')); S.rail(d - 1.18, d + 1.23, y + 0.02, 0.72, 1.0, IRON); S.strip('tile', 0, L, T + pa - 0.1, 0.3, T + pa + 0.14, 0, 0.85, 0.5, TILE); if (k.lite) return;
  S.strip('tile', f.u0 - 0.28, f.u1 + 0.28, f.y1 + 0.12, 0.36, f.y1 + 0.42, 0.02, 0.8, 0.55, TILE); S.rect('vertex', 0, L, T + pa - 0.13, T + pa - 0.08, 0.3, col('#7a3a2c')); S.rect('vertex', d - 0.09, d + 0.09, v.y1 + 0.16, v.y1 + 0.34, 0.02, col('#dcdad2')); pipe(S, L - 0.09, T, wall);
  for (let i = 0; i < 5; i++) { const u = d - 1.02 + i * 0.5, h = y + 0.62 + (i % 2) * 0.12; S.box('vertex', u - 0.13, u + 0.13, h, h + 0.27, 0.74, 0.98, POTS); S.image('cruz', u - 0.32, u + 0.32, h + 0.18, h + 0.85, 0.88, CRUZ[['bush', 'basil', 'bush', 'red', 'bush'][i]], LEAF); }
  for (const [u, n, b, c] of [[L - 0.35, 1.35, true, 'bush'], [L - 0.95, 1.05, true, 'agave'], [L - 1.4, 0.9, false, 'red'], [0.4, 1.5, true, 'bush']]) { const q = S.P(u, 0, 0.4); pot(k, q[0], q[2], S.base + at(u) + 0.02, n, r(280 + u * 7), b, c); }
}

// at the top of the stairs: a foot of flat stones with a level edge, on it one tall green window with a sill of dark tiles and a rail across
function green({ k, S, F, at, T, pa, wall, r, L }) {
  const g = at(L * 0.4), foot = g + 1.12, o = { frame: GREEN, shutter: GREEN }, v = F.open({ u0: 0.12, u1: 0.9, y0: at(0.5) - 0.05, y1: at(0.5) + 2.15, rise: 0, d: 0.3 }), w = F.window(L * 0.55, 0.92, foot + 0.04, foot + 1.9, { ...o, d: 0.34, seed: 6 }); leaf(S, v, 0.28, GREEN);
  F.window(L * 0.34, 0.85, g + 3.7, Math.min(T - 0.3, g + 5.2), { ...o, d: 0.3, seed: 8 }); F.window(L * 0.76, 0.85, g + 3.7, Math.min(T - 0.3, g + 5.2), { ...o, d: 0.3, seed: 9 }); F.lay(0, L, [[-12, T + pa, 'plaster', wall]]);
  for (const [a, b] of [[0, v.u0], [v.u1, L]]) { rubble(S, a, b, -12, foot, 0.05); S.flat('trim', a, b, foot, 0, 0.06, 1, wall); } if (k.lite) return;
  S.box('vertex', w.u0 - 0.1, w.u1 + 0.1, foot - 0.03, foot + 0.05, -0.3, 0.17, SILL); S.box('vertex', w.u0 - 0.02, w.u1 + 0.02, foot + 0.52, foot + 0.58, 0.0, 0.06, GREEN);
}
// the next one down: hoods and frames of ochre plaster round every opening, a grille with a belly, a balcony on a moulding, a heavy cornice under the tiles
function ochre({ k, S, F, at, T, pa, wall, r, L }) {
  const g = at(0.6), y = g + 2.75, top = Math.min(T - 0.75, y + 2.0), o = { frame: col('#4a3a30'), shutter: col('#3a322c'), lit: 0 }, w = F.window(0.78, 0.7, y + 0.72, top, { ...o, d: 0.26, seed: 1 }), d = F.window(L * 0.64, 0.88, y + 0.04, top, { ...o, leaves: 'closed', d: 0.26, seed: 2 });
  const a = F.open({ u0: 0.2, u1: 1.04, y0: g - 0.05, y1: g + 2.12, rise: 0.24, d: 0.3 }), e = F.open({ u0: L * 0.64 - 0.45, u1: L * 0.64 + 0.45, y0: at(L * 0.64) - 0.05, y1: g + 2.02, rise: 0, d: 0.3 }); F.lay(0, L, [[-12, T + pa, 'plaster', wall]]); for (const h of [a, e]) leaf(S, h, 0.28, col('#4b3a2c'));
  S.profile('trim', 0, L, [[0, T - 0.52], [0.1, T - 0.48], [0.14, T - 0.3], [0.34, T - 0.12], [0.4, T - 0.02], [0.52, T + 0.02], [0.52, T + 0.12], [0, T + 0.12]], OCHRE);
  S.profile('trim', L * 0.64 - 0.95, Math.min(L, L * 0.64 + 1.0), [[0, y - 0.42], [0.26, y - 0.36], [0.36, y - 0.16], [0.5, y - 0.12], [0.5, y], [0, y]], OCHRE); S.rail(L * 0.64 - 0.92, Math.min(L, L * 0.64 + 1.0) - 0.04, y, 0.46, 0.98, IRON); if (k.lite) return;
  for (const [h, low] of [[w, h0(w)], [d, d.y0]]) { for (const [u0, u1] of [[h.u0 - 0.17, h.u0], [h.u1, h.u1 + 0.17]]) S.box('trim', u0, u1, low, h.y1, 0, 0.035, OCHRE); S.profile('trim', h.u0 - 0.24, h.u1 + 0.24, [[0, h.y1], [0.05, h.y1], [0.06, h.y1 + 0.16], [0.17, h.y1 + 0.22], [0.17, h.y1 + 0.3], [0, h.y1 + 0.34]], OCHRE); }
  belly(S, w.u0 - 0.06, w.u1 + 0.06, w.y0 - 0.1, w.y1 - 0.04); ring(S, e, 0.13, OCHRE); for (const [u0, u1] of [[a.u0 - 0.15, a.u0], [a.u1, a.u1 + 0.15]]) S.box('trim', u0, u1, a.y0, a.y1 + 0.02, 0, 0.03, OCHRE); S.profile('trim', a.u0 - 0.18, a.u1 + 0.18, [[0, a.y1], [0.05, a.y1], [0.12, a.y1 + 0.1], [0.12, a.y1 + 0.17], [0, a.y1 + 0.2]], OCHRE);
  S.box('vertex', L - 0.66, L - 0.06, y + 1.28, y + 1.78, 0.06, 0.38, CEMENT); S.rect('vertex', L - 0.6, L - 0.24, y + 1.34, y + 1.72, 0.385, DARK);
}
const h0 = (h) => h.y0 + (h.y1 - h.y0) * 0.35;   // the frame of the window ends a third above its sill
export const POSTCARD = { 'way/269493376': blue, 'way/269492858': mint, 'way/269493370': red, 'way/269534840': green, 'way/269534843': ochre };
