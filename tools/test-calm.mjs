// How often the town speaks to one who drives (src/game/calm.js), and the coins as music (src/audio/coinTune.js). node tools/test-calm.mjs
import { Calm, CALM } from '../src/game/calm.js';
import { CoinTune, TUNE } from '../src/audio/coinTune.js';
import { Pickups, PICK } from '../src/game/pickups.js';
import { readFileSync } from 'node:fs';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };

// --- one place: once, for its seconds, and again only much later
{ const c = new Calm(); check(c.allows('a', 0) && !c.holds(0, 0), 'the first place may speak at once'); c.set('a', 0);
  check(c.holds(3, 20) && c.holds(CALM.show - 0.1, CALM.far - 1), 'its offer stays for its seconds'); check(!c.holds(CALM.show, 20) && !c.holds(1, CALM.far), 'then it goes, and at once when he is far away');
  c.set(null, CALM.show); check(!c.allows('a', 300) && !c.allows('a', CALM.again), 'the same place does not speak again and again'); check(c.allows('a', CALM.again + 1), 'but after a quarter of an hour it may');
  check(!c.allows('b', CALM.show + CALM.rest.sight - 0.1, { sight: true }) && c.allows('b', CALM.show + CALM.rest.sight + 0.1, { sight: true }) && !c.allows('b', CALM.show + CALM.rest.sight + 0.1), 'after it a rest, a shorter one before a sight');
  check(c.allows('b', CALM.show + CALM.rest.other + 0.1), 'then the next place'); check(!c.allows('b', 500, { read: true }), 'what he has read is not offered on the go'); check(c.allows('b', CALM.show + 0.1, { rest: false }), 'the guide who talks by himself needs no rest'); }
// --- cut short by the card of the passengers; closed by himself
{ const c = new Calm(); c.set('a', 0); c.set(null, 1); check(c.allows('a', 1 + CALM.rest.other + 0.1), 'an offer that was cut short comes again'); c.set('a', 20); c.hush(21); check(!c.allows('a', 400), 'one he has closed himself does not'); check(!c.allows('b', 21 + CALM.hush - 1) && c.allows('b', 21 + CALM.hush + 1), 'and then the town is silent for longer', `${CALM.hush} s`); }
// --- a ride through a town with a place every 25 m
{ const c = new Calm(), seen = new Map(); let up = 0, n = 0; const v = 9; for (let t = 0; t < 900; t += 0.15) { const x = t * v % 4000, near = Math.round(x / 25), id = `p${near}`, d = Math.abs(x - near * 25); if (c.now) { if (!c.holds(t, Math.abs(x - +c.now.slice(1) * 25))) c.set(null, t); } else if (d < 12 && c.allows(id, t)) { c.set(id, t); n++; seen.set(id, (seen.get(id) || 0) + 1); } if (c.now) up += 0.15; }
  check(n > 25 && n < 45 && Math.max(...seen.values()) === 1, 'a quarter of an hour among 160 places', `${n} offers, none twice, the line is up ${Math.round(up / 9)} % of the time`); }

// --- the coins: a strum for a row, the chords in their order
{ const c = new CoinTune(), out = []; for (let row = 0; row < 6; row++) for (let i = 0; i < 5; i++) out.push(c.take(row, row * 15 + i * 0.8)); const s = out.filter((n) => n >= 0);
  check(s.length === 6 && s.join() === '0,1,2,3,0,1' && out[0] === 0 && out[5] === 1, 'five coins of a row are one strum, at the first of them', s.join(' ')); check(c.take(5, 80) === -1 && c.take(5, 80 + TUNE.again + 0.1) === 2, 'a row that came back is silent at first'); }
{ const c = new CoinTune(); let n = 0; for (let t = 0; t < 10; t += 0.1) if (c.take(Math.round(t * 10), t) >= 0) n++; check(n <= Math.ceil(10 / TUNE.gap), 'the magnet pulls the coins of many rows: no wall of sound', `${n} in 10 s`); }
// --- on the real roads of the free ride
{ const city = JSON.parse(readFileSync('data/city.json', 'utf8')), lines = city.roads.filter((r) => r.k !== 'pedestrian' && r.w >= 5).map((r) => Array.from({ length: r.p.length / 2 }, (_, i) => [r.p[i * 2], r.p[i * 2 + 1]]));
  const P = new Pickups(lines, { guard: null, again: true }), rows = new Map(); for (const it of P.items) if (it.k === 'coin') rows.set(it.row, (rows.get(it.row) || 0) + 1);
  check(rows.size > 100 && !rows.has(-1) && Math.max(...rows.values()) === PICK.coins && P.items.every((it) => it.k === 'coin' || it.row === -1), 'every coin knows its row', `${rows.size} rows, ${[...rows.values()].reduce((a, b) => a + b, 0)} coins`); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
