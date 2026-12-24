// The stories of the town (0.60.0): what can be read about or listened to, where it stands, what he looks at or is beside, and what he has tapped. No DOM and no three.js
// here: tools/test-stories.mjs runs this file in Node.
//   data/stories.json      the texts (statues, houses, streets, what is inside the basilica), the copy of TukTuk OS (tools/sync-stories.mjs)
//   data/stories-map.json  where each of them is in the game: a monument (its name in src/city/real/monuments.js), houses (ids of OpenStreetMap), a point, a
//                          line (a street, a park) or a spot inside a room; also the houses of the places of TukTuk OS (data/places-os.json), whose own texts are used;
//                          `live`: the poster columns, whose text changes with the date (agenda.js)
export const NEAR = { drive: 26, foot: 11, room: 4.6 };   // m from the edge of the thing: from here its name is offered even when he looks past it
// The aim: of the things around him the one he looks at is chosen. far: m from which a thing in the middle of the view is offered (air: with the jetpack); cone: degrees from the
// middle that count as "looks at it"; the price of a thing (the cheapest is chosen): free: degrees that cost nothing, turn: each degree more (close: so many times more in a room, where the things hang side by side), most: at the edge of the view, away: not in
// view, walk: at the distance NEAR; house, wide (a street, a square; sign: when he looks at its sign), minor: they yield to a statue; stay: the one he has now is so much cheaper, so that it does not flicker; edge: px from the side of the screen, there nothing is chosen with the arrow
export const GAZE = { far: { drive: 45, foot: 30, air: 60, room: 11 }, cone: 14, free: 3, turn: 0.5, close: 3, most: 15, away: 18, walk: 6.6, house: 3, wide: 20, sign: 8, stay: 2.5, edge: 24 };
export const SIGN = 52;                                                // px: the sign of the chosen thing (storyMarks.js); its frame stands round it
export const TAP = { far: 260, finger: 30, house: 45 };              // m; px round a sign; m to a house without a story that still gets an answer
const MINOR = { range: 0.6, least: 8, far: 1.8, behind: 6 };          // a small story ("minor" in stories.json): it is offered from nearer, never from less than 8 m, looked at from 1.8 times as far, and yields to a big one unless he looks straight at it

// the year of a thing as the line under its name says it; a century is a Roman number in the data
const CENT = { XIV: 14, XV: 15, XVI: 16, XVII: 17, XVIII: 18, XIX: 19, XX: 20 }, AGE = { uk: (r) => `${r} століття`, en: (r) => `${CENT[r]}th century`, es: (r) => `Siglo ${r}`, de: (r) => `${CENT[r]}. Jahrhundert` };
const aged = (y, lang) => (CENT[y] && AGE[lang] ? AGE[lang](y) : y);
// sentences for the voice and the subtitles: "19.5 m", "D. Carlos", "XVIII ст." do not end one
export function sentences(text) {
  const out = []; let from = 0; const s = String(text || '').trim();
  for (let i = 0; i < s.length; i++) {
    if (!/[.!?…]/.test(s[i])) continue; while (/[.!?…»"”)]/.test(s[i + 1] || '')) i++;
    const next = s.slice(i + 1, i + 3), before = s.slice(from, i); if (s[i + 1] !== undefined && !(/\s/.test(next[0]) && /[\p{Lu}\d«"“(—]/u.test(next[1] || ''))) continue;
    if (/(^|[\s(«])(ст|св|р|рр|м|км|ім|вул|пл|D|St|Mr|Dr|c|ca|no|№|[A-ZА-ЯІЇЄҐ])$/u.test(before)) continue;
    if (/(^|[\s(])\d{1,2}$/.test(before) && /^\s(Jahr|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)/.test(s.slice(i + 1))) continue;   // German: am 18. Juni, im 14. Jahrhundert
    out.push(s.slice(from, i + 1).trim()); from = i + 1;
  }
  const rest = s.slice(from).trim(); if (rest) out.push(rest); return out.filter(Boolean);
}

const area = (p) => { let a = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; return a / 2; };
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
// distance from a point to an outline (0 inside) and the nearest point of it
export function toOutline(p, x, z) {
  let best = 1e18, bx = x, bz = z; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const ax = p[j], az = p[j + 1], dx = p[i] - ax, dz = p[i + 1] - az, l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)) : 0, qx = ax + dx * t, qz = az + dz * t, d = (qx - x) ** 2 + (qz - z) ** 2; if (d < best) { best = d; bx = qx; bz = qz; } }
  return { d: inside(p, x, z) ? 0 : Math.sqrt(best), x: bx, z: bz };
}

// Which houses the line of sight meets, and which first. Their walls are the outlines of data/city.json, their roofs are flat here. walls: the walls of the castle and of the
// town as well, [{ p, h, closed, top }]: as high as for a walker (walker.js), on the ground H
const TALL = 2;   // m: a wall that hides something
export class Sight {
  constructor(buildings, walls = [], H = () => 0) { this.w = walls.filter((w) => w.h >= TALL).map((w) => { const p = w.p, n = p.length / 2, s = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < (w.closed ? n : n - 1); i++) { const a = [p[i * 2], p[i * 2 + 1]], j = (i + 1) % n, b = [p[j * 2], p[j * 2 + 1]], g = [H(...a), H(...b)]; s.push(...a, ...b, Math.min(...g) - 1, w.top ?? Math.max(...g) + w.h); x0 = Math.min(x0, a[0], b[0]); x1 = Math.max(x1, a[0], b[0]); z0 = Math.min(z0, a[1], b[1]); z1 = Math.max(z1, a[1], b[1]); } return { s, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2 }; });
    this.b = buildings; const n = buildings.length, c = this.c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const p = buildings[i].p; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); } c[i * 3] = (x0 + x1) / 2; c[i * 3 + 1] = (z0 + z1) / 2; c[i * 3 + 2] = Math.hypot(x1 - x0, z1 - z0) / 2; } }
  // the house a point stands in
  over(x, z) { const c = this.c; for (let i = 0; i < this.b.length; i++) if (Math.abs(c[i * 3] - x) <= c[i * 3 + 2] && Math.abs(c[i * 3 + 1] - z) <= c[i * 3 + 2] && inside(this.b[i].p, x, z)) return this.b[i]; return null; }
  // o, d: [x, y, z], d of length 1; far: metres along it; walls: false for the houses alone. Returns { t, b: the house, or the wall, which has no id } or null
  first(o, d, far, walls = true) {
    const c = this.c, h = Math.hypot(d[0], d[2]); let best = far, hit = null;
    for (let i = 0; i < this.b.length; i++) {
      const dx = c[i * 3] - o[0], dz = c[i * 3 + 1] - o[2], R = c[i * 3 + 2]; if (Math.abs(dx) > best * h + R + 1 || Math.abs(dz) > best * h + R + 1) continue;
      if (h > 1e-4) { const side = Math.abs(dx * d[2] - dz * d[0]) / h; if (side > R) continue; } else if (Math.hypot(dx, dz) > R) continue;
      const b = this.b[i], p = b.p, lo = (b.y || 0) - 1, hi = (b.y || 0) + b.h;
      for (let k = 0, j = p.length - 2; k < p.length; j = k, k += 2) { const ex = p[k] - p[j], ez = p[k + 1] - p[j + 1], den = d[0] * ez - d[2] * ex; if (Math.abs(den) < 1e-9) continue; const ax = p[j] - o[0], az = p[j + 1] - o[2], t = (ax * ez - az * ex) / den, s = (ax * d[2] - az * d[0]) / den; if (t <= 0.05 || t >= best || s < 0 || s > 1) continue; const y = o[1] + d[1] * t; if (y >= lo && y <= hi) { best = t; hit = b; } }
      if (d[1] < -1e-4) { const t = (hi - o[1]) / d[1]; if (t > 0.05 && t < best && inside(p, o[0] + d[0] * t, o[2] + d[2] * t)) { best = t; hit = b; } }   // from above, onto the roof
    }
    if (walls && h > 1e-4) for (const w of this.w) {
      const dx = w.x - o[0], dz = w.z - o[2]; if (Math.abs(dx) > best * h + w.r + 1 || Math.abs(dz) > best * h + w.r + 1 || Math.abs(dx * d[2] - dz * d[0]) / h > w.r) continue; const s = w.s;
      for (let k = 0; k < s.length; k += 6) { const ex = s[k + 2] - s[k], ez = s[k + 3] - s[k + 1], den = d[0] * ez - d[2] * ex; if (Math.abs(den) < 1e-9) continue; const ax = s[k] - o[0], az = s[k + 1] - o[2], t = (ax * ez - az * ex) / den, u = (ax * d[2] - az * d[0]) / den, y = o[1] + d[1] * t; if (t > 0.05 && t < best && u >= 0 && u <= 1 && y >= s[k + 4] && y <= s[k + 5]) { best = t; hit = w; } }
    }
    return hit ? { t: best, b: hit } : null;
  }
}

// Signs that would cover each other on the screen step aside: signs: [{ x, y: px, size: px, fixed: the chosen one, it stays }] -> how far each goes to the side, px
const ASIDE = 64;   // px at most
export function aside(signs) {
  const out = signs.map(() => 0), order = signs.map((_, i) => i).sort((a, b) => signs[a].x - signs[b].x || a - b);
  for (let n = 0; n < 6; n++) { let moved = false; for (let k = 1; k < order.length; k++) for (let j = k - 1; j >= 0; j--) { const a = order[j], b = order[k], A = signs[a], B = signs[b], w = (A.size + B.size) * 0.42; if (Math.abs(A.y - B.y) > w) continue; const need = w - (B.x + out[b] - A.x - out[a]); if (need < 0.5) continue; moved = true; const q = A.fixed ? 0 : B.fixed ? 1 : 0.5; out[a] -= need * q; out[b] += need * (1 - q); } if (!moved) break; }
  return out.map((d) => Math.max(-ASIDE, Math.min(ASIDE, d)));
}

const HEIGHT = { statue: 3.2, church: 14, house: 14, square: 1.5, street: 1.5 };

export class Stories {
  // data, map: the two files; spec: data/tour.json with TukTuk OS merged in; places: city.tour.places; H(x, z): the ground; buildings, walls: city.json;
  // monuments: [{ name, x, z, r, and as they are drawn (monuments.js, sizes): y: the ground under it, h: its height, w: from its middle to its edge }]
  // when: the season the streets are dressed for; what stands there only then has the same word in stories-map.json
  // live(story, language): the text of the things under `live` of the map, or null: then they are left out
  constructor({ data, map, when = '', spec = null, places = {}, buildings = [], walls = [], monuments = [], H = () => 0, live = null }) {
    this.live = live; this.H = H; this.sight = new Sight(buildings, walls, H); this.list = []; this.byId = new Map(); this.byPicture = new Map(); this.byHouse = new Map(); this.spec = spec; this.texts = new Map();
    const houses = new Map(buildings.map((b) => [b.id, b])), stones = new Map(monuments.map((m) => [m.name, m])); this.missing = [];
    const add = (id, m, rest) => {
      const s = { id, kind: m.kind || rest.kind || 'house', group: rest.group || m.group || 'sights', icon: rest.icon || m.icon || '', room: m.room || null, h: m.h || 0, r: m.r || 0, spots: [], houses: [], ...rest };
      if (s.room) { s.e = m.e; s.v = m.v; s.y = m.y || 0; s.h = m.h || 2.4; s.w = m.w || 1.6; } else {
        for (const n of m.monuments || (m.monument ? [m.monument] : [])) { const q = stones.get(n); if (q) s.spots.push({ x: q.x, z: q.z, r: Math.max(0.6, q.r || 0), y: q.y, h: q.h, w: q.w, fig: true }); else this.missing.push(`${id}: пам'ятник ${n}`); }
        for (const o of m.osm || []) { const b = houses.get(o); if (b) { s.houses.push(b); if (!this.byHouse.has(o)) this.byHouse.set(o, id); } else this.missing.push(`${id}: дім ${o}`); }
        if (m.p) s.spots.push({ x: m.p[0], z: m.p[1], r: m.r || 0.6 }); s.line = m.line || null; if (!s.spots.length && !s.houses.length && !s.line) { this.missing.push(`${id}: немає місця`); return; }
        if (m.size && s.spots[0]) { [s.spots[0].h, s.spots[0].w] = m.size; s.spots[0].fig = true; }   // the fountain in the middle of its square: its height, from its middle to its edge
        s.h = m.h || (s.houses.length ? Math.max(...s.houses.map((b) => b.h)) : HEIGHT[s.kind] || 3); s.at = m.at || (s.spots[0] ? [s.spots[0].x, s.spots[0].z] : s.houses[0] ? this.front(s.houses[0]) : s.line[s.line.length >> 1]);   // where its sign hangs
        s.ground = H(s.at[0], s.at[1]); s.signY = s.ground + (m.sign || (s.houses.length && !s.spots.length ? 3.4 : Math.min(9, ((!m.at && s.spots[0] && s.spots[0].h) || s.h) + 0.7))); s.wide = (s.kind === 'square' || s.kind === 'street') && !m.size;
        for (const q of s.spots) { q.bare = !q.fig; q.fig ||= s.kind === 'statue'; q.y ??= H(q.x, q.z); q.h ||= s.h; q.w ||= Math.max(0.7, q.r * 0.9); q.sign = m.at || m.sign || s.wide || s.spots.length < 2 ? null : [q.x, q.y + Math.min(9, q.h + 0.7), q.z]; }   // of several figures the sign goes to the one he looks at
      }
      this.list.push(s); this.byId.set(id, s);
    };
    for (const [id, m] of Object.entries((map && map.places) || {})) {   // the places of TukTuk OS: their own texts, the first point is the stop of the tour
      const p = places[id], o = spec && spec.places && spec.places[id]; if (!p || !p.p || !o || !(o.fact || (o.long && o.long.length))) continue;
      add(id, { ...m, ...(m.osm || m.monument || m.monuments || m.p || m.line ? {} : { p: p.p }) }, { group: m.group || 'sights', kind: m.kind || 'house', icon: m.icon || '📍', place: id, name: m.name || null, album: m.album || null, halt: m.halt || p.p });
    }
    for (const [id, m] of Object.entries((live && map && map.live) || {})) if (stones.has(m.monument)) add(id, m, { group: m.group, kind: m.kind, icon: m.icon, live: true });
    for (const t of (data && data.stories) || []) { this.texts.set(t.id, t); const m = map && map.stories && map.stories[t.id]; if (!m && map && map.places && map.places[t.id]) continue; if (m && m.when && m.when !== when) continue; if (m) add(t.id, m, { group: t.group, kind: t.kind || m.kind, icon: t.icon, picture: m.picture || null, halt: m.halt || null, minor: !!t.minor }); else this.missing.push(`${t.id}: немає в stories-map.json`); }
    for (const s of this.list) if (s.picture) this.byPicture.set(s.picture, s.id);
  }
  // a place on the road from which the thing is seen well: for a place of TukTuk OS beside the stop of its tour, for the others some way before it, farther for a high house;
  // no house in between, and room for the camera behind: [x, z, heading] or null. fits(x, z, heading): the tuk-tuk can stand there; open(x, z, ux, uz): the camera can, when it
  // looks along (ux, uz). In the old town the nearest road is often far or behind other houses: then he is put into the lane for walkers in front of the door
  stop(id, roads, fits = () => true, open = () => true) {
    let s = this.byId.get(this.of(id)); if (s && s.room) s = this.outside(s); if (!s) return null; const go = (far, lanes) => this.seek(s, roads, fits, open, far, lanes), off = (q) => (q ? Math.hypot(q.at[0] - s.at[0], q.at[1] - s.at[1]) : 1e9); let q = go(110, false);
    if (!s.halt && (!q || q.poor || off(q) > 42)) { const lane = go(60, true); if (lane && (!q || lane.poor < q.poor || (lane.poor === q.poor && off(lane) < off(q) * 0.7))) q = lane; } q = q || go(400, false); return q && q.at;
  }
  // { at: [x, z, heading], poor: 0, 1 no room for the camera, 2 a house stands in between } or null; lanes: only the streets for walkers
  seek(s, roads, fits, open, far, lanes) {
    const [x, z] = s.at, from = s.halt, all = [], want = Math.max(16, Math.min(30, s.h * 1.1));
    for (const r of roads) {
      if (lanes ? r.k !== 'pedestrian' : /foot|steps|cycle|path|pedestrian|busway/.test(r.k)) continue; const p = r.p;
      for (let i = 2; i < p.length; i += 2) {
        const ax = p[i - 2], az = p[i - 1], dx = p[i] - ax, dz = p[i + 1] - az, l = Math.hypot(dx, dz); if (l < 2 || Math.min(Math.hypot(ax - x, az - z), Math.hypot(p[i] - x, p[i + 1] - z)) > far + l) continue;
        for (let a = 1; a < l; a += 3) { const px = ax + dx * a / l, pz = az + dz * a / l, d = Math.hypot(px - x, pz - z); if (d > far) continue; for (const k of [1, -1]) { const ux = dx / l * k, uz = dz / l * k, c = ((x - px) * ux + (z - pz) * uz) / (d || 1); all.push([(from ? Math.hypot(px - from[0], pz - from[1]) + Math.max(0, want * 0.7 - d) * 1.5 : Math.abs(d - want)) + (1 - c) * 26, px, pz, Math.atan2(-ux, -uz)]); } }
      }
    }
    all.sort((a, b) => a[0] - b[0]); let n = 0, tight = null, hidden = null; for (const q of all) {
      if (++n > 400) break; if (this.sight.over(q[1], q[2]) || !fits(q[1], q[2], q[3])) continue; const dx = x - q[1], dz = z - q[2], d = Math.hypot(dx, dz) || 1;
      if (d > 3 && !s.line && this.sight.first([q[1], s.ground + 3, q[2]], [dx / d, 0, dz / d], d - 1.5, false)) hidden = hidden || q; else if (!open(q[1], q[2], dx / d, dz / d)) tight = tight || q; else { if (tight && q[0] > tight[0] + 40) break; return { at: q.slice(1), poor: 0 }; }   // not a street farther only for the camera
    } const q = tight || hidden; return q ? { at: q.slice(1), poor: tight ? 1 : 2 } : null;
  }
  // where the drawing of a place stands on the map: on its house (the point of the tour is the stop on the road)
  middle(id) { const s = this.byId.get(this.of(id)); if (!s) return null; const b = s.houses[0]; if (!b) return s.at; let x = 0, z = 0; for (let i = 0; i < b.p.length; i += 2) { x += b.p[i]; z += b.p[i + 1]; } return [x * 2 / b.p.length, z * 2 / b.p.length]; }
  // the building in which a thing stands
  outside(s) { return this.list.find((q) => q.album === s.group) || null; }
  // the story behind a place of the map: its own, or the one that has its picture
  of(id) { return this.byId.has(id) ? id : this.byPicture.get(id) || null; }
  // where the sign of a house hangs when stories-map.json does not say (tools/place-stories.mjs writes it there): the middle of a long wall with open space in front
  front(b) {
    const p = b.p, s = area(p) > 0 ? 1 : -1; let best = -1, at = [p[0], p[1]];
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const dx = p[i] - p[j], dz = p[i + 1] - p[j + 1], l = Math.hypot(dx, dz); if (l < 2) continue; const mx = (p[i] + p[j]) / 2, mz = (p[i + 1] + p[j + 1]) / 2, nx = dz / l * s, nz = -dx / l * s, x = mx + nx * 0.8, z = mz + nz * 0.8; if (this.sight.over(x, z)) continue; const hit = this.sight.first([x, (b.y || 0) + 3, z], [nx, 0, nz], 24), q = Math.min(l, 24) * (hit ? hit.t / 24 : 1); if (q > best) { best = q; at = [x, z]; } }
    return at;
  }
  // metres from (x, z) to the edge of the thing
  distance(s, x, z, line = true) { let d = 1e9; for (const q of s.spots) d = Math.min(d, Math.max(0, Math.hypot(q.x - x, q.z - z) - q.r)); for (const b of s.houses) if (d > 0) d = Math.min(d, toOutline(b.p, x, z).d); if (s.line && line) for (let i = 1; i < s.line.length; i++) { const [ax, az] = s.line[i - 1], dx = s.line[i][0] - ax, dz = s.line[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.max(0, Math.hypot(ax + dx * t - x, az + dz * t - z) - (s.r || 8))); } return d; }
  // the frame of a thing on the screen, px: { x0, y0, x1, y1 }, or null when it is behind the camera. A figure (fig) and what hangs in a room have their own size; a house, a street
  // and a square have the frame of their sign, and so has a place where nothing stands (bare: the Queen's steps, a plaque) when the frame is drawn. q: which of its spots; v, room: as in pick()
  frame(s, v, room = null, q = s.spots && s.spots[0], drawn = true) {
    const box = (x, z, y0, y1, w) => { const f = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; for (const y of [y0, y1]) for (const k of [-w, w]) { const p = v.see(x + v.right[0] * k, y, z + v.right[1] * k); if (!p) return null; f.x0 = Math.min(f.x0, p[0]); f.x1 = Math.max(f.x1, p[0]); f.y0 = Math.min(f.y0, p[1]); f.y1 = Math.max(f.y1, p[1]); } return f; };
    if (s.room) { const [x, z] = room.at(s.e, s.v); return box(x, z, room.y + s.y, room.y + s.y + s.h, s.w / 2); } if (q && q.fig && !(drawn && q.bare)) return box(q.x, q.z, q.y, q.y + q.h, q.w);
    const p = v.see(...this.hung(s)), k = SIGN * 0.6; if (!p) return null; const x = p[0] + (s.shift || 0), y = p[1] - SIGN * 0.56; return { x0: x - k, y0: y - k, x1: x + k, y1: y + k };
  }
  // where the sign of a story hangs now
  hung(s) { return s.hang || [s.at[0], s.shown ?? s.signY, s.at[1]]; }
  // a house, a wall or a hill stands between the eye and the point
  hidden(v, x, y, z) {
    const [a, b, c] = v.eye, l = Math.hypot(x - a, y - b, z - c) || 1, d = [(x - a) / l, (y - b) / l, (z - c) / l]; if (this.sight.first(v.eye, d, l - 1.2)) return true;
    for (let t = 3; t < l - 2; t += 1.5) if (b + d[1] * t < this.H(a + d[0] * t, c + d[2] * t) - 0.3) return true; return false;
  }
  // what he looks at, and what is beside him: [{ s, q: which of its spots, d: m, f: its frame or null when it is not in view, cost, side }], the best first; side: he neither looks at it nor stands
  // beside it, it is only on the screen: the last ones, never chosen by themselves, the arrow goes to them. me: { x, z, y (his feet), room, e, v }; v: the view
  // through the middle of the screen, as in pick(), with right: [x, z] of the unit vector to the right, w, h: px of the screen, f: px of the tangent of 45 degrees; range, far: NEAR, GAZE.far of the way
  // he moves; was: the story he has now; all: the small ones too (he walks or stands; to one who drives past them only a tap on the house opens them)
  aim(me, v, { range, far, was = null, all = true, room = null }) {
    const out = [], G = GAZE, cx = v.w / 2, cy = v.h / 2, l = Math.hypot(v.ray[0], v.ray[2]) || 1, wall = room ? null : this.sight.first(v.eye, [v.ray[0] / l, 0, v.ray[2] / l], far + 8), facing = wall && this.byHouse.get(wall.b.id);
    const off = (a, b, c) => { const m = Math.abs((a + b) / 2 - c); return c >= a && c <= b ? m * 0.3 : Math.min(Math.abs(a - c), Math.abs(b - c)) * 0.7 + m * 0.3; };   // px from the middle of the view: mostly to the edge of a thing, a little to its own middle
    for (const s of this.list) {
      if ((s.room || null) !== (me.room || null) || (s.minor && !all)) continue; const mine = s === was, beside = (s.minor ? Math.max(MINOR.least, range * MINOR.range) : range) * (mine ? 1.25 : 1), reach = s.minor ? beside * MINOR.far : far * (mine ? 1.15 : 1); let best = null;
      if (!s.room && !s.line && (Math.abs(s.at[0] - me.x) > far + 90 || Math.abs(s.at[1] - me.z) > far + 90)) continue;
      for (const q of s.room || s.wide || !s.spots.length ? [null] : s.spots) {
        let d = s.room ? Math.max(0, Math.hypot(s.e - me.e, s.v - me.v) - s.w * 0.5) : q ? Math.max(0, Math.hypot(q.x - me.x, q.z - me.z) - q.r) : this.distance(s, me.x, me.z); if (!s.room && me.y != null) d = Math.hypot(d, Math.max(0, me.y - (q ? q.y + q.h : s.houses.length ? Math.max(...s.houses.map((b) => (b.y || 0) + b.h)) : s.ground + 2)));   // with the jetpack over it
        if (d > reach) continue; let f = this.frame(s, v, room, q || undefined, false); if (f && (f.x1 < 0 || f.x0 > v.w || f.y1 < 0 || f.y0 > v.h)) f = null;
        let looks = facing === s.id ? 0 : f ? Math.atan(Math.hypot(off(f.x0, f.x1, cx), off(f.y0, f.y1, cy) * (s.room ? 0.6 : 0.25)) / v.f) * 180 / Math.PI : 180; const seen = () => d <= beside || (!s.wide && looks <= G.cone * (mine ? 1.5 : 1)), mid = f ? (f.x0 + f.x1) / 2 : -1; let side = !seen(); if (side && (s.wide || s.minor || mid < G.edge || mid > v.w - G.edge)) continue;
        if (f && !s.room && d > 3 && this.hidden(v, ...(q && q.fig ? [q.x, q.y + q.h * 0.7, q.z] : this.hung(s)))) { f = null; if (looks) looks = 180; side = !seen(); if (side) continue; }
        const cost = d * G.walk / range + (s.wide ? (looks <= 6 && Math.hypot(s.at[0] - me.x, s.at[1] - me.z) < far ? G.sign : G.wide) : looks > 179 ? G.away : Math.min(G.most, Math.max(0, looks - (s.room ? 1 : G.free)) * G.turn * (s.room ? G.close : 1))) + (s.houses.length && !s.spots.length ? G.house : 0) + (s.minor ? (looks <= G.free ? 2 : MINOR.behind) : 0) - (mine ? G.stay : 0) - (mine && s.on === q ? 1 : 0) + (side ? 1e3 : 0);   // a statue before the house behind it, a house before the square
        if (!best || cost < best.cost) best = { s, q, d, f, looks, cost, side };
      }
      if (best) out.push(best);
    }
    return out.sort((a, b) => a.cost - b.cost);
  }
  // what the finger is on. v: { px, py, eye: [x, y, z], ray: [x, y, z], see(x, y, z) -> [px, py] or null when it is behind the camera }, signs: the stories whose signs hang there now
  // (hang: where; shift: px to the side, when two of them would cover each other: storyMarks.js),
  // room: { id, at(e, v) -> [x, z], y, me: [x, z] of the man } inside a building. Returns { story } or { house } (a house without a story) or null
  pick(v, signs = [], room = null) {
    const far = TAP.far; let best = null, score = 1e9; const vec = (x, y, z) => { const d = [x - v.eye[0], y - v.eye[1], z - v.eye[2]], l = Math.hypot(...d) || 1; return { l, d: d.map((q) => q / l) }; };
    if (room) {
      for (const s of signs) { const p = s.hang && v.see(...s.hang), q = p ? Math.hypot(p[0] + (s.shift || 0) - v.px, p[1] - 14 - v.py) : 1e9; if (q < TAP.finger && q < score) { score = q; best = s; } } if (best) return { story: best };
      const me = Math.hypot(room.me[0] - v.eye[0], room.me[1] - v.eye[2]) * 0.9;   // what is between the camera and him is not what he looks at
      for (const s of this.list) { if (s.room !== room.id) continue; const [x, z] = room.at(s.e, s.v); if (Math.hypot(x - v.eye[0], z - v.eye[2]) < me) continue; const a = v.see(x, room.y + s.y, z), b = v.see(x, room.y + s.y + s.h, z); if (!a || !b) continue; const h = Math.max(36, Math.abs(a[1] - b[1])), w = Math.max(24, h / s.h * s.w * 0.6), cy = (a[1] + b[1]) / 2, ox = Math.abs(v.px - (a[0] + b[0]) / 2) / w, oy = Math.abs(v.py - cy) / (h * 0.6); if (ox > 1 || oy > 1) continue; const q = vec(x, room.y + s.y, z).l * (0.6 + ox + oy); if (q < score) { score = q; best = s; } }
      return best ? { story: best } : null;
    }
    for (const s of signs) { const at = this.hung(s), p = v.see(...at); if (!p) continue; const q = Math.hypot(p[0] + (s.shift || 0) - v.px, p[1] - 14 - v.py); if (q < TAP.finger && q < score) { const e = vec(...at), h = this.sight.first(v.eye, e.d, e.l - 1.2); if (!h) { score = q; best = s; } } } if (best) return { story: best };
    const wall = this.sight.first(v.eye, v.ray, far), reach = wall ? wall.t + 2.5 : far;
    for (const s of this.list) { if (s.room || s.wide) continue; for (const q of s.spots) { const e = vec(q.x, q.y + q.h * 0.5, q.z); if (e.l > reach + q.r) continue; const a = v.see(q.x, q.y, q.z), b = v.see(q.x, q.y + q.h, q.z); if (!a || !b) continue; const h = Math.max(30, a[1] - b[1]), w = Math.max(20, h / q.h * q.w); if (Math.abs(v.px - a[0]) > w || v.py < b[1] - 14 || v.py > a[1] + 14) continue; if (e.l < score) { score = e.l; best = s; } } } if (best) return { story: best };
    if (wall) { const id = this.byHouse.get(wall.b.id); return id ? { story: this.byId.get(id) } : { house: wall.b, t: wall.t }; }
    if (v.ray[1] < -0.02) { const t = (v.ground - v.eye[1]) / v.ray[1]; if (t > 0 && t < 120) { const x = v.eye[0] + v.ray[0] * t, z = v.eye[2] + v.ray[2] * t; for (const s of this.list) if (!s.room && (s.kind === 'square' || s.kind === 'street')) { const d = this.distance(s, x, z); if (d < 4 && d < score) { score = d; best = s; } } } }   // the pavement of a square
    return best ? { story: best } : null;
  }
  // the text in a language (else in English, else in Ukrainian), ready for the card and for the voice; `lang` of the answer is the language it is really in: a voice must read it in that one;
  // `real` is the name in Spanish (else in English), for the message to the company of the real tuk-tuks
  text(id, want, places = null) {
    const s = this.byId.get(id); if (!s) return null; if (s.live) return { ...this.live(s, want), id, story: s, sign: s.icon }; const q = this.texts.get(id), p = (places && places[s.place || s.picture]) || null, lang = q ? [want, 'en', 'uk'].find((l) => q[l] && q[l].short) : (p && p.lang) || want, c = this.clip(id, lang), name = s.name && (s.name[want] || (want !== 'uk' && s.name.en) || s.name.uk);
    if (!q) { if (!p) return null; const say = c ? c.lines : sentences(p.fact); return { id, lang, story: s, name: name || p.title, real: name || p.title, title: p.title, sub: '', fact: p.fact, long: p.long || [], questions: p.questions || [], sources: p.sources || [], photo: p.photo || null, icon: p.icon || '', sign: s.icon, say, clip: c }; }   // a place of TukTuk OS that is not in stories.json
    const l = q[lang], own = q.es || q.en || l; return { id, lang, story: s, name: l.name || name || l.title, real: own.name || own.title, title: l.title, sub: [q.by, aged(q.year, lang)].filter(Boolean).join(' · '), fact: l.short.join(' '), long: l.long || [], look: l.look || '', legend: l.legend || '', questions: l.questions || [], sources: q.sources || [], photo: q.photo || (s.place && p && p.photo) || null, icon: (p && p.icon) || '', sign: s.icon, say: c ? c.lines : l.short, spoken: c ? null : l.say || null, clip: c };
  }
  clip(id, lang) { const c = this.clips && this.clips[id] && this.clips[id][lang]; return c || null; }
  // the stories of a group in the order of the file
  group(g) { return this.list.filter((s) => s.group === g); }
  get groups() { const out = []; for (const s of this.list) if (!out.includes(s.group)) out.push(s.group); return out; }
}
