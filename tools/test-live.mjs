// The live-race room against a running server: npx wrangler dev, then node tools/test-live.mjs [ws://localhost:8787]
import { LiveRoom } from '../src/game/live.js';
import { LIVE, cleanCode, packState, unpackState } from '../src/game/liveCode.js';
import { missionPlan } from '../src/game/mission.js';
import { TRACKS } from '../src/game/ghost.js';
const URL_ = process.argv[2] || 'ws://localhost:8787', Native = globalThis.WebSocket;
globalThis.WebSocket = class extends Native { constructor(u) { super(u, { headers: { origin: 'http://localhost' } }); } };
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const wait = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await new Promise((r) => setTimeout(r, 20)); } return false; };
const mk = (name) => { const p = { hits: [], ended: undefined }; p.room = new LiveRoom(URL_, () => ({ name, style: { body: 99, roof: 2 }, ups: {} }), (w, d) => { if (w === 'hit') p.hits.push(d); if (w === 'emo') p.emo = d; if (w === 'end') p.ended = d; }); return p; };

const st = { x: -512.25, z: 830.5, h: 7, vx: -33.3, vz: 12, w: -2.5, phi: 1.45, s: 3490.4, nitro: true, down: false, done: true }, u = unpackState(packState(st));
check(Math.abs(u.x - st.x) < 0.01 && Math.abs(u.h - (7 - 2 * Math.PI)) < 0.001 && Math.abs(u.vx + 33.3) < 0.01 && Math.abs(u.s - 3490.4) < 0.1 && u.nitro && !u.down && u.done, 'a state survives the bytes');
check(cleanCode(' ab-c2 ') === 'ABC2' && cleanCode('Go! https://x.y/z/#k=QWER 1') === 'QWER' && cleanCode('AB0O') === null && cleanCode('ABCDE') === null, 'codes are read from messages');

const a = mk('<b>Юрєц'), b = mk('Лола'), n = mk('?'); n.room.join('ZZZZ'); check(await wait(() => n.ended !== undefined) && n.ended === 'none', 'an unknown code is refused');
a.room.create(); await wait(() => a.room.view); const code = a.room.code; b.room.join(code);
check(await wait(() => a.room.view.players.length === 2 && a.room.view.players[1].name === 'Лола'), 'two players in the room', code);
check(!/[<>]/.test(a.room.view.players[0].name) && a.room.view.players[0].style.body === 0, 'names and styles are cleaned by the room', a.room.view.players[0].name);
check(a.room.isHost && !b.room.isHost, 'the one who made it is the host');
b.room.say({ t: 'track', id: TRACKS[1] }); b.room.say({ t: 'go' }); a.room.say({ t: 'track', id: TRACKS[1] }); await wait(() => b.room.view.track === TRACKS[1]); check(b.room.view.state === 'lobby', 'only the host starts');
const c = mk('c'), d = mk('d'), e = mk('e'); c.room.join(code); await wait(() => c.room.view); d.room.join(code); await wait(() => d.room.view); e.room.join(code); check(await wait(() => e.ended === 'full'), 'a fifth player is refused'); d.room.leave(); c.room.leave(); check(await wait(() => a.room.view.players.length === 2), 'leaving frees the place');
a.room.say({ t: 'go' }); check(await wait(() => b.room.view.state === 'race'), 'the start reaches everybody'); await wait(() => Number.isFinite(b.room.rtt)); check(Math.abs(a.room.left - b.room.left) < 0.05 && a.room.left > 4, 'both count down to the same moment', `${a.room.left.toFixed(2)} / ${b.room.left.toFixed(2)} s`);
a.room.send(1, { ...st, done: false }); check(await wait(() => b.room.states.get(a.room.you)) && b.room.states.size === 1 && a.room.states.size === 0, 'a state goes to the others only');
b.room.say({ t: 'hit', to: a.room.you, vx: 900, vz: 1, w: 0 }); check(await wait(() => a.hits.length) && a.hits[0].vx === 20 && a.hits[0].from === b.room.you, 'a knock is delivered, its size bounded');
b.room.ws.close(); check(await wait(() => a.room.view.players[1].off) && await wait(() => !a.room.view.players[1].off), 'a lost connection comes back to the same place');
await wait(() => a.room.left < -3.2, 12000); a.room.say({ t: 'fin', time: 1, missed: 0 }); check(await wait(() => b.room.view.players[0].time != null) && b.room.view.players[0].time > 0.1 - 0 && b.room.view.state === 'race', 'a finish is shown, the race goes on', String(b.room.view.players[0].time));
b.room.say({ t: 'fin', time: 100.5, missed: 1 }); check(await wait(() => a.room.view.state === 'lobby') && a.room.view.players[1].time === 100.5, 'all in: back to the lobby with the results');
a.room.say({ t: 'go' }); await wait(() => b.room.view.state === 'race'); a.room.leave(); check(await wait(() => b.room.isHost), 'the host left: the next one is the host'); b.room.leave();
await new Promise((r) => setTimeout(r, 300)); const f = mk('f'); f.room.join(code); check(await wait(() => f.ended === 'none'), 'an empty room is gone');
// the common mission (0.33.0): ready, a wave, who carries whom, a player who leaves, the end
{
  const x = mk('x'), y = mk('y'); x.room.create(); await wait(() => x.room.view); y.room.join(x.room.code); await wait(() => x.room.view.players.length === 2);
  y.room.say({ t: 'mode', mode: 'mission' }); y.room.say({ t: 'ready', on: true }); check(await wait(() => x.room.view.players[1].ready) && x.room.view.mode === 'race', 'a guest says "ready" but does not choose the game');
  y.room.say({ t: 'emo', i: 2 }); check(await wait(() => x.emo) && x.emo.i === 2 && x.emo.from === y.room.you, 'a wave reaches the room');
  x.room.say({ t: 'mode', mode: 'mission' }); await wait(() => y.room.view.mode === 'mission'); x.room.say({ t: 'go' }); check(await wait(() => y.room.view.state === 'race' && y.room.view.mission) && y.room.view.mission.done.length === missionPlan(y.room.view.mission.seed, 2).jobs.length, 'the mission starts for both with the same plan');
  x.room.say({ t: 'take', i: 0 }); await new Promise((r) => setTimeout(r, 200)); check(!x.room.view.mission.ride[0], 'nobody gets in before the start'); await wait(() => x.room.left < 0, 12000);
  x.room.say({ t: 'take', i: 0 }); await wait(() => y.room.view.mission.ride[0]); y.room.say({ t: 'take', i: 0 }); y.room.say({ t: 'take', i: 1 }); check(await wait(() => x.room.view.mission.ride[1] === y.room.you) && x.room.view.mission.ride[0] === x.room.you, 'one group for each');
  x.room.say({ t: 'drop', i: 0 }); await new Promise((r) => setTimeout(r, 4300)); check(!x.room.view.mission.done[0], 'not delivered at once'); x.room.say({ t: 'drop', i: 0 }); check(await wait(() => y.room.view.mission.done[0] === x.room.you), 'delivered: both know');
  y.room.leave(); check(await wait(() => !x.room.view.mission.ride[1]), 'the group of the one who left waits again');
  for (let i = 1; i < x.room.view.mission.done.length; i++) { x.room.say({ t: 'take', i }); await new Promise((r) => setTimeout(r, 4200)); x.room.say({ t: 'drop', i }); await new Promise((r) => setTimeout(r, 200)); }
  check(await wait(() => x.room.view.state === 'lobby') && x.room.view.last.done.every(Boolean) && x.room.view.last.left > 60, 'everybody delivered: back to the lobby with the result', JSON.stringify(x.room.view.last)); x.room.leave();
}
const g = mk('g'); g.room.create(); await wait(() => g.room.view); let closed = 0; g.room.ws.addEventListener('close', (ev) => { closed = ev.code; }); for (let i = 0; i < 130; i++) g.room.ping(); /* more than twice the limit of 60 a second: the turn of a second may split them */ check(await wait(() => closed === 4003), 'a flood is cut off'); g.room.leave();
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
