// The cars of the free ride (src/game/traffic.js): red lights, the road, each other, a tuk-tuk in the way. node tools/test-traffic.mjs
import { readFileSync } from 'node:fs';
import { Traffic, lightState, TRAFFIC } from '../src/game/traffic.js';
const read = (f) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url))), city = read('city.json'), signs = read('signs.json').signs;
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
let seed = 7; const random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const T = new Traffic({ graph: city.tour.graph, signs, count: 16, random }), lights = [...T.stops.values()].flat().filter((s) => s[1] === 'light').length;
check(lights > 120, 'most traffic lights stand on a street the cars use', `${lights} of ${signs.filter((s) => s[0] === 'light').length}`);
const places = [[200, 80], [-51, -712], [165, -23], [-391, 140], [100, -230], [560, 90], [-200, -350], [-600, 200]], dt = 1 / 30; let red = 0, waits = 0, moved = 0, frames = 0, overlap = 0, off = 0, seen = 0, stuck = 0, jump = 0, ms = 0, still = 0;
for (const [x, z] of places) {
  T.cars = []; T.on = true; const me = { x, z, h: 0, vx: 0, vz: 0, solid: false };
  for (let i = 0; i < 30 * 150; i++) {
    const t = i * dt, was = new Map(T.cars.map((c) => [c, { x: c.x, z: c.z, stops: c.stops.map((q) => [q, q.s - c.s - 2]) }])), t0 = performance.now(); T.update(dt, t, me); ms += performance.now() - t0; frames++;
    for (const c of T.cars) {
      seen++; moved += c.v * dt; if (c.why === 'light' && c.v < 0.1) waits++; if (c.v < 0.1) still++; if (c.stuck > 20) stuck++; const w = was.get(c); if (!w) continue;
      jump = Math.max(jump, Math.hypot(c.x - w.x, c.z - w.z)); for (const [q, d] of w.stops) if (q.type === 'light' && d > 0 && q.s - c.s - 2 <= 0 && lightState(q.phase, t) === 'red' && lightState(q.phase, t - 1.2) === 'red') red++;
      const e = T.g.nearestEdge(c.x, c.z, 30); if (!e || e.d > T.g.roadHalf(e.e) - 0.4) off++;
    }
    for (let a = 0; a < T.cars.length; a++) for (let b = a + 1; b < T.cars.length; b++) if (Math.hypot(T.cars[a].x - T.cars[b].x, T.cars[a].z - T.cars[b].z) < 1.6) overlap++;
  }
}
check(red === 0, 'nobody drives through a red light (the last car on amber has 1.2 s)', `${red}, waiting ${(100 * waits / seen).toFixed(1)} % of the time`); check(waits > 0, 'cars do wait at the lights');
check(seen / frames > 9, 'there are cars around everywhere', `${(seen / frames).toFixed(1)} on average`); check(moved / seen / dt > 2.5, 'the traffic moves', `${(3.6 * moved / seen / dt).toFixed(1)} km/h, standing ${(100 * still / seen).toFixed(0)} %`);
check(off / seen < 0.02, 'they stay on the road', `${(100 * off / seen).toFixed(2)} % off`); check(overlap / seen < 0.004, 'they do not drive through each other', `${(100 * overlap / seen).toFixed(2)} %`);
check(jump < 0.9, 'no car jumps', `${jump.toFixed(2)} m in 1/30 s`); check(stuck / seen < 0.03, 'no lasting jams', `${(100 * stuck / seen).toFixed(2)} %`); console.log('     ' + (ms / frames).toFixed(3) + ' ms per frame');
// a tuk-tuk that stands in the way is not hit
{ let hits = 0, stops = 0; for (let n = 0; n < 60; n++) { T.cars = []; const k = T.usable[Math.floor(random() * T.usable.length)], c = T.start(k, 1, 0); if (c.cum[c.cum.length - 1] < 60) continue; const p = T.point(c, 40), me = { x: p[0], z: p[1], h: c.h, vx: 0, vz: 0, solid: true, shove() {} }; T.cars = [c]; T.count = 0; for (let i = 0; i < 30 * 25; i++) { T.update(dt, 0, me); hits += T.hits.length; } if (T.cars[0] && T.cars[0].v < 0.1) stops++; } check(hits === 0 && stops > 20, 'a car stops before a standing tuk-tuk', `${stops} stops, ${hits} knocks`); }
// the player rams a car: he is thrown back, the car stands
{ T.count = 0; const c = T.start(T.usable[0], 1, 1), got = []; T.cars = [c]; const [fx, fz] = [-Math.sin(c.h), -Math.cos(c.h)], me = { x: c.x + fx * 2.6, z: c.z + fz * 2.6, h: c.h + Math.PI, vx: -fx * 12, vz: -fz * 12, solid: true, shove: (p) => got.push(p) }; T.meet(c, me); check(got.length === 1 && got[0].vx * fx + got[0].vz * fz > 5 && c.held > 0 && T.hits.length === 1, 'ramming a car throws the player back'); }
console.log(bad ? 'FAILED ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
