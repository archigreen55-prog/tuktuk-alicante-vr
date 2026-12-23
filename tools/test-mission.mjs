// The common mission (0.33.0): the plan, who carries whom, the result, a whole mission with the computer's partner. node tools/test-mission.mjs
import { readFileSync } from 'node:fs';
import { MISSION, missionPlan, MissionState, missionResult, pickJob } from '../src/game/mission.js';
import { LocalRoom } from '../src/game/localRoom.js';
import { RoadGraph } from '../src/game/route.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const tour = JSON.parse(readFileSync(new URL('../data/city.json', import.meta.url), 'utf8')).tour, graph = new RoadGraph(tour.graph), at = (id) => tour.places[id].p;
const metres = (a, b) => Math.round(graph.routeVia([at(a), at(b)]).len);

const off = MISSION.places.map(([id, out, back]) => [id, metres(MISSION.port, id) - out, metres(id, MISSION.port) - back]).filter(([, a, b]) => Math.abs(a) > 60 || Math.abs(b) > 60);
check(!off.length, 'the distances of the table are those of the roads', JSON.stringify(off));
for (const n of [1, 2, 3, 4]) { const ps = Array.from({ length: 200 }, (_, i) => missionPlan(i * 7919, n)), s = ps.map((p) => p.secs); check(ps.every((p) => p.jobs.length === MISSION.jobs[n] && p.jobs.filter((j) => j.out).length * 2 === p.jobs.length), `${n} players: ${MISSION.jobs[n]} groups, half of them each way`, `${Math.min(...s)}–${Math.max(...s)} s`); }
check(JSON.stringify(missionPlan(5, 3)) === JSON.stringify(missionPlan(5, 3)) && JSON.stringify(missionPlan(5, 3)) !== JSON.stringify(missionPlan(6, 3)), 'the seed decides the mission');

const m = new MissionState(1, 2);
check(m.take(0, 1, 0) && !m.take(0, 2, 0) && !m.take(1, 1, 0) && m.take(1, 2, 0), 'one group for one tuk-tuk, the first one gets it');
check(!m.drop(0, 2, 9e3) && !m.drop(0, 1, 1e3) && m.drop(0, 1, 9e3) && !m.take(0, 1, 9e3), 'only the carrier delivers, not at once, and once');
check(m.free(2) && m.take(1, 1, 9e3), 'the group of a player who left waits again'); check(new MissionState(1, 2, JSON.parse(JSON.stringify(m.save()))).left === m.left, 'the state survives the storage');
const all = [1, 2, 1, 2]; check(missionResult(all, 100, 30).stars === 3 && missionResult(all, 100, 15).stars === 2 && missionResult(all, 100, 1).stars === 1 && missionResult([1, 0, 1, 2], 100, 0).stars === 0 && missionResult([1, 0, 1, 2], 100, 0).euro === 3 * MISSION.euro, 'stars for the time left, money for every group');
{ const s = new MissionState(3, 2), p = at(MISSION.port), i = pickJob(s, at, { x: p[0], z: p[1] }, []); check(s.jobs[i].from === MISSION.port, 'the nearest group first'); }

// the partner and a "player" who drives as fast as the partner: the clock has to be enough, but not for idling
const real = Date.now, dice = crypto.getRandomValues; let clock = 1e6, seed = 1; Date.now = () => clock; crypto.getRandomValues = (a) => a.fill(seed = seed * 16807 % 2147483647);   // the same missions every time: the result moves only with the roads and the rules
const run = (player) => {
  const room = new LocalRoom(() => ({ name: 'me', style: {} }), () => {}, { route: (a, b) => (graph.routeVia([a, b]) || { pts: null }).pts, where: at, bot: { name: 'bot', style: {} } }); room.say({ t: 'go' });
  const me = { x: at(MISSION.port)[0], z: at(MISSION.port)[1], wait: 0, job: -1 }, start = { x: me.x, z: me.z, heading: 0 };
  while (room.view.state === 'race') {
    clock += 50; room.tick(0.05, me, start); if (!player || room.left > 0 || room.view.state !== 'race') continue;
    if ((me.wait -= 0.05) > 0) continue; const ride = room.m.carries(1);
    if (me.job >= 0) { if (ride >= 0) room.say({ t: 'drop', i: ride }); else room.say({ t: 'take', i: me.job }); me.job = -1; continue; }
    const i = ride >= 0 ? ride : pickJob(room.m, at, me, []); if (i < 0) continue; const j = room.m.jobs[i], to = at(ride >= 0 ? j.to : j.from), r = graph.routeVia([[me.x, me.z], to]); me.job = i; me.wait = (r ? r.len : 0) / player + 4; me.x = to[0]; me.z = to[1];
  }
  return room.view.last;
};
const N = 60, good = Array.from({ length: N }, () => run(14)), alone = Array.from({ length: 12 }, () => run(0)), won = good.filter((r) => r.done.every(Boolean)), left = won.map((r) => Math.round(r.left)).sort((a, b) => a - b); Date.now = real; crypto.getRandomValues = dice;
check(won.length >= N * 0.9, 'a good player and the partner make it', `${won.length} of ${N}, left ${left[0]} to ${left.at(-1)} s, mostly ${left[left.length >> 1]}, of ${good[0].secs}`);
check(alone.every((r) => !r.done.every(Boolean) && r.done.some(Boolean)), 'the partner alone does some of the work, not all of it', alone.map((r) => r.done.filter(Boolean).length).join(' '));
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
