// The called tuk-tuk (src/game/valet.js) in the real city: from random places it comes to the man, on the streets, without jumps and not through houses.
// Usage: node tools/test-valet.mjs
import { readFile } from 'node:fs/promises';
import { Valet, VALET, planWay } from '../src/game/valet.js';
import { driveGraph } from '../src/game/pathfind.js';
import { CollisionWorld, KIND } from '../src/vehicle/collision.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const rand = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const city = JSON.parse(await readFile('data/city.json', 'utf8')), dg = JSON.parse(await readFile('data/drive-graph.json', 'utf8')), drive = driveGraph(city, dg.dropped);
const world = new CollisionWorld(city.meta.rect); for (const b of city.buildings) { world.addPolygon(b.p); for (const h of b.holes || []) world.addPolygon(h); } for (const w of city.walls || []) world.addPolygon(w.p, !!w.closed, KIND.wall); world.addPolygon(city.sea, true, KIND.sea); world.finalize();
const fits = (x, z, h) => [-0.85, 0, 0.85].every((o) => world.penetration(x - Math.sin(h) * o, z - Math.cos(h) * o, 1.0) === 0), sees = (a, x, z) => { const n = Math.ceil(Math.hypot(x - a[0], z - a[1]) / 1.5); for (let i = 1; i < n; i++) if (world.penetration(a[0] + (x - a[0]) * i / n, a[1] + (z - a[1]) * i / n, 0.4) > 0) return false; return true; };
let plans = 0, none = 0, jumps = 0, seen = 0, far = 0, wall = 0, leap = 0, slow = 0, worst = 0, tMax = 0, ms = 0; const times = [];
for (let n = 0; n < 300; n++) {
  const k = Math.floor(rand(n * 3) * drive.nodeCount); if (!drive.out[k].length) continue;
  const man = [drive.x[k] + (rand(n * 5) - 0.5) * (n % 5 ? 8 : 50), drive.z[k] + (rand(n * 7) - 0.5) * (n % 5 ? 8 : 50)]; if (world.penetration(man[0], man[1], 0.4)) continue;
  const j = n % 2 ? Math.floor(rand(n * 11) * drive.nodeCount) : (() => { let b = k; for (let i = 0; i < 6 && drive.out[b].length; i++) { const o = drive.out[b]; b = o[1 + 2 * Math.floor(rand(n * 13 + i) * (o.length / 2))]; } return b; })();
  const tuk = [drive.x[j], drive.z[j]], t0 = performance.now(), way = planWay({ drive, tuk, man, fits, hidden: (x, z) => !sees(man, x, z) }); ms = Math.max(ms, performance.now() - t0);
  if (!way) { none++; continue; } plans++; if (way.jump) { jumps++; if (sees(man, ...way.pts[0]) && Math.hypot(way.pts[0][0] - man[0], way.pts[0][1] - man[1]) < 80) seen++; }
  const [a, b] = [way.pts[0], way.pts[Math.min(4, way.pts.length - 1)]], v = new Valet(way.pts, { x: a[0], z: a[1], heading: way.jump ? Math.atan2(a[0] - b[0], a[1] - b[1]) : rand(n * 17) * 6.283 }, (x, z) => world.resolveCircle(x, z, 0.8)), dt = n % 3 ? 1 / 60 : 1 / 20;
  while (!v.done) { const x = v.x, z = v.z; v.update(dt, { x: man[0], z: man[1] }); if (Math.hypot(v.x - x, v.z - z) > VALET.top * dt + 0.35 && v.t > dt * 1.5) leap++; if (world.penetration(v.x, v.z, 0.75) > 0.1) wall++; }
  const goal = drive.nearestEdge(...man), d = Math.min(Math.hypot(v.x - man[0], v.z - man[1]), Math.hypot(v.x - goal.x, v.z - goal.z)); worst = Math.max(worst, d); if (d > 6) far++; if (v.t > 20) slow++; tMax = Math.max(tMax, v.t); times.push(v.t);
}
times.sort((a, b) => a - b); console.log({ plans, none, jumps, median: +times[times.length >> 1].toFixed(1), tMax: +tMax.toFixed(1), worst: +worst.toFixed(1), planMs: +ms.toFixed(0) });
check(plans > 150, 'a way is found', `${plans} of ${plans + none}`); check(none < plans * 0.1, 'almost always', none); check(seen <= jumps * 0.1, 'a jump starts out of his sight or far off', `${seen} of ${jumps}`);
check(far <= plans * 0.02, 'it stops by him', far); check(leap === 0, 'no leaps', leap); check(wall === 0, 'not through walls', wall); check(slow <= plans * 0.07 && tMax < 28, 'in good time', slow);   // round Plaza Mar 2 the land is open: he has to start further off to stay out of sight
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
