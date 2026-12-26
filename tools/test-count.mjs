// The addresses of the printed cards and the counter against a running server: npx wrangler dev, then node tools/test-count.mjs [http://localhost:8787].
// The sums are read only with the owner's key: COUNT_KEY=... node tools/test-count.mjs, without it that part is left out.
// Against the server that guests use (an https address) nothing is added to the real sums: only the addresses of the cards, the version and the closed doors are looked at.
import http from 'node:http';
import https from 'node:https';
import { CARDS, DRIVERS, follow, isSource } from '../server/links.js';
import { readFileSync } from 'node:fs';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const base = process.argv[2] || 'http://localhost:8787', KEY = process.env.COUNT_KEY || '', langs = readFileSync('src/i18n.js', 'utf8');

// the table: names that the game accepts in ?from=, addresses of this game, a language it speaks
const asks = (to) => new URL(to, base).searchParams;
check(Object.entries(CARDS).every(([id, to]) => /^[a-z0-9-]{2,20}$/.test(id) && to.startsWith('/play?') && asks(to).get('from') === id), 'every card leads into the game and names itself in its address');
check(Object.values(CARDS).every((to) => langs.includes(`'${asks(to).get('lang')}'`)), 'the languages of the cards are languages of the game');
const rules = readFileSync(new URL('../_redirects', import.meta.url), 'utf8').split('\n').map((l) => l.trim().split(/\s+/)), pattern = /^[a-z0-9-]{2,32}$/;   // the pattern of src/count.js
check(readFileSync(new URL('../src/count.js', import.meta.url), 'utf8').includes(String(pattern)), 'the page takes the same names for ?from= as this test');
check(DRIVERS.every((d) => pattern.test(d) && isSource(d) && rules.some(([a, b, code]) => a === `/${d.slice(4)}` && b === `/play?from=${d}#tuk=${d.slice(4)}` && code === '302')), 'every driver has his short address, and his guests are counted', DRIVERS.join(' '));
check(follow('constructor')[1] === '/play' && follow('TUK-ES')[0] === 'tuk-es', 'an unknown card opens the game, capitals do not matter');

const sums = async () => { const r = await fetch(`${base}/count`, { headers: { 'x-key': KEY } }); return r.ok ? r.json() : null; };
const of = (s, e, src) => (s ? s.visit.filter((r) => r.day === s.today && r.e === e && r.src === src).reduce((n, r) => n + r.n, 0) : 0);
const send = async (o, h = {}) => (await fetch(`${base}/count`, { method: 'POST', headers: { origin: 'http://localhost', 'content-type': 'text/plain', ...h }, body: typeof o === 'string' ? o : JSON.stringify(o) })).status;
// as a browser opens an address: fetch() of Node would call itself a script
const scan = (id, h = {}) => new Promise((yes, no) => { (base.startsWith('https') ? https : http).get(`${base}/q/${id}`, { headers: { 'sec-fetch-mode': 'navigate', ...h } }, (r) => { r.resume(); yes({ status: r.statusCode, to: r.headers.location, keep: r.headers['cache-control'] }); }).on('error', no); });
const before = await sums(), wait = () => new Promise((r) => { setTimeout(r, 400); });

if (base.startsWith('https')) {
  const v = JSON.parse(readFileSync('version.json', 'utf8')).version, on = await fetch(`${base}/version.json`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}));
  check(on.version === v, 'the server has the version of this branch', `${on.version} there, ${v} here`);
  for (const [id, to] of Object.entries(CARDS)) { const r = await scan(id, { 'sec-fetch-mode': 'no-cors' }); check(r.status === 302 && r.to === to && r.keep === 'no-store', `the card ${id} leads to the game`, r.to || r.status); }   // asked as a script, so it is no scan
  check(await send({ e: 'open' }, { origin: 'https://evil.example' }) === 403, 'another site is refused');
  check((await fetch(`${base}/count`)).status === 403, 'the sums are not shown without the key');
  const open = await fetch(`${base}/now`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})); check(Number.isFinite(open.now) && Number.isFinite(open.played), 'the two numbers for everybody are there', JSON.stringify(open));
  console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
}
{ const r = await scan('port-de'); check(r.status === 302 && r.to === CARDS['port-de'] && r.keep === 'no-store', 'a card leads to the game in its language', r.to); }
{ const r = await scan('no-such-card'); check(r.status === 302 && r.to === '/play', 'an unknown card still opens the game'); }
await scan('port-de', { 'user-agent': 'WhatsApp/2.23' }); await scan('port-de', { 'sec-fetch-mode': 'no-cors' });   // a preview in a messenger, a script
{ const r = await fetch(`${base}/q/tuk-es`); check(r.ok && /src\/main\.js/.test(await r.text()), 'the address of a card opens the game'); }
{ const r = await fetch(`${base}/`), s = await r.text(); check(r.ok && s.includes('id="hero"') && !s.includes('src/main.js'), 'the root opens the landing page'); }
check(await send({ e: 'open', from: 'port-de' }) === 204 && await send({ e: 'play', from: 'port-de' }) === 204 && await send({ e: 'end' }) === 204 && await send({ e: 'book', from: 'invented' }) === 204, 'the steps of a visit are taken');
check(await send({ e: 'page', from: 'page' }) === 204 && await send({ e: 'ask', from: 'tuk-de' }) === 204 && await send({ e: 'page', from: 'google' }) === 204, 'so are those of the landing page and of the pages for Google');
check(await send({ e: 'pace', d: 'phone', v: '0.68.0', a: 47.3, m: 31.8, from: '' }) === 204, 'the smoothness is taken');
check((await Promise.all(['', 'null', '[]', '{"e":"scan"}', '{"e":"buy"}', { e: 'pace', d: 'tv', v: '0.68.0', a: 50, m: 50 }, { e: 'pace', d: 'pc', v: '<b>', a: 50, m: 50 }, { e: 'pace', d: 'pc', v: '0.68.0', a: 'x', m: 50 }, { e: 'open', from: 'x'.repeat(400) }].map((o) => send(o)))).every((s) => s === 400), 'rubbish is refused');
check(await send({ e: 'open' }, { origin: 'https://evil.example' }) === 403, 'another site is refused');
check((await fetch(`${base}/count`)).status === 403 && (await fetch(`${base}/count`, { headers: { 'x-key': 'wrong' } })).status === 403, 'the sums are not shown without the key');
check((await fetch(`${base}/count`, { method: 'DELETE' })).status === 405, 'nothing can be deleted from outside');
await wait(); const after = await sums();
// who plays now (src/crowd.js, server/count.js): connections are counted, few of them are not told, and only rides begun make up the number for everybody
{
  const now = async () => (await fetch(`${base}/now`, { cache: 'no-store' })).json(), had = await now();
  check(Object.keys(had).join() === 'now,played' && had.now === 0 && (had.played === 0 || had.played >= 100), 'everybody sees two numbers, nobody is playing and a small total is not told', JSON.stringify(had));
  for (let i = 0; i < 100; i++) await send({ e: 'play' });
  const many = (await now()).played; check(many >= 100, 'from a hundred rides the total is told', many); await send({ e: 'play' }); check((await now()).played === many + 1, 'a ride begun adds one');
  const heard = [], join = () => new Promise((yes, no) => { const w = new WebSocket(`${base.replace(/^http/, 'ws')}/here`, { headers: { origin: 'http://localhost' } }); w.onopen = () => yes(w); w.onerror = no; w.onmessage = (e) => heard.push(e.data); });   // as a browser does, the connection names where it comes from
  const two = [await join(), await join()]; await wait(); check((await now()).now === 0, 'two players are not told to everybody');
  const third = await join(); await wait(); check((await now()).now === 3 && JSON.parse(heard.filter((t) => t !== 'p').pop()).now === 3, 'three are, and they are told at once');
  if (KEY) check((await sums()).here === 3, 'the owner sees the exact number');
  third.send('p'); await wait(); check(heard.includes('p'), 'the sign of life is answered');
  for (const w of [...two, third]) w.close(); await wait(); await wait(); check((await now()).now === 0, 'a player who leaves is not counted any more');
}
if (KEY) {
  check(!!after, 'the key opens the sums');
  const grew = (e, src) => of(after, e, src) - of(before, e, src);
  check(grew('scan', 'port-de') === 1 && grew('scan', 'other') === 1 && grew('scan', 'tuk-es') === 0, 'one scan is one scan, a preview in a messenger and a script are none', [grew('scan', 'port-de'), grew('scan', 'other'), grew('scan', 'tuk-es')].join(' '));
  check(grew('open', 'port-de') === 1 && grew('play', 'port-de') === 1 && grew('end', '') === 1 && grew('book', 'other') === 1 && grew('page', 'page') === 1 && grew('page', 'google') === 1 && grew('ask', 'tuk-de') === 1, 'the steps are counted by card');
  check(after.pace.some((r) => r.day === after.today && r.d === 'phone' && r.v === '0.68.0' && r.a === 45 && r.m === 30), 'frames a second are rounded to five');
  check(Object.keys(after).join() === 'today,here,visit,pace' && Object.keys(after.visit[0]).join() === 'day,e,src,n' && Object.keys(after.pace[0]).join() === 'day,v,d,a,m,n', 'nothing but sums is kept');
} else console.log('--   COUNT_KEY is not given: the sums are not checked');
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
