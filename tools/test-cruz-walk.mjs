// The stairs of the Barrio de Santa Cruz (src/city/real/cruzWays.js) and the walks of data/walks.json: a man climbs them all on his own feet, up and down, no
// step throws him, the high wall of the square holds him, and what drives keeps the ground it had.
// Usage: node tools/test-cruz-walk.mjs
import { readFile } from 'node:fs/promises';
import { FootWorld, Walker } from '../src/game/walker.js';
import { Terrain } from '../src/city/terrain.js';
import { clearLanes, inRing, levelCruz, SQUARE } from '../src/city/real/cruzWays.js';
import { Way } from '../src/game/way.js';
import { WalkCam } from '../src/game/walkCam.js';

let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const json = async (f) => JSON.parse(await readFile(f, 'utf8')), city = await json('data/city.json'), raw = await readFile(city.meta.terrain.file), { walks } = await json('data/walks.json'), map = (await json('data/stories-map.json')).stories;
const load = () => Terrain.fromBin(city.meta.terrain, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), before = load(), terrain = load();
clearLanes(city); const C = levelCruz(terrain, city), H = (x, z) => terrain.height(x, z), R = city.meta.rect, W = new FootWorld({ city, groundY: H, bounds: { minX: R.minX + 5, maxX: R.maxX - 5, minZ: R.minZ + 5, maxZ: R.maxZ - 5 } });

// from point to point like somebody who follows the marks; leap: the most he rises or falls in one frame; the eye behind him: inside a house, under the ground or behind a parapet (bad), above the lane (high), close to his back (tight)
function walk(pts, dt = 1 / 60, boost = true) {
  const w = new Walker(W), cam = new WalkCam(); w.place(...pts[0], Math.atan2(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1])); cam.reset(w.heading); let t = 0, leap = 0, last = w.y, flew = false; const eye = { n: 0, bad: 0, high: 0, tight: 0, where: null };
  for (let i = 1; i < pts.length; i++) for (let n = 0; Math.hypot(pts[i][0] - w.x, pts[i][1] - w.z) > 0.8; n += dt) {
    if (n > 25) return { stuck: [i, w.x.toFixed(1), w.z.toFixed(1), w.y.toFixed(1)] }; const dx = pts[i][0] - w.x, dz = pts[i][1] - w.z, l = Math.hypot(dx, dz);
    w.update(dt, { x: dx / l, y: -dz / l, yaw: 0, up: false, down: false, boost }); t += dt; leap = Math.max(leap, Math.abs(w.y - last)); last = w.y; if (w.mode !== 'walk') flew = true;
    const c = cam.update(dt, w, W); eye.n++; if (cam.d < 1.2) eye.tight++; else { const hy = cam.y + 1.45; if (W.solid(c.px, c.pz, c.py) || W.sight(w.x, w.z, hy, c.px, c.pz, c.py) < 1) { eye.bad++; eye.where ||= [w.x.toFixed(1), w.z.toFixed(1)]; } eye.high = Math.max(eye.high, c.py - H(c.px, c.pz)); }
  }
  return { t, leap, y: w.y, flew, eye };
}
const go = (name, pts) => { for (const [dt, boost] of [[1 / 60, false], [1 / 60, true], [1 / 25, true]]) for (const [way, p] of [['', pts], [', back', [...pts].reverse()]]) { const r = walk(p, dt, boost); check(!r.stuck && r.leap < 0.75 && !r.flew, `${name}${way}, ${Math.round(1 / dt)} frames a second${boost ? ', running' : ''}`, r.stuck ? 'stuck at ' + r.stuck : `${Math.round(r.t)} s, to ${r.y.toFixed(1)} m, leap ${r.leap.toFixed(2)}`); if (!r.stuck && dt < 0.02 && !boost) { const e = r.eye; check(!e.bad && e.high < 3.4 && e.tight < e.n * 0.2, '     the eye stays in the lane', `${e.bad} bad${e.where ? ' at ' + e.where : ''}, up to ${e.high.toFixed(1)} m above the paving, close to his back ${Math.round(e.tight / e.n * 100)} %`); } } };

for (const f of C.list) { const p = []; for (let s = 0.2; s < f.L; s += 1.5) { const q = f.at(s), a = f.width(s, 0), b = f.width(s, 1), o = ((b.wall ? b.d : 2.4) - (a.wall ? a.d : 2.4)) / 2; p.push([q.x + q.nx * o, q.z + q.nz * o]); } go(`stairs ${f.n}, ${f.steps.length} steps`, p); }
for (const k of walks) {
  const up = new Way(k.up), top = k.end; go(`${k.id}: up, ${Math.round(up.L)} m`, k.up); go(`${k.id}: down, ${Math.round(new Way(k.down).L)} m`, k.down); for (const s of k.starts) if (s.p) { go(`${k.id}: from the far start, ${Math.round(new Way(s.p).L)} m`, s.p); check(Math.hypot(s.p.at(-1)[0] - k.up[0][0], s.p.at(-1)[1] - k.up[0][1]) < 0.1, '  it ends where the climb begins'); }
  check(k.up.at(-1).join() === top.join() && k.down[0].join() === top.join() && k.down.at(-1).join() === k.up[0].join(), `${k.id}: both ways join the end and the foot`); check(!!map[k.story], `${k.id}: its story is on the map`, k.story);
  for (const s of k.starts) check(Math.hypot(s.at[0] - (s.p || k.up)[0][0], s.at[1] - (s.p || k.up)[0][1]) < s.r, `${k.id}: the first mark is near the start`, s.at.join());
}

// the parapet of the square: nobody comes in from the lane 7 m lower, and nobody falls down there
const r = SQUARE.ring, mid = (i, out) => { const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = [c[0] + n[0] * out, c[1] + n[1] * out]; return inRing(r, ...q) === out < 0 ? q : [c[0] - n[0] * out, c[1] - n[1] * out]; };
for (let i = 1; i < r.length; i++) for (const [name, a, b] of [['from below', mid(i, 1.6), mid(i, -2)], ['from the square', mid(i, -1.6), mid(i, 2)]]) { const w = new Walker(W); w.place(...a, 0); for (let k = 0; k < 240; k++) { const dx = b[0] - w.x, dz = b[1] - w.z, l = Math.hypot(dx, dz) || 1; w.update(1 / 60, { x: dx / l, y: -dz / l, yaw: 0, up: false, down: false, boost: true }); } check(inRing(r, w.x, w.z) === inRing(r, ...a), `the wall ${i} of the square holds, ${name}`, `${w.x.toFixed(1)}, ${w.z.toFixed(1)}`); }

// what drives: the ground of every street is as it was
const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]); let moved = 0, far = 0;
for (const q of city.roads) { if (q.k === 'pedestrian') continue; const p = pairs(q.p); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let s = 0; s <= l; s += 1) for (const o of [-1, 0, 1]) { const x = a[0] + (b[0] - a[0]) * s / l - (b[1] - a[1]) / l * o * q.w / 2, z = a[1] + (b[1] - a[1]) * s / l + (b[0] - a[0]) / l * o * q.w / 2, d = Math.abs(H(x, z) - before.height(x, z)); if (d > 0.02) moved++; far = Math.max(far, d); } } }
check(moved === 0, 'the ground of the streets is as it was', `${moved} places, ${far.toFixed(2)} m`);
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
