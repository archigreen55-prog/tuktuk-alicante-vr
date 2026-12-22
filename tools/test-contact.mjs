// Contact between tuk-tuks and the nitro button (0.22.0): the held button on an empty tank, the knocks, the tipping, whole races with the game's own
// physics and walls against the bots. node tools/test-contact.mjs
import { readFileSync } from 'node:fs';
import { TukTukPhysics, ARCADE } from '../src/vehicle/physics.js';
import { touching, knock, Tip, CONTACT } from '../src/game/contact.js';
import { Race, RaceLine, RACE } from '../src/game/race.js';
import { CLASSES } from '../src/vehicle/style.js';
import { decodeGhost, TRACKS } from '../src/game/ghost.js';
import { simulate, loadLevelFile } from './sim-arcade.mjs';
import { buildWorld } from './sim-tour.mjs';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };

// --- the nitro button held for a minute: one burst; let go and pressed again: one more ---
const open = { resolveCircle: (x, z) => [x, z], penetration: () => 0 }, p = new TukTukPhysics(open, { x: 0, z: 0, heading: 0 }, null, null, ARCADE);
const inp = { throttle: 1, brake: 0, steer: 0, nitro: true }; for (let i = 0; i < 120 * 60; i++) p.step(1 / 120, inp);
check(p.nitro.uses === 1 && !p.nitro.active, 'the button held for 60 s gives one burst', `${p.nitro.uses}`);
check(p.nitro.charge > 0.9, 'the tank refills while the button is still held'); inp.nitro = false; p.step(1 / 120, inp); inp.nitro = true; p.step(1 / 120, inp);
check(p.nitro.uses === 2 && p.nitro.active, 'a new press starts a new burst');

// --- knocks ---
const B = () => ({ x: 0, z: 0, h: 0, vx: 0, vz: -18, w: 0 }), side = { x: -1.3, z: 0, h: 0, vx: 4, vz: -18, w: 0 }, k = knock(side, B(), touching(side, B()));
check(k.a.vx < 0 && k.b.vx > 0 && Math.abs(k.a.vx + k.b.vx) < 1e-9, 'a knock from the side pushes both apart, nothing is lost');
const pit = { x: -1.3, z: 2.1, h: 0, vx: 4, vz: -20, w: 0 }, q = knock(pit, B(), touching(pit, B())); check(q.b.w > 0.8, 'a knock on the rear corner turns the other one', q.b.w.toFixed(2));
const ram = knock(side, B(), touching(side, B()), { aNitro: true }); check(ram.b.vx > k.b.vx && Math.abs(ram.a.vx) < Math.abs(k.a.vx), 'nitro rams harder');
check(touching({ x: 5, z: 0, h: 0 }, B()) === null, 'no contact at a distance');
const fall = (dv, gain, turn = 0) => { const t = new Tip(gain); t.kick(dv); const seen = []; for (let i = 0; i < 60 * 6; i++) { const e = t.update(1 / 60, turn, 0); if (e) seen.push([e, i / 60]); } return { seen, t }; };
check(fall(2, CONTACT.gain).seen.length === 0 && fall(7, CONTACT.gain).seen.map((e) => e[0]).join() === 'fell,rose', 'a light knock only rocks a bot, a hard one lays it down, then it gets up');
const mine = fall(9, CONTACT.playerGain); check(mine.seen.length === 2 && mine.seen[1][1] < 3.2 && mine.t.phi === 0, 'the player is on the wheels again soon', mine.seen.map((e) => `${e[0]} ${e[1].toFixed(1)} s`).join(', '));
check(fall(7.6, CONTACT.playerGain).seen.length === 2 && fall(7.6, CONTACT.playerGain, -14).seen.length === 0, 'steering into the fall saves the tuk-tuk');

// --- a cut-off: the player sits in front of a bot at half its speed ---
{
  const pts = Array.from({ length: 200 }, (_, i) => [0, -i * 9, 0]), run = { state: 'running', done: false, clock: 0, next: 0, result: { missed: 0 } }, line = new RaceLine(pts.map((q) => [q[0], q[1]]), [{ p: [0, -1791] }]);
  for (const [name, free] of [['a wide street', () => true], ['a narrow street', (x) => Math.abs(x) < 0.8]]) {
    const race = new Race(run, line, [{ pts, time: 100, name: 'b', kind: 'bot' }], { difficulty: 'hard', free }), me = { x: 0, z: -60, vx: 0, vz: -9, heading: 0 }; let cut = 0, hits = 0, slowest = 99;
    for (let i = 0; i < 60 * 20; i++) { me.z += me.vz / 60; run.clock += 1 / 60; race.update(1 / 60, me); if (race.push) { me.x += race.push.x; me.z += race.push.z; } for (const e of race.events) { if (e.type === 'cut') cut++; if (e.type === 'hit') hits++; } if (i > 120) slowest = Math.min(slowest, race.rivals[0].v); }
    const passed = race.rivals[0].z < me.z; check(name === 'a wide street' ? passed : !passed && cut > 0 && slowest < 10, `cut off in ${name}: the bot ${name === 'a wide street' ? 'goes round' : 'has to brake'}`, `cuts ${cut}, hits ${hits}, slowest ${slowest.toFixed(1)} m/s`);
  }
}

// --- whole races: the autopilot is the player; quiet = it only drives, brawler = it lunges at whoever is beside it ---
const { world } = buildWorld(), bots = JSON.parse(readFileSync(new URL('../data/races/bots.json', import.meta.url), 'utf8')), free = (x, z) => world.penetration(x, z, 1) === 0;
for (const id of TRACKS) for (const cls of [0, 2]) {
  await loadLevelFile(`data/races/${id}.json`);
  for (const [driver, difficulty, fight] of [['normal', 'easy', 0], ['normal', 'normal', 1], ['pro', 'hard', 1]]) {
    let race = null, n = { hit: 0, cut: 0, wall: 0, fell: 0, me: 0 }, deep = 0, over = 0, lunge = 0, inWall = 0, frames = 0, broken = false, jump = 0; const last = new Map();
    const r = simulate(id, driver, { cls, onStep: (_, phys, run) => {
      if (!race) race = new Race(run, new RaceLine(decodeGhost(bots[id][cls].pro).pts, run.gates), ['beginner', 'normal', 'pro'].map((d) => ({ ...decodeGhost(bots[id][cls][d]), name: d, kind: 'bot' })), { difficulty, free, fast: CLASSES[cls].cruise / 70 });
      const dt = 1 / 72; race.update(dt, phys); if (race.push) phys.shove(race.push);
      phys.down = race.tip.state === 'down'; frames++;
      for (const e of race.events) { if (e.type === 'fell' && e.me) n.me++; else if (n[e.type] !== undefined) n[e.type]++; }
      lunge -= dt;
      for (const b of race.rivals) {
        const c = touching({ x: phys.x, z: phys.z, h: phys.heading }, b); if (c && b.finished == null && !run.done) { deep = Math.max(deep, c.depth); if (c.depth > 0.35) over++; }
        if (![b.x, b.z, b.h, b.v, b.a].every(Number.isFinite)) broken = true; if (b.finished == null && Math.abs(b.a) > 0.3 && !free(b.x, b.z)) inWall++;
        const L = last.get(b); if (L && b.finished == null) jump = Math.max(jump, Math.hypot(b.x - L[0], b.z - L[1]) / dt); last.set(b, [b.x, b.z]);
        const dx = b.x - phys.x, dz = b.z - phys.z, d = Math.hypot(dx, dz); if (fight && lunge <= 0 && d < 3.2 && !phys.down) { lunge = 2.5; phys.vx += dx / d * 6; phys.vz += dz / d * 6; }
      }
    } });
    const label = `${id} ${CLASSES[cls].id} ${difficulty}${fight ? ' brawler' : ''}`, res = race && r.run.result ? race.finish() : null;
    check(!broken && res && r.r.state === 'finished', `${label}: the race is finished`, res && `place ${res.place}, ${res.rows.map((x) => `${x.name || 'me'} ${x.time.toFixed(0)}`).join(', ')}; ${JSON.stringify(n)}, stuck ${r.stuck}, prize ${res.prize}`);
    check(over / frames < 0.002, `${label}: nobody drives through the player`, `deepest ${deep.toFixed(2)} m, ${over} of ${frames} steps deeper than 0.35`);
    check(inWall / frames < 0.01, `${label}: a bot off its line stays out of the walls`, `${(inWall / frames * 100).toFixed(1)} %, fastest move ${jump.toFixed(0)} m/s`);
  }
}
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
