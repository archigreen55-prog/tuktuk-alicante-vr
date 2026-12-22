// The things on the road and the faster classes (0.25.0): where they stand, how they are taken at speed, what they do to the nitro, the help in the
// corners. node tools/test-pickups.mjs
import { readFileSync } from 'node:fs';
import { Pickups, PICK, feed } from '../src/game/pickups.js';
import { RaceLine } from '../src/game/race.js';
import { decodeGhost, TRACKS } from '../src/game/ghost.js';
import { TukTukPhysics, ARCADE } from '../src/vehicle/physics.js';
import { tuned, CLASSES } from '../src/vehicle/style.js';
import { simulate, loadLevelFile } from './sim-arcade.mjs';
import { buildWorld } from './sim-tour.mjs';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const { world } = buildWorld(), free = (x, z) => world.penetration(x, z, 1) === 0, bots = JSON.parse(readFileSync('data/races/bots.json', 'utf8'));

// --- the nitro: longer, a super turbo for nothing, never past 250 ---
const open = { resolveCircle: (x, z) => [x, z], penetration: () => 0 }, car = (cls, ups) => new TukTukPhysics(open, { x: 0, z: 0, heading: 0 }, null, null, tuned(ARCADE, ups, cls));
for (const [cls, top] of [[0, 120], [1, 180], [2, 235]]) {
  const p = car(cls), i = { throttle: 1, brake: 0, steer: 0, nitro: false, cruiseKmh: CLASSES[cls].cruise }; for (let k = 0; k < 72 * 10; k++) p.step(1 / 72, i); const cruise = p.forwardSpeed * 3.6; i.nitro = true; let burn = 0, max = 0, reach = null;
  for (let k = 0; k < 72 * 20; k++) { p.step(1 / 72, i); if (p.nitro.active) burn += 1 / 72; max = Math.max(max, p.forwardSpeed * 3.6); if (reach === null && p.forwardSpeed * 3.6 > top - 1) reach = k / 72; }
  check(cruise >= 60 && Math.abs(max - top) < 1 && burn > 8.5 && reach < 3.5, `${CLASSES[cls].id}: ${cruise.toFixed(0)} km/h, on nitro ${max.toFixed(0)}`, `a full tank lasts ${burn.toFixed(1)} s, the top after ${reach.toFixed(1)} s`);
}
{ const p = car(2, { motor: 3, nitro: 3, tyres: 3 }), i = { throttle: 1, brake: 0, steer: 0, nitro: false }; p.nitro.charge = 0.3; feed(p.nitro, 'super'); let max = 0; for (let k = 0; k < 72 * 3.9; k++) { p.step(1 / 72, i); max = Math.max(max, p.forwardSpeed * 3.6); } check(p.nitro.charge === 0.3 && p.nitro.active && max > 200 && max < 250.5, 'the super turbo burns by itself, for nothing', `${max.toFixed(0)} km/h`); feed(p.nitro, 'nitro'); check(Math.abs(p.nitro.charge - 0.8) < 1e-9, 'a bottle gives half a tank'); }

// --- where they stand, and the pro driver passing them ---
for (const id of TRACKS) {
  await loadLevelFile(`data/races/${id}.json`);
  for (const cls of [0, 2]) {
    const line = decodeGhost(bots[id][cls].pro).pts, P = new Pickups([line], { free, guard: 'shield' }), n = {}; for (const it of P.items) n[it.k] = (n[it.k] || 0) + 1;
    check(P.items.every((it) => free(it.x, it.z)) && ['coin', 'nitro', 'super', 'magnet', 'shield'].every((k) => n[k] > 0), `${id} ${CLASSES[cls].id}: everything is on the road`, JSON.stringify(n));
    let L = null, s = 0, got = 0; simulate(id, 'pro', { cls, onStep: (_, phys, run) => { L ||= new RaceLine(line, run.gates); s = L.follow(phys.x, phys.z, s); got += P.update(1 / 72, phys, s).length; } });
    check(got > P.items.length * 0.15 && got < P.items.length * 0.85, `${id} ${CLASSES[cls].id}: a driver who does not even look takes some, not all`, `${got} of ${P.items.length}`);
  }
  // the help in the corners: a player who only steers gets round without crashing
  for (const cls of [0, 1, 2]) {
    let L = null; const line = decodeGhost(bots[id][cls].pro).pts, help = { pts: null }; let hard = 0;
    const probe = new RaceLine(line, []); Object.assign(help, { pts: probe.pts, cum: probe.cum, follow: (x, z, p) => probe.follow(x, z, p) });
    const r = simulate(id, 'beginner', { cls, help, onStep: (_, phys) => { L = phys; } });
    check(r.r.state === 'finished' && !r.r.missed && r.stuck === 0 && r.run.hits <= 8, `${id} ${CLASSES[cls].id}: steering alone is enough with the help`, `${r.run.clock.toFixed(0)} s, ${r.run.hits} touches, average ${r.avgV.toFixed(0)} km/h`);
  }
}
// --- taken at speed, once, also with few frames a second; the magnet ---
for (const fps of [15, 60]) {
  const way = [[0, 0], [0, -2000]], P = new Pickups([way], { free: () => true }); let n = {}, z = 0; for (let k = 0; z > -2000; k++) { z = -k / fps * 69.4; for (const it of P.update(1 / fps, { x: 1.9, z }, -z)) n[it.k] = (n[it.k] || 0) + 1; }
  check(P.items.filter((i) => i.taken).length === P.count && P.count > P.items.length * 0.35, `250 km/h at ${fps} frames a second: nothing is jumped over`, `${P.count} of ${P.items.length} ${JSON.stringify(n)}`);
}
{ const P = new Pickups([[[0, 0], [0, -2000]]], { free: () => true }); P.update(0, { x: 5, z: 0 }, 0); for (let k = 1; k <= 60 * 40; k++) { P.magnet = 9; P.update(1 / 60, { x: 5, z: -k / 60 * 50 }, k / 60 * 50); } check(P.count === P.items.length, 'the magnet takes everything from 5 m away', `${P.count} of ${P.items.length}`); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
