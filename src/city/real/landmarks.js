// Landmarks redrawn by eye from open street photos (see docs/report-real-look.md for the photos and their authors): Casa Carbonell
// and the town hall. Outlines and overall heights come from OpenStreetMap; storeys, openings and ornaments are read off the photos,
// so widths of single windows are approximate. The generic builders leave these houses out; their collision outline stays.
import * as THREE from 'three';
import { pairs } from '../geo.js';
import { Kit, Wall, CELL, col } from './kit.js';
import { MARKET, market } from './market.js';
import { CHURCH, CHURCH_TOWERS, church } from './church.js';
import { THEATRE, theatre } from './theatre.js';
import { ARNICHES, ARNICHES_FRONT, arniches } from './arniches.js';
import { ARENA, ARENA_FRONT, arena } from './arena.js';
import { MARQ, MARQ_FRONT, marq } from './marq.js';
import { STATION, STATION_FRONT, station } from './station.js';
import { ADDA, ADDA_FRONT, adda } from './adda.js';
import { CIVIC_IDS, CIVIC_BUILD, CIVIC_FRONTS } from './civic.js';
import { CHURCHES_IDS, CHURCHES_BUILD, CHURCHES_FRONTS } from './churches.js';
import { CATHEDRAL, CLOISTER, cathedral, cloister } from './cathedral.js';
import { RAMBLA_IDS, RAMBLA_FRONTS, RAMBLA_BUILD, ramblaBays } from './rambla.js';
import { GATES_IDS, GATES_FRONTS, GATES_BUILD, gatesBays } from './gates.js';
import { batchHouses } from './houseBatch.js';
import { pack } from './slim.js';
import { SAVI_IDS, SAVI_FRONTS, SAVI_BUILD, saviBays } from './savi.js';
import { UPPER_IDS, UPPER_FRONTS, UPPER_BUILD, upperBays } from './upper.js';
import { STRAY_IDS, STRAY_FRONTS, STRAY_BUILD, strayBays } from './strays.js';
import { GADEA_IDS, GADEA_FRONTS, GADEA_BUILD, gadeaBays } from './gadea.js';
import { GIRONA_IDS, GIRONA_FRONTS, GIRONA_BUILD, gironaBays } from './girona.js';
import { JUAN_IDS, JUAN_FRONTS, JUAN_BUILD, juanBays } from './jorgeJuan.js';
import { ALTAMIRA_IDS, ALTAMIRA_FRONTS, ALTAMIRA_BUILD, altamiraBays } from './altamira.js';
import { SANJUAN_IDS, SANJUAN_FRONTS, SANJUAN_BUILD } from './sanJuan.js';
import { SANTACRUZ_IDS, SANTACRUZ_FRONTS, SANTACRUZ_BUILD } from './santaCruz.js';
import { CAJAL_IDS, CAJAL_FRONTS, CAJAL_BUILD, cajalBays } from './cajal.js';
import { WATERFRONT_IDS, WATERFRONT_FRONTS, WATERFRONT_BUILD } from './waterfront.js';
import { POSTIGUET_IDS, POSTIGUET_FRONTS, POSTIGUET_BUILD, postiguetBays } from './postiguet.js';
import { FIRSTLINE_IDS, FIRSTLINE_FRONTS, FIRSTLINE_BUILD, firstlineBays } from './firstline.js';
import { ESTELS_IDS, ESTELS_FRONTS, ESTELS_BUILD, estelsBays } from './estels.js';
import { BRUJAS_IDS, BRUJAS_FRONTS, BRUJAS_BUILD, brujasBays } from './brujas.js';
import { SQUARES_IDS, SQUARES_FRONTS, SQUARES_BUILD, squaresBays } from './squares.js';
import { OLDTOWN_IDS, OLDTOWN_FRONTS, OLDTOWN_BUILD, oldtownBays } from './oldtown.js';
import { CHAPELS_IDS, CHAPELS_FRONTS, CHAPELS_BUILD } from './chapels.js';
import { AVENUE_IDS, AVENUE_FRONTS, AVENUE_BUILD, avenueBays } from './avenue.js';
import { CORNERS_IDS, CORNERS_FRONTS, CORNERS_BUILD, cornersBays } from './corners.js';
import { FERNANDO_IDS, FERNANDO_FRONTS, FERNANDO_BUILD, fernandoBays } from './fernando.js';
import { CENTRE_IDS, CENTRE_FRONTS, CENTRE_BUILD, centreBays } from './centre.js';

const CARBONELL = 'relation/21053576', TOWN_HALL = 'way/265207919', TOWN_TOWER = 'way/265207929';   // the last one is the clock tower, drawn with the town hall
const IDS = new Set([CARBONELL, TOWN_HALL, TOWN_TOWER, MARKET, CHURCH, ...CHURCH_TOWERS, THEATRE, ARNICHES, CATHEDRAL, CLOISTER, ...RAMBLA_IDS, ...CENTRE_IDS, ADDA, MARQ, STATION, ...CIVIC_IDS, ...CHURCHES_IDS, ...FERNANDO_IDS, ...CORNERS_IDS, ...AVENUE_IDS, ...CHAPELS_IDS, ...OLDTOWN_IDS, ...GATES_IDS, ...SQUARES_IDS, ...BRUJAS_IDS, ...ESTELS_IDS, ...SAVI_IDS, ...UPPER_IDS, ...ALTAMIRA_IDS, ...STRAY_IDS, ...GIRONA_IDS, ...GADEA_IDS, ...JUAN_IDS, ...FIRSTLINE_IDS, ...POSTIGUET_IDS, ...CAJAL_IDS, ...WATERFRONT_IDS, ...SANTACRUZ_IDS, ...SANJUAN_IDS, ARENA]);
export const landmarkIds = () => IDS;

const IRON = col('#17181a'), BRONZE = col('#4a3a24'), BLACK = col('#0c0d0e');

// ---------- Casa Carbonell ----------
const CREAM = col('#fff3df', 1.13), SAND = col('#ffdcc0', 1.32), FRAME = col('#e8dfcd'), BROWN = col('#3d2622');
const Y = { arch: 3.45, mezz: [4.45, 6.55], slab: 7.6, f: [[7.7, 10.6], [11.5, 14.2], [15.1, 17.9]], c1: 18.7, f4: [20.2, 22.5], f5: [23.6, 26.1], c2: 26.9, top: 27.7, bal: 28.7 };
// The street front from the left turret to the right one, points of the outline; kind of each stretch
const FRONT = [[26, 25, 'wingL'], [25, 24, 'return'], [24, 23, 'bay'], [23, 22, 'return'], [22, 21, 'middle'], [21, 20, 'return'], [20, 19, 'bay', true], [19, 18, 'return'], [18, 17, 'wingR']];
const SIDES = [[9, 8, 'side'], [36, 35, 'side']], BACK = [8, 7, 6, 5, 4, 3, 2, 1, 0, 44, 43, 42, 41, 40, 39, 38, 37, 36];

const hole = (u, w, y0, y1, rise = 0, d = 0.3) => ({ u0: u - w / 2, u1: u + w / 2, y0, y1, rise, d });
const triple = (u, w, y0, y1, rise) => [-1, 0, 1].map((i) => hole(u + i * (w + 0.2), w, y0, y1, rise, 0.5));
// where the ground floor has its arches: [u, width]
const archesOf = (kind, L, entrance) => kind === 'middle' ? [0, 1, 2, 3, 4].map((i) => [L * (i + 0.5) / 5, 2.7]) : kind === 'bay' ? (entrance ? [[L * 0.14, 1.5], [L * 0.5, 3.0], [L * 0.86, 1.5]] : [[L * 0.27, 2.7], [L * 0.73, 2.7]]) : kind === 'side' ? Array.from({ length: Math.round(L / 3.7) }, (_, i) => [L * (i + 0.5) / Math.round(L / 3.7), 2.3]) : /^wing/.test(kind) ? [[L * 0.27, 2.5], [L * 0.73, 2.5]] : [];

function carbonellWall(k, W, kind, entrance, seed) {
  const L = W.L, sh = { frame: FRAME, shutter: BROWN, seed }, upper = [], low = [], win = [], wide = kind === 'middle' || kind === 'bay' || /^wing/.test(kind) || kind === 'side', E = kind === 'return' ? 0 : 0.0;
  const add = (list, h, o = {}) => { list.push(h); win.push([h, { ...sh, ...o }]); };
  const cols = kind === 'middle' ? [0, 1, 2, 3, 4].map((i) => [L * (i + 0.5) / 5, 1.3, i % 2 ? 1 : 2]) : kind === 'bay' ? [[0.09, 0.7, 0], [0.335, 1.35, 1], [0.665, 1.35, 1], [0.91, 0.7, 0]].map(([a, w, b]) => [L * a, w, b]) : kind === 'wingR' ? [[L * 0.2, 0.85, 1], [L * 0.64, 1.45, 2]] : kind === 'wingL' ? [[L * 0.36, 1.45, 2], [L * 0.8, 0.85, 1]] : kind === 'side' ? Array.from({ length: Math.round(L / 3.7) }, (_, i) => [L * (i + 0.5) / Math.round(L / 3.7), 1.2, 2]) : kind === 'back' ? Array.from({ length: Math.max(1, Math.round(L / 2.7)) }, (_, i, n = Math.max(1, Math.round(L / 2.7))) => [L * (i + 0.5) / n, 1.05, 0]) : [];
  // ground floor and mezzanine of sandstone
  const arches = archesOf(kind, L, entrance), entry = entrance && kind === 'bay';
  arches.forEach(([u, w], i) => {
    if (entry && i === 1) { const h = hole(u, w, 0, 3.3, 0, 0.7); low.push(h); W.rect('vertex', h.u0, h.u1, 0, 3.3, -0.68, BLACK); if (!k.lite) { for (const q of [0, 1, 2, 3]) W.rail(h.u0 + q * w / 4, h.u0 + (q + 1) * w / 4, 0.1, -0.55, 2.4, IRON, false); W.rect('vertex', h.u0, h.u1, 2.5, 2.62, -0.5, BRONZE); W.art('crest', u, 2.95, 1.6, 0.6, -0.5, col('#c79a4a')); } }
    else { const h = hole(u, w, 0, Y.arch, Math.min(0.75, w * 0.27), 0.45); low.push(h); if (k.lite) W.rect('vertex', h.u0, h.u1, 0, Y.arch - 0.3, 0.03, col('#241d1a')); else shopGlass(W, h, i + seed); }
    if (entry && i === 1) { for (const h of triple(u, 0.7, Y.mezz[0] + 0.1, Y.mezz[1] - 0.1, 0)) add(low, h, { shutter: BROWN }); } else add(low, hole(u, w * 0.8, ...Y.mezz, Math.min(0.42, w * 0.17)), { leaves: null, frame: col('#2c211d') });
  });
  if (kind === 'back') cols.forEach(([u]) => { add(low, hole(u, 1.1, 0.9, 3.1), { leaves: 'closed' }); add(low, hole(u, 1.05, 4.5, 6.3), { frame: BROWN }); });
  W.rect('stone', 0, L, -4, 0, 0.06, SAND); W.holes('stone', 0, L, 0, Y.slab - 0.5, low, SAND); W.profile('stone', 0, L, [[0.06, 0], [0.1, 0], [0.1, 0.55], [0.04, 0.62]], SAND.clone().multiplyScalar(0.72));
  W.profile('trim', 0, L, [[0.02, 3.72], [0.12, 3.78], [0.16, 3.98], [0, 4.04]], CREAM);
  for (const h of low) if (h.rise) W.arch('stone', h, h.y0 > 1 ? 0.16 : 0.26, 0.07, SAND.clone().multiplyScalar(1.12));
  if (wide && !entry) arches.forEach(([u, w]) => W.rail(u - w * 0.4, u + w * 0.4, 4.3, 0.12, 0.85, IRON, false));
  // upper floors
  cols.forEach(([u, w, bal], i) => {
    Y.f.forEach(([y0, y1], f) => { const shut = (seed * 7 + i * 5 + f * 3) % 6 === 0; add(upper, hole(u, w, y0, y1, kind === 'bay' && f === 2 ? 0.3 : 0), { leaves: shut ? 'closed' : bal ? 'out' : null, leaf: kind === 'back' ? 0.4 : 0.3 }); });
    if (kind === 'back') { add(upper, hole(u, w, ...Y.f4), {}); add(upper, hole(u, w, ...Y.f5), { leaves: 'closed' }); return; }
    if (kind === 'middle') add(upper, hole(u, 1.25, ...Y.f4), { leaves: null });
    else add(upper, hole(u, w, ...Y.f4), { leaves: bal && i % 2 === 0 ? 'out' : null });
    if ((kind === 'middle' && i > 0 && i < 4) || (bal === 2 && /^wing/.test(kind))) for (const h of triple(u, kind === 'middle' ? 0.74 : 0.62, ...Y.f5, 0)) add(upper, h);
    else if (kind === 'middle') add(upper, hole(u, 1.15, ...Y.f5), { leaves: null });
    else add(upper, hole(u, w, ...Y.f5, w > 1 ? 0.35 : 0), { leaves: null });
  });
  W.holes('plaster', 0, L, Y.slab - 0.5, Y.top, upper, CREAM);
  for (const [h, o] of win) W.window(h, o);
  // the long stone balcony over the mezzanine, on consoles
  const X = wide ? 0.95 : kind === 'return' ? 0.12 : 0.16;
  if (kind !== 'return') W.profile('trim', -0.02, L + 0.02, [[0, 6.95], [0.12, 7.0], [0.16, 7.2], [X * 0.8, 7.26], [X, 7.4], [X, 7.62], [0, 7.62]], CREAM); else W.profile('trim', 0, L, [[0, 7.2], [0.12, 7.3], [0.12, 7.6], [0, 7.62]], CREAM);
  if (wide) {
    const ends = kind === 'middle' ? [0, 1, 2, 3, 4, 5].map((i) => (L * i) / 5) : kind === 'bay' ? [0.25, L * 0.5 - 2, L * 0.5 + 2, L - 0.25] : kind === 'side' ? cols.map(([u]) => u - 1.85).concat(L - 0.3) : [0.5, L * 0.5, L - 0.5];
    for (const u of ends) W.console(Math.max(0.3, Math.min(L - 0.3, u)), 0.42, 6.0, 7.22, 0.7, CREAM);
    if (kind === 'middle') for (const i of [0, 2, 4]) W.balustrade(cols[i][0] - 1.5, cols[i][0] + 1.5, 7.62, 0.92, 0.85, CREAM, { piers: 1 }); else if (kind !== 'bay') W.balustrade(0.1, L - 0.1, 7.62, 0.92, 0.85, CREAM, { piers: 2 }); else for (const [u, w] of cols) W.rail(u - w / 2 - 0.12, u + w / 2 + 0.12, 7.62, 0.16, 0.85, IRON, false);
    cols.forEach(([u, w, bal], i) => {
      Y.f.forEach(([y0, y1], f) => { if (f && bal === 2) W.balcony(u - w / 2 - (f + i) % 2 * 0.15 - 0.45, u + w / 2 + (f + i) % 2 * 0.15 + 0.45, y0 - 0.06, 0.62, CREAM, IRON); else if (f) W.rail(u - w / 2 - 0.08, u + w / 2 + 0.08, y0, 0.12, 0.85, IRON, kind === 'bay'); if (!k.lite && (f < 2 || bal === 2)) { W.profile('trim', u - w / 2 - 0.2, u + w / 2 + 0.2, [[0, y1 + 0.12], [0.12, y1 + 0.2], [0.18, y1 + 0.32], [0, y1 + 0.36]], CREAM); if (w > 1) W.art('swag', u, y1 + 0.55, w * 0.95, 0.42, 0.06, CREAM); } });
      if (kind === 'middle') { if (!i) W.balustrade(0.1, L - 0.1, 19.4, 0.34, 0.8, CREAM, { piers: 4 }); if (i === 0 || i === 4) W.balustrade(u - 1.0, u + 1.0, Y.f5[0] - 0.1, 0.3, 0.72, CREAM, { piers: 1 }); else for (const o of [-0.47, 0.47]) column(W, u + o, Y.f5[0], Y.f5[1] + 0.05, 0.1); if (!k.lite) W.art('swag', u, Y.f4[1] + 0.55, 1.5, 0.5, 0.06, CREAM); } else if (kind !== 'middle' && w > 1) W.balustrade(u - w * 0.62, u + w * 0.62, 19.4, 0.28, 0.75, CREAM, { piers: 1 });
      if (kind === 'middle' || bal !== 2) W.rail(u - w * (kind === 'middle' && i > 0 && i < 4 ? 1.0 : 0.55), u + w * (kind === 'middle' && i > 0 && i < 4 ? 1.0 : 0.55), Y.f5[0], 0.1, 0.7, IRON, false); else for (const o of [-0.41, 0.41]) column(W, u + o, Y.f5[0], Y.f5[1] + 0.05, 0.09);
    });
    // giant order
    if (kind === 'middle') for (let i = 0; i <= 5; i++) { const u = Math.max(0.35, Math.min(L - 0.35, (L * i) / 5)); for (const o of i && i < 5 ? [-0.24, 0.24] : [0]) W.pilaster(u + o, 0.34, 19.4, Y.c2 - 0.05, 0.16, CREAM); if (i && i < 5) W.art('medal', u, 16.9, 0.9, 1.0, 0.05, CREAM); }
    if (kind === 'bay') for (const a of [0.185, 0.5, 0.815]) for (const o of a === 0.5 ? [-0.3, 0.3] : [0]) { W.pilaster(L * a + o, 0.42, 7.7, Y.c1 - 0.05, 0.2, CREAM); column(W, L * a + o, 19.4, Y.c2 - 0.05, 0.19); }
    if (/^wing/.test(kind)) { const s = kind === 'wingR' ? 1 : -1, c = L / 2 + s * L * 0.14; for (const o of [-1.75, 1.75]) { W.pilaster(c + o, 0.34, 19.4, Y.c2 - 0.05, 0.12, CREAM); W.art('medal', c + o, 16.6, 0.9, 1.3, 0.05, CREAM); } }
    if (kind === 'side') for (let i = 0; i <= cols.length; i++) W.pilaster(Math.max(0.3, Math.min(L - 0.3, (L * i) / cols.length)), 0.4, 19.4, Y.c2 - 0.05, 0.12, CREAM);
  }
  // cornices and the roof line
  W.profile('trim', 0, L, [[0, 18.55], [0.1, 18.6], [0.14, 18.85], [0.42, 19.0], [0.5, 19.2], [0.5, 19.32], [0, 19.4]], CREAM);
  W.profile('trim', 0, L, [[0, 26.75], [0.12, 26.85], [0.16, 27.15], [0.55, 27.3], [0.66, 27.5], [0.66, 27.64], [0, 27.72]], CREAM);
  if (wide && !k.lite) for (let u = 0.25; u < L - 0.1; u += 0.55) W.box('trim', u, u + 0.18, 27.12, 27.3, 0.14, 0.42, CREAM);
  if (kind === 'middle') loggia(W); else if (wide && kind !== 'side') parapet(W, 0, L, Y.top); else W.balustrade(0, L, Y.top, 0.2, 1.0, CREAM, kind === 'return' ? { piers: 0 } : {});
  if (kind === 'bay') { W.box('trim', L / 2 - 1.1, L / 2 + 1.1, Y.top, 30.6, -0.25, 0.24, CREAM); W.profile('trim', L / 2 - 1.3, L / 2 + 1.3, [[0, 30.5], [0.4, 30.65], [0.4, 30.85], [0, 30.9]], CREAM); W.art('coat', L / 2, 29.2, 1.7, 2.3, 0.28, CREAM); }
}

function column(W, u, y0, y1, r) {   // a round column standing clear of the wall
  if (W.k.lite) { W.pilaster(u, r * 2.2, y0, y1, r, CREAM); return; }
  const m = W.P(u, 0, r + 0.08); W.k.revolve('trim', m[0], m[2], W.base, [[r * 1.6, y0], [r * 1.6, y0 + 0.22], [r, y0 + 0.3], [r * 0.82, y1 - 0.45], [r * 1.25, y1 - 0.18], [r * 1.65, y1 - 0.12], [r * 1.65, y1]], 8, CREAM);
}
function parapet(W, u0, u1, y) {   // the solid stone parapet with carved panels that crowns the front
  W.box('trim', u0, u1, y, y + 0.14, -0.14, 0.3, CREAM); W.box('trim', u0, u1, y + 0.14, y + 0.95, -0.02, 0.16, CREAM); W.box('trim', u0, u1, y + 0.95, y + 1.12, -0.12, 0.28, CREAM);
  const n = Math.max(1, Math.round((u1 - u0) / 2.3)), s = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) W.box('trim', u0 + i * s - 0.16, u0 + i * s + 0.16, y + 0.14, y + 1.2, -0.04, 0.26, CREAM);
  if (!W.k.lite) for (let i = 0; i < n; i++) W.art('swag', u0 + (i + 0.5) * s, y + 0.56, s - 0.6, 0.55, 0.18, CREAM);
}
const PINK = col('#f0c7b0', 1.05), DARK = col('#2a2220'), LOG = { y1: 30.35, cor: 30.7, top: 31.1 };
function loggia(W) {
  const k = W.k;   // the storey between the two domes: five arched groups of three windows, a parapet and two roof pavilions behind it (photo)
  const L = W.L, holes = [], win = [], s = L / 5, w = Math.min(0.82, (s - 1.15) / 3);
  for (let i = 0; i < 5; i++) { const u = (i + 0.5) * s; for (const j of [-1, 0, 1]) { const h = hole(u + j * (w + 0.14), w, Y.top + 0.1, j ? LOG.y1 - 0.2 : LOG.y1, j ? 0.2 : 0.32, 0.45); holes.push(h); win.push([h, { frame: col('#3b2a26'), shutter: BROWN, seed: i * 3 + j + 5, leaves: (i + j + 4) % 4 === 0 ? 'closed' : null }]); } }
  W.holes('plaster', 0, L, Y.top, LOG.cor, holes, CREAM); for (const [h, o] of win) W.window(h, o);
  for (let i = 0; i < 5; i++) { const u = (i + 0.5) * s, half = 1.5 * w + 0.22; if (!k.lite) { W.arch('trim', { u0: u - half, u1: u + half, y0: Y.top + 0.1, y1: LOG.y1 + 0.16, rise: 0.55, d: 0.1 }, 0.18, 0.1, CREAM); for (const j of [-1, 1]) column(W, u + j * (w / 2 + 0.07), Y.top + 0.1, LOG.y1 - 0.35, 0.07); W.rail(u - half + 0.1, u + half - 0.1, Y.top + 0.1, 0.14, 0.8, IRON, false); } }
  for (let i = 0; i <= 5; i++) { const u = Math.max(0.28, Math.min(L - 0.28, i * s)); W.pilaster(u, 0.62, Y.top + 0.05, LOG.cor, 0.22, CREAM); if (!k.lite) { W.art('swag', u, 30.4, 0.75, 0.4, 0.28, CREAM); W.art('medal', u, 29.7, 0.46, 0.95, 0.28, CREAM); W.console(u, 0.5, 30.2, 30.6, 0.34, CREAM); } }
  W.profile('trim', 0, L, [[0, 30.65], [0.14, 30.75], [0.2, 30.95], [0.52, 31.02], [0.52, 31.14], [0, 31.14]], CREAM);
  parapet(W, 0, L, LOG.top);
  // the body behind the front, then the two pink pavilions of the roof terrace
  W.side('plaster', 0, Y.top, LOG.top + 0.6, -6.5, 0, -1, CREAM); W.side('plaster', L, Y.top, LOG.top + 0.6, -6.5, 0, 1, CREAM); W.flat('stone', 0, L, LOG.top, -6.5, 0, 1, col('#e8c6a6', 0.95));
  const back = new Wall(k, { a: [W.P(L, 0, -6.5)[0], W.P(L, 0, -6.5)[2]], b: [W.P(0, 0, -6.5)[0], W.P(0, 0, -6.5)[2]] }, W.base); back.rect('plaster', 0, back.L, Y.top, LOG.top, 0, CREAM);
  for (const [a, b] of [[0.07, 0.45], [0.55, 0.93]]) {
    const u0 = L * a, u1 = L * b;
    W.box('plaster', u0, u1, LOG.top, LOG.top + 2.45, -5.6, -2.4, PINK); W.box('trim', u0 - 0.3, u1 + 0.3, LOG.top + 2.45, LOG.top + 2.72, -5.8, -1.3, PINK);
    for (let i = 0; i <= 3; i++) W.box('trim', u0 + (u1 - u0) * i / 3 - 0.09, u0 + (u1 - u0) * i / 3 + 0.09, LOG.top, LOG.top + 2.45, -1.6, -1.4, CREAM);
    for (let i = 0; i < 3; i++) W.rect('vertex', u0 + (u1 - u0) * (i + 0.2) / 3, u0 + (u1 - u0) * (i + 0.8) / 3, LOG.top + 1.0, LOG.top + 2.15, -2.38, DARK);
  }
}

function shopGlass(W, h, i) {   // an arch without a known shop: plain glass in a dark frame, or a closed grey shutter
  const { u0, u1, y1 } = h, w = u1 - u0, f = col('#2a211c'); if (i % 4 === 1) { W.rect('slats', u0, u1, 0, y1, -0.4, col('#9a958a')); return; }
  const c = i % 5, e = 0.004; W.image('room', u0, u1, 0.45, y1, -0.42, c === 4 ? [e, e, 0.25 - e, 0.5 - e] : [c / 4 + e, 0.5 + e, (c + 1) / 4 - e, 1 - e]); W.box('vertex', u0, u1, 0, 0.45, -0.44, -0.34, f); for (const q of [0, 1 / 3, 2 / 3, 1]) { const u = u0 + 0.04 + (w - 0.08) * q; W.rect('vertex', u - 0.05, u + 0.05, 0.45, y1, -0.36, f); } W.rect('vertex', u0, u1, 2.45, 2.55, -0.35, f);
}
function canopy(W, u, w) {   // iron and glass over the entrance
  if (W.k.lite) return; W.box('vertex', u - w / 2, u + w / 2, 3.35, 3.62, 1.7, 1.78, BRONZE); W.box('vertex', u - w / 2, u - w / 2 + 0.08, 3.35, 3.6, 0, 1.75, BRONZE); W.box('vertex', u + w / 2 - 0.08, u + w / 2, 3.35, 3.6, 0, 1.75, BRONZE); W.flat('vertex', u - w / 2, u + w / 2, 3.6, 0, 1.75, 1, col('#8c9a94')); W.flat('vertex', u - w / 2, u + w / 2, 3.42, 0, 1.75, -1, col('#c9c2a8'));
  for (let i = 0; i < 9; i++) W.art('swag', u - w / 2 + (w * (i + 0.5)) / 9, 3.28, w / 9, 0.24, 1.76, col('#6b5535'));
}
function cornerTurret(k, c, base, seed) {   // slim round turret on the corner, carried by consoles
  const r = 2.12, W = new Wall(k, { c, r, a0: Math.PI / 2 + Math.PI, seed: 0.3 }, base), n = 6, step = W.L / n, G = new Wall(k, { c, r: 1.9, a0: Math.PI * 1.5 }, base);
  G.rect('stone', 0, G.L, -4, 6.0, 0, SAND); G.profile('trim', 0, G.L, [[0.02, 3.72], [0.14, 3.8], [0.14, 4.0], [0, 4.04]], CREAM); for (let i = 0; i < n; i++) { const u = (i + 0.5) * G.L / n; if (!k.lite) { G.rect('vertex', u - 0.42, u + 0.42, 1.3, 2.9, 0.02, col('#2a2422')); G.image('rail', u - 0.42, u + 0.42, 1.3, 2.9, 0.05, [0, 0, 1, 1]); G.rect('vertex', u - 0.42, u + 0.42, 4.5, 6.2, 0.02, col('#2a2422')); G.console(i * G.L / n + 0.2, 0.3, 5.7, 7.1, 0.6, CREAM); } }
  k.revolve('trim', c[0], c[1], base, [[1.9, 5.9], [1.96, 6.3], [2.2, 7.0], [2.55, 7.15], [2.62, 7.35], [2.62, 7.6], [1.9, 7.62]], 20, CREAM);
  const holes = [], win = []; for (let i = 0; i < n; i++) for (const [y0, y1, f] of [...Y.f.map((q, j) => [...q, j]), [...Y.f4, 3], [...Y.f5, 4]]) { const h = hole((i + 0.5) * step, 1.02, y0, y1, f === 2 || f === 4 ? 0.22 : 0, 0.26); holes.push(h); win.push([h, { frame: FRAME, shutter: BROWN, seed: seed + i, leaves: (i * 3 + f) % 4 === 0 ? 'closed' : null }]); }
  W.holes('plaster', 0, W.L, 7.6, 27.6, holes, CREAM); for (const [h, o] of win) W.window(h, o);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) * step; W.pilaster(i * step + 0.21, 0.4, 7.7, 18.55, 0.1, CREAM); W.pilaster(i * step + 0.21, 0.4, 19.4, 26.75, 0.1, CREAM); for (const y of [7.65, 11.5, 15.1, 23.6]) W.rail(u - 0.54, u + 0.54, y, 0.14, 0.85, IRON); if (!k.lite) for (const y of [10.85, 14.5, 22.85]) W.art('swag', u, y + 0.1, 1.0, 0.4, 0.04, CREAM); }
  k.revolve('trim', c[0], c[1], base, [[2.12, 18.5], [2.22, 18.7], [2.45, 19.0], [2.5, 19.3], [2.12, 19.4]], 20, CREAM); k.revolve('trim', c[0], c[1], base, [[2.12, 26.6], [2.22, 26.9], [2.6, 27.3], [2.68, 27.6], [2.68, 27.7], [0, 27.75]], 20, CREAM);
  // open lantern: six arches, a scaled cap, a neck and a finial
  const B = new Wall(k, { c, r: 2.1, a0: Math.PI * 1.5 }, base); B.balustrade(0, B.L, 27.7, 0, 0.95, CREAM, { piers: 6, step: 0.9 });
  const O = new Wall(k, { c, r: 1.75, a0: Math.PI * 1.5 }, base), s = O.L / 6; O.holes('trim', 0, O.L, 28.6, 31.4, [0, 1, 2, 3, 4, 5].map((i) => hole((i + 0.5) * s, 1.2, 28.62, 31.0, 0.6, 0.3)), CREAM); if (k.lite) for (let i = 0; i < 6; i++) O.rect('vertex', (i + 0.5) * s - 0.6, (i + 0.5) * s + 0.6, 28.7, 30.8, 0.03, col('#8a7f70')); else for (let i = 0; i < 6; i++) O.arch('trim', hole((i + 0.5) * s, 1.2, 28.62, 31.0, 0.6), 0.26, 0.16, col('#c9c5ba'));
  k.revolve('lm', c[0], c[1], base, [[1.95, 31.35], [1.9, 31.7], [1.7, 32.4], [1.3, 33.1], [0.75, 33.6]], 24, col('#fffaf0', 1.05), { region: CELL.scales, around: 3, smooth: true });
  k.revolve('trim', c[0], c[1], base, [[0.72, 33.5], [0.5, 33.8], [0.42, 34.8], [0.85, 35.1], [0.9, 35.3], [0.5, 35.6], [0.26, 35.9], [0.16, 37.4], [0.28, 37.6], [0.24, 37.9], [0, 38.1]], 10, col('#d6d1c5'));
}
function bigDome(k, c, base) {   // drum with windows, a scaled dome with round lights, a lantern and the mast
  const r = 3.35, n = 12, D = new Wall(k, { c, r, a0: Math.PI * 1.5 }, base), step = D.L / n, holes = [], win = [];
  for (let i = 0; i < n; i++) { const h = hole((i + 0.5) * step, i % 3 === 1 ? 0.6 : 1.15, 32.1, 34.9, 0, 0.25); holes.push(h); win.push([h, { frame: col('#4a3b33'), seed: i }]); }
  for (let i = 1; i < n; i += 2) { const h = hole((i + 0.5) * step, 0.95, 28.7, 30.4, 0, 0.25); holes.push(h); win.push([h, { frame: FRAME, shutter: BROWN, leaves: 'closed' }]); }
  D.holes('plaster', 0, D.L, 27.6, 36, holes, CREAM); for (const [h, o] of win) D.window(h, o);
  k.revolve('trim', c[0], c[1], base, [[r, 30.7], [r + 0.15, 30.8], [r + 0.4, 31.0], [r + 0.42, 31.2], [r, 31.25]], 28, CREAM);
  if (!k.lite) for (let i = 0; i < n; i++) { D.pilaster(i * step + 0.2, 0.32, 31.25, 35.3, 0.12, CREAM); D.art('swag', (i + 0.5) * step, 31.65, 1.2, 0.5, 0.05, CREAM); }
  k.revolve('trim', c[0], c[1], base, [[r, 35.2], [r + 0.12, 35.4], [r + 0.15, 35.9], [r + 0.5, 36.1], [r + 0.55, 36.4], [r - 0.1, 36.5], [r - 0.15, 37.0]], 28, CREAM);
  k.revolve('lm', c[0], c[1], base, [[3.2, 37.0], [3.22, 37.7], [3.05, 38.6], [2.65, 39.5], [2.0, 40.3], [1.2, 40.85], [0.8, 41.0]], 28, col('#fffaf0', 0.98), { region: CELL.scales, around: 4, smooth: true });
  if (!k.lite) for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + (i * Math.PI) / 2, dx = Math.cos(t), dz = Math.sin(t), A = [c[0] + dx * 3.12 + dz * 0.8, c[1] + dz * 3.12 - dx * 0.8], B = [c[0] + dx * 3.12 - dz * 0.8, c[1] + dz * 3.12 + dx * 0.8], w = new Wall(k, { a: B, b: A }, base), f = w.n[0] * dx + w.n[1] * dz > 0 ? w : new Wall(k, { a: A, b: B }, base); f.art('medal', 0.8, 38.2, 1.1, 1.1, 0.12, CREAM); f.rect('vertex', 0.5, 1.1, 37.9, 38.5, 0.14, col('#4c4a48')); }
  if (!k.lite) for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2, dx = Math.cos(t), dz = Math.sin(t), A = [c[0] + dx * 3.16 + dz * 0.8, c[1] + dz * 3.16 - dx * 0.8], B = [c[0] + dx * 3.16 - dz * 0.8, c[1] + dz * 3.16 + dx * 0.8], w = new Wall(k, { a: B, b: A }, base), f = w.n[0] * dx + w.n[1] * dz > 0 ? w : new Wall(k, { a: A, b: B }, base); f.art('crest', 0.8, 38.1, 1.35, 1.5, 0.16, CREAM); f.art('swag', 0.8, 39.55, 1.5, 0.5, -0.45, CREAM); }
  k.revolve('trim', c[0], c[1], base, [[0.95, 40.9], [1.0, 41.1], [0.6, 41.3], [0.42, 42.1], [0.8, 42.4], [0.75, 42.6], [0.3, 42.9], [0.42, 43.3], [0.12, 43.7], [0.04, 44]], 12, col('#d6d1c5')); k.revolve('vertex', c[0], c[1], base, [[0.045, 43.8], [0.03, 49]], 5, IRON);
}
function carbonell(k, b, base) {
  const p = pairs(b.p), wall = (i, j) => new Wall(k, { a: p[i], b: p[j], seed: i * 0.37 }, base);
  for (const [i, j, kind, entrance] of FRONT) { const W = wall(i, j); carbonellWall(k, W, kind, entrance, i); if (kind === 'bay') { const m = W.P(W.L / 2, 0, -3.15); bigDome(k, [m[0], m[2]], base); if (entrance) canopy(W, W.L / 2, 4.6); } }
  for (const [i, j, kind] of SIDES) carbonellWall(k, wall(i, j), kind, false, i);
  for (let i = 1; i < BACK.length; i++) { const W = wall(BACK[i - 1], BACK[i]); carbonellWall(k, W, W.L < 2 ? 'return' : 'back', false, i); }
  const mid = (a, b2) => { let x = 0, z = 0; for (let i = a; i <= b2; i++) { x += p[i][0]; z += p[i][1]; } return [x / (b2 - a + 1), z / (b2 - a + 1)]; };
  // the turrets lean into the corner; a plain wall behind each closes the corner itself
  for (const [i, j, n] of [[9, 17, 3], [26, 35, 8]]) { const m = mid(i, j), q = [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2]; cornerTurret(k, [m[0] + (q[0] - m[0]) * 0.35, m[1] + (q[1] - m[1]) * 0.35], base, n); const W = wall(j, i); W.rect('stone', 0, W.L, -4, 7.6, 0, SAND); W.rect('plaster', 0, W.L, 7.6, Y.top, 0, CREAM); }
  k.polygon('stone', p, base + Y.top + 0.02, col('#e8c6a6', 0.95));
}

// ---------- the town hall ----------
const HONEY = col('#ffe6c8', 1.48), PALE = col('#ffedd2', 1.18), GREEN = col('#22332c'), GFRAME = col('#dfe0d6'), DOOR = col('#ffffff');
const TW = 5.65, TD = 6.8, FL = { bal: 5.75, w1: [5.85, 8.5], w2: [13.5, 15.6], cor: 17.2, top: 18.3, gal: 23.6 };
// the frame of the front: u to the right from the south-west corner, z out to the square
function townTower(k, F, u0, clock, base) {
  const q = (u, z) => { const p = F.P(u, 0, z); return [p[0], p[2]]; }, u1 = u0 + TW, um = (u0 + u1) / 2, ring = (a, d, A, D) => [[a, d], [A, d], [A, D], [a, D]];
  F.holes('stone', u0, u1, FL.cor, FL.gal, [], HONEY);
  const sq = [[q(u1, 0), q(u1, -TD)], [q(u1, -TD), q(u0, -TD)], [q(u0, -TD), q(u0, 0)]];
  for (const [a, b] of sq) { const W = new Wall(k, { a, b }, base); W.rect('stone', 0, W.L, FL.cor - 1, FL.gal, 0, HONEY); }
  if (clock) { F.art('clock', um, 20.5, 3.2, 3.2, 0.1); } else F.art('medal', um, 20.5, 3.0, 3.0, 0.06, HONEY);
  // gallery on a stepped cornice, an iron rail round it
  const all = [[q(u0, 0), q(u1, 0)], ...sq]; for (const [a, b] of all) { const W = new Wall(k, { a, b }, base); W.profile('stone', -0.85, W.L + 0.85, [[0, 23.0], [0.15, 23.05], [0.2, 23.3], [0.5, 23.42], [0.55, 23.6], [0.85, 23.7], [0.85, 23.95], [0, 23.95]], PALE); const R = new Wall(k, { a: W.P(-0.78, 0, 0.78).filter((_, i) => i !== 1), b: W.P(W.L + 0.78, 0, 0.78).filter((_, i) => i !== 1) }, base); R.rail(0, R.L, 23.95, 0, 1.0, IRON, false); }
  k.polygon('stone', ring(u0 - 0.8, -TD - 0.8, u1 + 0.8, 0.8).map(([u, z]) => q(u, z)), base + 23.96, HONEY);
  // belfry: a square with cut corners, two pairs of arched openings on every side
  const a = 2.35, c = 0.95, cz = -TD / 2, oct = [[-a + c, a], [a - c, a], [a, a - c], [a, -a + c], [a - c, -a], [-a + c, -a], [-a, -a + c], [-a, a - c]].map(([x, z]) => q(um + x, cz + z)), grow = (r) => [[-a + c * (1 - 0) - r * 0.4, a + r], [a - c + r * 0.4, a + r], [a + r, a - c + r * 0.4], [a + r, -a + c - r * 0.4], [a - c + r * 0.4, -a - r], [-a + c - r * 0.4, -a - r], [-a - r, -a + c - r * 0.4], [-a - r, a - c + r * 0.4]].map(([x, z]) => q(um + x, cz + z));
  for (let i = 0; i < 8; i++) {
    const W = new Wall(k, { a: oct[i], b: oct[(i + 1) % 8] }, base), L = W.L, m = L / 2;
    if (i % 2 === 0) { const hs = [-0.62, 0.62].flatMap((o) => [hole(m + o, 0.82, 24.3, 26.2, 0.41, 0.5), hole(m + o, 0.74, 27.2, 28.7, 0.37, 0.5)]); W.holes('stone', 0, L, 23.9, 29.7, hs, PALE); for (const h of hs) W.rect('vertex', h.u0, h.u1, h.y0, h.y1, k.lite ? 0.03 : -0.48, col('#1d1712')); W.profile('stone', 0, L, [[0, 26.55], [0.1, 26.6], [0.14, 26.8], [0, 26.86]], PALE); if (!k.lite) for (const o of [-0.62, 0.62]) W.art('swag', m + o, 29.1, 0.9, 0.4, 0.05, PALE); }
    else { W.rect('stone', 0, L, 23.9, 29.7, 0, PALE); if (!k.lite) { W.box('trim', m - 0.22, m + 0.22, 24.0, 29.3, 0, 0.2, HONEY); W.box('trim', m - 0.4, m + 0.4, 23.95, 24.9, 0, 0.75, HONEY); W.box('trim', m - 0.36, m + 0.36, 24.9, 25.5, 0, 0.4, HONEY); } }
  }
  const o1 = grow(0.45), o0 = grow(0.02), o2 = grow(0.38);
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, at = ([x, z], y) => [x, base + y, z]; const S = (A, ya, B, yb, up) => { const P = [at(A[i], ya), at(A[j], ya), at(B[j], yb), at(B[i], yb)]; k.plate('stone', P, PALE, [0, 0, 1, 0, 1, 0.3, 0, 0.3], up); }; S(o0, 29.45, o1, 29.85, false); const V = new Wall(k, { a: o1[i], b: o1[j] }, base); V.rect('stone', 0, V.L, 29.85, 30.1, 0, PALE); S(o1, 30.1, o0, 30.12, true); const Q = new Wall(k, { a: o2[i], b: o2[j] }, base); Q.balustrade(0, Q.L, 30.1, 0, 0.9, PALE, { piers: 0, step: 0.9 }); k.revolve('trim', o2[i][0], o2[i][1], base, [[0.2, 30.1], [0.2, 31.05], [0.26, 31.1], [0.16, 31.3], [0.02, 32.1]], 6, PALE); }
  k.polygon('stone', oct, base + 30.05, HONEY);
}
const plain = (k, W, H, o = {}) => {   // side and rear walls: ashlar with rows of simple windows
  const L = W.L, n = Math.max(0, Math.round(L / 3.6)), hs = [], win = []; if (L > 3) for (let i = 0; i < n; i++) for (const [y0, y1] of o.rows || [[1.6, 3.4], [6.4, 8.8], [13.2, 15.2]]) { const h = hole((L * (i + 0.5)) / n, 1.1, y0, y1); hs.push(h); win.push(h); }
  W.rect('stone', 0, L, -4, 0, 0, HONEY); W.holes('stone', 0, L, 0, H, hs, HONEY); for (const h of win) { W.window(h, { frame: GFRAME, shutter: GREEN, leaves: o.leaves ?? null, seed: Math.round(L * 10) }); W.rail(h.u0 - 0.06, h.u1 + 0.06, h.y0, 0.1, 0.8, IRON, false); }
  W.profile('stone', 0, L, [[0, H - 0.4], [0.12, H - 0.35], [0.3, H - 0.1], [0.3, H], [0, H]], PALE);
};
function townHall(k, b, base) {
  const p = pairs(b.p), F = new Wall(k, { a: p[8], b: p[5] }, base), L = F.L, R0 = L - TW, holes = [], win = [], s = (R0 - TW) / 10, at = (i) => TW + s * (i + 0.5), cx = L / 2;
  const w = (h, o = {}) => { holes.push(h); win.push([h, { frame: GFRAME, shutter: GREEN, leaves: 'out', leaf: 0.42, seed: 5, ...o }]); return h; };
  // the two passages under the towers; their inner end shows daylight
  for (const u of [TW / 2, L - TW / 2]) { const h = hole(u, 3.9, 0, 5.2, 1.95, TD - 0.1); holes.push(h); F.arch('stone', h, 0.35, 0.06, PALE); F.rect('vertex', h.u0, h.u1, 0, 5.2, k.lite ? 0.03 : -TD + 0.12, col(k.lite ? '#3a3027' : '#4b3d31')); if (!k.lite) F.flat('stone', h.u0, h.u1, 0.02, -TD + 0.1, 0, 1, col('#c9b79c')); }
  // main floor and top floor
  for (let i = 0; i < 10; i++) { w(hole(at(i), 1.35, ...FL.w1)); w(hole(at(i), 1.15, ...FL.w2)); }
  for (const u of [TW / 2, L - TW / 2]) { w(hole(u, 1.6, ...FL.w1)); w(hole(u, 0.95, 10.7, 12.1)); w(hole(u, 1.2, ...FL.w2)); }
  // ground floor: a barred window with a small one above, two carved arched portals, the main portal, a small green door
  const g0 = hole(at(1) - s * 0.35, 1.5, 0.9, 2.7), g1 = hole(at(1) - s * 0.35, 1.0, 4.0, 5.2), pL = hole(at(2) + s * 0.4, 2.3, 0, 3.9, 1.15, 0.6), pM = hole(cx, 2.9, 0, 4.4, 0, 1.0), pR = hole(at(6) + s * 0.65, 2.5, 0, 4.1, 1.25, 0.35), pS = hole(at(8) + s * 0.55, 1.9, 0, 2.9, 0, 0.3), g2 = hole(at(8) + s * 0.55, 1.0, 4.0, 5.2);
  for (const h of [g0, g1, g2]) w(h, { leaves: null }); holes.push(pL, pM, pR, pS);
  F.rect('stone', 0, L, -4, 0, 0.05, HONEY); F.holes('stone', 0, L, 0, FL.cor, holes, HONEY); for (const [h, o] of win) F.window(h, o);
  const door = (h, z, dark) => { if (k.lite || dark) F.rect('vertex', h.u0, h.u1, h.y0, h.y1 - (k.lite ? (h.rise || 0) * 0.4 : 0), k.lite ? 0.03 : z, dark ? BLACK : col('#2f7a55')); else F.image('lm', h.u0, h.u1, h.y0, h.y1, z, CELL.door, DOOR); };
  door(pL, -0.58, true); door(pM, -0.98, true); door(pR, -0.33); door(pS, -0.28);
  if (!k.lite) {
    F.profile('stone', 0, L, [[0.05, 0], [0.12, 0], [0.12, 0.7], [0, 0.78]], HONEY.clone().multiplyScalar(0.85));
    for (const h of [g0]) F.image('rail', h.u0, h.u1, h.y0, h.y1, 0.03, [0, 0, 2, 1]);
    for (const h of [pL, pR]) { F.arch('trim', h, 0.3, 0.14, PALE); for (const d of [-1, 1]) { const u = d < 0 ? h.u0 - 0.55 : h.u1 + 0.55, P = F.P(u, 0, 0.34); F.box('trim', u - 0.36, u + 0.36, 0, 0.9, 0, 0.62, PALE); k.revolve('trim', P[0], P[2], base, [[0.24, 0.9], [0.24, 1.0], [0.19, 1.1], [0.17, 3.9], [0.24, 4.0], [0.28, 4.25]], 10, PALE); F.art('swag', u, 3.6, 0.5, 0.5, 0.52, PALE); F.box('trim', u - 0.34, u + 0.34, 4.25, 4.45, 0, 0.6, PALE); } F.profile('trim', h.u0 - 1, h.u1 + 1, [[0.1, 4.45], [0.3, 4.5], [0.34, 4.8], [0.6, 4.9], [0.62, 5.05], [0, 5.08]], PALE); F.art('crest', (h.u0 + h.u1) / 2, 4.72, 1.5, 0.75, 0.64, PALE); }
    // main portal: pairs of twisted columns
    for (const d of [-1, 1]) { const e = d < 0 ? pM.u0 : pM.u1; F.box('trim', e + (d < 0 ? -1.75 : 0.05), e + (d < 0 ? -0.05 : 1.75), 0, 0.95, 0, 0.8, PALE); for (const o of [0.45, 1.3]) { const P = F.P(e + d * o, 0, 0.46); k.revolve('trim', P[0], P[2], base, Array.from({ length: 19 }, (_, i) => [i < 1 || i > 17 ? 0.3 : 0.235, 0.95 + (i * 3.35) / 18]), 10, PALE, { smooth: true, twist: (a, y) => 1 + 0.24 * Math.sin(a * 1 - y * 5.2) }); } F.box('trim', e + (d < 0 ? -1.8 : 0), e + (d < 0 ? 0 : 1.8), 4.3, 4.55, 0, 0.85, PALE); }
    F.profile('trim', pM.u0 - 1.9, pM.u1 + 1.9, [[0.2, 4.55], [0.5, 4.6], [0.55, 4.95], [0.85, 5.05], [0.9, 5.25], [0, 5.3]], PALE); F.art('crest', cx, 4.9, 2.4, 0.9, 0.92, PALE);
    F.box('trim', pS.u0 - 0.35, pS.u1 + 0.35, 2.95, 3.35, 0, 0.12, PALE); F.profile('trim', pS.u0 - 0.6, pS.u1 + 0.6, [[0, 3.35], [0.3, 3.5], [0.34, 3.65], [0, 3.7]], PALE);
  }
  // balconies: five long ones, one on each tower; small ones on the top floor
  const long = (a, c2) => F.balcony(a, c2, FL.bal, 0.95, IRON, IRON, { brackets: 1.1, iron: true, h: 1.05 });
  for (let i = 0; i < 5; i++) long(at(i * 2) - s * 0.42 - 0.35, at(i * 2 + 1) + s * 0.42 + 0.35); for (const u of [TW / 2, L - TW / 2]) long(u - 1.9, u + 1.9);
  const crown = (u, W2, y) => { F.box('trim', u - W2 / 2 - 0.2, u - W2 / 2 - 0.02, FL.w1[0], y, 0, 0.09, PALE); F.box('trim', u + W2 / 2 + 0.02, u + W2 / 2 + 0.2, FL.w1[0], y, 0, 0.09, PALE); F.profile('trim', u - W2 / 2 - 0.45, u + W2 / 2 + 0.45, [[0, y + 0.02], [0.16, y + 0.1], [0.28, y + 0.24], [0, y + 0.3]], PALE); F.art('crest', u, y + 0.72, W2 + 1.15, 1.05, 0.2, PALE); };
  for (let i = 0; i < 10; i++) crown(at(i), 1.35, 8.62); for (const u of [TW / 2, L - TW / 2]) crown(u, 1.6, 8.62);
  const topWin = (u, W2, y0, y1) => { F.balcony(u - W2 / 2 - 0.55, u + W2 / 2 + 0.55, y0, 0.5, HONEY, IRON, { h: 0.95 }); F.box('trim', u - W2 / 2 - 0.42, u + W2 / 2 + 0.42, y1 + 0.02, y1 + 0.42, 0, 0.09, PALE); F.profile('trim', u - W2 / 2 - 0.55, u + W2 / 2 + 0.55, [[0, y1 + 0.42], [0.2, y1 + 0.52], [0.24, y1 + 0.64], [0, y1 + 0.68]], PALE); };
  for (let i = 0; i < 10; i++) topWin(at(i), 1.15, ...FL.w2); for (const u of [TW / 2, L - TW / 2]) { topWin(u, 1.2, ...FL.w2); topWin(u, 0.95, 10.7, 12.1); }
  F.art('coat', cx, 11.6, 2.9, 3.3, 0.16, PALE);
  // cornice, balustrade, spikes and spouts between the towers
  F.profile('stone', TW, R0, [[0, 16.9], [0.12, 16.95], [0.2, 17.1], [0.42, 17.2], [0.42, 17.36], [0, 17.4]], PALE); F.balustrade(TW, R0, 17.4, 0.12, 1.0, PALE, { piers: 9 });
  for (let i = 1; i < 9; i++) { const u = TW + 0.16 + ((R0 - TW - 0.32) * i) / 9, P = F.P(u, 0, -0.02); k.revolve('trim', P[0], P[2], base, [[0.17, 18.4], [0.24, 18.5], [0.16, 18.7], [0.02, 19.5]], 6, PALE); if (!k.lite) F.box('trim', u - 0.09, u + 0.09, 17.15, 17.4, 0, 1.1, PALE); }
  // roof of tiles and the glazed dome of the stair
  const Q = (u, y, z) => { const q = F.P(u, y, z); return q; }, terra = col('#ffffff', 0.95), x0 = TW + 0.2, x1 = R0 - 0.2, zf = -0.5, zb = -24.4, rz = (zf + zb) / 2, slope = (A, B, C2, D, n, m) => { const g = (a, b2, t) => a.map((v, i) => v + (b2[i] - v) * t); if (k.lite) n = m = 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c4 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, d]) => g(g(A, B, a / n), g(D, C2, a / n), d / m)); k.plate('lm', c4, terra, [0.755, 0.755, 0.995, 0.755, 0.995, 0.995, 0.755, 0.995]); } };
  slope(Q(x0, 17.3, zf), Q(x1, 17.3, zf), Q(x1 - 9, 19.9, rz), Q(x0 + 9, 19.9, rz), 8, 4); slope(Q(x0, 17.3, zb), Q(x1, 17.3, zb), Q(x1 - 9, 19.9, rz), Q(x0 + 9, 19.9, rz), 8, 4); slope(Q(x0, 17.3, zf), Q(x0, 17.3, zb), Q(x0 + 9, 19.9, rz), Q(x0 + 9, 19.9, rz), 6, 3); slope(Q(x1, 17.3, zf), Q(x1, 17.3, zb), Q(x1 - 9, 19.9, rz), Q(x1 - 9, 19.9, rz), 6, 3);
  const d = Q(cx, 0, -8.2); k.revolve('stone', d[0], d[2], base, [[3.7, 17.4], [3.7, 20.2], [4.0, 20.35], [4.0, 20.6], [3.6, 20.7]], 8, col('#e9a878', 1.2)); k.revolve('lm', d[0], d[2], base, [[3.65, 20.65], [3.5, 21.6], [3.0, 22.6], [2.2, 23.4], [1.2, 23.95], [0.35, 24.15]], 24, col('#ffffff', 1.05), { region: CELL.blue, around: 3, smooth: true }); k.revolve('trim', d[0], d[2], base, [[0.4, 24.1], [0.3, 24.4], [0.45, 24.7], [0.16, 25.0], [0.26, 25.3], [0, 25.7]], 8, PALE);
  // flags on the long balconies: Valencia, Spain, the city, Europe
  if (!k.lite) for (const [u, bands] of [[at(3) - s * 0.2, ['#2f5fae', '#f2c521', '#c8202f', '#f2c521', '#c8202f', '#f2c521']], [cx - s * 0.6, ['#c8202f', '#f2c521', '#f2c521', '#c8202f']], [at(6) - s * 0.3, ['#ffffff', '#2a56a8']], [at(9) - s * 0.3, ['#1f3f94', '#1f3f94']]]) { const A = F.P(u, 6.3, 0.95), B = F.P(u, 9.9, 2.0), t = 0.025, D = F.T(u); k.quad('vertex', [A, [A[0] + D[0] * t * 2, A[1], A[2] + D[2] * t * 2], [B[0] + D[0] * t * 2, B[1], B[2] + D[2] * t * 2], B], Array(4).fill(F.N(0)), [0, 0, 1, 0, 1, 1, 0, 1], col('#e9e6de')); bands.forEach((h, i) => { const f = (e, y) => { const q = i + e, j = q / bands.length; return F.P(u + 0.05 + j * 0.75, 9.75 - j * 0.9 - y * 1.75, 1.95 - y * 0.45 + Math.sin(j * 5) * 0.1); }; k.quad('cloth', [f(0, 1), f(1, 1), f(1, 0), f(0, 0)], Array(4).fill(F.N(0)), [0, 0, 1, 0, 1, 1, 0, 1], col(h)); }); }
  townTower(k, F, 0, false, base); townTower(k, F, R0, true, base);
  // the other walls of the old house and the extension on the right: small windows in stone, then glass
  const W = (i, j) => new Wall(k, { a: p[i], b: p[j], seed: i * 0.4 }, base);
  for (const [i, j] of [[9, 8], [10, 9], [11, 10], [12, 11], [13, 12], [0, 13], [1, 0]]) plain(k, W(i, j), FL.cor, i === 13 ? { leaves: 'out' } : {});
  const H2 = 15.6, rows = [[1.4, 2.9], [4.6, 6.0], [7.6, 9.0], [10.4, 12.0], [13.0, 14.6]], E = W(5, 4), S1 = new Wall(k, { a: p[5], b: [p[5][0] + E.dir[0] * 11, p[5][1] + E.dir[1] * 11] }, base); plain(k, S1, H2, { rows }); for (const [i, j] of [[2, 1], [3, 2], [4, 3]]) plain(k, W(i, j), H2, { rows });
  const B2 = 5.0, nu = 7, nv = 4, u0 = 11, du = (E.L - u0) / nu, dv = (H2 - 0.2 - B2) / nv, TRV = col('#e6dcc4', 1.14), MUL = col('#7c8384');   // a blind base of travertine with two wide openings, glass above it that mirrors the sky (drive of 25.03.2024)
  E.rect('stone', u0, E.L, -4, 0, 0, TRV); const doors = [hole(u0 + 6.2, 7.0, 0.05, 2.9, 0, 0.8), hole(u0 + 13.6, 7.0, 0.05, 2.9, 0, 0.8)]; E.holes('stone', u0, E.L, 0, B2, doors, TRV); for (const h of doors) { E.rect('vertex', h.u0, h.u1, h.y0, h.y1, -0.75, col('#2a2f31'), col('#454c4e')); if (!k.lite) for (let u = h.u0 + 0.8; u < h.u1; u += 0.9) E.rect('vertex', u - 0.02, u + 0.02, h.y0, h.y1, -0.72, MUL); }
  for (let j = 0; j < nv; j++) { const t = (v) => col('#5f6d72').lerp(col('#dfe8ec', 1.05), Math.min(1, v / nv)); for (let i = 0; i < nu; i++) { const a = u0 + i * du, y = B2 + j * dv, dark = (i * 5 + j * 3) % 7 < 2 ? 0.72 : 1; E.rect('vertex', a, a + du, y, y + dv, k.lite ? 0 : -0.06, t(j).multiplyScalar(dark), t(j + 1).multiplyScalar(dark)); if (!k.lite && j === 0 && i % 3 !== 1) E.rect('vertex', a + 0.1, a + du - 0.1, y + 0.9, y + dv, -0.05, col('#dfe2dc')); } if (!k.lite) { E.box('vertex', u0, E.L, B2 + j * dv - 0.06, B2 + j * dv + 0.2, 0, 0.05, col('#c9cdca')); E.box('vertex', u0, E.L, B2 + j * dv + 0.95, B2 + j * dv + 1.0, 0, 0.03, MUL); } }
  if (!k.lite) for (let i = 0; i <= nu; i++) { const u = u0 + i * du; E.box('vertex', Math.max(u0, u - 0.09), Math.min(E.L, u + 0.09), B2, H2, 0, 0.22, MUL); } E.box('vertex', u0, E.L, H2 - 0.2, H2 + 0.1, -0.1, 0.12, MUL);
  k.polygon('stone', [p[0], p[1], p[2], p[3], p[4], p[5]], base + H2, col('#d9c8ae'));
}

const BUILD = { [CARBONELL]: carbonell, [TOWN_HALL]: townHall, [MARKET]: market, [CHURCH]: church, [THEATRE]: theatre, [ARNICHES]: arniches, [CATHEDRAL]: cathedral, [CLOISTER]: cloister, ...RAMBLA_BUILD, ...CENTRE_BUILD, [ADDA]: adda, [MARQ]: marq, [STATION]: station, ...CIVIC_BUILD, ...CHURCHES_BUILD, ...FERNANDO_BUILD, ...CORNERS_BUILD, ...AVENUE_BUILD, ...CHAPELS_BUILD, ...OLDTOWN_BUILD, ...GATES_BUILD, ...SQUARES_BUILD, ...BRUJAS_BUILD, ...ESTELS_BUILD, ...SAVI_BUILD, ...UPPER_BUILD, ...ALTAMIRA_BUILD, ...STRAY_BUILD, ...GIRONA_BUILD, ...GADEA_BUILD, ...JUAN_BUILD, ...FIRSTLINE_BUILD, ...POSTIGUET_BUILD, ...CAJAL_BUILD, ...WATERFRONT_BUILD, ...SANTACRUZ_BUILD, ...SANJUAN_BUILD, [ARENA]: arena };
// the street in front of a landmark decides where its ground floor is
const FRONTS = { [CARBONELL]: [[26, 17]], [TOWN_HALL]: [[8, 5]], [MARKET]: [[16, 6]], [CHURCH]: [[0, 9]], [THEATRE]: [[4, 3]], [ARNICHES]: ARNICHES_FRONT, [CATHEDRAL]: [[0, 29]], [CLOISTER]: [[12, 9]], ...RAMBLA_FRONTS, ...CENTRE_FRONTS, [ADDA]: ADDA_FRONT, [MARQ]: MARQ_FRONT, [STATION]: STATION_FRONT, ...CIVIC_FRONTS, ...CHURCHES_FRONTS, ...FERNANDO_FRONTS, ...CORNERS_FRONTS, ...AVENUE_FRONTS, ...CHAPELS_FRONTS, ...OLDTOWN_FRONTS, ...GATES_FRONTS, ...SQUARES_FRONTS, ...BRUJAS_FRONTS, ...ESTELS_FRONTS, ...SAVI_FRONTS, ...UPPER_FRONTS, ...ALTAMIRA_FRONTS, ...STRAY_FRONTS, ...GIRONA_FRONTS, ...GADEA_FRONTS, ...JUAN_FRONTS, ...FIRSTLINE_FRONTS, ...POSTIGUET_FRONTS, ...CAJAL_FRONTS, ...WATERFRONT_FRONTS, ...SANTACRUZ_FRONTS, ...SANJUAN_FRONTS, [ARENA]: ARENA_FRONT };
function baseOf(b, H) { const p = pairs(b.p), [[i, j]] = FRONTS[b.id], n = [-(p[j][1] - p[i][1]), p[j][0] - p[i][0]], l = Math.hypot(...n), ys = (b.id === CHURCH ? [0.45, 0.49, 0.53] : [0.1, 0.3, 0.5, 0.7, 0.9]).map((t) => H(p[i][0] + (p[j][0] - p[i][0]) * t + (n[0] / l) * 1.6, p[i][1] + (p[j][1] - p[i][1]) * t + (n[1] / l) * 1.6)).sort((a, c) => a - c); return ys[ys.length >> 1] + 0.08; }

// real shops stand inside the arches of Casa Carbonell: bays for shops.js, set back into the opening
export function landmarkBays(b, H) {
  if (RAMBLA_BUILD[b.id]) return ramblaBays(b, baseOf(b, H), new Kit(true)); if (CENTRE_BUILD[b.id]) return centreBays(b, baseOf(b, H), new Kit(true));
  if (GATES_BUILD[b.id]) return gatesBays(b, baseOf(b, H), new Kit(true));
  if (CAJAL_BUILD[b.id]) return cajalBays(b, baseOf(b, H), new Kit(true));
  if (POSTIGUET_BUILD[b.id]) return postiguetBays(b, baseOf(b, H), new Kit(true));
  if (FIRSTLINE_BUILD[b.id]) return firstlineBays(b, baseOf(b, H), new Kit(true));
  if (STRAY_BUILD[b.id]) return strayBays(b, baseOf(b, H), new Kit(true));
  if (GIRONA_BUILD[b.id]) return gironaBays(b, baseOf(b, H), new Kit(true));
  if (GADEA_BUILD[b.id]) return gadeaBays(b, baseOf(b, H), new Kit(true));
  if (JUAN_BUILD[b.id]) return juanBays(b, baseOf(b, H), new Kit(true));
  if (ALTAMIRA_BUILD[b.id]) return altamiraBays(b, baseOf(b, H), new Kit(true));
  if (UPPER_BUILD[b.id]) return upperBays(b, baseOf(b, H), new Kit(true));
  if (SAVI_BUILD[b.id]) return saviBays(b, baseOf(b, H), new Kit(true));
  if (ESTELS_BUILD[b.id]) return estelsBays(b, baseOf(b, H), new Kit(true));
  if (BRUJAS_BUILD[b.id]) return brujasBays(b, baseOf(b, H), new Kit(true));
  if (SQUARES_BUILD[b.id]) return squaresBays(b, baseOf(b, H), new Kit(true));
  if (OLDTOWN_BUILD[b.id]) return oldtownBays(b, baseOf(b, H), new Kit(true));
  if (AVENUE_BUILD[b.id]) return avenueBays(b, baseOf(b, H), new Kit(true));
  if (CORNERS_BUILD[b.id]) return cornersBays(b, baseOf(b, H), new Kit(true));
  if (FERNANDO_BUILD[b.id]) return fernandoBays(b, baseOf(b, H), new Kit(true));
  if (b.id !== CARBONELL) return []; const p = pairs(b.p), base = baseOf(b, H), k = new Kit(true), out = [];
  for (const [i, j, kind, entrance] of [...FRONT, ...SIDES]) { const W = new Wall(k, { a: p[i], b: p[j] }, base); archesOf(kind, W.L, entrance).forEach(([u, w], n) => { if (w < 2 || (entrance && n === 1)) return; const q = W.P(u, 0, -0.36); out.push({ x: q[0], z: q[2], y: base, nx: W.n[0], nz: W.n[1], dx: W.dir[0], dz: W.dir[1], w: w + 0.05, h: 3.55, key: `lm|${b.id}|${i}|${n}` }); }); }
  return out;
}

export function buildLandmarks({ city, H, mats, low }) {
  const group = new THREE.Group(), list = [], stats = {}; group.name = 'real landmarks';
  for (const b of city.buildings) {
    if (!BUILD[b.id]) continue; const base = baseOf(b, H), full = new Kit(false), lite = new Kit(true); BUILD[b.id](full, b, base, H); BUILD[b.id](lite, b, base, H);
    const near = pack(full.build(mats, `real landmark ${b.id}`)), far = pack(lite.build(mats, `real landmark far ${b.id}`, true)), p = pairs(b.p), cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length; group.add(near, far); list.push({ near, far, cx, cz }); stats[b.id] = [near.userData.tris, far.userData.tris];
  }
  const D = low ? 95 : 230, update = (cam) => { for (const l of list) { const d = Math.hypot(cam.x - l.cx, cam.z - l.cz), on = d < D + (l.near.visible ? 12 : 0); l.show(on); } };
  return { group, update, stats, batch: (renderer) => { const l = batchHouses(list, 'real landmarks batch', renderer, low ? 140 : 400); if (l.length) group.add(...l); return l; } };
}
