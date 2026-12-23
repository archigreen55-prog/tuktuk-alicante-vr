// The footpath to the Castillo de Santa Bárbara (src/city/real/castlePath.js): a man walks it from the old town to the top on his own feet, up and down;
// the roads, the race to the castle and its line stay as they were.
// Usage: node tools/test-castle-walk.mjs
import { readFile } from 'node:fs/promises';
import { FootWorld, Walker } from '../src/game/walker.js';
import { Terrain } from '../src/city/terrain.js';
import { prepareCastle, EDGE } from '../src/city/real/castlePath.js';

let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const json = async (f) => JSON.parse(await readFile(f, 'utf8')), city = await json('data/city.json'), raw = await readFile(city.meta.terrain.file);
const load = () => Terrain.fromBin(city.meta.terrain, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), before = load(), terrain = load(), walls0 = city.walls.length;
const { C } = prepareCastle(terrain, city), H = (x, z) => terrain.height(x, z), R = city.meta.rect, W = new FootWorld({ city, groundY: H, bounds: { minX: R.minX + 5, maxX: R.maxX - 5, minZ: R.minZ + 5, maxZ: R.maxZ - 5 } });
const path = (id) => C.paths.find((p) => p.id === id), line = (...ids) => ids.flatMap((id) => (id[0] === '-' ? [...path(id.slice(1)).list].reverse() : path(id).list)).map((q) => [q.x, q.z]);

function walk(name, pts, dt, boost) {
  const w = new Walker(W); w.place(...pts[0], 0); let t = 0, jump = 0, off = 0, last = w.y, stuck = null;
  for (let i = 1; i < pts.length && !stuck; i++) { let n = 0; while (Math.hypot(pts[i][0] - w.x, pts[i][1] - w.z) > 0.9) { const dx = pts[i][0] - w.x, dz = pts[i][1] - w.z, l = Math.hypot(dx, dz); w.update(dt, { x: dx / l, y: -dz / l, yaw: 0, up: false, down: false, boost }); t += dt; jump = Math.max(jump, Math.abs(w.y - last)); last = w.y; if (!C.on(w.x, w.z, EDGE + 0.6)) off += w.x < 568 && w.z < -300 && w.y > 163 ? 0 : 1; if ((n += dt) > 6) { stuck = [i, w.x.toFixed(1), w.z.toFixed(1), w.y.toFixed(1)]; break; } } }
  check(!stuck, `${name}, ${Math.round(1 / dt)} frames a second${boost ? ', running' : ''}`, stuck ? 'stuck at ' + stuck : `${Math.round(t)} s, ends at ${w.y.toFixed(1)} m`); check(jump < 0.75, '  no leaps on the way', jump.toFixed(2)); check(off === 0, '  never off the path', off);
}
const up = line('alto', 'castle', 'upper', 'steps', 'albacar'), top = [...line('gate', 'stairs', 'macho'), [562, -311], [556, -306], [548, -335]];   // the last three: across the terrace
for (const [dt, b] of [[1 / 60, false], [1 / 60, true], [1 / 25, true]]) { walk('from Sant Pere through the gate to the castle road', up, dt, b); walk('and back down', [...up].reverse(), dt, b); walk('from the car gate to the top of the castle', top, dt, b); walk('and back down', [...top].reverse(), dt, b); }
walk('the lower promenade', line('bajo'), 1 / 60, true); walk('to the viewpoint', line('-mirador'), 1 / 60, true);
check(H(566, -315.6) > 160, 'the end is the top of the castle', H(566, -315.6).toFixed(1));

// what drives: the ground under every road is untouched, no new wall stands on a road or on the line of a race driver
let moved = 0, far = 0; const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]), roads = [];
for (const r of city.roads) { if (r.k === 'pedestrian') continue; const p = pairs(r.p); for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; roads.push([a, b, r.w / 2]); for (let s = 0; s <= l; s += 1) for (const o of [-1, 0, 1]) { const x = a[0] + (b[0] - a[0]) * s / l - (b[1] - a[1]) / l * o * r.w / 2, z = a[1] + (b[1] - a[1]) * s / l + (b[0] - a[0]) / l * o * r.w / 2, d = Math.abs(H(x, z) - before.height(x, z)); if (d > 0.02) moved++; far = Math.max(far, d); } } }
check(moved === 0, 'the ground of the roads is as it was', `${moved} places, ${far.toFixed(2)} m`);
const dist = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
const solids = city.walls.filter((w) => w.solid).map((w) => pairs(w.p)); let near = 1e9; for (const [a, b, h] of roads) for (const s of solids) for (const q of [...s, [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2]]) near = Math.min(near, dist(...q, a, b) - h);
check(near > 0.3, 'no parapet stands on a road', near.toFixed(2)); console.log(`     walls ${walls0} -> ${city.walls.length}`);
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
