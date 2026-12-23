// The Barrio de Santa Cruz, the old quarter of white and blue houses right under the castle, redrawn by eye after open photos (Joanbanjo, Falk2,
// Varondán on Wikimedia Commons; docs/report-real-look.md). Outlines and storeys come from the map. Only the houses in KNOWN were matched to a photo
// one by one; the others are put together from what the photos show in these lanes: blue frames, iron balconies, pots, tiles, roof terraces.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, Wall, col } from './kit.js';
import { Front, spread } from './rambla.js';
import { flat } from './corners.js';
import { CRUZ, part } from './santaCruzArt.js';
import { WHITE, BLUE, SKY, RED, IRON, CLAY, RUBBLE, COPE, TILE, LEAF, DARK, pot, wallPot, trough, belly, awning, blind, rubble, lantern, azulejo, ring } from './cruzParts.js';
import { POSTCARD as STAIR_FRONTS } from './cruzPostcard.js';
import { GATE, EDGE, drawEdge, drawGate, drawHill, drawPavement } from './cruzGate.js';
import { YARD } from './cruzLevel.js';
import { cruzWays, clearLanes, lanesOf, inside, SQUARE, SQUARE_STEPS } from './cruzWays.js';
import { drawStairs } from './cruzStairs.js';
import { drawGarden, plantGarden } from './cruzGarden.js';

// outline.front wall.other walls on a lane
const PLAN = `269492857.3 269493373.2.0.4 269493370.0.1 269493377.0.3 269493376.0 269340213.1.2.0 269341660.1.0 269341662.2.3 269341664.1.2.3 269341665.2.1.0 269341667.3.1 269341669.4.0 269341671.3.1.0 269351331.0 269351336.1 269351340.2 269351347.0 269351349.0 269351352.0.4 269351355.4.6 269351357.4 269365815.1.3 269365819.2 269365824.1 269365827.2 269365833.2.1 269365835.0.2 269365837.0.3 269365839.3 269365841.3.2 269365843.3.4 269365844.3 269365846.4 269476140.6 269492596.6.1 269492598.3.0.1 269492599.1.0 269492600.3.5 269492601.2.0 269492603.4.5.6 269492856.0.1 269492858.3.2.1 269492859.5.4 269492860.0 269493375.1 269493381.2 269493383.2 269497181.10 269497184.1.3 269497185.0.2 269497187.0.2 269497189.2 269497191.0.3 269497193.1.4.3 269497195.3.2 269497196.1.4 269497198.0.3 269497202.0.4.3 269497204.1.4.3 269497208.5 269497210.5 269499731.1 269499732.0 269499733.1.0 269499734.0 269534836.0 269534837.0.1 269534838.0 269534839.3.2.1 269534840.0.3 269534841.0 269534842.0.3 269534843.0.3 269534844.0 269534845.4 269534846.0 269534847.6.5.4.2 269534848.1.5 269535001.6.7.5.4 269535003.2 269535004.0 269535005.2 269535006.2 269541556.6 269541558.2 269570615.0 269570617.0 269570620.0 269570624.0 269570629.0 269570632.0 269570637.0 269570639.0 269570641.6.7.8 269571497.2 269571499.2 269571500.2 269571505.1 269571507.3.2 269571508.2 269571513.6 269571514.7 269574558.6 269574562.2 269574563.2 269574565.2 269574566.3 269574570.2 269574572.4 269574576.4 269574579.2 269574581.3 269574582.2 269574584.1.2 269574586.4 269340200.7 269340230.4 269492597.0.1 269492602.0.4 269492861.6 269493372.0 269497200.3 269497206.3.2`
  .split(' ').map((s) => s.split('.')).reduce((o, [id, ...e]) => { o['way/' + id] = e.map(Number); return o; }, {});
export const SANTACRUZ_IDS = Object.keys(PLAN);
export const SANTACRUZ_FRONTS = Object.fromEntries(SANTACRUZ_IDS.map((id) => [id, [[PLAN[id][0] + 1, PLAN[id][0]]]]));   // the end of the ring is closed in frontsOf()
export const QUARTER = { x0: 232, x1: 448, z0: -304, z1: -116, k: 0.2 };   // the ground mesh follows the lanes closely here
export const closeFronts = (city) => { clearLanes(city); for (const b of city.buildings) if (PLAN[b.id]) SANTACRUZ_FRONTS[b.id][0][0] = (PLAN[b.id][0] + 1) % (b.p.length / 2); };

const BLOOM = [new THREE.Color(7, 0.35, 4.5), new THREE.Color(8, 0.2, 0.7), new THREE.Color(4.5, 0.5, 7)], TILES = ['#3f78b4', '#e9e6da', '#7fa9cf', '#d9a648', '#e9e6da', '#2d5a92', '#8fb7a2'].map((h) => col(h)), PAVE = col('#fff1da', 1.45);
const WALLS = [[WHITE, 1.55, 66], ['#f6ecd8', 1.4, 12], ['#cfe2ee', 1.12, 7], ['#e6b04e', 1.12, 7], ['#d98a62', 1.12, 6], ['#a83c32', 1.05, 3], ['#efe0a6', 1.12, 3]], TRIMS = [[BLUE, 52], [SKY, 20], ['#6b4a30', 25], ['#35604a', 8], ['#8b8f90', 10]];
const POSTCARD = { ...STAIR_FRONTS, ...GATE };
const pick = (list, r) => { let s = r * list.reduce((a, q) => a + q[q.length - 1], 0); for (const q of list) if ((s -= q[q.length - 1]) <= 0) return q; return list[0]; };
// read off the photos: [wall, k], trim, roof, what stands out
const K = (wall, trim, roof, o = {}) => ({ wall: [wall, wall === WHITE ? 1.55 : 1.25], trim, roof, ...o });
const KNOWN = {
  'way/269497206': K(WHITE, BLUE, 'terrace', { dado: 'stone', hut: true, green: true }), 'way/269497185': K(WHITE, BLUE, 'terrace', { dado: 'stone' }), 'way/269497198': K(WHITE, BLUE, 'terrace', { dado: 'blue' }),
  'way/269497210': K(WHITE, '#5a3f33', 'red', { boxes: true }), 'way/269492598': K(WHITE, '#6b4a30', 'terrace', { picture: true }), 'way/269492601': K('#e8bd5c', '#6b4a30', 'terrace'),
  // the square of Carrer de Sant Antoni (photos of Varondán): the yellow house on the corner, then the row of number 21
  'way/269351357': K('#efc65f', '#f4efe2', 'terrace', { belly: true, boxes: true, climb: true }), 'way/269497191': K('#f7f1e4', '#d9d2c2', 'terrace', { blind: true, hut: false, agave: true }), 'way/269497187': K(WHITE, null, 'tiles', { blind: true, awning: 'stripes', boxes: true, agave: true }),
  'way/269497193': K(WHITE, null, 'terrace', { dado: 'band', band: '#5aa5e6', edge: '#5aa5e6', pergola: true }), 'way/269497202': K(WHITE, '#1d5fd0', 'terrace', { dado: 'band', band: '#1d5fd0', edge: '#1d5fd0', climb: true }), 'way/269497204': K(WHITE, '#7a4a34', 'red', { boxes: true, climb: true }),
  'way/269492600': K(WHITE, '#6b4a30', 'terrace', { blank: [4], dado: 'stone' }), 'way/269365815': K('#f3ded0', '#a8503f', 'red', { belly: true }),
  // the way in from Carrer d'Àlvarez: the blue front with the cat, the white house with the stone foot opposite
  'way/269351336': K(WHITE, WHITE, 'terrace', { low: true, hut: false, blank: [0, 2, 3], dado: 'band', band: '#1c56c4', high: 2.75, talavera: true, awning: 'stripes', belly: true }), 'way/269365843': K(WHITE, '#efe3c4', 'red', { dado: 'stone', talavera: true }),
  // Carrer de Sant Rafael, up the stairs, after two photos of Varondán: on the left a low wall with tiles on it, the white house with the mint door, a cream one with flowers on its
  // balconies, a white one with blue frames, one with balconies like boxes; on the right the blue number 22, the one with a red edge, and farther up a pink one and one with ochre hoods
  'way/269492857': K('#e4d9c6', null, 'tiles', { lv: 1, blank: [3], hut: false, low: true }), 'way/269492858': K(WHITE, null, 'terrace', { lv: 2, rough: [4], hut: true }), 'way/269492603': K('#f6ecd8', null, 'terrace', { lv: 2, boxes: true, dado: null, talavera: true }),
  'way/269492596': K(WHITE, SKY, 'terrace', { lv: 2, low: true, boxes: true, dado: null, pergola: true }), 'way/269492602': K(WHITE, null, 'terrace', { lv: 2, low: true, solid: true, dado: null }), 'way/269492599': K(WHITE, '#6b4a30', 'red', { lv: 2, low: true, drop: 1.3, hut: false, blank: [0], dado: 'stone' }), 'way/269493376': K(WHITE, '#2577c8', 'terrace', { hut: false }), 'way/269493370': K(WHITE, null, 'red', { hut: false }),
  'way/269493377': K(WHITE, BLUE, 'terrace', { belly: true, edge: '#5aa5e6', dado: null, talavera: true }), 'way/269493373': K('#f6ecd8', '#6b4a30', 'terrace', { boxes: true }), 'way/269534847': K(WHITE, SKY, 'terrace', { lv: 2, boxes: true, talavera: true, dado: 'band', band: '#5aa5e6' }),
  'way/269534842': K('#efc4b0', null, 'terrace', { lv: 2, dado: null, climb: true }), 'way/269534843': K(WHITE, '#d9a545', 'tiles', { lv: 2, dado: null }), 'way/269534840': K(WHITE, '#1f7a3d', 'terrace', { lv: 2, dado: null }),
  // Carrer de Sant Roc below the chapel: peach, white with old tiles, dark red, and the low yellow house with a tiled roof opposite
  'way/269574584': K('#f0b48c', '#4a4f55', 'terrace', { dado: 'stone' }), 'way/269574558': K(WHITE, '#4a4f55', 'terrace', { dado: 'tiles', high: 2.4, pergola: true, climb: true }), 'way/269574579': K('#a5382f', '#e2ddd0', 'terrace', { climb: true, boxes: true, belly: true }), 'way/269571507': K('#eec25a', '#7a4a34', 'tiles', { belly: true, dado: 'stone' }),
};
// the row on the square of Carrer de Sant Antoni climbs the hill in steps, as in the photos: one or two floors on the square, a terrace with a room behind it, and above that the garden wall of the lane at the top
const STEPPED = new Set(['191', '187', '193', '202', '204', '196', '198', '185', '189'].map((e) => 'way/269497' + e));
const sunk = (id) => !!KNOWN[id]?.low || STEPPED.has(id);
export const SANTACRUZ_KNOWN = Object.keys(KNOWN);
const styleOf = (b) => {
  const id = Math.round(+b.id.split('/')[1]) % 1e6, r = (i) => rand(id * 7 + i * 131), w = pick(WALLS, r(1)), t = pick(TRIMS, r(2))[0], d = r(3);
  return { r, talavera: r(11) < 0.3, belly: r(12) < 0.22, awning: r(13) < 0.12 ? 'stripes' : r(13) < 0.2 ? 'stripesG' : null, blind: r(14) < 0.16, climb: r(15) < 0.22, wall: [w[0], w[1]], trim: w[0] === '#a83c32' ? '#e8e2d4' : t, dado: d < 0.22 ? 'stone' : d < 0.55 && (t === BLUE || t === SKY) ? 'blue' : d < 0.62 ? 'tiles' : null, roof: r(4) < 0.58 ? 'terrace' : r(4) < 0.82 ? 'tiles' : 'red', hut: r(5) < 0.55, green: r(6) < 0.12, boxes: r(7) < 0.25, ...KNOWN[b.id] };
};
const inRing = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };

// ---------- a house ----------
// the free space in front of a wall: over a passage of a metre and a half there is neither a balcony nor an awning
const ahead = (S, u) => { const W = cruzWays(), v = S.P(u, 0, 0.05); return W ? W.ahead(v[0], v[2], S.n[0], S.n[1]) : 9; };
// the part of a ring between two depths behind the front; party[i] is 1 for a wall shared with a neighbour, 2 for the cut on the side of the front, 3 for the cut at the back
function slice(p, party, depth, from, to) {
  let P = p.map((q, i) => ({ q, w: party[i] }));
  for (const [t, sg, mark] of [[from, 1, 2], [to, -1, 3]]) {
    const out = [], d = (a) => (depth(a.q) - t) * sg;
    P.forEach((a, i) => { const c = P[(i + 1) % P.length], da = d(a), dc = d(c), x = () => { const f = da / (da - dc); return [a.q[0] + (c.q[0] - a.q[0]) * f, a.q[1] + (c.q[1] - a.q[1]) * f]; };
      if (da >= 0) { out.push(a); if (dc < 0) out.push({ q: x(), w: mark }); } else if (dc >= 0) out.push({ q: x(), w: a.w }); });
    P = out;
  }
  return P;
}
function stepped(k, b, base, H) {
  const p = pairs(b.p), n = p.length, st = styleOf(b), { r } = styleOf({ id: b.id }), front = PLAN[b.id][0], F0 = flat(k, b, base, (front + 1) % n, front), lv = Math.min(2, st.lv || b.lv || 1), T = 0.2 + lv * 2.85, wall = col(...st.wall), trim = st.trim ? col(st.trim) : null;
  const raw = ([x, z]) => (F0.o.a[0] - x) * F0.n[0] + (F0.o.a[1] - z) * F0.n[1], deep = Math.max(...p.map(raw)), hill = Math.max(...p.filter((q) => raw(q) > deep - 2.5).map(([x, z]) => H(x, z))) - base;
  const party = p.map((_, i) => (i === front ? 0 : 1)), D = [deep * 0.46, deep * 0.76], top = Math.max(T + 1.2, hill + 1.05), mid = Math.min(top - 0.6, Math.max(T + 2.75, (T + top) / 2));
  const A = slice(p, party, raw, -1, D[0]), a = A.findIndex((e) => e.w === 0), { hut, pergola, ...own } = st;
  house(k, { ...b, p: A.flatMap((e) => e.q), e: A.map((e) => (e.w ? '1' : '0')).join(''), lv }, base, H, { front: a, st: { ...own, hut: false, pergola: pergola || false } });
  [[D[0], D[1], T, mid], [D[1], deep + 1, mid, top]].forEach(([d0, d1, y0, y1], j) => {
    const P = slice(p, party, raw, d0, d1), m = P.length; if (m < 3) return;
    P.forEach((e, i) => {
      const S = new Wall(k, { a: P[(i + 1) % m].q, b: e.q, seed: i * 0.31 }, base), L = S.L; if (L < 0.05 || (e.w === 3 && j === 0)) return;
      const crown = y1 + (j ? 0 : e.w === 2 ? 0.05 : 0.4);
      if (e.w !== 2) { S.rect('plaster', 0, L, -12, crown, 0, wall); if (!k.lite) S.rect('plaster', 0, L, y1 - 1.1, crown, -0.02, wall); return; }
      const F = new Front(S), tall = y1 - y0 > 2.6; if (tall) spread(0.25, L - 0.25, 2.3).forEach((u, i) => { const w = 0.95, door = i === 0, s = r(300 + i + j * 9), h = F.window(u, w, y0 + (door ? 0.05 : 0.9), y0 + 2.05, { frame: col('#5a4030'), shutter: trim && s < 0.5 ? trim : col('#d8cdb8'), d: 0.18, seed: i + j * 5, leaves: s < 0.5 ? 'closed' : null }); if (trim) ring(S, h, 0.09, trim); });
      F.lay(0, L, [[y0 - 0.4, crown, 'plaster', wall]]);
      if (st.edge || trim) S.rect('vertex', 0, L, crown - 0.18, crown, 0.03, st.edge ? col(st.edge) : trim);
      if (j === 0) { S.rail(0.1, L - 0.1, crown, -0.08, 0.8, IRON, false); if (!k.lite) for (let u = 0.5; u < L - 0.3; u += 1 + r(310 + Math.round(u)) * 1.2) wallPot(S, u, crown + 0.05, r(320 + Math.round(u * 3))); }
      if (!k.lite && r(330 + j) < 0.75) for (let u = r(331) * 1.2; u < L - 1.4; u += 1.7 + r(332 + Math.round(u)) * 2) S.image('cruz', u, u + 1.5, crown - 1.5, crown + 0.15, 0.1, CRUZ[r(333 + Math.round(u * 2)) < 0.5 ? 'bougain' : 'vine'], LEAF);
      if (!k.lite && j === 0 && r(340) < 0.6) {   // a pergola of dark beams on the terrace of the front part
        const w = Math.min(L - 0.3, 3.4), q = [S.P(0.15, 0, 2.1), S.P(0.15 + w, 0, 2.1)]; for (const v of q) k.revolve('vertex', v[0], v[2], base, [[0.05, y0], [0.05, y0 + 2.2]], 4, col('#5b4030')); for (let i = 0; i < w / 0.5; i++) S.box('vertex', 0.15 + i * 0.5, 0.24 + i * 0.5, y0 + 2.2, y0 + 2.3, 0, 2.3, col('#5b4030'));
      }
    });
    k.polygon('stone', P.map((e) => e.q), base + y1 - (j ? 1.1 : 0), [col('#b9654a', 1.1), col('#cfc6b6')][r(350 + j) < 0.5 ? 0 : 1]);
  });
  b.h = base + top - (b.y || 0);
}
function house(k, b, base, H, cut = null) {
  if (!cut && STEPPED.has(b.id)) return stepped(k, b, base, H);
  const p = pairs(b.p), n = p.length, st = cut?.st || styleOf(b), { r } = styleOf({ id: b.id }), [front, ...others] = cut ? [cut.front] : PLAN[b.id], lv = st.lv || b.lv || 2, f = 2.85, T = 0.2 + lv * f, wall = col(...st.wall), trim = st.trim ? col(st.trim) : null, shut = { frame: st.trim === '#6b4a30' || !st.trim ? col('#5a4030') : col('#f0eee8'), shutter: r(8) < 0.4 && trim ? trim : col('#d8cdb8') }, R = rand;
  const F0 = flat(k, b, base, (front + 1) % n, front), depth = ([x, z]) => Math.max(0, (F0.o.a[0] - x) * F0.n[0] + (F0.o.a[1] - z) * F0.n[1]), rise = (q) => Math.min(2.4, depth(q) * 0.2), tiled = st.roof === 'tiles', pa = tiled ? 0 : 0.4;
  const upper = others.map((q) => { const W = flat(k, b, base, (q + 1) % n, q), v = W.P(W.L / 2, 0, 1); return H(v[0], v[2]) + 2.2; });   // over a lane higher up the slope there is a floor at least
  if (b.id === 'way/269351336') base = YARD.y - 0.25; else if (sunk(b.id)) base -= st.drop || 0; else base += Math.max(0, H(p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n) + 1.4 - base - T, ...upper.map((y) => y - base - T)); F0.base = base;   // the map's slope is smoother than the terraces cut into it
  for (let q = 0; q < n; q++) {
    const S = flat(k, b, base, (q + 1) % n, q), L = S.L, main = q === front, lane = main || others.includes(q); if (L < 0.05) continue;
    if (tiled) { const a = p[(q + 1) % n], c = p[q], ya = T + rise(a), yc = T + rise(c), N = S.N(0); if (ya + yc > 2 * T + 0.02) k.quad('plaster', [S.P(0, T), S.P(L, T), S.P(L, yc), S.P(0, ya)], [N, N, N, N], [0, T / 2.4, L / 2.4, T / 2.4, L / 2.4, yc / 2.4, 0, ya / 2.4], wall); }
    if ((b.e.charCodeAt(q) - 48) & 1 || L < 1.7) { if (st.rough?.includes(q)) rubble(S, 0, L, -12, T + pa, 0); else S.rect('plaster', 0, L, -12, T + pa, 0, wall); continue; }
    const at = (u) => { const v = S.P(u, 0, 1.0); return H(v[0], v[2]) - base; }, gs = [0.1, 0.5, 0.9].map((t) => at(L * t)), g0 = Math.min(...gs), g1 = Math.max(...gs), F = new Front(S), cols = spread(0.25, L - 0.25, 2.25), dc = lane && L > 2.3 ? Math.floor(r(20 + q) * cols.length) : -1, doors = [];
    if (main && POSTCARD[b.id]) { POSTCARD[b.id]({ k, S, F, at, T, pa, wall, r, L }); if (tiled || k.lite) continue; if (st.roof === 'terrace') S.rail(0.1, L - 0.1, T + pa, -0.08, 0.65, IRON, false); continue; }
    const plain = !lane && r(30 + q) < 0.35, least = lane ? Math.min(0, Math.floor((g0 - 0.2) / f)) : 0;   // where the stairs fall away below the ground floor, there are floors under it
    if (st.blank?.includes(q)) cols.length = 0;
    cols.forEach((u, i) => {
      const w = Math.min(1.05, L / cols.length - 0.5), gu = at(u); if (w < 0.5) return; const free = lane ? ahead(S, u) : 0;   // metres to the house across the lane
      if (i === dc && gu + 2.4 < T) { const h = F.open({ u0: u - w / 2, u1: u + w / 2, y0: gu - 0.05, y1: gu + 2.12, rise: 0, d: 0.22 }); doors.push(h); S.rect(k.lite ? 'vertex' : 'wood', h.u0, h.u1, h.y0, h.y1, k.lite ? 0.03 : -0.2, st.trim === '#8b8f90' || !trim || st.trim === WHITE ? DARK : trim); if (trim) ring(S, h, 0.11, trim); if (st.awning && !k.lite && i === dc && free > 2.8) awning(S, h.u0 - 0.45, h.u1 + 0.75, h.y1 + 0.42, st.awning); if (r(40 + q) < 0.7 && !k.lite) lantern(k, S, h.u1 + 0.4, gu + 1.75); }
      for (let e = least; e < lv; e++) {
        const y = 0.2 + e * f, low = y - gu < 1.2, s = R(Math.round(r(50) * 1e5) + q * 97 + i * 13 + e * 7); if (y + 0.85 < gu + 0.6 || (i === dc && y + 0.8 < gu + 2.4)) continue; if (plain && s < 0.6) continue; if (!lane && s < 0.25) continue;
        const bal = lane && !low && y - gu > 2 && s > 0.3 && free > 1.9, h = F.window(u, bal ? w : w * 0.92, bal ? y + 0.06 : y + 0.85, y + (bal ? 2.2 : 2.05), { ...shut, d: 0.2, seed: q * 31 + i * 7 + e, leaves: s < 0.45 ? 'closed' : null }); if (trim) ring(S, h, 0.1, trim);
        if (bal && st.solid) S.box('trim', h.u0 - 0.4, h.u1 + 0.4, y - 0.16, y + 0.9, 0, 0.62, wall);
        else if (bal) { S.box('trim', h.u0 - 0.35, h.u1 + 0.35, y - 0.06, y + 0.04, 0, 0.5, wall); S.rail(h.u0 - 0.33, h.u1 + 0.33, y + 0.04, 0.47, 0.9, IRON); if (st.boxes || s > 0.72) trough(S, h.u0 - 0.2, h.u1 + 0.2, y + 0.08, 0.42, s); if (st.blind && !k.lite) blind(S, h.u0 - 0.04, h.u1 + 0.04, h.y1, 0.6); if (st.green && !k.lite) S.strip('vertex', h.u0 - 0.05, h.u1 + 0.05, y + 1.5, 0.3, y + 2.25, 0.04, 0.3, 0.95, col('#3f7a4c')); }
        else if (low && !k.lite) { if (st.belly) belly(S, h.u0 - 0.06, h.u1 + 0.06, h.y0 - 0.12, h.y1 + 0.05); else S.image('rail', h.u0, h.u1, h.y0, h.y1, 0.03, [0, 0, 1, 1]); if (st.boxes || s > 0.86) trough(S, h.u0, h.u1, h.y0 - 0.32, 0.24, s); }
        else if (!k.lite && lane && s < 0.12) S.box('vertex', u + w / 2 + 0.12, u + w / 2 + 0.72, y + 0.9, y + 1.35, 0.03, 0.3, col('#d5d3cc'));
      }
      if (lane && !k.lite && (st.talavera || r(60 + i + q) < 0.4) && i < cols.length - (st.talavera ? 0 : 1)) { const v = Math.min(L - 0.3, u + L / cols.length / 2), wide = st.talavera && L / cols.length > 1.9; for (let j = 0; j < 3; j++) for (const m of wide ? [-0.2, 0.2] : [j % 2 ? 0.12 : -0.12]) if (gu + 1.2 + j * 0.5 < T - 0.5) wallPot(S, v + m, gu + 1.15 + j * 0.5 + (m > 0 && wide ? 0.2 : 0), r(70 + j + i + m), st.talavera); }
    });
    if (st.climb && main && !k.lite) { const u = r(64) < 0.5 ? 0.1 : L - 1.5, c = r(65) < 0.6 ? 'bougain' : 'bush', a = at(u + 0.7); S.image('cruz', u + 0.35, u + 1.05, a, a + 1.5, 0.16, CRUZ.bush, LEAF); S.image('cruz', u, u + 1.5, a + 1.1, a + 2.7, 0.2, CRUZ[c], LEAF); S.image('cruz', u + 0.5, u + 1.9 > L ? L : u + 1.9, a + 2.0, a + 3.3, 0.24, CRUZ[c], LEAF); }
    if (lane && !k.lite && !st.low) {   // what hangs on every front there: a cable from house to house, the number on a glazed tile, creepers over the bare stone
      S.strip('vertex', 0, L, T - 0.5, 0.02, T - 0.47, 0.04, 0.3, 0.9, IRON); if (r(170 + q) < 0.6) S.box('vertex', L - 0.3, L - 0.27, g1, T - 0.5, 0, 0.03, IRON);
      for (const h of doors) { const u = h.u0 - 0.42; if (u > 0.05) S.image('cruz', u, u + 0.2, h.y0 + 1.75, h.y0 + 1.95, 0.035, part('tilesB', 0, 0, 0.25, 0.25), LEAF); }
    }
    if (!k.lite && !doors.length && g0 < -1.5) for (let u = 0.5 + r(180 + q); u < L - 1; u += 1.8 + r(181 + Math.round(u)) * 2) { const c = r(190 + Math.round(u * 3)); if (c < 0.75) { const y = -0.04; S.image('cruz', u, u + 1.5, y - 1.3 - c, y, 0.1, CRUZ.vine, LEAF); if (c < 0.3) S.image('cruz', u + 0.3, u + 1.7, y - 1.2, y + 0.3, 0.16, CRUZ.bougain, LEAF); } }
    if (st.edge) S.rect('vertex', 0, L, T + pa - 0.24, T + pa - 0.02, 0.06, col(st.edge));
    const foot = g1 - g0 > 1 && !F.hs.some((h) => h.y0 < -0.05); F.lay(0, L, [[foot ? -0.05 : -12, T + pa, 'plaster', wall]]); if (foot) rubble(S, 0, L, -12, -0.05, 0);   // a stone foot on the slope
    if (st.dado && lane && g1 - g0 >= 1.3) for (let u = 0; u < L - 0.05; u += 0.9) {   // beside stairs the foot goes up in steps
      const e = Math.min(L, u + 0.9), y1 = Math.min(T, at((u + e) / 2) + 0.75), c = st.dado === 'blue' && trim ? trim : st.dado === 'band' ? col(st.band, 1.35) : st.dado === 'tiles' ? col('#8fa6b8') : null; let a = u; for (const d of [...doors.filter((h) => h.u1 > u && h.u0 < e), { u0: e, u1: e }]) { const z = Math.min(e, d.u0 - (d.u0 < e ? 0.11 : 0)); if (z > a + 0.03) { if (c) S.rect('plaster', a, z, -12, y1, 0.012, c); else rubble(S, a, z, -12, y1, 0.03); } a = Math.max(a, d.u1 + 0.11); }
    }
    else if (st.dado && lane) { let u = 0; const c = st.dado === 'blue' && trim ? trim : RUBBLE, y1 = Math.min(T - 0.1, g1 + (st.high || (st.dado === 'band' ? 1.0 : 0.75))); for (const d of [...doors, { u0: L, u1: L }]) { const e = d.u0 - (d.u0 < L ? 0.11 : 0); if (e > u + 0.05) { if (st.dado === 'tiles' && !k.lite) { azulejo(S, u, e, g0 - 0.05, y1); } else if (st.dado === 'stone') rubble(S, u, e, -3, y1, 0.03); else S.rect('plaster', u, e, -3, y1, 0.012, st.dado === 'tiles' ? col('#8fa6b8') : st.dado === 'band' ? col(st.band, 1.35) : c); } u = d.u1 + 0.11; } }
    if (!tiled) { S.rect('vertex', 0, L, T + pa - 0.1, T + pa + 0.02, 0.05, st.roof === 'red' ? col(RED) : col(...st.wall).multiplyScalar(0.9)); if (lane && !k.lite && st.roof === 'terrace') { S.rail(0.1, L - 0.1, T + pa, -0.08, 0.65, IRON, false); for (let u = 0.5; u < L - 0.3; u += 0.9 + r(80 + Math.round(u)) * 1.6) wallPot(S, u, T + pa + 0.05, r(90 + Math.round(u * 3))); } }
    else if (main || lane) { S.box('vertex', -0.05, L + 0.05, T - 0.12, T + 0.02, 0, 0.22, col('#a5613f')); if (st.low) { S.strip('tile', -0.05, L + 0.05, T - 0.02, 0.36, T + 0.16, -0.05, 0.85, 0.5, TILE); S.rect('tile', -0.05, L + 0.05, T - 0.14, T + 0.02, 0.24, TILE); } }
    // the framed picture of the quarter on the gable over the terrace
    if (st.picture && q === (others[0] ?? front) && !k.lite) { const u = L / 2, y = T - 2.3; S.box('vertex', u - 0.85, u + 0.85, y, y + 2.1, 0, 0.06, col('#5b3a2a')); for (const [x0, x1, a, c, t] of [[0, 1.4, 0, 1.8, '#9cc3d8'], [0.15, 1.1, 0.7, 1.35, '#b98f5c'], [0.4, 0.85, 1.3, 1.55, '#8a6a44'], [0, 1.4, 0, 0.75, '#e9e4d8'], [0.2, 0.55, 0.1, 0.95, '#f6f3ec'], [0.75, 1.15, 0.05, 0.85, '#d9a24c'], [0.95, 1.05, 0.05, 0.4, '#2c4f86'], [0.32, 0.42, 0.1, 0.4, '#2c4f86']]) S.rect('vertex', u - 0.7 + x0, u - 0.7 + x1, y + 0.15 + a, y + 0.15 + c, 0.075 + a * 0.001 + x0 * 0.004, col(t)); }
  }
  // the roof
  const cx = p.reduce((s, q) => s + q[0], 0) / n, cz = p.reduce((s, q) => s + q[1], 0) / n;
  if (tiled) for (const t of THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const P = [...t, t[2]].map((i) => [p[i][0], base + T + rise(p[i]) + 0.03, p[i][1]]), d = F0.dir; k.plate('tile', P, TILE, P.flatMap(([x, , z]) => [((x - p[0][0]) * d[0] + (z - p[0][1]) * d[1]) / 3.2, depth([x, z]) / 3.2])); }
  else {
    const c = st.roof === 'red' ? col(RED, 1.15) : [col('#b9654a', 1.1), col('#a94f3c', 1.1), col('#cfc6b6')][Math.floor(r(9) * 3)]; k.polygon('stone', p, base + T + 0.05, c);
    if (!k.lite) for (let q = 0; q < n; q++) { const V = flat(k, b, base, q, (q + 1) % n); V.rect('plaster', 0, V.L, T, T + pa, 0.14, wall); V.flat('plaster', 0, V.L, T + pa, 0, 0.14, 1, wall); }
    const m = [cx - F0.n[0] * 1.1, cz - F0.n[1] * 1.1], q = (u, v) => [m[0] + F0.dir[0] * u + F0.n[0] * v, m[1] + F0.dir[1] * u + F0.n[1] * v], box = (a, d, h, mat, cc, y = T) => { const c4 = [q(-a, d), q(a, d), q(a, -d), q(-a, -d)]; if (!c4.every(([x, z]) => inRing(p, x, z))) return false; for (let i = 0; i < 4; i++) { const W = new Wall(k, { a: c4[i], b: c4[(i + 1) % 4] }, base); W.rect(mat, 0, W.L, y, y + h, 0, cc); if (i === 0 && !k.lite) W.rect('vertex', W.L / 2 - 0.4, W.L / 2 + 0.4, y, y + 1.95, 0.02, trim || DARK); } k.polygon('stone', c4, base + y + h, col(RED, 1.2)); return true; };
    if (st.hut && !st.pergola) { if (!box(1.7, 1.3, 2.3, 'plaster', wall)) box(1.1, 0.9, 2.2, 'plaster', wall); }
    else if ((st.pergola || r(10) < 0.4) && !k.lite) {   // a pergola of dark beams
      const e = [q(-1.4, 1.4), q(1.4, 1.4), q(1.4, -1), q(-1.4, -1)]; if (e.every(([x, z]) => inRing(p, x, z))) { for (const [x, z] of e) k.revolve('vertex', x, z, base, [[0.06, T], [0.06, T + 2.2]], 4, col('#5b4030')); const W = new Wall(k, { a: e[0], b: e[1] }, base); for (let i = 0; i < 6; i++) W.box('vertex', 0.05 + i * 0.52, 0.15 + i * 0.52, T + 2.2, T + 2.3, -2.5, 0.1, col('#5b4030')); }
    }
  }
  b.h = base + T + 0.05 - (b.y || 0);
  // pots in front of the door
  if (!k.lite && !POSTCARD[b.id]) { const S = F0, m = Math.round(S.L / 1.5); for (let i = 0; i < m; i++) if (r(100 + i) < 0.62) { const u = 0.35 + ((S.L - 0.7) * (i + 0.5)) / m, v = S.P(u, 0, 0.32); if (ahead(S, u) < 1.7) continue; pot(k, v[0], v[2], H(v[0], v[2]) + 0.06, 0.8 + r(120 + i) * 0.45, r(140 + i), /^#(1|2|5a)/.test(st.trim || st.band || '') && r(160 + i) < 0.4, st.agave && i % 2 === 0 ? 'agave' : null); } }
}
export const SANTACRUZ_BUILD = Object.fromEntries(SANTACRUZ_IDS.map((id) => [id, house]));

// ---------- the lanes: rubble walls with railings and pots where the ground falls away, stone faces where it climbs, lamps, steps ----------
// the steep pieces of the lanes become steps (paths.js draws them)
export function laneSteps(city, H, data) {
  const open = (x, z) => { if (x < 264 && z > -216) return true; const W = cruzWays(); if (!W) return false; if (W.steep(x, z)) return true; const { a, u, n, l } = W.front, s = (x - a[0]) * u[0] + (z - a[1]) * u[1], d = (x - a[0]) * n[0] + (z - a[1]) * n[1]; return s > -1 && s < l + 2 && d > -1 && d < 4; };
  for (const r of lanesOf(city)) { const p = pairs(r.p); let run = []; const flush = () => { if (run.length > 1) data.paths.push(['s', r.w - 1.1, run.flat()]); run = []; };
    for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 6)); for (let j = 0; j < n; j++) { const q = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], s = q(j / n), e = q((j + 1) / n); if (Math.abs(H(...e) - H(...s)) / (l / n) > 0.1 && !open((s[0] + e[0]) / 2, (s[1] + e[1]) / 2)) { if (!run.length) run.push(s); run.push(e); if (run.length > 2) flush(); } else flush(); } } flush(); }
}
// the drawn slope is coarser than the height used for walking and stands up to 0.6 m above it here: next to the lanes it is pressed down under the paving
export function sinkGround(scene, city, H) {
  const strips = lanesOf(city).flatMap((r) => pairs(r.p).slice(1).map((c, i) => [r.p[2 * i], r.p[2 * i + 1], c[0], c[1], r.w / 2 + 4])), W = cruzWays(), pits = city.buildings.filter((b) => sunk(b.id)).map((b) => pairs(b.p)), pit = (x, z) => pits.some((p) => inRing(p, x, z)), yard = (x, z) => YARD.ring.some(([a, b]) => Math.hypot(x - a, z - b) < 2.6) || inRing(YARD.ring, x, z);   // pits: the houses that stand lower than the hill behind them
  const houses = city.buildings.map((b) => pairs(b.p)).filter((p) => inside(...p[0])), roofed = (x, z) => houses.some((p) => inRing(p, x, z));
  scene.traverse((o) => {
    if (!o.isMesh || !/^ground /.test(o.name)) return; const p = o.geometry.attributes.position; let hit = false;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + o.position.x, z = p.getZ(i) + o.position.z; if (!inside(x, z)) continue; const sq = W ? W.square(x, z) : 0;
      // under a house or the garden beside the stairs the hill goes down to the steps, or it would come out of the wall: the points of the mesh stand 4 m apart
      const f = W && (roofed(x, z) || W.garden(x, z) !== null) ? W.on(x, z, 5.5) : null, near = f || sq > 0 || (W && W.on(x, z, 1.4)) || pit(x, z) || yard(x, z) || strips.some(([x0, z0, x1, z1, w]) => { const ex = x1 - x0, ez = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * ex + (z - z0) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - x0 - ex * t, z - z0 - ez * t) < w; });
      if (near) { p.setY(i, Math.min(p.getY(i), H(x, z) - o.position.y - (sq === 1 ? 9 : pit(x, z) ? 6 : 0.75), f ? f.f.level(f.s) - 0.75 - o.position.y : Infinity, yard(x, z) ? YARD.y - 0.75 - o.position.y : Infinity)); hit = true; } }
    if (hit) p.needsUpdate = true;
  });
}
export function buildLanes({ city, H, mats, low }) {
  const group = new THREE.Group(), bins = new Map(), lamps = [], fences = []; group.name = 'real santa cruz'; const C = 45;
  const bin = (x, z) => { const key = Math.floor(x / C) + ',' + Math.floor(z / C); let b = bins.get(key); if (!b) bins.set(key, (b = { k: new Kit(false), far: new Kit(false), x: (Math.floor(x / C) + 0.5) * C, z: (Math.floor(z / C) + 0.5) * C })); return b; };
  const rings = city.buildings.map((b) => pairs(b.p)).filter((p) => p.some(([x, z]) => inside(x, z))), segs = rings.flatMap((p) => p.map((a, i) => [a, p[(i + 1) % p.length]]));
  const gap = (x, z) => { if (rings.some((p) => inRing(p, x, z))) return 0; let d = 9; for (const [a, c] of segs) { const ex = c[0] - a[0], ez = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return d; };
  const roads = city.roads.filter((r) => r.p.some((v, i) => i % 2 === 0 && inside(v, r.p[i + 1])));
  const cw = cruzWays(), onRoad = (x, z, own, m) => (cw && !!cw.on(x, z, 0.3)) || roads.some((r) => { for (let i = 2; i < r.p.length; i += 2) { if (r === own && 0) continue; const ax = r.p[i - 2], az = r.p[i - 1], ex = r.p[i] - ax, ez = r.p[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); if (Math.hypot(x - ax - ex * t, z - az - ez * t) < r.w / 2 + m) return true; } return false; });
  let seed = 0, since = 9;
  for (const r of lanesOf(city)) for (const sd of [-1, 1]) {
    const p = pairs(r.p); let run = [], kind = 0; const o = r.w / 2 + 0.12;
    const flush = () => { if (run.length > 1) draw(run, kind); run = []; };
    const draw = (P, up) => {
      const f = []; for (let i = 1; i < P.length; i++) {
        const [a, c] = sd * 1 > 0 ? [P[i], P[i - 1]] : [P[i - 1], P[i]], B = bin(a.x, a.z), k = B.k, W = new Wall(k, { a: [a.x, a.z], b: [c.x, c.z], seed: seed * 0.37 }, 0), L = W.L, y0 = Math.max(a.y, c.y); seed++; if (L < 0.2) continue;   // W looks to the lane
        const far = new Wall(B.far, { ...W.o }, 0), low0 = Math.min(a.g, c.g) - 1.5;
        if (!up) { const t = y0 + 0.55; rubble(far, 0, L, y0 - 0.6, t, 0); const Q = new Wall(B.far, { a: W.o.b, b: W.o.a, seed: seed * 0.3 }, 0); rubble(Q, 0, L, low0, t, 0.35); W.flat('stone', 0, L, t, -0.4, 0.05, 1, COPE); W.rect('stone', 0, L, t - 0.09, t, 0.05, COPE); W.rail(0, L, t, -0.18, 0.6, IRON, false); }
        else { const t = y0 + Math.min(1.5, Math.max(0.5, Math.min(a.g, c.g) - y0 + 0.35)); rubble(far, 0, L, y0 - 0.8, t, 0); far.flat('stone', 0, L, t, -0.6, 0.04, 1, COPE); new Wall(B.far, { a: W.o.b, b: W.o.a }, 0).rect('stone', 0, L, t - 1.6, t, 0.6, RUBBLE); if (t - y0 < 1.6) W.rail(0, L, t, -0.2, 0.6, IRON, false); }
        const n = Math.max(1, Math.round(L / 1.3)); for (let j = 0; j < n; j++) { const s = rand(seed * 17 + j); if (s > 0.62) continue; const q = W.P((L * (j + 0.5)) / n, 0, s < 0.4 ? 0.3 : -0.2); if (s < 0.4 || up) pot(k, q[0], q[2], s < 0.4 ? H(q[0], q[2]) + 0.06 : y0 + Math.min(1.5, Math.max(0.5, Math.min(a.g, c.g) - y0 + 0.35)), 0.75 + s, rand(seed + j * 7), s < 0.15); }
        if (up && rand(seed * 5) < 0.3) { const q = W.P(L / 2, 0, 0.12), t = y0 + Math.min(1.5, a.g - y0 + 0.35); for (let j = 0; j < 4; j++) W.image('cruz', L / 2 - 1 + j * 0.35, L / 2 + 0.3 + j * 0.35, t - 1.1 - (j % 2) * 0.3, t + 0.3, 0.08 + j * 0.04, CRUZ[['vine', seed % 2 ? 'bougain' : 'vine'][j % 2]], LEAF); }
        since += L; if (since > 13) { since = 0; const q = W.P(L / 2, 0, 0.32), y = H(q[0], q[2]); post(k, q[0], q[2], y); lamps.push([q[0], q[2]]); }
        f.push(a.x, a.z, c.x, c.z);
      }
      for (let i = 0; i < f.length; i += 4) fences.push({ p: f.slice(i, i + 4), closed: false });
    };
    for (let i = 1; i < p.length; i++) {
      const [a, c] = [p[i - 1], p[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (-(c[1] - a[1]) / l) * sd, nz = ((c[0] - a[0]) / l) * sd, n = Math.max(1, Math.round(l / 2.2));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const x = a[0] + ((c[0] - a[0]) * j) / n + nx * o, z = a[1] + ((c[1] - a[1]) * j) / n + nz * o, y = H(x - nx * 0.4, z - nz * 0.4), g = H(x + nx * 2.2, z + nz * 2.2), free = gap(x, z) > 0.45 && gap(x + nx * 1.4, z + nz * 1.4) > 0.3 && !onRoad(x, z, r, 0) && !inRing(TERRACE.zone, x, z) && !(cw && cw.square(x + nx * 1.6, z + nz * 1.6) > 0) && !(cw && cw.square(x + nx * 3.2, z + nz * 3.2) > 0), k = !free ? 0 : g - y < -0.7 ? 1 : g - y > 0.7 ? 2 : 0;
        if (run.length && (!k || (k === 2) !== kind)) { flush(); } if (k) { kind = k === 2; run.push({ x, z, y, g }); }
      }
    }
    flush();
  }
  // the slope bulges between two samples, so the paving takes the highest of a few; not much higher, or the man would wade in it
  const T = (x, z, d = 0.45) => { const h = H(x, z); return Math.min(h + 0.06, Math.max(h, H(x + d, z), H(x - d, z), H(x, z + d), H(x, z - d))); };
  const streets = city.roads.filter((r) => r.k !== 'pedestrian' && r.k !== 'footway' && r.k !== 'steps' && r.p.some((v, i) => i % 2 === 0 && Math.abs(v - 340) < 130 && Math.abs(r.p[i + 1] + 190) < 130)).flatMap((r) => pairs(r.p).slice(1).map((c, i) => [r.p[2 * i], r.p[2 * i + 1], c[0], c[1], r.w / 2]));
  const onStreet = (P) => { const x = (P[0][0] + P[2][0]) / 2, z = (P[0][2] + P[2][2]) / 2; return (cw && (cw.steep(x, z) || cw.square(x, z) > 0 || cw.garden(x, z) !== null)) || streets.some(([x0, z0, x1, z1, w]) => { const ex = x1 - x0, ez = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * ex + (z - z0) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - x0 - ex * t, z - z0 - ez * t) < w + 0.2; }); };
  // the lanes are paved from wall to wall: aprons between the fronts and the lane
  const strips = lanesOf(city).flatMap((r) => pairs(r.p).slice(1).map((c, i) => [r.p[2 * i], r.p[2 * i + 1], c[0], c[1], r.w / 2])), up = Array(4).fill([0, 1, 0]);
  for (const b of city.buildings) for (const q of PLAN[b.id] || []) {
    const p = pairs(b.p), a = p[(q + 1) % p.length], c = p[q], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz), n = [-dz / l, dx / l], reach = (v) => { let d = 9; for (const [x0, z0, x1, z1, w] of strips) { const ex = x1 - x0, ez = z1 - z0, t = Math.max(0, Math.min(1, ((v[0] - x0) * ex + (v[1] - z0) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(v[0] - x0 - ex * t, v[1] - z0 - ez * t) - w); } return Math.min(3.5, Math.max(0, d) + 0.25); }, m = Math.max(1, Math.round(l / (low ? 1.5 : 1))), J = low ? 2 : 3, K = bin((a[0] + c[0]) / 2, (a[1] + c[1]) / 2).far;
    for (let i = 0; i < m; i++) for (let j = 0; j < J; j++) { const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => { const x = a[0] + (dx * u) / m, z = a[1] + (dz * u) / m, d = (reach([x, z]) * v) / J, X = x + n[0] * d, Z = z + n[1] * d; return [X, T(X, Z) + 0.05 + 0.05 * (1 - v / J), Z]; }); if (!onStreet(P) && Math.max(...P.map((q) => q[1])) - Math.min(...P.map((q) => q[1])) < 0.9) K.quad('paving', P, up, P.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVE); }
  }
  // the lanes themselves: pale limestone from edge to edge
  for (const r of lanesOf(city)) { const p = pairs(r.p); for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, n = Math.max(1, Math.round(l / 1.2)), K = bin((a[0] + c[0]) / 2, (a[1] + c[1]) / 2).far;
    const on = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], runs = Math.max(1, Math.round(l / 6)), steep = (j) => { const q = Math.min(runs - 1, Math.floor(((j + 0.5) / n) * runs)); return Math.abs(H(...on((q + 1) / runs)) - H(...on(q / runs))) / (l / runs) > 0.1; };   // there the steps lie on top
    for (let j = 0; j < n; j++) for (const s of [-1, 0]) { const P = [[j, s], [j + 1, s], [j + 1, s + 1], [j, s + 1]].map(([t, v]) => { const x = a[0] + ((c[0] - a[0]) * t) / n + nx * v * (r.w / 2 + 0.1), z = a[1] + ((c[1] - a[1]) * t) / n + nz * v * (r.w / 2 + 0.1); return [x, steep(j) ? H(x, z) + 0.02 : T(x, z) + 0.04, z]; }); if (!onStreet(P) && !cw?.steep(...on((j + 0.5) / n))) K.quad('paving', [P[3], P[2], P[1], P[0]], up, [P[3], P[2], P[1], P[0]].flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVE); } } }
  { const B = bin(241, -203), o = { k: B.k, far: B.far, H, city }; drawGate(o); drawPavement(o); drawEdge(o); fences.push({ p: EDGE, closed: false }); const p = drawHill(o); for (let i = 0; i < p.length; i += 4) fences.push({ p: p.slice(i, i + 4), closed: false }); }
  square({ bin, H, group, mats }); drawStairs({ bin, H, pot, lamps, low }); drawGarden({ bin });
  // red tables of the bars on the terrace, each with its stools and a pot
  for (const [x, z] of [[300.3, -236.6], [305.2, -238.9]]) if (gap(x, z) > 0.5) { const k = bin(x, z).k, y = H(x, z) + 0.05, RD = col('#c23a2c', 1.1); k.revolve('vertex', x, z, y, [[0.05, 0], [0.05, 0.72], [0.42, 0.73], [0.42, 0.77], [0, 0.78]], 8, RD); for (const a of [0.4, 2.5, 4.6]) { const X = x + Math.cos(a) * 0.78, Z = z + Math.sin(a) * 0.78; k.revolve('vertex', X, Z, y, [[0.17, 0], [0.15, 0.44], [0.19, 0.45], [0, 0.47]], 6, a < 1 ? col('#2f6fb8') : RD); } pot(k, x + 0.1, z, y + 0.78, 0.35, 0.8); }
  const out = []; let tris = 0; for (const b of bins.values()) { const near = b.k.build(mats, 'real lane'), far = b.far.build(mats, 'real lane wall'); tris += near.userData.tris + far.userData.tris; group.add(near, far); out.push({ near, far, x: b.x, z: b.z }); }
  const D = low ? 75 : 170; for (const q of TERRACE.lamps) lamps.push(q); return { group, lamps, fences, tris, update: (eye) => { for (const b of out) { const d = Math.hypot(eye.x - b.x, eye.z - b.z); b.near.visible = d < D; b.far.visible = d < 420; } } };
}
// ---------- the square on Carrer de Sant Antoni: a level terrace high over the next lane, a stone parapet with a row of pots, three trees, benches ----------
const TERRACE = { ...SQUARE, zone: [[277.3, -223.6], [301, -235], [299.5, -224], [296, -220], [280.3, -214.3]], trees: [[283.6, -219.3, 0.9], [287.9, -220.6, 0.95], [292.6, -222.6, 1.05], [296.6, -227, 0.85]], benches: [[285.6, -218.7, 1.13], [290.3, -220.8, 1.13], [294.6, -223.7, 0.98]], lamps: [[290.2, -226.2]], tap: [287.2, -223.9] };
export function plantCruz({ put }) { plantGarden({ put }); for (const [x, z, s] of TERRACE.trees) put('tree', x, z, x * 3, s, TERRACE.y); for (const [x, z, r] of TERRACE.benches) put('bench', x, z, r, 1, TERRACE.y + 0.02); }
function square({ bin, H, group, mats }) {
  const { y, ring, trees } = TERRACE, k = bin(290, -225).k, far = bin(290, -225).far, floor = new Kit(false), up = [0, 1, 0]; floor.polygon('paving', ring, y, PAVE, 2.4);
  // broad steps to the lane; it falls along the square, so they go down to the square at one end and up to it at the other
  const [a, c] = ring, l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(c[1] - a[1]) / l, -(c[0] - a[0]) / l], S = SQUARE_STEPS, m0 = 9, on = (t, d) => [a[0] + (c[0] - a[0]) * t + n[0] * d, a[1] + (c[1] - a[1]) * t + n[1] * d], foot = Array.from({ length: m0 + 1 }, (_, j) => { const [X, Z] = on(j / m0, S.n * S.d + 0.35); return H(X, Z) + 0.1; });
  for (let j = 0; j < m0; j++) for (let i = 1; i <= S.n; i++) {
    const h = (e, k) => y + (foot[j + e] - y) * k / S.n, p = (e, d, k) => { const [X, Z] = on((j + e) / m0, d * S.d); return [X, h(e, k), Z]; }, T4 = [p(0, i - 1, i), p(1, i - 1, i), p(1, i, i), p(0, i, i)], sg = foot[j] + foot[j + 1] < 2 * y ? 1 : -1;
    if (i === S.n) { T4[2] = p(1, i + 2.2, i); T4[3] = p(0, i + 2.2, i); T4[2][1] -= 0.05; T4[3][1] -= 0.05; }
    far.quad('paving', T4, [up, up, up, up], T4.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVE); far.quad('stone', [p(0, i - 1, i - 1), p(1, i - 1, i - 1), p(1, i - 1, i), p(0, i - 1, i)], Array(4).fill([n[0] * sg, 0, n[1] * sg]), [0, 0, l / m0 / 2.6, 0, l / m0 / 2.6, 0.07, 0, 0.07], COPE);
  }
  // the dark stripe in the paving
  { const q = (t, d) => [a[0] + (c[0] - a[0]) * t - n[0] * d, y + 0.015, a[1] + (c[1] - a[1]) * t - n[1] * d]; k.quad('stone', [q(0, 1.3), q(1, 1.3), q(1, 0.95), q(0, 0.95)], [up, up, up, up], [0, 0, 6, 0, 6, 0.2, 0, 0.2], col('#6d6f73', 0.9)); }
  for (let i = 1; i < ring.length; i++) {   // the parapet and the high wall below it
    const p = ring[i], q = ring[(i + 1) % ring.length], cx = 289, cz = -223.5; let W = new Wall(far, { a: p, b: q, seed: i }, 0); const m = W.P(W.L / 2, 0, 1), o = W.P(W.L / 2, 0, 0); if (Math.hypot(m[0] - cx, m[2] - cz) < Math.hypot(o[0] - cx, o[2] - cz)) W = new Wall(far, { a: q, b: p, seed: i }, 0);
    const I = new Wall(far, { a: W.o.b, b: W.o.a, seed: i + 3 }, 0), t = y + 0.72, L = W.L; rubble(W, 0, L, y - 8.5, t, 0); rubble(I, 0, L, y - 0.1, t, 0.32); W.flat('stone', -0.05, L + 0.05, t, -0.38, 0.06, 1, COPE); W.rect('stone', 0, L, t - 0.1, t, 0.06, COPE); I.rect('stone', 0, L, t - 0.1, t, 0.38, COPE);
    const N = new Wall(k, { ...W.o }, 0); N.rail(0.05, L - 0.05, t, -0.05, 0.55, IRON, false); for (let u = 0.3; u < L - 0.2; u += 0.46) { const v = N.P(u, 0, -0.22), s = rand(Math.round(u * 50) + i * 9); if (s < 0.88) pot(k, v[0], v[2], t, 0.62 + s * 0.35, rand(Math.round(u * 31) + i), s < 0.08); }
  }
  for (const [x, z] of trees) { const s = 0.62; for (const [x0, z0, x1, z1] of [[-s, -s, s, -s], [s, -s, s, s], [s, s, -s, s], [-s, s, -s, -s]]) for (const w of [{ a: [x + x0, z + z0], b: [x + x1, z + z1] }, { b: [x + x0, z + z0], a: [x + x1, z + z1] }]) new Wall(k, w, 0).rect('vertex', 0, 2 * s, y, y + 0.17, 0, CLAY); k.polygon('vertex', [[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]], y + 0.12, col('#7a6248')); }
  for (const [x, z] of TERRACE.lamps) candelabra(k, x, z, y);
  tap(k, ...TERRACE.tap, y);
  const m = floor.build(mats, 'real square Santa Cruz'), out = m.children.slice(); for (const o of out) { o.receiveShadow = true; group.add(o); }
}
// the drinking fountain of the square (OpenStreetMap has it here): an iron post with a spout over a grate
const tap = (k, x, z, y) => { k.revolve('vertex', x, z, y, [[0.17, 0], [0.17, 0.1], [0.1, 0.16], [0.1, 0.86], [0.14, 0.9], [0.14, 0.98], [0.02, 1.08]], 8, IRON); const W = new Wall(k, { a: [x - 0.03, z - 0.09], b: [x + 0.03, z - 0.09] }, 0); W.box('vertex', 0, 0.06, y + 0.68, y + 0.73, -0.02, 0.16, IRON); k.polygon('vertex', [[x - 0.24, z - 0.5], [x + 0.24, z - 0.5], [x + 0.24, z - 0.08], [x - 0.24, z - 0.08]], y + 0.012, col('#4b4f52')); };
// the cast-iron lamp post of the square: a heavy foot, a thin shaft, three lanterns
const candelabra = (k, x, z, y) => { k.revolve('vertex', x, z, y, [[0.34, 0], [0.34, 0.14], [0.24, 0.3], [0.2, 0.42], [0.2, 0.95], [0.25, 1], [0.12, 1.12], [0.08, 1.5], [0.06, 3.6], [0.1, 3.7], [0.05, 3.9], [0.04, 4.25]], 8, IRON); for (const [a, h, o] of [[0.6, 3.75, 0.42], [2.7, 3.75, 0.42], [4.8, 3.75, 0.42], [0, 4.25, 0]]) { const X = x + Math.cos(a) * o, Z = z + Math.sin(a) * o; if (o) { const W = new Wall(k, { a: [x, z], b: [X, Z] }, 0); W.box('vertex', 0, o, h - 0.06, h, -0.02, 0.02, IRON); } k.revolve('vertex', X, Z, y, [[0.08, h], [0.16, h + 0.38]], 4, col('#fff0cf', 1.25)); k.revolve('vertex', X, Z, y, [[0.19, h + 0.38], [0.06, h + 0.54], [0.02, h + 0.64]], 4, IRON); } };
// the black lamp post of the old town
const post = (k, x, z, y) => { k.revolve('vertex', x, z, y, [[0.16, 0], [0.16, 0.25], [0.09, 0.4], [0.055, 0.9], [0.05, 3.1], [0.1, 3.15], [0.05, 3.25]], 6, IRON); k.revolve('vertex', x, z, y, [[0.1, 3.25], [0.21, 3.75]], 4, col('#fff0cf', 1.25)); k.revolve('vertex', x, z, y, [[0.25, 3.75], [0.1, 3.95], [0.03, 4.1]], 4, IRON); };
