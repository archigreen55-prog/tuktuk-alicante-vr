// The Barrio de Santa Cruz, the old quarter of white and blue houses right under the castle, redrawn by eye after open photos (Joanbanjo, Falk2,
// Varondán on Wikimedia Commons; docs/report-real-look.md). Outlines and storeys come from the map. Only the houses in KNOWN were matched to a photo
// one by one; the others are put together from what the photos show in these lanes: blue frames, iron balconies, pots, tiles, roof terraces.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, Wall, col } from './kit.js';
import { Front, spread } from './rambla.js';
import { flat } from './corners.js';

// outline.front wall.other walls on a lane
const PLAN = `269340213.1.2.0 269341660.1.0 269341662.2.3 269341664.1.2.3 269341665.2.1.0 269341667.3.1 269341669.4.0 269341671.3.1.0 269351331.0 269351336.1 269351340.2 269351347.0 269351349.0 269351352.0.4 269351355.4.6 269351357.4 269365815.1.3 269365819.2 269365824.1 269365827.2 269365833.2.1 269365835.0.2 269365837.0.3 269365839.3 269365841.3.2 269365843.3.4 269365844.3 269365846.4 269476140.6 269492596.1 269492598.3.0.1 269492599.1.0 269492600.3.5 269492601.2.0 269492603.6 269492856.0.1 269492858.1 269492859.5.4 269492860.0 269493375.1 269493381.2 269493383.2 269497181.10 269497184.1.3 269497185.0.2 269497187.0.2 269497189.2 269497191.0.3 269497193.1.4.3 269497195.3.2 269497196.1.4 269497198.0.3 269497202.0.4.3 269497204.1.4.3 269497208.5 269497210.5 269499731.1 269499732.0 269499733.1.0 269499734.0 269534836.0 269534837.0.1 269534838.0 269534839.3.2.1 269534840.0.3 269534841.0 269534842.0.3 269534843.0.3 269534844.0 269534845.4 269534846.0 269534847.2.3 269534848.1.5 269535001.6.7.5.4 269535003.2 269535004.0 269535005.2 269535006.2 269541556.6 269541558.2 269570615.0 269570617.0 269570620.0 269570624.0 269570629.0 269570632.0 269570637.0 269570639.0 269570641.6.7.8 269571497.2 269571499.2 269571500.2 269571505.1 269571507.3.2 269571508.2 269571513.6 269571514.7 269574558.6 269574562.2 269574563.2 269574565.2 269574566.3 269574570.2 269574572.4 269574576.4 269574579.2 269574581.3 269574582.2 269574584.1.2 269574586.4 269340200.7 269340230.4 269492597.0.1 269492602.0.4 269492861.6 269493372.0 269497200.3 269497206.3.2`
  .split(' ').map((s) => s.split('.')).reduce((o, [id, ...e]) => { o['way/' + id] = e.map(Number); return o; }, {});
export const SANTACRUZ_IDS = Object.keys(PLAN);
export const SANTACRUZ_FRONTS = Object.fromEntries(SANTACRUZ_IDS.map((id) => [id, [[PLAN[id][0] + 1, PLAN[id][0]]]]));   // the end of the ring is closed in frontsOf()
export const QUARTER = { x0: 232, x1: 448, z0: -304, z1: -116, k: 0.2 };   // the ground mesh follows the lanes closely here
export const closeFronts = (city) => { for (const b of city.buildings) if (PLAN[b.id]) SANTACRUZ_FRONTS[b.id][0][0] = (PLAN[b.id][0] + 1) % (b.p.length / 2);
  const lanes = lanesOf(city).map((r) => pairs(r.p)), near = (x, z) => lanes.some((p) => p.some((c, i) => { if (!i) return false; const a = p[i - 1], ex = c[0] - a[0], ez = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t) < 5; }));
  // a wall that ran over a lane is cut there: buildLanes() draws the walls along the lanes
  city.walls = (city.walls || []).flatMap((w) => { const p = pairs(w.p); if (w.h > 4 || !p.some(([x, z]) => near(x, z))) return [w]; const out = []; let run = []; for (const q of p) { if (near(...q)) { if (run.length > 1) out.push({ ...w, p: run.flat() }); run = []; } else run.push(q); } if (run.length > 1) out.push({ ...w, p: run.flat() }); return out; });
};

const WHITE = '#f8f6f0', BLUE = '#1f5fae', SKY = '#4c9fd6', RED = '#87443a', IRON = col('#1d2023'), CLAY = col('#b5583a'), RUBBLE = col('#eed3a8', 1.6), COPE = col('#e2d3b4', 1.35), TILE = col('#ffffff', 0.95), LEAF = col('#ffffff', 1.15), BLOOM = [new THREE.Color(7, 0.35, 4.5), new THREE.Color(8, 0.2, 0.7), new THREE.Color(4.5, 0.5, 7)], DARK = col('#2a211c'), TILES = ['#3f78b4', '#e9e6da', '#7fa9cf', '#d9a648', '#e9e6da', '#2d5a92', '#8fb7a2'].map((h) => col(h)), PAVE = col('#ffffff', 1.0);
const WALLS = [[WHITE, 1.2, 62], ['#f3e8d2', 1.18, 12], ['#cfe2ee', 1.12, 7], ['#e6b04e', 1.12, 7], ['#d98a62', 1.12, 6], ['#a83c32', 1.05, 3], ['#efe0a6', 1.12, 3]], TRIMS = [[BLUE, 45], [SKY, 12], ['#6b4a30', 25], ['#35604a', 8], ['#8b8f90', 10]];
const pick = (list, r) => { let s = r * list.reduce((a, q) => a + q[q.length - 1], 0); for (const q of list) if ((s -= q[q.length - 1]) <= 0) return q; return list[0]; };
// read off the photos: [wall, k], trim, roof, what stands out
const K = (wall, trim, roof, o = {}) => ({ wall: [wall, 1.2], trim, roof, ...o });
const KNOWN = {
  'way/269497206': K(WHITE, BLUE, 'terrace', { dado: 'stone', hut: true, green: true }), 'way/269497183': K(WHITE, BLUE, 'terrace', { dado: 'stone' }), 'way/269497185': K(WHITE, BLUE, 'terrace', { dado: 'stone' }), 'way/269497198': K(WHITE, BLUE, 'terrace', { dado: 'blue' }), 'way/269497204': K(WHITE, BLUE, 'terrace', { dado: 'blue' }), 'way/269497202': K(WHITE, SKY, 'terrace', { dado: 'blue' }),
  'way/269497210': K(WHITE, '#5a3f33', 'red', { boxes: true }), 'way/269492598': K(WHITE, '#6b4a30', 'terrace', { picture: true }), 'way/269492601': K('#e8bd5c', '#6b4a30', 'terrace'), 'way/269497191': K('#dfa93c', '#6b4a30', 'terrace'),
};
export const SANTACRUZ_KNOWN = Object.keys(KNOWN);
const styleOf = (b) => {
  const id = Math.round(+b.id.split('/')[1]) % 1e6, r = (i) => rand(id * 7 + i * 131), w = pick(WALLS, r(1)), t = pick(TRIMS, r(2))[0], d = r(3);
  return { r, wall: [w[0], w[1]], trim: w[0] === '#a83c32' ? '#e8e2d4' : t, dado: d < 0.22 ? 'stone' : d < 0.42 && (t === BLUE || t === SKY) ? 'blue' : d < 0.52 ? 'tiles' : null, roof: r(4) < 0.58 ? 'terrace' : r(4) < 0.82 ? 'tiles' : 'red', hut: r(5) < 0.55, green: r(6) < 0.12, boxes: r(7) < 0.25, ...KNOWN[b.id] };
};
const inRing = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };

// ---------- flowers ----------
// a clay pot with a plant: crossed cards of leaves, small bright cards for the flowers. y is a height of the world
export function pot(k, x, z, y, s, r, blue = false) {
  if (k.lite) return; k.revolve('vertex', x, z, y, [[0.13 * s, 0], [0.19 * s, 0.32 * s], [0.21 * s, 0.33 * s]], 6, blue ? col('#2f6fb8') : CLAY);
  const h = (0.5 + r * 0.8) * s, w = (0.3 + r * 0.16) * s, up = [0, 0.8, 0.6], full = [0.05, 0.05, 0.95, 0.95];
  for (const a of [r * 6, r * 6 + 1.57]) { const c = Math.cos(a) * w, d = Math.sin(a) * w; k.quad('leaf', [[x - c, y + 0.24 * s, z - d], [x + c, y + 0.24 * s, z + d], [x + c, y + 0.24 * s + h, z + d], [x - c, y + 0.24 * s + h, z - d]], [up, up, up, up], [full[0], full[1], full[2], full[1], full[2], full[3], full[0], full[3]], LEAF); }
  if (r > 0.45) { const c = BLOOM[Math.floor(r * 97) % 3], q = w * 0.7; k.quad('leaf', [[x - q, y + 0.5 * s, z + q * 0.6], [x + q, y + 0.5 * s, z - q * 0.6], [x + q, y + 0.5 * s + h * 0.6, z - q * 0.6], [x - q, y + 0.5 * s + h * 0.6, z + q * 0.6]], [up, up, up, up], [0.1, 0.1, 0.9, 0.1, 0.9, 0.9, 0.1, 0.9], c); }
}
const wallPot = (W, u, y, r) => { if (W.k.lite) return; W.box('vertex', u - 0.09, u + 0.09, y, y + 0.17, 0.02, 0.2, CLAY); W.image('leaf', u - 0.24, u + 0.24, y + 0.06, y + 0.5, 0.14, [0.1, 0.1, 0.9, 0.9], LEAF); if (r > 0.3) W.image('leaf', u - 0.17, u + 0.17, y + 0.16, y + 0.46, 0.17, [0.1, 0.1, 0.8, 0.8], BLOOM[Math.floor(r * 31) % 3]); };
const trough = (W, u0, u1, y, z, r) => { if (W.k.lite) return; W.box('vertex', u0, u1, y, y + 0.17, z - 0.18, z, CLAY); const n = Math.max(1, Math.round((u1 - u0) / 0.6)); for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, c = u0 + ((u1 - u0) * (i + 1)) / n; W.image('leaf', a - 0.05, c + 0.05, y + 0.05, y + 0.5, z - 0.05, [0.1, 0.1, 0.9, 0.9], LEAF); W.image('leaf', a, c, y + 0.12, y + 0.46, z, [0.05 * (i % 3), 0.2, 0.85 + 0.05 * (i % 3), 0.75], BLOOM[Math.floor(r * 31 + i) % 3]); } };
// rubble: the stone photo at half its size
const rubble = (W, u0, u1, y0, y1, z, c) => { if (y1 > y0) W.strip('stone', u0, u1, y0, z, y1, z, 0, 1, c, [u0 / 1.3 + W.seed, y0 / 1.3, u1 / 1.3 + W.seed, y1 / 1.3]); };
const lantern = (k, W, u, y) => { W.box('vertex', u - 0.02, u + 0.02, y + 0.36, y + 0.4, 0, 0.3, IRON); const q = W.P(u, 0, 0.28); k.revolve('vertex', q[0], q[2], W.base, [[0.05, y], [0.11, y + 0.26]], 4, col('#fff0cf', 1.2)); k.revolve('vertex', q[0], q[2], W.base, [[0.14, y + 0.26], [0.03, y + 0.38]], 4, IRON); };
// a dado of painted tiles
const azulejo = (W, u0, u1, y0, y1) => { const s = 0.21; W.rect('vertex', u0, u1, y0 - 2, y0, 0.03, col('#d8c7a4')); for (let i = 0; u0 + i * s < u1 - 0.02; i++) for (let j = 0; j < 4; j++) W.rect('vertex', u0 + i * s, Math.min(u1, u0 + (i + 1) * s), y0 + j * s, y0 + (j + 1) * s, 0.03, TILES[Math.floor(rand(i * 7 + j * 31 + Math.round(W.L * 100)) * TILES.length)]); };
const ring = (W, h, w, c) => { if (W.k.lite) return; for (const [a, b, y0, y1] of [[h.u0 - w, h.u0, h.y0, h.y1 + w], [h.u1, h.u1 + w, h.y0, h.y1 + w], [h.u0, h.u1, h.y1, h.y1 + w]]) W.rect('vertex', a, b, y0, y1, 0.02, c); };

// ---------- a house ----------
function house(k, b, base, H) {
  const p = pairs(b.p), n = p.length, st = styleOf(b), { r } = styleOf({ id: b.id }), [front, ...others] = PLAN[b.id], lv = b.lv || 2, f = 2.85, T = 0.2 + lv * f, wall = col(...st.wall), trim = col(st.trim), shut = { frame: st.trim === '#6b4a30' ? col('#5a4030') : col('#f0eee8'), shutter: r(8) < 0.4 ? trim : col('#d8cdb8') }, R = rand;
  const F0 = flat(k, b, base, (front + 1) % n, front), depth = ([x, z]) => Math.max(0, (F0.o.a[0] - x) * F0.n[0] + (F0.o.a[1] - z) * F0.n[1]), rise = (q) => Math.min(2.4, depth(q) * 0.2), tiled = st.roof === 'tiles', pa = tiled ? 0 : 0.4;
  base += Math.max(0, H(p.reduce((s, q) => s + q[0], 0) / n, p.reduce((s, q) => s + q[1], 0) / n) + 1.4 - base - T); F0.base = base;   // the map's slope is smoother than the terraces cut into it
  for (let q = 0; q < n; q++) {
    const S = flat(k, b, base, (q + 1) % n, q), L = S.L, main = q === front, lane = main || others.includes(q); if (L < 0.05) continue;
    if (tiled) { const a = p[(q + 1) % n], c = p[q], ya = T + rise(a), yc = T + rise(c), N = S.N(0); if (ya + yc > 2 * T + 0.02) k.quad('plaster', [S.P(0, T), S.P(L, T), S.P(L, yc), S.P(0, ya)], [N, N, N, N], [0, T / 2.4, L / 2.4, T / 2.4, L / 2.4, yc / 2.4, 0, ya / 2.4], wall); }
    if ((b.e.charCodeAt(q) - 48) & 1 || L < 1.7) { S.rect('plaster', 0, L, -12, T + pa, 0, wall); continue; }
    const at = (u) => { const v = S.P(u, 0, 1.0); return H(v[0], v[2]) - base; }, gs = [0.1, 0.5, 0.9].map((t) => at(L * t)), g1 = Math.max(...gs), F = new Front(S), cols = spread(0.25, L - 0.25, 2.25), dc = lane && L > 2.3 ? Math.floor(r(20 + q) * cols.length) : -1, doors = [];
    const plain = !lane && r(30 + q) < 0.35;
    cols.forEach((u, i) => {
      const w = Math.min(1.05, L / cols.length - 0.5), gu = at(u); if (w < 0.5) return;
      if (i === dc && gu + 2.4 < T) { const h = F.open({ u0: u - w / 2, u1: u + w / 2, y0: gu - 0.05, y1: gu + 2.12, rise: 0, d: 0.22 }); doors.push(h); S.rect(k.lite ? 'vertex' : 'wood', h.u0, h.u1, h.y0, h.y1, k.lite ? 0.03 : -0.2, st.trim === '#8b8f90' ? DARK : trim); ring(S, h, 0.11, trim); if (r(40 + q) < 0.7 && !k.lite) lantern(k, S, h.u1 + 0.4, gu + 1.85); }
      for (let e = 0; e < lv; e++) {
        const y = 0.2 + e * f, low = y - gu < 1.2, s = R(Math.round(r(50) * 1e5) + q * 97 + i * 13 + e * 7); if (y + 0.85 < gu + 0.6 || (i === dc && y + 0.8 < gu + 2.4)) continue; if (plain && s < 0.6) continue; if (!lane && s < 0.25) continue;
        const bal = lane && !low && y - gu > 2 && s > 0.3, h = F.window(u, bal ? w : w * 0.92, bal ? y + 0.06 : y + 0.85, y + (bal ? 2.2 : 2.05), { ...shut, d: 0.2, seed: q * 31 + i * 7 + e, leaves: s < 0.45 ? 'closed' : null }); if (trim) ring(S, h, 0.1, trim);
        if (bal) { S.box('trim', h.u0 - 0.35, h.u1 + 0.35, y - 0.06, y + 0.04, 0, 0.5, wall); S.rail(h.u0 - 0.33, h.u1 + 0.33, y + 0.04, 0.47, 0.9, IRON); if (s > 0.72) trough(S, h.u0 - 0.2, h.u1 + 0.2, y + 0.62, 0.66, s); if (st.green && !k.lite) S.strip('vertex', h.u0 - 0.05, h.u1 + 0.05, y + 1.5, 0.3, y + 2.25, 0.04, 0.3, 0.95, col('#3f7a4c')); }
        else if (low && !k.lite) { S.image('rail', h.u0, h.u1, h.y0, h.y1, 0.03, [0, 0, 1, 1]); if (st.boxes || s > 0.86) trough(S, h.u0, h.u1, h.y0 - 0.22, 0.24, s); }
        else if (!k.lite && lane && s < 0.12) S.box('vertex', u + w / 2 + 0.12, u + w / 2 + 0.72, y + 0.9, y + 1.35, 0.03, 0.3, col('#d5d3cc'));
      }
      if (lane && !k.lite && r(60 + i + q) < 0.5 && i < cols.length - 1) { const v = u + L / cols.length / 2; for (let j = 0; j < 2 + (i % 2); j++) wallPot(S, v + (j % 2 ? 0.12 : -0.12), gu + 1.25 + j * 0.62, r(70 + j + i)); }
    });
    const foot = g1 - Math.min(...gs) > 1 && doors.every((h) => h.y0 >= -0.05); F.lay(0, L, [[foot ? -0.05 : -12, T + pa, 'plaster', wall]]); if (foot) rubble(S, 0, L, -12, -0.05, 0, RUBBLE);   // a stone foot on the slope
    if (st.dado && lane && g1 - Math.min(...gs) < 1.3) { let u = 0; const c = st.dado === 'blue' ? trim : RUBBLE, y1 = g1 + 0.75; for (const d of [...doors, { u0: L, u1: L }]) { const e = d.u0 - (d.u0 < L ? 0.11 : 0); if (e > u + 0.05) { if (st.dado === 'tiles' && !k.lite) { azulejo(S, u, e, y1 - 0.85, y1); } else if (st.dado === 'stone') rubble(S, u, e, -3, y1, 0.03, c); else S.rect('vertex', u, e, -3, y1, 0.03, st.dado === 'tiles' ? col('#8fa6b8') : c); } u = d.u1 + 0.11; } }
    if (!tiled) { S.rect('vertex', 0, L, T + pa - 0.1, T + pa + 0.02, 0.05, st.roof === 'red' ? col(RED) : col(...st.wall).multiplyScalar(0.9)); if (lane && !k.lite && st.roof === 'terrace') { S.rail(0.1, L - 0.1, T + pa, -0.08, 0.65, IRON, false); for (let u = 0.5; u < L - 0.3; u += 0.9 + r(80 + Math.round(u)) * 1.6) wallPot(S, u, T + pa + 0.05, r(90 + Math.round(u * 3))); } }
    else if (main || lane) { S.box('vertex', -0.05, L + 0.05, T - 0.12, T + 0.02, 0, 0.22, col('#a5613f')); }
    // the framed picture of the quarter on the gable over the terrace
    if (st.picture && q === (others[0] ?? front) && !k.lite) { const u = L / 2, y = T - 2.3; S.box('vertex', u - 0.85, u + 0.85, y, y + 2.1, 0, 0.06, col('#5b3a2a')); for (const [x0, x1, a, c, t] of [[0, 1.4, 0, 1.8, '#9cc3d8'], [0.15, 1.1, 0.7, 1.35, '#b98f5c'], [0.4, 0.85, 1.3, 1.55, '#8a6a44'], [0, 1.4, 0, 0.75, '#e9e4d8'], [0.2, 0.55, 0.1, 0.95, '#f6f3ec'], [0.75, 1.15, 0.05, 0.85, '#d9a24c'], [0.95, 1.05, 0.05, 0.4, '#2c4f86'], [0.32, 0.42, 0.1, 0.4, '#2c4f86']]) S.rect('vertex', u - 0.7 + x0, u - 0.7 + x1, y + 0.15 + a, y + 0.15 + c, 0.075 + a * 0.001 + x0 * 0.004, col(t)); }
  }
  // the roof
  const cx = p.reduce((s, q) => s + q[0], 0) / n, cz = p.reduce((s, q) => s + q[1], 0) / n;
  if (tiled) for (const t of THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const P = [...t, t[2]].map((i) => [p[i][0], base + T + rise(p[i]) + 0.03, p[i][1]]), d = F0.dir; k.plate('tile', P, TILE, P.flatMap(([x, , z]) => [((x - p[0][0]) * d[0] + (z - p[0][1]) * d[1]) / 3.2, depth([x, z]) / 3.2])); }
  else {
    const c = st.roof === 'red' ? col(RED, 1.15) : [col('#b9654a', 1.1), col('#a94f3c', 1.1), col('#cfc6b6')][Math.floor(r(9) * 3)]; k.polygon('stone', p, base + T + 0.05, c);
    if (!k.lite) for (let q = 0; q < n; q++) { const V = flat(k, b, base, q, (q + 1) % n); V.rect('plaster', 0, V.L, T, T + pa, 0.14, wall); V.flat('plaster', 0, V.L, T + pa, 0, 0.14, 1, wall); }
    const m = [cx - F0.n[0] * 1.1, cz - F0.n[1] * 1.1], q = (u, v) => [m[0] + F0.dir[0] * u + F0.n[0] * v, m[1] + F0.dir[1] * u + F0.n[1] * v], box = (a, d, h, mat, cc, y = T) => { const c4 = [q(-a, d), q(a, d), q(a, -d), q(-a, -d)]; if (!c4.every(([x, z]) => inRing(p, x, z))) return false; for (let i = 0; i < 4; i++) { const W = new Wall(k, { a: c4[i], b: c4[(i + 1) % 4] }, base); W.rect(mat, 0, W.L, y, y + h, 0, cc); if (i === 0 && !k.lite) W.rect('vertex', W.L / 2 - 0.4, W.L / 2 + 0.4, y, y + 1.95, 0.02, trim); } k.polygon('stone', c4, base + y + h, col(RED, 1.2)); return true; };
    if (st.hut) { if (!box(1.7, 1.3, 2.3, 'plaster', wall)) box(1.1, 0.9, 2.2, 'plaster', wall); }
    else if (r(10) < 0.4 && !k.lite) {   // a pergola of dark beams
      const e = [q(-1.4, 1.4), q(1.4, 1.4), q(1.4, -1), q(-1.4, -1)]; if (e.every(([x, z]) => inRing(p, x, z))) { for (const [x, z] of e) k.revolve('vertex', x, z, base, [[0.06, T], [0.06, T + 2.2]], 4, col('#5b4030')); const W = new Wall(k, { a: e[0], b: e[1] }, base); for (let i = 0; i < 6; i++) W.box('vertex', 0.05 + i * 0.52, 0.15 + i * 0.52, T + 2.2, T + 2.3, -2.5, 0.1, col('#5b4030')); }
    }
  }
  b.h = base + T + 0.05 - (b.y || 0);
  // pots in front of the door
  if (!k.lite) { const S = F0, m = Math.round(S.L / 1.5); for (let i = 0; i < m; i++) if (r(100 + i) < 0.5) { const v = S.P(0.35 + ((S.L - 0.7) * (i + 0.5)) / m, 0, 0.32); pot(k, v[0], v[2], H(v[0], v[2]) + 0.06, 0.8 + r(120 + i) * 0.45, r(140 + i), st.trim === BLUE && r(160 + i) < 0.4); } }
}
export const SANTACRUZ_BUILD = Object.fromEntries(SANTACRUZ_IDS.map((id) => [id, house]));

// ---------- the lanes: rubble walls with railings and pots where the ground falls away, stone faces where it climbs, lamps, steps ----------
const LANE = /(Sant Antoni|Auset|Lluís|Sant Rafael|Bartomeu|Mutxamel|Degà Zaragoza|Sant Roc)$/, inside = (x, z) => x > 236 && x < 445 && z < -118 && z > -300;
const lanesOf = (city) => city.roads.filter((r) => r.k === 'pedestrian' && LANE.test(r.n || '') && inside(r.p[0], r.p[1]));
// the steep pieces of the lanes become steps (paths.js draws them)
export function laneSteps(city, H, data) {
  for (const r of lanesOf(city)) { const p = pairs(r.p); let run = []; const flush = () => { if (run.length > 1) data.paths.push(['s', r.w - 1.1, run.flat()]); run = []; };
    for (let i = 1; i < p.length; i++) { const [a, c] = [p[i - 1], p[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 6)); for (let j = 0; j < n; j++) { const q = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], s = q(j / n), e = q((j + 1) / n); if (Math.abs(H(...e) - H(...s)) / (l / n) > 0.1) { if (!run.length) run.push(s); run.push(e); if (run.length > 2) flush(); } else flush(); } } flush(); }
}
export function buildLanes({ city, H, mats, low }) {
  const group = new THREE.Group(), bins = new Map(), lamps = [], fences = []; group.name = 'real santa cruz'; const C = 45;
  const bin = (x, z) => { const key = Math.floor(x / C) + ',' + Math.floor(z / C); let b = bins.get(key); if (!b) bins.set(key, (b = { k: new Kit(false), far: new Kit(false), x: (Math.floor(x / C) + 0.5) * C, z: (Math.floor(z / C) + 0.5) * C })); return b; };
  const rings = city.buildings.map((b) => pairs(b.p)).filter((p) => p.some(([x, z]) => inside(x, z))), segs = rings.flatMap((p) => p.map((a, i) => [a, p[(i + 1) % p.length]]));
  const gap = (x, z) => { if (rings.some((p) => inRing(p, x, z))) return 0; let d = 9; for (const [a, c] of segs) { const ex = c[0] - a[0], ez = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t)); } return d; };
  const roads = city.roads.filter((r) => r.p.some((v, i) => i % 2 === 0 && inside(v, r.p[i + 1])));
  const onRoad = (x, z, own, m) => roads.some((r) => { for (let i = 2; i < r.p.length; i += 2) { if (r === own && 0) continue; const ax = r.p[i - 2], az = r.p[i - 1], ex = r.p[i] - ax, ez = r.p[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); if (Math.hypot(x - ax - ex * t, z - az - ez * t) < r.w / 2 + m) return true; } return false; });
  let seed = 0, since = 9;
  for (const r of lanesOf(city)) for (const sd of [-1, 1]) {
    const p = pairs(r.p); let run = [], kind = 0; const o = r.w / 2 + 0.12;
    const flush = () => { if (run.length > 1) draw(run, kind); run = []; };
    const draw = (P, up) => {
      const f = []; for (let i = 1; i < P.length; i++) {
        const [a, c] = sd * 1 > 0 ? [P[i], P[i - 1]] : [P[i - 1], P[i]], B = bin(a.x, a.z), k = B.k, W = new Wall(k, { a: [a.x, a.z], b: [c.x, c.z], seed: seed * 0.37 }, 0), L = W.L, y0 = Math.max(a.y, c.y); seed++; if (L < 0.2) continue;   // W looks to the lane
        const far = new Wall(B.far, { ...W.o }, 0), low0 = Math.min(a.g, c.g) - 1.5;
        if (!up) { const t = y0 + 0.55; rubble(far, 0, L, y0 - 0.6, t, 0, RUBBLE); const Q = new Wall(B.far, { a: W.o.b, b: W.o.a, seed: seed * 0.3 }, 0); rubble(Q, 0, L, low0, t, 0.35, RUBBLE); W.flat('stone', 0, L, t, -0.4, 0.05, 1, COPE); W.rect('stone', 0, L, t - 0.09, t, 0.05, COPE); W.rail(0, L, t, -0.18, 0.6, IRON, false); }
        else { const t = y0 + Math.min(1.5, Math.max(0.5, Math.min(a.g, c.g) - y0 + 0.35)); rubble(far, 0, L, y0 - 0.8, t, 0, RUBBLE); far.flat('stone', 0, L, t, -0.6, 0.04, 1, COPE); new Wall(B.far, { a: W.o.b, b: W.o.a }, 0).rect('stone', 0, L, t - 1.6, t, 0.6, RUBBLE); if (t - y0 < 1.6) W.rail(0, L, t, -0.2, 0.6, IRON, false); }
        const n = Math.max(1, Math.round(L / 1.3)); for (let j = 0; j < n; j++) { const s = rand(seed * 17 + j); if (s > 0.62) continue; const q = W.P((L * (j + 0.5)) / n, 0, s < 0.4 ? 0.3 : -0.2); if (s < 0.4 || up) pot(k, q[0], q[2], s < 0.4 ? H(q[0], q[2]) + 0.06 : y0 + Math.min(1.5, Math.max(0.5, Math.min(a.g, c.g) - y0 + 0.35)), 0.75 + s, rand(seed + j * 7), s < 0.15); }
        if (up && rand(seed * 5) < 0.3) { const q = W.P(L / 2, 0, 0.12), t = y0 + Math.min(1.5, a.g - y0 + 0.35); for (let j = 0; j < 4; j++) W.image('leaf', L / 2 - 1 + j * 0.35, L / 2 + 0.3 + j * 0.35, t - 1.1 - (j % 2) * 0.3, t + 0.5, 0.08 + j * 0.04, [0.05, 0.05, 0.95, 0.95], j % 2 ? BLOOM[seed % 2 ? 0 : 2] : LEAF); }
        since += L; if (since > 13) { since = 0; const q = W.P(L / 2, 0, 0.32), y = H(q[0], q[2]); post(k, q[0], q[2], y); lamps.push([q[0], q[2]]); }
        f.push(a.x, a.z, c.x, c.z);
      }
      for (let i = 0; i < f.length; i += 4) fences.push({ p: f.slice(i, i + 4), closed: false });
    };
    for (let i = 1; i < p.length; i++) {
      const [a, c] = [p[i - 1], p[i]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (-(c[1] - a[1]) / l) * sd, nz = ((c[0] - a[0]) / l) * sd, n = Math.max(1, Math.round(l / 2.2));
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const x = a[0] + ((c[0] - a[0]) * j) / n + nx * o, z = a[1] + ((c[1] - a[1]) * j) / n + nz * o, y = H(x - nx * 0.4, z - nz * 0.4), g = H(x + nx * 2.2, z + nz * 2.2), free = gap(x, z) > 0.45 && gap(x + nx * 1.4, z + nz * 1.4) > 0.3 && !onRoad(x, z, r, 0), k = !free ? 0 : g - y < -0.7 ? 1 : g - y > 0.7 ? 2 : 0;
        if (run.length && (!k || (k === 2) !== kind)) { flush(); } if (k) { kind = k === 2; run.push({ x, z, y, g }); }
      }
    }
    flush();
  }
  // the lanes are paved from wall to wall: aprons between the fronts and the lane
  const strips = lanesOf(city).flatMap((r) => pairs(r.p).slice(1).map((c, i) => [r.p[2 * i], r.p[2 * i + 1], c[0], c[1], r.w / 2])), up = Array(4).fill([0, 1, 0]);
  for (const b of city.buildings) for (const q of PLAN[b.id] || []) {
    const p = pairs(b.p), a = p[(q + 1) % p.length], c = p[q], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz), n = [-dz / l, dx / l], reach = (v) => { let d = 9; for (const [x0, z0, x1, z1, w] of strips) { const ex = x1 - x0, ez = z1 - z0, t = Math.max(0, Math.min(1, ((v[0] - x0) * ex + (v[1] - z0) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(v[0] - x0 - ex * t, v[1] - z0 - ez * t) - w); } return Math.min(3.5, Math.max(0, d) + 0.25); }, m = Math.max(1, Math.round(l / 1.6)), K = bin((a[0] + c[0]) / 2, (a[1] + c[1]) / 2).far;
    for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) { const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => { const x = a[0] + (dx * u) / m, z = a[1] + (dz * u) / m, d = (reach([x, z]) * v) / 2, X = x + n[0] * d, Z = z + n[1] * d; return [X, H(X, Z) + 0.12, Z]; }); if (Math.max(...P.map((q) => q[1])) - Math.min(...P.map((q) => q[1])) < 0.75) K.quad('paving', P, up, P.flatMap(([x, , z]) => [x / 2.4, z / 2.4]), PAVE); }
  }
  // red tables of the bars on the terrace, each with its stools and a pot
  for (const [x, z] of [[288.6, -231.1], [293.1, -233.2], [300.3, -236.6], [305.2, -238.9]]) if (gap(x, z) > 0.5) { const k = bin(x, z).k, y = H(x, z) + 0.05, RD = col('#c23a2c', 1.1); k.revolve('vertex', x, z, y, [[0.05, 0], [0.05, 0.72], [0.42, 0.73], [0.42, 0.77], [0, 0.78]], 8, RD); for (const a of [0.4, 2.5, 4.6]) { const X = x + Math.cos(a) * 0.78, Z = z + Math.sin(a) * 0.78; k.revolve('vertex', X, Z, y, [[0.17, 0], [0.15, 0.44], [0.19, 0.45], [0, 0.47]], 6, a < 1 ? col('#2f6fb8') : RD); } pot(k, x + 0.1, z, y + 0.78, 0.35, 0.8); }
  const out = []; let tris = 0; for (const b of bins.values()) { const near = b.k.build(mats, 'real lane'), far = b.far.build(mats, 'real lane wall'); tris += near.userData.tris + far.userData.tris; group.add(near, far); out.push({ near, far, x: b.x, z: b.z }); }
  const D = low ? 75 : 170; return { group, lamps, fences, tris, update: (eye) => { for (const b of out) { const d = Math.hypot(eye.x - b.x, eye.z - b.z); b.near.visible = d < D; b.far.visible = d < 420; } } };
}
// the black lamp post of the old town
const post = (k, x, z, y) => { k.revolve('vertex', x, z, y, [[0.16, 0], [0.16, 0.25], [0.09, 0.4], [0.055, 0.9], [0.05, 3.1], [0.1, 3.15], [0.05, 3.25]], 6, IRON); k.revolve('vertex', x, z, y, [[0.1, 3.25], [0.21, 3.75]], 4, col('#fff0cf', 1.25)); k.revolve('vertex', x, z, y, [[0.25, 3.75], [0.1, 3.95], [0.03, 4.1]], 4, IRON); };
