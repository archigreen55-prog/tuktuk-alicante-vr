// Converts data/raw/alicante.osm.json -> data/city.json (game format, local metres).
// Usage: node tools/build-city.mjs
// Axes: x = east, z = south (three.js convention, y up). Origin = bbox centre.
// Data © OpenStreetMap contributors, ODbL.
import { readFile, writeFile } from 'node:fs/promises';
import { RoadGraph } from '../src/game/route.js';
import { mergePlaces } from '../src/game/placesData.js';
import { Terrain } from '../src/city/terrain.js';
import { PLAZA_MAR, LEVEL as MALL_Y, CAR_PARK, HALL, INSIDE, toWorld } from '../src/city/real/plazaMarShape.js';
import { BBOX, ORIGIN, M_LAT, M_LON, proj, unproj, rectOf } from './area.mjs';
import { roadProfile, pinJunctions, carveRoad, shapeInside } from './terrain-ops.mjs';

const LAT0 = ORIGIN.lat, LON0 = ORIGIN.lon;
const r1 = (v) => Math.round(v * 10) / 10;
const RECT = rectOf(BBOX);

// ---------- geometry helpers ----------
const signedArea = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a / 2; };
const area = (p) => Math.abs(signedArea(p));
const centroid = (p) => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };
function pip(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
function cleanRing(pts) {
  const out = [];
  for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.4) out.push(p); }
  if (out.length > 1) { const a = out[0], b = out[out.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) <= 0.4) out.pop(); }
  // drop nearly collinear points
  let changed = true;
  while (changed && out.length > 3) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length];
      const cross = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      if (cross < 0.05) { out.splice(i, 1); changed = true; break; }
    }
  }
  return out;
}
const geomToPts = (g) => g.map((n) => proj(n.lat, n.lon));
const flat = (pts) => pts.flatMap(([x, z]) => [r1(x), r1(z)]);
function hash(n) { let h = Number(BigInt(n) % 2147483647n) | 0; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); h = Math.imul(h ^ (h >>> 16), 0x45d9f3b); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// Join way segments (with node ids) into closed rings (for multipolygon relations).
function joinRings(segments) {
  const segs = segments.map((s) => s.slice());
  const rings = [];
  while (segs.length) {
    let ring = segs.shift();
    let guard = 0;
    while (ring[0].id !== ring[ring.length - 1].id && guard++ < 1000) {
      const end = ring[ring.length - 1].id;
      const i = segs.findIndex((s) => s[0].id === end || s[s.length - 1].id === end);
      if (i < 0) break;
      let s = segs.splice(i, 1)[0];
      if (s[0].id !== end) s = s.reverse();
      ring = ring.concat(s.slice(1));
    }
    if (ring.length >= 4) rings.push(ring);
  }
  return rings;
}
const withIds = (m) => m.geometry.map((g, i) => ({ ...g, id: m.ref + ':' + i })); // fallback ids

// Sutherland–Hodgman clip against axis-aligned rect.
function clipRect(poly, R) {
  const edges = [
    (p) => p[0] >= R.minX, (p) => p[0] <= R.maxX, (p) => p[1] >= R.minZ, (p) => p[1] <= R.maxZ,
  ];
  const inter = [
    (a, b) => { const t = (R.minX - a[0]) / (b[0] - a[0]); return [R.minX, a[1] + t * (b[1] - a[1])]; },
    (a, b) => { const t = (R.maxX - a[0]) / (b[0] - a[0]); return [R.maxX, a[1] + t * (b[1] - a[1])]; },
    (a, b) => { const t = (R.minZ - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), R.minZ]; },
    (a, b) => { const t = (R.maxZ - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), R.maxZ]; },
  ];
  let out = poly;
  for (let k = 0; k < 4; k++) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      const ia = edges[k](a), ib = edges[k](b);
      if (ib) { if (!ia) out.push(inter[k](a, b)); out.push(b); } else if (ia) out.push(inter[k](a, b));
    }
  }
  return out;
}
function convexHull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

// ---------- load ----------
const raw = JSON.parse(await readFile('data/raw/alicante.osm.json', 'utf8'));
const E = raw.elements;
const nameOf = (t) => [t.name, t['name:es'], t['name:ca'], t['name:en'], t.official_name, t.alt_name].filter(Boolean).join(' | ');

// ---------- terrain (plan-terrain.md) ----------
// The Benacantil is real terrain now (data/raw/dem5.asc, IGN MDT05): nothing is excluded any more.
// The old hand-drawn foot outline is gone; the castle comes from OSM buildings and walls.
const terrain = Terrain.fromAsc(await readFile('data/raw/dem5.asc', 'utf8'), proj);
const demStats = terrain.stats();
const peakNode = E.find((e) => e.type === 'node' && e.tags?.natural === 'peak');
const castleWay = E.find((e) => e.tags?.historic === 'castle' && /Santa B/i.test(nameOf(e.tags)));
const inMount = () => false;

// ---------- buildings ----------
const PALETTE = [0xf3e6cf, 0xe9d3b0, 0xdcb78f, 0xf5efe6, 0xe8c3a8, 0xd9a47e, 0xefdcc0, 0xc98f6b, 0xf1d9d0, 0xe3cfa3];
// Facade vertical layout (metres), shared with src/city/facades.js: ground floor (Spanish "bajo
// comercial"), upper floors, parapet/cornice band on top. h = GROUND + (levels - 1) * FLOOR + PARAPET.
const GROUND_H = 4.0, FLOOR_H = 3.0, PARAPET_H = 0.9;
const num = (s) => { const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) ? v : null; };
function heightOf(t, id) {
  const lvTag = t['building:levels'] != null ? num(t['building:levels']) : null;
  const lv = lvTag != null && lvTag >= 1 ? Math.round(lvTag) : null;
  if (t.height && num(t.height)) return { h: num(t.height), lv, src: 'height' };
  if (lv != null) return { h: GROUND_H + (lv - 1) * FLOOR_H + PARAPET_H, lv, src: 'levels' };
  const r = hash(id);
  const byType = { church: 18, cathedral: 24, retail: 7, kiosk: 3, garage: 4, shed: 3, hut: 3, service: 4, commercial: 16, office: 20, hotel: 22, public: 14, civic: 14 };
  if (byType[t.building]) return { h: byType[t.building] * (0.9 + 0.2 * r), lv: null, src: 'type' };
  return { h: 10 + r * 9, lv: null, src: 'default' };
}
// Facade styles (index = code in city.json): see docs/plan-stage-5.md 2.3
const STYLES = ['ensanche', 'classic', 'old', 'tower', 'office', 'civic'];
const STYLE_ALIASES = { residential: 'ensanche', apartments: 'ensanche', modern: 'ensanche', historic: 'classic', hotel: 'tower', commercial: 'office', retail: 'office', church: 'civic', public: 'civic' };
const CIVIC = /^(church|cathedral|chapel|public|civic|government|school|university|college|hospital|train_station|townhall|museum|library|fire_station|police)$/;
const OFFICE = /^(commercial|retail|office|supermarket|department_store|kiosk|parking|industrial|warehouse)$/;
// Rambla line (south -> north): east of it lies the old town under the Benacantil
const RAMBLA_S = [279.1, 240], RAMBLA_N = [98.1, -270];
const eastOfRambla = ([x, z]) => ((RAMBLA_N[0] - RAMBLA_S[0]) * (z - RAMBLA_S[1]) - (RAMBLA_N[1] - RAMBLA_S[1]) * (x - RAMBLA_S[0])) < 0;
const near = (p, q, d) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d;
function styleOf(t, lv, h, c) {
  if (CIVIC.test(t.building) || t.amenity === 'place_of_worship' || /^(townhall|courthouse|library|police|fire_station|university|school|museum|marketplace|post_office)$/.test(t.amenity || '') || t.tourism === 'museum' || t.office === 'government') return 'civic';
  if (OFFICE.test(t.building) || t.shop === 'department_store' || t.shop === 'supermarket' || t.amenity === 'bank') return 'office';
  if ((lv != null && lv >= 12) || h > 38 || t.tourism === 'hotel' || t.building === 'hotel') return 'tower';
  const levels = lv != null ? lv : Math.max(1, Math.round((h - 1.9) / 3));
  if (levels <= 3 && eastOfRambla(c) && c[1] < 300) return 'old';
  if (levels <= 6 && (near(c, [233.7, 291.2], 260) || near(c, [190, 0], 220))) return 'classic'; // Explanada / Rambla centre
  if (levels <= 2 && hash(Math.round(c[0] * 7 + c[1] * 13) + 11) < 0.5) return 'old';
  return 'ensanche';
}
// manual overrides: data/facades.json { "way/123": { "style": "civic", "h": 10, "photos": [...] } }
// (style and height are merged here; photos are read by the game itself, see src/city/photoFacades.js)
let facadeOverrides = {};
try { facadeOverrides = JSON.parse(await readFile('data/facades.json', 'utf8')); } catch { /* optional */ }
const overridesUsed = [];
const buildings = [];
const stats = { heightSrc: {}, styles: {}, skipped: { mount: 0, fort: 0, roof: 0, underground: 0, tiny: 0 }, excludedNames: [] };
function addBuilding(outer, holes, t, id, osmId) {
  if (t.building === 'roof' || t.building === 'canopy') { stats.skipped.roof++; return; }
  if (t.location === 'underground' || (t.layer && parseInt(t.layer) < 0)) { stats.skipped.underground++; return; }
  if (t.historic === 'fort') { stats.skipped.fort++; stats.excludedNames.push(t.name); return; }
  outer = cleanRing(outer);
  if (outer.length < 3 || area(outer) < 6) { stats.skipped.tiny++; return; }
  const c = centroid(outer);
  if (inMount(c)) { stats.skipped.mount++; if (t.name) stats.excludedNames.push(t.name); return; }
  if (signedArea(outer) < 0) outer.reverse(); // consistent orientation
  holes = holes.map(cleanRing).filter((h) => h.length >= 3 && area(h) > 4).map((h) => (signedArea(h) > 0 ? h.reverse() : h));
  const { h: h0, lv, src } = heightOf(t, id);
  let h = r1(Math.min(Math.max(h0, 3), 120));
  stats.heightSrc[src] = (stats.heightSrc[src] || 0) + 1;
  let style = styleOf(t, lv, h, c);
  const ov = facadeOverrides[osmId];
  if (ov && ov.h > 0) h = ov.h; // measured by hand (photo facades: the roof height)
  if (ov && ov.style) { const s = STYLE_ALIASES[ov.style] || ov.style; if (STYLES.includes(s)) { style = s; overridesUsed.push(osmId); } else console.warn(`facades.json ${osmId}: unknown style "${ov.style}"`); }
  stats.styles[style] = (stats.styles[style] || 0) + 1;
  const b = { id: osmId, p: flat(outer), h, c: Math.floor(hash(id * 7 + 3) * PALETTE.length), s: STYLES.indexOf(style) };
  if (lv != null) b.lv = lv;
  if (holes.length) b.holes = holes.map(flat);
  if (t.name) b.n = t.name;
  buildings.push(b);
}
for (const e of E) {
  const t = e.tags || {};
  if (!t.building) continue;
  if ('way/' + e.id === PLAZA_MAR) addBuilding(HALL.map((p) => toWorld(...p)), [], t, e.id, PLAZA_MAR);   // without its car park: the tuk-tuk drives there
  else if (e.type === 'way') addBuilding(geomToPts(e.geometry), [], t, e.id, 'way/' + e.id);
  else if (e.type === 'relation') {
    const seg = (role) => e.members.filter((m) => m.type === 'way' && m.role === role && m.geometry)
      .map((m) => m.geometry.map((g, i) => ({ ...g, id: (i === 0 || i === m.geometry.length - 1) ? `${g.lat.toFixed(7)},${g.lon.toFixed(7)}` : `${m.ref}:${i}` })));
    const outers = joinRings(seg('outer')), inners = joinRings(seg('inner'));
    for (const o of outers) {
      const op = geomToPts(o);
      const hs = inners.map(geomToPts).filter((h) => pip(centroid(h), op));
      addBuilding(op, hs, t, e.id, 'relation/' + e.id);
    }
  }
}

// ---------- roads ----------
const ROAD_W = { primary: 12, primary_link: 7, secondary: 10, secondary_link: 7, tertiary: 8, tertiary_link: 6, residential: 6.5, unclassified: 6, living_street: 5, service: 4, pedestrian: 5, busway: 7 };
const roads = [], plazas = [];
const roadNodes = []; // OSM node ids per road vertex (junction heights)
const roadCount = {};
// junction nodes: shared by >= 3 road ways, or by 2 where one passes through (not an end-to-end chain)
const nodeUse = new Map();
for (const e of E) {
  const t = e.tags || {};
  if (e.type !== 'way' || !t.highway || !ROAD_W[t.highway] || t.area === 'yes' || !e.nodes) continue;
  e.nodes.forEach((n, i) => {
    const u = nodeUse.get(n) || { count: 0, interior: false, widths: [] };
    u.count++; if (i > 0 && i < e.nodes.length - 1) u.interior = true;
    u.widths.push(ROAD_W[t.highway]);
    nodeUse.set(n, u);
  });
}
const isJunction = (n) => { const u = nodeUse.get(n); return !!u && (u.count >= 3 || (u.count >= 2 && u.interior)); };
// widest OTHER road at the node (for the marking fade / zebra distance); own width if alone
const otherWidth = (n, own) => { const w = nodeUse.get(n).widths.slice(); const i = w.indexOf(own); if (i >= 0 && w.length > 1) w.splice(i, 1); return Math.max(...w); };
let junctionCount = 0;
const EXPLANADA_WAY = 20490190;
for (const e of E) {
  const t = e.tags || {};
  if (e.type !== 'way' || !t.highway || !ROAD_W[t.highway] || INSIDE.has(e.id)) continue;
  const pts = geomToPts(e.geometry);
  if (t.area === 'yes') {
    const ring = cleanRing(pts);
    if (ring.length < 3 || inMount(centroid(ring))) continue;
    const pl = { p: flat(ring), k: e.id === EXPLANADA_WAY ? 'explanada' : t.surface === 'wood' ? 'wood' : 'paving' };
    if (e.id === EXPLANADA_WAY) {
      // principal axis of the polygon = direction along the promenade (for the wave mosaic)
      const c = centroid(ring);
      let sxx = 0, szz = 0, sxz = 0;
      for (const [x, z] of ring) { sxx += (x - c[0]) ** 2; szz += (z - c[1]) ** 2; sxz += (x - c[0]) * (z - c[1]); }
      pl.axis = +(0.5 * Math.atan2(2 * sxz, sxx - szz)).toFixed(4);
      pl.centre = [r1(c[0]), r1(c[1])];
    }
    if (t.name) pl.n = t.name;
    plazas.push(pl);
    continue;
  }
  const lanes = t.lanes ? parseInt(t.lanes) : null;
  const oneway = t.oneway === 'yes' || t.oneway === '-1' || t.oneway === '1';
  // split polyline where it leaves the area (nothing else cuts it now)
  let run = [], runJ = [], runN = [];
  const flush = () => {
    if (run.length >= 2) {
      const r = { p: flat(run), w: ROAD_W[t.highway], k: t.highway };
      if (t.name) r.n = t.name;
      if (lanes) r.l = lanes;
      if (oneway) r.o = 1;
      if (runJ.length) { r.j = runJ; junctionCount += runJ.length; }
      roads.push(r);
      roadNodes.push(runN);
      roadCount[t.highway] = (roadCount[t.highway] || 0) + 1;
    }
    run = []; runJ = []; runN = [];
  };
  pts.forEach((p, i) => {
    if (inMount(p)) flush();
    else { if (e.nodes && isJunction(e.nodes[i])) runJ.push([run.length, otherWidth(e.nodes[i], ROAD_W[t.highway])]); run.push(p); runN.push(e.nodes ? e.nodes[i] : null); }
  });
  flush();
}

// ---------- facade edge codes ----------
// One digit per outer edge of every building: bit0 = wall shared with a neighbour (blank
// "medianera"), bits 1-2 = street class of the nearest road (0 none/back, 1 residential, 2 main).
const MAIN = /^(primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|pedestrian|living_street|busway)$/;
{
  const CELL = 20;
  const gridKey = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
  const edgeGrid = new Map();
  const allEdges = [];
  buildings.forEach((b, bi) => {
    const n = b.p.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const e = { b: bi, ax: b.p[i * 2], az: b.p[i * 2 + 1], bx: b.p[j * 2], bz: b.p[j * 2 + 1] };
      const id = allEdges.push(e) - 1;
      const x0 = Math.floor(Math.min(e.ax, e.bx) / CELL), x1 = Math.floor(Math.max(e.ax, e.bx) / CELL);
      const z0 = Math.floor(Math.min(e.az, e.bz) / CELL), z1 = Math.floor(Math.max(e.az, e.bz) / CELL);
      for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) { const k = gx + ',' + gz; (edgeGrid.get(k) || edgeGrid.set(k, []).get(k)).push(id); }
    }
  });
  const segDist = (px, pz, ax, az, bx, bz) => {
    const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / l2));
    return Math.hypot(px - ax - ex * t, pz - az - ez * t);
  };
  // shared: the other edge runs along this one within 0.5 m over at least 2 m (or half of it)
  function isShared(e) {
    const len = Math.hypot(e.bx - e.ax, e.bz - e.az);
    if (len < 0.5) return false;
    const ux = (e.bx - e.ax) / len, uz = (e.bz - e.az) / len;
    const seen = new Set();
    const x0 = Math.floor(Math.min(e.ax, e.bx) / CELL), x1 = Math.floor(Math.max(e.ax, e.bx) / CELL);
    const z0 = Math.floor(Math.min(e.az, e.bz) / CELL), z1 = Math.floor(Math.max(e.az, e.bz) / CELL);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) {
      for (const id of edgeGrid.get(gx + ',' + gz) || []) {
        const o = allEdges[id];
        if (o.b === e.b || seen.has(id)) continue;
        seen.add(id);
        // project the other edge on this one
        const tc = ((o.ax - e.ax) * ux + (o.az - e.az) * uz), td = ((o.bx - e.ax) * ux + (o.bz - e.az) * uz);
        const t0 = Math.max(0, Math.min(tc, td)), t1 = Math.min(len, Math.max(tc, td));
        const overlap = t1 - t0;
        if (overlap < Math.min(2, len * 0.5)) continue;
        // perpendicular distance of the other edge at both ends of the overlap
        const dc = (o.ax - e.ax) * -uz + (o.az - e.az) * ux, dd = (o.bx - e.ax) * -uz + (o.bz - e.az) * ux;
        const at = (t) => (tc === td ? dc : dc + (dd - dc) * (t - tc) / (td - tc));
        if (Math.abs(at(t0)) < 0.5 && Math.abs(at(t1)) < 0.5) return true;
      }
    }
    return false;
  }
  // nearest road to an edge midpoint (grid over road segments)
  const roadGrid = new Map();
  const RCELL = 40;
  roads.forEach((r, ri) => {
    for (let i = 0; i + 1 < r.p.length / 2; i++) {
      const ax = r.p[i * 2], az = r.p[i * 2 + 1], bx = r.p[i * 2 + 2], bz = r.p[i * 2 + 3];
      const x0 = Math.floor((Math.min(ax, bx) - 20) / RCELL), x1 = Math.floor((Math.max(ax, bx) + 20) / RCELL);
      const z0 = Math.floor((Math.min(az, bz) - 20) / RCELL), z1 = Math.floor((Math.max(az, bz) + 20) / RCELL);
      for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) { const k = gx + ',' + gz; (roadGrid.get(k) || roadGrid.set(k, []).get(k)).push([ri, i]); }
    }
  });
  const explanada = plazas.find((p) => p.k === 'explanada');
  const explRing = explanada ? [] : null;
  if (explanada) for (let i = 0; i < explanada.p.length; i += 2) explRing.push([explanada.p[i], explanada.p[i + 1]]);
  function streetClass(mx, mz, nx, nz) {
    // look a little in front of the wall, so a road behind the building does not count
    const px = mx + nx * 3, pz = mz + nz * 3;
    let best = Infinity, cls = 0;
    for (const [ri, i] of roadGrid.get(Math.floor(px / RCELL) + ',' + Math.floor(pz / RCELL)) || []) {
      const r = roads[ri];
      const d = segDist(px, pz, r.p[i * 2], r.p[i * 2 + 1], r.p[i * 2 + 2], r.p[i * 2 + 3]) - r.w / 2;
      if (d < best) { best = d; cls = MAIN.test(r.k) ? 2 : 1; }
    }
    if (explRing && (pip([px, pz], explRing) || segDist(px, pz, ...explRing[0], ...explRing[1]) < 8)) return 2;
    return best < 8 ? cls : 0;
  }
  let shared = 0, byClass = [0, 0, 0];
  for (const b of buildings) {
    const n = b.p.length / 2;
    let code = '';
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ax = b.p[i * 2], az = b.p[i * 2 + 1], bx = b.p[j * 2], bz = b.p[j * 2 + 1];
      const e = { b: buildings.indexOf(b), ax, az, bx, bz };
      const len = Math.hypot(bx - ax, bz - az) || 1;
      // outward normal of a counter-clockwise ring in (x, z) with z pointing south: (dz, -dx)
      const nx = (bz - az) / len, nz = -(bx - ax) / len;
      const sh = isShared(e) ? 1 : 0;
      const cls = sh ? 0 : streetClass((ax + bx) / 2, (az + bz) / 2, nx, nz);
      shared += sh; byClass[cls]++;
      code += String(sh | (cls << 1));
    }
    b.e = code;
  }
  stats.edges = { shared, byClass };
}

// ---------- parks ----------
const parks = [];
for (const e of E) {
  const t = e.tags || {};
  if (e.type !== 'way' || !e.geometry) continue;
  const isPark = /^(park|garden)$/.test(t.leisure || '') || /^(grass|flowerbed|recreation_ground)$/.test(t.landuse || '');
  if (!isPark) continue;
  const ring = cleanRing(geomToPts(e.geometry));
  if (ring.length < 3 || inMount(centroid(ring))) continue;
  parks.push(flat(ring));
}

// ---------- palms (trees) ----------
const bIndex = buildings.map((b) => { const xs = b.p.filter((_, i) => i % 2 === 0), zs = b.p.filter((_, i) => i % 2 === 1); return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs), ring: xs.map((x, i) => [x, zs[i]]) }; });
const inAnyBuilding = (p) => bIndex.some((b) => p[0] >= b.minX && p[0] <= b.maxX && p[1] >= b.minZ && p[1] <= b.maxZ && pip(p, b.ring));
const treePts = [];
for (const e of E) {
  const t = e.tags || {};
  if (e.type === 'node' && t.natural === 'tree') treePts.push(proj(e.lat, e.lon));
  if (e.type === 'way' && t.natural === 'tree_row') {
    const pts = geomToPts(e.geometry);
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = 0; s < L; s += 7) treePts.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]);
    }
  }
}
const inRect = (p, m = 0) => p[0] >= RECT.minX - m && p[0] <= RECT.maxX + m && p[1] >= RECT.minZ - m && p[1] <= RECT.maxZ + m;
// 0.19.1: no tree on a carriageway. A tree inside a driveable road's width is moved to the nearer pavement (1.5 m past the kerb);
// one within 0.8 m of the centre line (a median row the game has no median for) is dropped.
const DRIVE_K = new Set(['primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'unclassified', 'living_street', 'service', 'busway']);
const treeStats = { moved: 0, dropped: 0 };
function overRoad(p) {   // the road it stands on deepest, or null
  let best = null;
  for (const r of roads) {
    if (!DRIVE_K.has(r.k)) continue;
    const q = r.p;
    for (let i = 0; i + 3 < q.length; i += 2) {
      const ax = q[i], az = q[i + 1], bx = q[i + 2], bz = q[i + 3], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1;
      const t = Math.max(0, Math.min(1, ((p[0] - ax) * ex + (p[1] - az) * ez) / l2)), cx = ax + ex * t, cz = az + ez * t;
      const dist = Math.hypot(p[0] - cx, p[1] - cz), over = r.w / 2 + 0.3 - dist;
      if (over > 0 && (!best || over > best.over)) { const L = Math.hypot(ex, ez) || 1; best = { over, dist, r, nx: -ez / L, nz: ex / L, cx, cz };
        if (((p[0] - cx) * best.nx + (p[1] - cz) * best.nz) < 0) { best.nx = -best.nx; best.nz = -best.nz; } }   // the normal points to the tree's side
    }
  }
  return best;
}
function offCarriageway(p) {
  const best = overRoad(p);
  if (!best) return p;
  if (best.dist < 0.8) { treeStats.dropped++; return null; }
  const d = best.r.w / 2 + 1.5, moved = [best.cx + best.nx * d, best.cz + best.nz * d];
  if (inAnyBuilding(moved) || overRoad(moved)) { treeStats.dropped++; return null; }
  treeStats.moved++; return moved;
}
const palms = treePts.filter((p) => inRect(p) && !inMount(p) && !inAnyBuilding(p)).map(offCarriageway).filter(Boolean);
// La Concha hangs wider than its footprint: the palms beside it stand far enough for their crowns to clear the shell
{ const st = buildings.find((b) => b.id === 'way/515871894'), CLEAR = 9; if (st) { const q = st.p, n = q.length / 2, cx = q.reduce((a, v, i) => a + (i % 2 ? 0 : v), 0) / n, cz = q.reduce((a, v, i) => a + (i % 2 ? v : 0), 0) / n; for (const p of palms) { const d = Math.hypot(p[0] - cx, p[1] - cz); if (d > 0.1 && d < CLEAR) { p[0] = cx + (p[0] - cx) * CLEAR / d; p[1] = cz + (p[1] - cz) * CLEAR / d; } } } }
console.log(`trees: ${palms.length} kept; moved off a road ${treeStats.moved}, dropped (median, into a building or onto a parallel road) ${treeStats.dropped}`);

// ---------- sea from natural=coastline ----------
let sea = null, seaSource = 'manual', seaNote = '';
const MANUAL_SEA = [ // fallback: rough port basin + open sea, local metres
  [-2800, 2600], [-2800, 700], [-600, 700], [-200, 380], [150, 330], [520, 260], [700, 180], [1000, 0], [2800, -300], [2800, 2600],
];
try {
  const coast = E.filter((e) => e.type === 'way' && e.tags?.natural === 'coastline');
  // chain by node ids
  let chain = coast.shift();
  let nodes = chain.nodes.slice(), geom = chain.geometry.slice();
  let guard = 0;
  while (coast.length && guard++ < 100) {
    const iNext = coast.findIndex((w) => w.nodes[0] === nodes[nodes.length - 1]);
    const iPrev = coast.findIndex((w) => w.nodes[w.nodes.length - 1] === nodes[0]);
    if (iNext >= 0) { const w = coast.splice(iNext, 1)[0]; nodes = nodes.concat(w.nodes.slice(1)); geom = geom.concat(w.geometry.slice(1)); }
    else if (iPrev >= 0) { const w = coast.splice(iPrev, 1)[0]; nodes = w.nodes.slice(0, -1).concat(nodes); geom = w.geometry.slice(0, -1).concat(geom); }
    else break;
  }
  if (coast.length) throw new Error(`coastline did not chain into one line (${coast.length} ways left)`);
  const line = geomToPts(geom);
  const first = line[0], last = line[line.length - 1];
  const F = 6000;
  // OSM: land on the left, water on the right. Line runs SW -> NE, so water is to the south-east;
  // close the polygon around the south-east far away.
  const poly = [...line, [F, last[1]], [F, F], [-F, F], [-F, first[1]]];
  const clipped = clipRect(poly, { minX: -F, maxX: F, minZ: -F, maxZ: F });
  // validation
  const lm = (lat, lon) => proj(lat, lon);
  const mustLand = [lm(38.3478, -0.4899), lm(38.3440, -0.4835), lm(38.3465, -0.4860), lm(38.3460, -0.4906)];
  const mustSea = [lm(38.3380, -0.4800), lm(38.3300, -0.4700)];
  const okLand = mustLand.every((p) => !pip(p, clipped));
  const okSea = mustSea.every((p) => pip(p, clipped));
  const seaInBbox = area(clipRect(clipped, RECT));
  const bboxArea = (RECT.maxX - RECT.minX) * (RECT.maxZ - RECT.minZ);
  const frac = seaInBbox / bboxArea;
  seaNote = `coastline ways chained: ${nodes.length} nodes; land checks ${okLand}, sea checks ${okSea}; sea share of bbox ${(frac * 100).toFixed(1)}%`;
  if (okLand && okSea && frac > 0.02 && frac < 0.5) { sea = clipped; seaSource = 'coastline'; }
  else throw new Error('validation failed: ' + seaNote);
} catch (err) {
  seaNote += ' | fallback: ' + err.message;
  sea = MANUAL_SEA;
}

// ---------- terrain shaping: roads carved, sea flat, castle car park flat, building bases ----------
const SIDEWALK_W = { primary: 3.5, primary_link: 2, secondary: 3, secondary_link: 2, tertiary: 2.5, tertiary_link: 2, residential: 2, unclassified: 2, busway: 2.5 };
const CARVE_RANK = ['pedestrian', 'service', 'living_street', 'busway', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary_link', 'primary'];
const terrainStats = {};
const nodeHeight = new Map(); // OSM node id -> smoothed road height (the tour graph reads grades from it)
// the Pyramid (src/city/real/pyramid.js) stands on a level terrace cut into the slope: 45° to the map, metres along and across its slab
{
  const X = 1166, Z = -1168, Y = 28.8, SOFT = 12, c = Math.SQRT1_2, t = terrain;
  for (let j = 0; j < t.rows; j++) for (let i = 0; i < t.cols; i++) {
    const x = t.x0 + i * t.dx - X, z = t.z0 + j * t.dz - Z, u = (x - z) * c, v = (x + z) * c, d = Math.hypot(Math.max(-74 - u, 0, u - 93), Math.max(-33 - v, 0, v - 38));
    if (d < SOFT) t.set(i, j, Y + (t.at(i, j) - Y) * (d / SOFT) ** 2 * (3 - 2 * d / SOFT));
  }
  // the car park of Plaza Mar 2 is level up to its wall and three metres into the house
  const near = (x, z) => [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => pip([x + a, z + b], CAR_PARK)), hall = HALL.map((p) => toWorld(...p));
  for (let j = 0; j < t.rows; j++) for (let i = 0; i < t.cols; i++) { const x = t.x0 + i * t.dx, z = t.z0 + j * t.dz; if (pip([x, z], CAR_PARK) || (pip([x, z], hall) && near(x, z))) t.set(i, j, MALL_Y); }
}
{
  const order = roads.map((r, i) => i).sort((a, b) => CARVE_RANK.indexOf(roads[a].k) - CARVE_RANK.indexOf(roads[b].k));
  const profiles = roads.map((r, i) => ({ P: roadProfile(terrain, ringPts(r.p)), nodes: roadNodes[i], rank: CARVE_RANK.indexOf(r.k) }));
  terrainStats.pinnedJunctions = pinJunctions(profiles);
  for (const pr of profiles) for (const p of pr.P) if (p.v >= 0 && pr.nodes[p.v] != null) nodeHeight.set(pr.nodes[p.v], p.y);
  const owner = new Float32Array(terrain.h.length).fill(Infinity);
  for (const i of order) carveRoad(terrain, profiles[i].P, roads[i].w / 2 + (SIDEWALK_W[roads[i].k] || 0) + 1.0, owner, roads[i].k !== 'pedestrian');
  // road grades after carving (for the report and the graph)
  let steep = 0, maxG = 0, maxName = '';
  for (const [i, pr] of profiles.entries()) {
    for (let k = 1; k < pr.P.length; k++) {
      const g = Math.abs(pr.P[k].y - pr.P[k - 1].y) / (pr.P[k].s - pr.P[k - 1].s || 1);
      if (g > 0.08) steep++;
      if (g > maxG) { maxG = g; maxName = roads[i].n || roads[i].k; }
    }
  }
  terrainStats.steepSamples = steep; terrainStats.maxGrade = `${(maxG * 100).toFixed(0)}% (${maxName})`;
  // the sea: a little below 0, so the water plane at 0 covers the ground
  terrainStats.seaCells = shapeInside(terrain, sea, (h) => Math.min(h, -0.4));
  // buildings stand on the lowest point of their outline (plan-terrain.md 4.4)
  let onSlope = 0;
  for (const b of buildings) {
    let mn = Infinity, mx = -Infinity;
    for (let i = 0; i < b.p.length; i += 2) { const h = terrain.height(b.p[i], b.p[i + 1]); mn = Math.min(mn, h); mx = Math.max(mx, h); }
    b.y = r1(mn - 0.2);
    if (mx - mn > 2) onSlope++;
  }
  terrainStats.buildingsOnSlope = onSlope;
}
function ringPts(flatArr) { const out = []; for (let i = 0; i < flatArr.length; i += 2) out.push([flatArr[i], flatArr[i + 1]]); return out; }
function inRectPts(pts) { return pts.some((p) => p[0] >= RECT.minX && p[0] <= RECT.maxX && p[1] >= RECT.minZ && p[1] <= RECT.maxZ); }

// ---------- walls: castle and city walls (barrier=*), the San Fernando fort ----------
const WALL_H = { city_wall: 6, wall: 3, retaining_wall: 2.5, fort: 4 };
const walls = [];
for (const e of E) {
  const t = e.tags || {};
  if (e.type === 'way' && e.geometry && (WALL_H[t.barrier] || t.historic === 'citywalls')) {
    const pts = geomToPts(e.geometry).filter((p) => inRectPts([p]));
    if (pts.length < 2) continue;
    let h = WALL_H[t.barrier] || 4;
    if (t.historic === 'castle' || t.historic === 'citywalls') h = 5;
    if (t.height && num(t.height)) h = Math.min(12, num(t.height));
    walls.push({ p: flat(pts), h, closed: e.geometry[0].lat === e.geometry[e.geometry.length - 1].lat && e.geometry[0].lon === e.geometry[e.geometry.length - 1].lon ? 1 : 0 });
  }
  if (e.type === 'relation' && t.historic === 'fort') {
    for (const m of e.members) {
      if (m.type !== 'way' || !m.geometry) continue;
      const pts = geomToPts(m.geometry);
      walls.push({ p: flat(pts), h: WALL_H.fort, closed: 1, n: t.name });
    }
  }
}

// gates: a wall segment that a drivable street passes through is left out (the castle gate, city gates)
{
  const drivableSegs = [];
  for (const r of roads) if (r.k !== 'pedestrian') for (let i = 2; i < r.p.length; i += 2) drivableSegs.push([r.p[i - 2], r.p[i - 1], r.p[i], r.p[i + 1], r.w / 2 + 1]);
  const segDist2 = (px, pz, ax, az, bx, bz) => { const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1; const t = Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / l2)); return Math.hypot(px - ax - ex * t, pz - az - ez * t); };
  const crosses = (ax, az, bx, bz) => drivableSegs.some(([cx, cz, dx, dz, r]) => {
    const d1 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d2 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    const d3 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d4 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return Math.min(segDist2(ax, az, cx, cz, dx, dz), segDist2(bx, bz, cx, cz, dx, dz)) < r;
  });
  let gates = 0;
  const split = [];
  for (const w of walls) {
    const pts = ringPts(w.p);
    const n = pts.length, last = w.closed ? n : n - 1;
    let run = [];
    const flush = () => { if (run.length >= 2) split.push({ ...w, p: flat(run), closed: 0 }); run = []; };
    for (let i = 0; i < last; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if (crosses(a[0], a[1], b[0], b[1])) { gates++; run.push(a); flush(); continue; }
      if (!run.length) run.push(a);
      run.push(b);
    }
    flush();
  }
  walls.length = 0; walls.push(...split);
  terrainStats.wallGates = gates;
}

// ---------- landmarks by OSM name ----------
const nm = (re) => (e) => re.test(nameOf(e.tags || {}));
function center(e) {
  if (e.type === 'node') return proj(e.lat, e.lon);
  if (e.geometry) return centroid(geomToPts(e.geometry));
  const b = e.bounds; return proj((b.minlat + b.maxlat) / 2, (b.minlon + b.maxlon) / 2);
}
const LANDMARKS = {
  mercado: { label: 'Mercado Central', find: (e) => nm(/Mercado Central|Mercat Central/i)(e) && (e.tags.amenity === 'marketplace' || e.tags.building) },
  explanada: { label: 'Explanada de España', find: (e) => nm(/Explanada de España|Esplanada d'Espanya/i)(e) && e.tags.area === 'yes' },
  rambla: { label: 'Rambla de Méndez Núñez', find: (e) => nm(/Rambla de Méndez Núñez/i)(e) && e.tags.highway, many: true },
  luceros: { label: 'Plaza de los Luceros', find: (e) => nm(/Plaza de los Luceros|Plaça dels Estels/i)(e) && e.tags.leisure },
};
const landmarks = {};
for (const [key, L] of Object.entries(LANDMARKS)) {
  const found = E.filter((e) => e.tags && L.find(e));
  if (!found.length) { console.warn('Landmark not found:', key); continue; }
  let pts;
  if (L.many) pts = found.flatMap((e) => geomToPts(e.geometry)); else pts = [center(found[0])];
  const c = L.many ? centroid(pts) : pts[0];
  const [lat, lon] = unproj(c[0], c[1]);
  landmarks[key] = { label: L.label, x: r1(c[0]), z: r1(c[1]), lat: +lat.toFixed(6), lon: +lon.toFixed(6), osm: found.map((e) => `${e.type}/${e.id}`).slice(0, 12) };
  if (key === 'rambla') {
    const south = pts.reduce((a, b) => (b[1] > a[1] ? b : a)), north = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
    landmarks[key].south = [r1(south[0]), r1(south[1])]; landmarks[key].north = [r1(north[0]), r1(north[1])];
  }
}

// ---------- tour (stage 6): places from data/tour.json + drivable street graph ----------
// A place is found in OSM by name (name, name:es/ca/en, official/alt name, wikipedia, wikimedia
// commons: the Meliá hotel and Casa de les Bruixes have no usable `name`) or by exact id. Its road
// point is the nearest point of a drivable street (optionally the one named in `road`, near `at`),
// never on pedestrian streets and at least EDGE_MARGIN inside the play area.
const TOUR_CLASS = { primary: 0, primary_link: 1, secondary: 0, secondary_link: 1, tertiary: 2, tertiary_link: 2, residential: 3, unclassified: 3, living_street: 4, service: 1 };
const EDGE_MARGIN = 30;
const OUT_OF_ZONE = 150;   // m from a point of TukTuk OS to the nearest street: further = outside the play area
const normName = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const searchNames = (t) => [t.name, t['name:es'], t['name:ca'], t['name:en'], t.official_name, t.alt_name,
  t.wikipedia && t.wikipedia.replace(/^\w+:/, ''), t.wikimedia_commons && t.wikimedia_commons.replace(/^Category:/, '')].filter(Boolean).map(normName);
const drivable = (t) => TOUR_CLASS[t.highway] !== undefined && t.area !== 'yes' && !/^(private|no)$/.test(t.access || '') && t.motor_vehicle !== 'no';
const inPlay = (p, m = EDGE_MARGIN) => p[0] >= RECT.minX + m && p[0] <= RECT.maxX - m && p[1] >= RECT.minZ + m && p[1] <= RECT.maxZ - m;
let tourSpec = null;
try { tourSpec = JSON.parse(await readFile('data/tour.json', 'utf8')); } catch (err) { console.warn('data/tour.json:', err.message); }
// the points of TukTuk OS (tools/sync-tuktuk-os.mjs): their coordinates are the truth for where a place is
try { mergePlaces(tourSpec, JSON.parse(await readFile('data/places-os.json', 'utf8')), null, null); } catch (err) { console.warn('data/places-os.json:', err.message); }

// drivable street graph (OSM nodes, cut like the rendered roads: no mount, inside the play area)
const graphIdx = new Map(), graphN = [], graphE = [];
let graphSteep = 0;
const driveRoads = [];
for (const e of E) {
  const t = e.tags || {};
  if (e.type !== 'way' || !drivable(t) || !e.nodes || !e.geometry) continue;
  const pts = geomToPts(e.geometry);
  const ow = t.oneway === 'yes' || t.oneway === '1' || t.oneway === 'true' || t.junction === 'roundabout' ? 1 : t.oneway === '-1' ? -1 : 0;
  driveRoads.push({ osm: 'way/' + e.id, names: searchNames(t), k: t.highway, w: ROAD_W[t.highway] || 6, ow, pts });
  const ok = pts.map((p) => !inMount(p) && inPlay(p, 5));
  // heights of this way's vertices along the smoothed road profile, and the distance along the way
  const wy = pts.map((p, i) => nodeHeight.get(e.nodes[i]) ?? terrain.height(p[0], p[1]));
  const ws = [0];
  for (let i = 1; i < pts.length; i++) ws.push(ws[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const yAt = (sv) => { let i = 1; while (i < ws.length - 1 && ws[i] < sv) i++; const t = (sv - ws[i - 1]) / (ws[i] - ws[i - 1] || 1); return wy[i - 1] + (wy[i] - wy[i - 1]) * t; };
  const idx = (i) => {
    const id = e.nodes[i];
    if (!graphIdx.has(id)) { graphIdx.set(id, graphN.length / 2); graphN.push(r1(pts[i][0]), r1(pts[i][1])); }
    return graphIdx.get(id);
  };
  for (let i = 1; i < pts.length; i++) {
    if (!ok[i - 1] || !ok[i]) continue;
    const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) || 1;
    // grade along the smoothed road profile over a window of the edge ± 12 m along the way: the old
    // town's stairs-steep lanes (> 20 %) stay out of the tour route, the castle road (8–14 %) stays in
    const sa = Math.max(0, ws[i - 1] - 12), sb = Math.min(ws[ws.length - 1], ws[i] + 12);
    const grade = Math.abs(yAt(sb) - yAt(sa)) / Math.max(1, sb - sa);
    if (grade > 0.2) { graphSteep++; continue; }
    let cls = TOUR_CLASS[t.highway];
    if (grade > 0.06) cls = Math.max(cls, 3); // climbs: ~25–30 km/h (residential class) whatever the street (report-terrain-1b)
    let a = idx(i - 1), b = idx(i);
    if (ow < 0) [a, b] = [b, a];
    graphE.push(a, b, (ow ? 1 : 0) | (cls << 1));
  }
}
function resolveOsm(q) {
  const m = /^(way|node|relation)\/(\d+)$/.exec(String(q).trim());
  if (m) { const e = E.find((x) => x.type === m[1] && x.id === +m[2]); return e ? { els: [e], street: false } : null; }
  const nq = normName(q);
  let best = null;
  for (const e of E) {
    const t = e.tags;
    if (!t || t.public_transport || t.highway === 'bus_stop' || t.route || (e.type === 'relation' && t.type !== 'multipolygon')) continue;
    let s = 0;
    for (const n of searchNames(t)) s = Math.max(s, n === nq ? 3 : n.includes(nq) ? 1 : 0);
    if (!s) continue;
    const kind = t.building ? 3 : (e.type !== 'node' && !t.highway) ? 2 : t.highway ? 1 : 0;
    const score = s * 10 + kind;
    if (!best || score > best.score) best = { e, score, kind, exact: s === 3 };
  }
  if (!best) return null;
  if (best.kind === 1) { // a street: every highway way with this name (exact matches if there are any)
    const match = (e) => e.type === 'way' && e.tags?.highway && e.geometry && searchNames(e.tags).some((n) => (best.exact ? n === nq : n.includes(nq)));
    return { els: E.filter(match), street: true };
  }
  return { els: [best.e], street: false };
}
// outline(s) of an element in local metres: rings for areas / buildings, lines for streets, a point for nodes
function shapesOf(e) {
  if (e.type === 'node') return [[proj(e.lat, e.lon)]];
  if (e.type === 'way') return [geomToPts(e.geometry)];
  return e.members.filter((mb) => mb.role === 'outer' && mb.geometry).map((mb) => geomToPts(mb.geometry));
}
// Candidate road points near p: the nearest point of every drivable way (optionally only ways named
// roadName), nearest first. The first one that is connected both ways to the city core wins, so a stop
// never sits on a carriageway that only leads out of the play area (one-way streets at the edge).
const tourGraph = new RoadGraph({ n: graphN, e: graphE });
const HUB = [landmarks.rambla.x, landmarks.rambla.z];
function nearestRoadPoint(p, roadName) {
  let cands = driveRoads;
  if (roadName) {
    const nr = normName(roadName);
    const named = driveRoads.filter((r) => r.names.some((n) => n.includes(nr)));
    if (named.length) cands = named; else console.warn(`tour: road "${roadName}" not found among drivable streets, using the nearest one`);
  }
  const found = [];
  for (const r of cands) {
    let best = null;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i];
      if (inMount(a) || inMount(b) || !inPlay(a) || !inPlay(b)) continue;
      const ex = b[0] - a[0], ez = b[1] - a[1], l2 = ex * ex + ez * ez;
      if (l2 < 0.01) continue;
      let t = ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / l2;
      t = Math.max(0, Math.min(1, t));
      const q = [a[0] + ex * t, a[1] + ez * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (!best || d < best.d) { const L = Math.sqrt(l2), sg = r.ow < 0 ? -1 : 1; best = { d, q, dir: [sg * ex / L, sg * ez / L], r, i, t }; }
    }
    if (best) found.push(best);
  }
  found.sort((a, b) => a.d - b.d);
  for (const c of found) {
    if (c.d > found[0].d + 80) break;
    if (tourGraph.route(c.q, HUB) && tourGraph.route(HUB, c.q)) return c;
  }
  // nothing connected within 80 m of the nearest street (the Postiguet lift of TukTuk OS stands at a dead end): the nearest connected one within 250 m
  for (const c of found) {
    if (c.d > found[0].d + 250) break;
    if (tourGraph.route(c.q, HUB) && tourGraph.route(HUB, c.q)) { console.warn(`tour: no connected street within 80 m of ${p.map(Math.round)}, took one ${Math.round(c.d)} m away`); return c; }
  }
  if (found.length) console.warn(`tour: no connected street near ${p.map(Math.round)}, using a dead end`);
  return found[0] || null;
}
// points `dists` metres back along the street (against the driving direction) from a road point:
// where the tuk-tuk starts before the pickup, on the road even where it bends
function backAlong(rp, dists) {
  const pts = rp.r.ow < 0 ? rp.r.pts.slice().reverse() : rp.r.pts;
  let i = rp.r.ow < 0 ? pts.length - rp.i : rp.i; // segment (i-1, i) holds the point, in driving order
  let cur = rp.q, acc = 0;
  const out = [];
  for (const want of dists) {
    while (i >= 1) {
      const a = pts[i - 1], L = Math.hypot(cur[0] - a[0], cur[1] - a[1]);
      if (acc + L >= want) {
        const k = (want - acc) / (L || 1), p = [cur[0] + (a[0] - cur[0]) * k, cur[1] + (a[1] - cur[1]) * k];
        const b = pts[i], dx = b[0] - a[0], dz = b[1] - a[1];
        if (inPlay(p) && !inMount(p)) out.push([r1(p[0]), r1(p[1]), +Math.atan2(-dx, -dz).toFixed(3)]);
        break;
      }
      acc += L; cur = a; i--;
    }
  }
  return out;
}
const tourPlaces = {};
// stops that stay where the races, records and tours were made when the map grew to the north-east (0.77.0): metres of the game
const STOP_AT = { postiguet: [648.3, 25.8], adda: [55.2, -958] };
const tourIssues = [];
for (const [id, spec] of Object.entries(tourSpec?.places || {})) {
  const found = spec.osm ? resolveOsm(spec.osm) : null;
  if (spec.osm && !found) tourIssues.push(`${id}: "${spec.osm}" not found in OSM`);
  let look = null, trig = [], osmIds = [], osmName = '';
  if (found) {
    const shapes = found.els.flatMap(shapesOf);
    look = centroid(shapes.flat());
    trig = shapes.map((s) => flat(s));
    osmIds = found.els.map((e) => `${e.type}/${e.id}`);
    const t = found.els[0].tags;
    osmName = t.name || t['name:es'] || (t.wikimedia_commons || '').replace(/^Category:/, '') || '';
  }
  const at = Array.isArray(spec.at) && spec.at.length === 2 ? proj(spec.at[0], spec.at[1]) : null;
  if (!look && at) look = at;
  if (!look) { tourIssues.push(`${id}: needs "osm" or "at"`); continue; }
  // a drivable street place (the Rambla) snaps to itself unless `road` says otherwise
  const roadName = spec.road || (found?.street && found.els.some((e) => drivable(e.tags)) ? spec.osm : null);
  const rp = nearestRoadPoint(STOP_AT[id] || at || look, roadName); if (rp && STOP_AT[id]) rp.d = Math.hypot(rp.q[0] - look[0], rp.q[1] - look[1]);
  if (!rp) { tourIssues.push(`${id}: no drivable street nearby`); continue; }
  // (the stadium Rico Pérez stands beyond the edge though its street is inside now) a point of TukTuk OS outside the play area has no street of the game near it (the Palmeral, the stadium): not a place of the game (a place with a road hint is snapped on purpose: Postiguet)
  if (spec.os && !spec.road && (rp.d > OUT_OF_ZONE || id === 'ricoPerez')) { tourIssues.push(`${id}: outside the play area (the nearest street is ${Math.round(rp.d)} m away)`); console.log(`place ${id.padEnd(13)} outside the play area (the nearest street is ${Math.round(rp.d)} m away): not a place of the game`); continue; }
  tourPlaces[id] = {
    name: osmName, osm: osmIds.slice(0, 6), street: found?.street || false,
    look: [r1(look[0]), r1(look[1])], p: [r1(rp.q[0]), r1(rp.q[1])], d: rp.dir.map((v) => +v.toFixed(3)),
    w: rp.r.w, ow: rp.r.ow ? 1 : 0, road: rp.r.names[0] || rp.r.k, dist: Math.round(rp.d),
    back: backAlong(rp, [45, 35, 25, 15]),
    trig,
  };
}

// start: southern end of the Rambla, a little north, facing north along it
const rs = landmarks.rambla.south, rn = landmarks.rambla.north;
const dirLen = Math.hypot(rn[0] - rs[0], rn[1] - rs[1]);
const dir = [(rn[0] - rs[0]) / dirLen, (rn[1] - rs[1]) / dirLen];
const start = { x: r1(rs[0] + dir[0] * 25), z: r1(rs[1] + dir[1] * 25), heading: +Math.atan2(-dir[0], -dir[1]).toFixed(4) };

const out = {
  meta: {
    attribution: '© OpenStreetMap contributors', license: 'ODbL 1.0', source: 'Overpass API',
    osmTimestamp: raw.osm3s?.timestamp_osm_base, bbox: BBOX, origin: { lat: LAT0, lon: LON0 },
    metresPerDeg: { lat: M_LAT, lon: M_LON }, rect: Object.fromEntries(Object.entries(RECT).map(([k, v]) => [k, r1(v)])),
    seaSource, seaNote,
  },
  palette: PALETTE,
  styles: STYLES,
  facade: { groundH: GROUND_H, floorH: FLOOR_H, parapetH: PARAPET_H },
  start,
  landmarks,
  buildings,
  roads,
  plazas,
  parks,
  palms: flat(palms),
  sea: flat(sea),
  tour: { places: tourPlaces, graph: { n: graphN, e: graphE } },
  walls,
  hill: { peak: flat([proj(peakNode.lat, peakNode.lon)]), peakName: peakNode.tags.name, peakEle: +peakNode.tags.ele || null, castleName: castleWay ? castleWay.tags['name:es'] || castleWay.tags.name : '' },
};
const tstats = terrain.stats();
out.meta.terrain = { ...terrain.meta(), min: r1(tstats.min), max: r1(tstats.max), file: 'data/terrain.bin', source: 'IGN MDT05 (PNOA LiDAR), WCS servicios.idee.es', attribution: '© Instituto Geográfico Nacional (CNIG), CC BY 4.0' };
const json = JSON.stringify(out);
await writeFile('data/city.json', json);
await writeFile('data/terrain.bin', terrain.toBin());

console.log(`buildings: ${buildings.length}  (height sources ${JSON.stringify(stats.heightSrc)}; styles ${JSON.stringify(stats.styles)}; facades.json overrides: ${overridesUsed.join(', ') || 'none'})`);
console.log(`facade edges: ${JSON.stringify(stats.edges)} (shared walls, [none, residential, main] street class)`);
console.log(`skipped: ${JSON.stringify(stats.skipped)}  excluded names: ${stats.excludedNames.filter(Boolean).join('; ')}`);
console.log(`roads: ${roads.length} polylines ${JSON.stringify(roadCount)}; junction vertices: ${junctionCount}; lanes tagged: ${roads.filter((r) => r.l).length}; oneway: ${roads.filter((r) => r.o).length}; plazas: ${plazas.length} (${plazas.map((p) => p.k).filter((k, i, a) => a.indexOf(k) === i).join(', ')}); parks: ${parks.length}; palms: ${palms.length}`);
console.log(`sea: ${seaSource} (${sea.length} vertices) — ${seaNote}`);
console.log(`terrain: ${terrain.cols}x${terrain.rows} cells (${terrain.dx.toFixed(2)} x ${terrain.dz.toFixed(2)} m), DEM ${demStats.min.toFixed(1)}..${demStats.max.toFixed(1)} m, carved ${JSON.stringify(terrainStats)}; walls: ${walls.length}; terrain.bin ${(terrain.cols * terrain.rows * 2 / 1024).toFixed(0)} KB`);
for (const [k, v] of Object.entries(landmarks)) console.log(`landmark ${k}: ${v.lat}, ${v.lon}  local (${v.x}, ${v.z})  ${v.osm.slice(0, 3).join(' ')}`);
console.log(`start: ${JSON.stringify(start)}`);

// tour report: places and route lengths (the same A* as the game, src/game/route.js)
{
  const g = tourGraph;
  console.log(`tour graph: ${g.nodeCount} nodes, ${g.edgeCount} edges (${graphSteep} edges steeper than 20 % left out)`);
  for (const [id, p] of Object.entries(tourPlaces)) {
    const [lat, lon] = unproj(p.p[0], p.p[1]);
    console.log(`place ${id.padEnd(13)} ${(p.osm[0] || '(at)').padEnd(18)} ${(p.name || '').slice(0, 34).padEnd(34)} road point ${p.p.join(', ').padEnd(14)} (${lat.toFixed(5)}, ${lon.toFixed(5)}) ${p.dist} m from target, ${p.road}${p.ow ? ' (one-way)' : ''}`);
  }
  for (const t of tourSpec?.tours || []) {
    const ids = [t.start, ...t.route.map((r) => r.stop || r.pass), t.start];
    const pts = ids.map((id) => tourPlaces[id]?.p);
    if (pts.some((p) => !p)) { console.warn(`tour ${t.id}: unknown place`); continue; }
    const legs = [];
    let L = 0, T = 0;
    for (let i = 1; i < pts.length; i++) {
      const r = g.route(pts[i - 1], pts[i]);
      if (!r) { legs.push(`${ids[i]}: NO ROUTE`); continue; }
      L += r.len; T += r.time; legs.push(`${ids[i]} ${Math.round(r.len)} m`);
    }
    console.log(`tour ${t.id}: ${(L / 1000).toFixed(2)} km, estimate ${(T / 60).toFixed(1)} min | ${legs.join(', ')}`);
  }
  for (const issue of tourIssues) console.warn('tour:', issue);
}
console.log(`city.json: ${(json.length / 1024).toFixed(0)} KB`);
