// The races (0.21.0): the ghost codec, challenge links from strangers, the places, the penalty, the prize, the upgrades. node tools/test-race.mjs
import { readFileSync } from 'node:fs';
import { Recorder, encodeGhost, decodeGhost, ghostFromText, ghostAt, STEP, TRACKS } from '../src/game/ghost.js';
import { Race, RaceLine, RACE } from '../src/game/race.js';
import { garage, tuned, CLASSES, cleanName, UP_PRICE } from '../src/vehicle/style.js';
import { ARCADE } from '../src/vehicle/physics.js';
import { Arcade } from '../src/game/arcade.js';
import { validateLevel } from '../src/game/levels.js';
import { loadSpec } from './lib/load-spec.mjs';
import { RoadGraph } from '../src/game/route.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const bots = read('races/bots.json'), city = read('city.json'), spec = await loadSpec(), graph = new RoadGraph(city.tour.graph);

// --- the codec ---
const src = decodeGhost(bots[TRACKS[0]][0].pro);
const g = { track: TRACKS[0], name: 'Юрєц 🛺', style: { body: 3, roof: 2, livery: 4, neon: 1, topper: 5, car: 3, rims: 2 }, ups: { motor: 3, nitro: 1, tyres: 2 }, time: 131.4, pts: src.pts };
const code = encodeGhost(g), d = decodeGhost(code);
check(d && d.name === g.name && d.time === g.time && JSON.stringify(d.style) === JSON.stringify(g.style) && JSON.stringify(d.ups) === JSON.stringify(g.ups), 'name, time, style and upgrades survive the link');
check(Math.max(...d.pts.map((p, i) => Math.hypot(p[0] - src.pts[i][0], p[1] - src.pts[i][1]))) < 0.25, 'the way survives within 25 cm');
const jump = new Recorder(); for (let i = 0; i < 200; i++) jump.add(i * STEP, i < 100 ? 0 : 60, 0, 0); jump.end(60, 0, 0);
check(Math.abs(decodeGhost(encodeGhost({ ...g, pts: jump.pts })).pts.at(-1)[0] - 60) < 0.2, 'a jump back onto the road is caught up');
check(ghostFromText(`Обжени! https://x.y/z/#r=${code} 🙂`)?.time === g.time && ghostFromText(code)?.time === g.time, 'found inside a whole message and as a bare code');
let survived = 0; for (let i = 0; i < 3000; i++) { const a = code.split(''); for (let k = 0; k < 4; k++) a[Math.floor(Math.random() * a.length)] = 'AZaz09-_'[i % 8]; const q = decodeGhost(a.slice(0, i % 3 ? a.length : i % a.length).join('')); if (q) { survived++; if (!TRACKS.includes(q.track) || q.pts.some((p) => !p.every(Number.isFinite)) || q.name.length > 24) check(false, 'a damaged link gave a broken ghost'); } }
check(true, 'damaged links give a clean ghost or nothing', `(${survived} of 3000 readable)`);
check([null, '', 'abc', '<script>', 'A'.repeat(9000)].every((x) => decodeGhost(x) === null), 'rubbish gives null');
check(cleanName(' <b>Лола</b>\u0000 дуже довге імʼя ').length <= 12 && !/[<>]/.test(cleanName('<b>x')), 'names are cut and cleaned');

// --- the race: the player is one of the recordings, driven through the real Arcade gates ---
for (const track of TRACKS) for (let cls = 0; cls < CLASSES.length; cls++) {
  const id = `${track} ${CLASSES[cls].id}`;
  const wrong = validateLevel(read(`races/${track}.json`), { places: city.tour.places }); check(!wrong.length, `${id}: the game accepts the track`, wrong.join('; '));
  const level = read(`races/${track}.json`), of = (k) => decodeGhost(bots[track][cls][k]);
  const drive = (me, rate, rivals, opts) => {
    const run = new Arcade(level, { places: city.tour.places, spec, graph }, { useRoute: false }), line = new RaceLine(of('pro').pts, run.gates), race = new Race(run, line, rivals, opts);
    let pos0 = race.position, back = 0, prev = 0; run.begin(run.start.p[0], run.start.p[1]); let hits = 0;
    for (let k = 0; k < 60 * 500 && !run.done; k++) {
      const p = ghostAt(me.pts, k / 60 * rate), sp = p.v * rate || 8; if (p.done) { const o = (k / 60 * rate - (me.pts.length - 1) * STEP) * 8; p.x -= Math.sin(p.h) * o; p.z -= Math.cos(p.h) * o; }   // over the finish line and on
      const ph = { x: p.x, z: p.z, heading: p.h, vx: -Math.sin(p.h) * sp, vz: -Math.cos(p.h) * sp };
      run.update({ dt: 1 / 60, x: p.x, z: p.z, speed: sp, impact: 0, contact: false, blocked: false, nitroActive: false }); race.update(1 / 60, ph); hits += race.events.filter((e) => e.type === "hit").length;
      if (race.s < prev - 25) back++; prev = race.s;
    }
    return { run, race, line, pos0, back, hits, res: run.done && race.finish() };
  };
  const three = () => ['beginner', 'normal', 'pro'].map((k) => ({ ...of(k), name: k, kind: 'bot' }));
  const fast = drive(of('pro'), 1, three(), { difficulty: 'normal' }), slow = drive(of('beginner'), 0.8, three(), { difficulty: 'hard' }), human = drive(of('beginner'), 0.95, three(), { difficulty: 'easy' });
  check(fast.line.gateS.every((s, i, a) => !i || s > a[i - 1]), `${id}: the gates follow one another along the line`, fast.line.gateS.map(Math.round).join(' '));
  check(fast.pos0 === 4, `${id}: the player starts last on the grid`);
  check(fast.back === 0 && slow.back === 0, `${id}: the progress never jumps back`);
  check(fast.res.place === 1 && fast.res.prize === RACE.prize[0] + fast.res.knocks * RACE.knockPrize, `${id}: a perfect drive wins against "fast"`, fast.res.rows.map((r) => `${r.name || 'me'} ${r.time.toFixed(1)}`).join(', '));
  check(slow.res.place === 4, `${id}: a slow one is last against "crazy"`, slow.res.rows.map((r) => `${r.name || 'me'} ${r.time.toFixed(1)}`).join(', '));
  console.log('     ', `${id}: an average drive against "easy": place ${human.res.place},`, human.res.rows.map((r) => `${r.name || 'me'} ${r.time.toFixed(1)}`).join(', '), `touches ${human.hits}`);
  const f = { ...of('normal'), name: 'Друг', kind: 'friend' }, duel = drive(of('pro'), 1, [f]), lost = drive(of('beginner'), 1, [f]);
  check(duel.res.friend.won && duel.res.prize === RACE.challengePrize && !lost.res.friend.won && lost.res.prize === 0, `${id}: the challenge against a friend`);
  duel.run.result.missed = 2; check(Math.abs(duel.race.finish().time - duel.run.clock - 20) < 1e-6, `${id}: 10 s for a missed gate`);
}
// --- the garage ---
check(tuned(ARCADE, null) === ARCADE, 'no upgrades = the same physics');
const T3 = tuned(ARCADE, { motor: 3, nitro: 3, tyres: 3 }, 2); check(T3.autoGasKmh === 129 && T3.nitroMaxKmh === 250 && T3.nitroDrain > 0, 'full upgrades', `${T3.autoGasKmh} km/h, nitro ${T3.nitroMaxKmh}`);
garage.wallet = UP_PRICE[0]; check(garage.buy('motor') && garage.wallet === 0 && !garage.buy('nitro'), 'an upgrade is bought once and only with money');
garage.wallet = 600; check(garage.buyClass() && garage.cls === 1 && garage.wallet === 100 && !garage.buyClass(), 'a class is bought once and only with money');
for (const cls of [0, 1, 2]) { const q = decodeGhost(encodeGhost({ ...g, cls, pts: decodeGhost(bots[TRACKS[0]][cls].pro).pts })), o = decodeGhost(bots[TRACKS[0]][cls].pro); check(q.cls === cls && Math.max(...q.pts.map((p, i) => Math.hypot(p[0] - o.pts[i][0], p[1] - o.pts[i][1]))) < 0.35, `the class ${cls} travels in the link`); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
