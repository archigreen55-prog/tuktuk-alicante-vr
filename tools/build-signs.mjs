// data/raw/signs.osm.json (tools/fetch-signs.mjs) + data/city.json -> data/signs.json: where traffic lights, signs, zebras and bus stops stand.
// Real places from OpenStreetMap: lights, zebras, give-way, stop, bus stops. By the Spanish rules, from the directions of the map: one way (S-11), no entry (R-101), S-28.
// A sign is [type, x, z, dx, dz, half, side]: the foot of its post, the way a driver who reads it is going, half the width of the road, the kerb (1 right, -1 left; 2 on a one-way road). Data © OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import { proj } from './area.mjs';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')), city = read('city.json'), raw = read('raw/signs.osm.json');
const CAR = /^(trunk|primary|secondary|tertiary|residential|unclassified|living_street)/, r1 = (v) => Math.round(v * 10) / 10;
const roads = city.roads.filter((r) => CAR.test(r.k)).map((r) => { const p = []; for (let i = 0; i < r.p.length; i += 2) p.push([r.p[i], r.p[i + 1]]); const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { r, p, s, L: s[s.length - 1], hw: r.w / 2 }; });
const near = (R, x, z) => { let d = 1e9, at = 0; for (let i = 1; i < R.p.length; i++) { const [ax, az] = R.p[i - 1], dx = R.p[i][0] - ax, dz = R.p[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(x - ax - dx * t, z - az - dz * t); if (e < d) { d = e; at = R.s[i - 1] + t * (R.s[i] - R.s[i - 1]); } } return { d, at }; };
const at = (R, s) => { let i = 1; while (i < R.p.length - 1 && R.s[i] < s) i++; const l = R.s[i] - R.s[i - 1] || 1, t = (s - R.s[i - 1]) / l, [ax, az] = R.p[i - 1], [bx, bz] = R.p[i]; return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / l, dz: (bz - az) / l }; };
const inRing = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) o = !o; return o; };
const free = (x, z) => roads.every((R) => near(R, x, z).d > R.hw + 0.15) && !city.buildings.some((b) => Math.abs(b.p[0] - x) < 150 && inRing(b.p, x, z)) && !inRing(city.sea.p || city.sea, x, z);
const signs = [], zebras = [], count = {};
// a post at the right kerb, s metres along the road; dir: +1 with the line of the road, -1 against it; left: the other kerb if the right one is taken
function post(type, R, s, dir, gap = 9) {
  if (s < 0.5 || s > R.L - 0.5) return false; const q = at(R, s), dx = q.dx * dir, dz = q.dz * dir;
  for (const side of [1, -1]) { const o = side * (R.hw + 0.65), x = q.x - dz * o, z = q.z + dx * o; if (!free(x, z)) continue; if (signs.some((g) => (g[0] === type ? gap : 1.2) > Math.hypot(g[1] - x, g[2] - z) && (g[0] !== type || g[3] * dx + g[4] * dz > 0.7))) return false; signs.push([type, r1(x), r1(z), +dx.toFixed(2), +dz.toFixed(2), r1(R.hw), side * (R.r.o ? 2 : 1)]); count[type] = (count[type] || 0) + 1; return true; }
  return false;
}
const ways = (R) => (R.r.o === 1 ? [1] : R.r.o === -1 ? [-1] : [1, -1]);
for (const e of raw.elements) {
  const t = e.tags, [x, z] = proj(e.lat, e.lon), hit = roads.map((R) => ({ R, ...near(R, x, z) })).filter((h) => h.d < 0.8);
  if (t.highway === 'bus_stop') { const h = roads.map((R) => ({ R, ...near(R, x, z) })).sort((a, b) => a.d - b.d)[0]; if (!h || h.d > 14) continue; const q = at(h.R, h.at), side = (x - q.x) * -q.dz + (z - q.z) * q.dx > 0 ? 1 : -1; post('bus', h.R, h.at, h.R.r.o ? h.R.r.o : side, 14); continue; }
  if (!hit.length) continue;
  const lights = t.highway === 'traffic_signals' || t.crossing === 'traffic_signals' || t['crossing:signals'] === 'yes', only = t['traffic_signals:direction'] || t.direction;
  if (t.highway === 'crossing' && !/^(no|unmarked)$/.test(t.crossing || '') && t['crossing:markings'] !== 'no') { const h = hit[0], q = at(h.R, h.at); if (!zebras.some((g) => Math.hypot(g[0] - q.x, g[1] - q.z) < 4)) zebras.push([r1(q.x), r1(q.z), +q.dx.toFixed(3), +q.dz.toFixed(3), r1(h.R.hw)]); }
  const type = lights ? 'light' : t.highway === 'stop' ? 'stop' : t.highway === 'give_way' ? 'give' : t.highway === 'crossing' && !/^(no|unmarked)$/.test(t.crossing || '') ? 'zebra' : null; if (!type) continue;
  for (const h of hit) { const cross = hit.filter((o) => o !== h && o.R.r.n !== h.R.r.n).reduce((m, o) => Math.max(m, o.R.hw), 0), back = cross ? cross + 4 : 2.6; for (const d of ways(h.R)) { if (only === 'forward' && d < 0 && !cross) continue; if (only === 'backward' && d > 0 && !cross) continue; post(type, h.R, h.at - d * back, d, type === 'light' ? 14 : 9); } }
}
// one-way streets: the arrow where one drives in, no entry where one would come against it; the start of a living street
for (const R of roads) {
  const small = /^(residential|unclassified|living_street|tertiary)/.test(R.r.k); if (!small || R.L < 25) continue;
  const joins = (q) => roads.filter((o) => o !== R && near(o, ...q).d < 0.8), a = R.p[0], b = R.p[R.p.length - 1], new_ = (q) => { const j = joins(q); return j.length && !j.some((o) => o.r.n === R.r.n) ? j.reduce((m, o) => Math.max(m, o.hw), 0) + 3.5 : 0; };
  const [from, to, d] = R.r.o === -1 ? [b, a, -1] : [a, b, 1]; if (R.r.o) { const s = new_(from), e = new_(to), S = (v) => (d > 0 ? v : R.L - v); if (s) post(R.r.k === 'living_street' ? 'living' : 'oneway', R, S(s), d); if (e) post('noentry', R, S(R.L - e), -d); } else if (R.r.k === 'living_street') { const s = new_(a), e = new_(b); if (s) post('living', R, s, 1); if (e) post('living', R, R.L - e, -1); }
}
fs.writeFileSync(new URL('../data/signs.json', import.meta.url), `{"credit":"© OpenStreetMap contributors, ODbL","osm":"${raw.osm3s.timestamp_osm_base}",\n"signs":[\n${signs.map((s) => JSON.stringify(s)).join(',\n')}\n],\n"zebras":[\n${zebras.map((s) => JSON.stringify(s)).join(',\n')}\n]}\n`);
console.log(count, 'zebras', zebras.length);
