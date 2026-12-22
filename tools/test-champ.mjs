// The championship: points, medals, and the common table against a running server: npx wrangler dev, then node tools/test-champ.mjs [http://localhost:8787]
import { readFileSync } from 'node:fs';
import { decodeGhost, encodeGhost, TRACKS } from '../src/game/ghost.js';
import { points, medal, nextMedal, standing } from '../src/game/champ.js';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const bots = JSON.parse(readFileSync('data/races/bots.json', 'utf8')), T = JSON.parse(readFileSync('server/tracks.json', 'utf8')), ref = T[TRACKS[0]].ref[0];
check(TRACKS.every((id) => bots[id] && T[id] && [0, 1, 2].every((c) => Math.abs(decodeGhost(bots[id][c].pro).time - T[id].ref[c].pro) < 0.11)), 'the server knows every track with the same times as the game');
check(points(ref.pro, ref) === 1000 && points(null, ref) === 0 && points(1, ref) === 1500, 'points');
check(medal(ref.pro, ref) === 'gold' && medal(ref.normal, ref) === 'silver' && medal(ref.beginner, ref) === 'bronze' && medal(999, ref) === null && nextMedal(ref.normal, ref).medal === 'gold' && nextMedal(null, ref).medal === 'bronze' && nextMedal(1, ref) === null, 'medals and the next one');
check(standing({ [TRACKS[0]]: ref.pro }, { [TRACKS[0]]: ref, [TRACKS[1]]: ref }).total === 1000, 'the rating is the sum');

const base = (process.argv[2] || 'http://localhost:8787') + '/board', H = { origin: 'http://localhost', 'content-type': 'application/json' };
const post = async (o) => (await fetch(base, { method: 'POST', headers: H, body: JSON.stringify(o) })).json(), table = async () => (await fetch(base, { headers: H })).json();
const key = crypto.randomUUID(), key2 = crypto.randomUUID(), name = 'T' + key.slice(0, 5), of = (id, k, o = {}) => { const g = decodeGhost(bots[id][o.cls || 0][k]); return encodeGhost({ ...g, name, ...o }); };
for (const id of TRACKS) { const r = await post({ key, code: of(id, 'normal') }); check(r.ok, `${id}: an honest drive is taken`, r.why || ''); }
let t = await table(), me = t.all.find((r) => r.name === name); check(me && Math.abs(me.total - TRACKS.reduce((s, id) => s + points(T[id].ref[0].normal, T[id].ref[0]), 0)) <= 6, 'the rating on the table', me && me.total);
const id = TRACKS[0], timeOf = async () => (await table()).tracks[id].find((r) => r.name === name)?.time;
await post({ key, code: of(id, 'beginner') }); check(Math.abs(await timeOf() - T[id].ref[0].normal) < 0.11, 'a slower time does not replace the best'); await post({ key, code: of(id, 'pro') }); check(Math.abs(await timeOf() - T[id].ref[0].pro) < 0.11, 'a faster one does');
const g = decodeGhost(bots[id][0].pro);
check((await post({ key: key2, code: of(id, 'pro', { time: 60 }) })).why === 'time', 'an invented time is refused');
check((await post({ key: key2, code: of(id, 'pro', { pts: g.pts.filter((_, i) => i % 2 === 0), time: 100 }) })).ok === false, 'a recording at double speed is refused');
check((await post({ key: key2, code: of(id, 'pro', { pts: [...g.pts.slice(0, 40), ...g.pts.slice(0, 215).reverse()], time: 130 }) })).ok === false, 'a drive that skips the gates is refused');
check((await post({ key: key2, code: 'AAAA' })).why === 'code' && (await post({ key: 'x' })).why === 'key' && (await post({ key: key2, code: of(id, 'pro', { name: '' }) })).why === 'name', 'rubbish is refused');
check((await fetch(base, { headers: { origin: 'https://evil.example' } })).status === 403, 'another site is refused');
t = await table(); const row = t.tracks[id].find((r) => r.name === name); check(!JSON.stringify(t).includes(key), 'the key is never shown'); const q = await (await fetch(`${base}/ghost?track=${id}&id=${row.id}`, { headers: H })).json(); check(decodeGhost(q.code).time === row.time, 'the recording of a row can be raced');
{ const r = await post({ key, code: of(id, 'pro', { cls: 2 }) }), u = await table(); check(r.ok && u.classes[2].tracks[id].some((x) => x.name === name) && !u.classes[1].tracks[id].some((x) => x.name === name) && Math.abs(u.tracks[id].find((x) => x.name === name).time - T[id].ref[0].pro) < 0.11, 'every class has a table of its own', r.why || ''); check((await post({ key, code: encodeGhost({ ...decodeGhost(bots[id][2].pro), name, cls: 0 }) })).ok === false, 'a turbo drive is refused in the slow class'); }
await post({ key, forget: true }); check(!JSON.stringify(await table()).includes(name), 'a player can delete everything');
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
