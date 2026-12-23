// The common town: the rules without a server, then (with an address) the running server: npx wrangler dev, node tools/test-town.mjs ws://localhost:8787
import { readFileSync } from 'node:fs';
import { TOWN, TownCore, roundPlan, roundResult, makeNick, cleanNick, nickText } from '../src/game/townRules.js';
import { LocalTown } from '../src/game/localTown.js';
import { RoadGraph } from '../src/game/route.js';
import { TownRoom } from '../src/game/townRoom.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const city = JSON.parse(readFileSync(new URL('../data/city.json', import.meta.url))), P = city.tour.places;
check(TOWN.gifts.places.every((p) => P[p]) && new Set(TOWN.gifts.places).size === TOWN.gifts.places.length, 'the places of the gifts are on the map');
check(TOWN.gifts.n[TOWN.players] <= TOWN.gifts.places.length, 'enough places for the gifts');
for (let i = 0; i < 200; i++) { const n = makeNick(); if (cleanNick(n) !== n) { check(false, 'nick', n); break; } } check(nickText('<b>') === nickText(10) && nickText(99999) === nickText(10), 'a name can only come from the list', nickText(10));
// can one player do the gifts in time, the nearest one first, with streets 1.4 times the straight line at 14 m/s?
{ let won = 0; const N = 40; for (let s = 1; s <= N; s++) { const p = roundPlan('gifts', s * 7919, 1), left = p.jobs.map((j) => P[j.from].p); let at = P.melia.p, m = 0; while (left.length) { left.sort((a, b) => Math.hypot(a[0] - at[0], a[1] - at[1]) - Math.hypot(b[0] - at[0], b[1] - at[1])); const q = left.shift(); m += Math.hypot(q[0] - at[0], q[1] - at[1]) * 1.4; at = q; } if (m / 14 < p.secs) won++; } check(won >= N * 0.6 && won < N, 'one good player usually has time for all gifts', `${won} of ${N}`); }
{ // the rules
  const C = new TownCore(); let now = 1e6; const a = C.add({ known: true }, now), b = C.add({ known: true }, now); check(C.step(now, 5) && C.round.kind === 'ship' && !C.act('take', 0, a.id, now), 'the first mission is announced, not started');
  now += TOWN.lead; check(C.act('take', 0, a.id, now) && !C.act('take', 0, b.id, now) && C.act('take', 1, b.id, now), 'one group for each'); check(!C.act('drop', 0, a.id, now + 1000) && C.act('drop', 0, a.id, now + 6000), 'delivered after a real ride');
  b.off = now; C.step(now + TOWN.grace + 1); check(C.players.length === 1 && C.round.ride[1] === 0, 'a lost player frees the place and the group'); const c = C.add({ known: true }, now); check(c.id !== a.id, 'a new number for a new player');
  now = C.round.at + C.round.secs * 1000 + 5; C.step(now); check(C.round.end && !roundResult(C.round, a.id).won && roundResult(C.round, a.id).own === 1, 'the time is over'); check(!C.act('take', 2, a.id, now), 'nothing counts after the end');
  now += TOWN.rest; C.step(now, 9); check(C.round.kind === 'gifts' && C.round.no === 2, 'the next mission follows by itself'); now += TOWN.lead; check(C.act('take', 0, a.id, now) && !C.act('take', 0, c.id, now) && !C.act('take', 99, c.id, now), 'a gift is taken once');
  for (let i = 1; i < C.round.done.length; i++) C.act('take', i, c.id, now); C.step(now); check(C.round.end && roundResult(C.round, a.id).bonus === TOWN.euro.win && !roundResult(C.round, 77).bonus, 'all found: the bonus for those who helped'); C.remove(a.id); C.remove(c.id); C.step(now); check(!C.round, 'an empty town forgets everything');
}
{ // the town with the computer's drivers: they help, and one player with them sees missions end well and badly
  let clock = 5e6; class Sim extends LocalTown { get now() { return clock; } } const graph = new RoadGraph(city.tour.graph), at = (id) => P[id].p, spots = P.melia.back.map(([x, z, heading]) => ({ x, z, heading }));
  const room = new Sim(() => ({ nick: 110, style: {}, ups: {} }), () => {}, { route: (a, b) => (graph.routeVia([a, b]) || { pts: null }).pts, where: at, bots: [{ style: {} }, { style: {} }, { style: {} }] }), ends = []; let no = 0;
  while (clock < 5e6 + 45 * 60e3) { clock += 100; room.tick(0.1, { x: 0, z: 0 }, spots); const r = room.core.round; if (r.end && r.no !== no) { no = r.no; ends.push(`${r.kind} ${r.done.filter(Boolean).length}/${r.done.length} by ${new Set(r.done.filter(Boolean)).size} in ${Math.round((r.end - r.at) / 1000)}s`); } }
  check(ends.length >= 6 && ends.every((e) => +/ (\d+)\//.exec(e)[1] >= 3), 'the bots work in every mission', ends.join('; '));
}
const url = process.argv[2];
if (url) {
  const Native = globalThis.WebSocket; globalThis.WebSocket = class extends Native { constructor(u) { super(u, { headers: { origin: 'http://localhost' } }); } };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms)), wait = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await pause(20); } return false; };
  const mk = (nick, no = 1) => { const p = { said: [] }; p.room = new TownRoom(url, () => ({ nick, style: { body: 1 }, ups: {} }), (w, d) => { if (w === 'emo') p.said.push(d); if (w === 'end') p.ended = d; }); p.room.join(no); return p; };
  const all = Array.from({ length: TOWN.players }, (_, i) => mk(110 + i)); check(await wait(() => all.every((p) => p.room.view && p.room.view.players.length === TOWN.players)), `${TOWN.players} players in one town`);
  const late = mk('<script>'); check(await wait(() => late.room.view && late.room.view.players.length === 1) && late.room.no === 2, 'the next one gets the second town'); check(late.room.view.players[0].nick === 10, 'a written name does not get through'); late.room.leave();
  const [a, b] = all; a.room.sendT = 0; a.room.was = undefined; a.room.send(0.1, { x: 5, z: 6, h: 1, vx: 0, vz: 0, w: 0, phi: 0, s: 12.5, foot: true, fly: true }, true); check(await wait(() => b.room.remote(a.room.you)) && b.room.remote(a.room.you).up === 12.5 && b.room.remote(a.room.you).fly && !a.room.remote(a.room.you), 'a flying man is seen by the others');
  a.room.say({ t: 'say', i: 1 }); a.room.say({ t: 'say', i: 2 }); a.room.say({ t: 'say', i: 'x' }); await pause(400); check(b.said.length === 1 && b.said[0].i === 1 && b.said[0].from === a.room.you, 'phrases from the list only, not too often');
  await wait(() => a.room.now > a.room.view.round.at + 100, 9000); a.room.say({ t: 'take', i: 0 }); check(await wait(() => b.room.view.round.ride[0] === a.room.you), 'a group got in: everybody knows');
  const you = a.room.you; a.room.ws.close(); await wait(() => !a.room.open); check(await wait(() => a.room.open && a.room.view.players.find((p) => p.id === you && !p.off)) && a.room.you === you && a.room.view.round.ride[0] === you, 'a lost connection comes back with the group');
  a.room.leave(); check(await wait(() => b.room.view.players.length === TOWN.players - 1 && !b.room.view.round.ride[0]), 'who leaves frees the group', JSON.stringify([b.room.view.players.length, b.room.view.round.ride, b.room.open, b.ended])); for (const p of all) p.room.leave();
}
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
