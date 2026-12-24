// One address and one name for the game everywhere (docs/address.md): the previews for messengers, the links to friends, the way back to the landing page, the server; and the printed
// cards on the game's own address (functions/q/[card].js). The landing page itself: tools/test-landing.mjs.
//   node tools/test-address.mjs
import { existsSync, readFileSync } from 'node:fs';
import { GAME, SITE, fullName, shareUrl, sitePage } from '../src/config.js';
import { CARDS, SERVER } from '../server/links.js';
import { STYLE, CAR_PRICE, carHash, carOfHash, garage } from '../src/vehicle/style.js';
import { FLEET } from '../src/vehicle/fleet.js';
import { onRequest } from '../functions/q/[card].js';
import { meta, named, siteOf } from './lib/site.mjs';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const { base, game } = siteOf(), text = (f) => readFileSync(f, 'utf8');

// the previews
const page = meta('index.html'), picture = `${base}/assets/og-image.jpg`;
check(!SITE || (SITE === new URL(SITE).origin && SITE.startsWith('https://')), 'the address in src/config.js is an https address without a path', SITE || '(empty: every copy gives its own)');
check(!SITE || SITE === base, 'the page names the same address as src/config.js', base);
check(game === (SITE ? `${SITE}/play` : `${base}/`) && page.canonical === game && page['og:image'] === picture && page['twitter:image'] === picture, 'index.html: one address in all the previews', game);
check(text('README.md').includes(`**Play:** ${base}/\n`), 'README.md: the same address');
check(existsSync('assets/og-image.jpg'), 'the picture of the preview exists');

// the name
const lost = named(GAME).filter(([file, t]) => text(file).split(t).length !== 2);
check(!lost.length, `every page is called ${fullName()} (tools/set-name.mjs)`, lost.map((x) => x.join(': ')).join(' | '));
const shown = ['index.html', 'manifest.webmanifest', 'sw.js', '404.html', 'stats.html', 'src/ui/help.js', ...['uk', 'en', 'es', 'de'].map((l) => `src/i18n/${l}.js`)];
const old = shown.filter((f) => /C(razy|RAZY)(\s|-|<[^>]+>)*T(uk|UK)/.test(text(f).split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n')));   // crazy-tuk in small letters: names of the cache and the server
check(!old.length, 'the first name of the game, Crazy Tuk, is shown nowhere', old.join(' '));

// the links to friends
const at = (s) => new URL(s), NEW = 'https://name.pages.dev';
check(shareUrl('#k=AB2C', at('https://someone.github.io/game/?from=tuk-es'), NEW) === `${NEW}/play#k=AB2C`, 'the old address gives a link to the new one');
check(shareUrl('#t=1', at('https://live.someone.workers.dev/play'), NEW) === `${NEW}/play#t=1` && shareUrl('#t=1', at(`${NEW}/play?lang=de`), NEW) === `${NEW}/play#t=1`, 'so do the server and the new address itself');
check(shareUrl('#t=1', at(`${NEW}/play?lang=de`), '') === `${NEW}/play#t=1`, 'the new address gives the game, also while it is not in the settings yet');
check(shareUrl('#r=x', at('http://localhost:8787/?ui=phone'), NEW) === 'http://localhost:8787/#r=x' && shareUrl('#r=x', at('https://private.example/a/b.html'), NEW) === 'https://private.example/a/b.html#r=x', 'a private or local copy gives itself');
check(shareUrl('#k=AB2C', at('https://someone.github.io/game/?x=1'), '') === 'https://someone.github.io/game/#k=AB2C', 'without an address in the settings every copy gives itself');
check(!/location\.(origin|href)[^\n]{0,40}#[krt]=/.test(text('src/main.js')), 'no link to a friend is made past shareUrl()');

// the way back to the landing page
check(sitePage('de', {}, at('https://someone.github.io/game/'), NEW) === `${NEW}/de?game=1` && sitePage('es', {}, at(`${NEW}/play?lang=es`), '') === `${NEW}/es?game=1`, 'the game knows the landing page of its address');
check(sitePage('uk', { from: 'tuk-es', see: ['castle', 'mercado'], ticket: true }, at(`${NEW}/play`), NEW) === `${NEW}/uk?game=tuk-es&see=castle,mercado#tour`, 'to the ticket with the card and the places he has seen');
check(sitePage('en', {}, at('https://someone.github.io/game/'), '') === null && sitePage('en', {}, at('https://private.example/a/b.html'), '') === null, 'no way to a page that is not there');
check(sitePage('en', {}, at('http://localhost:8787/play'), NEW) === 'http://localhost:8787/en?game=1' && sitePage('en', {}, at('http://localhost:8787/'), NEW) === null, "a developer's machine keeps to itself");

// the link that opens the game on one vehicle: a driver sends his own round (docs/fleet.md)
const cars = STYLE.car.map(([id]) => id), car = (id) => cars.indexOf(id), hashes = cars.map((_, i) => carHash(i));
check(new Set(hashes).size === cars.length && hashes.every((h, i) => carOfHash(h) === i && /^#tuk=[a-z0-9-]+$/.test(h)), 'every vehicle has a link of its own, in plain letters', FLEET.map((f) => carHash(car(f.id))).join(' '));
check(carHash(car('blanco')) === '#tuk=alicante-tours-nl' && carOfHash('#TUK=Alicante-Tours-NL') === car('blanco'), 'a link that has been sent leads to the same vehicle for ever');
check(['', '#', '#tuk=', '#tuk=nobody', '#k=AB2C', '#t=1'].every((h) => carOfHash(h) === -1 && !garage.takeHash(h)) && garage.style.car === 0, 'any other link leaves him his own vehicle');
check(garage.takeHash('#tuk=alicante-tours-nl') && garage.style.car === car('blanco') && garage.style.body === 0, 'he sits in the vehicle of the link, the rest of his garage stays');
check(CAR_PRICE[car('monster')] > 0 && !garage.takeHash('#tuk=monster') && garage.style.car === car('blanco'), 'a vehicle that costs money is not given away by a link');

// the server
check(JSON.parse(text('data/races/index.json')).live === SERVER.replace(/^http/, 'ws') && text('stats.html').includes(`HOME = '${SERVER}'`), 'one address of the server', SERVER);
// what a player can see does not name the owner's account, once the game has an address of its own
if (SITE) check(['index.html', '404.html', 'manifest.webmanifest', 'README.md', 'src/i18n.js'].every((f) => !/archigreen/i.test(text(f))), 'nothing a player sees names the account of the owner');

// the cards on the game's own address: the same way on as from the server, the scan is passed on to it with what it judges by
const asked = [], waits = []; let answer = async () => new Response(null, { status: 302 }); globalThis.fetch = (url, o) => { asked.push([url, o]); return answer(); };
const open = (card, headers = { 'user-agent': 'Mozilla/5.0 (Linux; Android 14)', 'sec-fetch-mode': 'navigate' }, method = 'GET') => { asked.length = 0; return onRequest({ request: new Request(`${NEW}/q/${card}`, { method, headers }), params: { card }, waitUntil: (p) => waits.push(p) }); };
check(Object.entries(CARDS).every(([id, to]) => { const r = open(id); return r.status === 302 && r.headers.get('location') === to && r.headers.get('cache-control') === 'no-store' && asked.length === 1 && asked[0][0] === `${SERVER}/q/${id}`; }), 'every card leads on to the game in its language and is counted', Object.keys(CARDS).length);
open('port-de'); check(asked[0][1].redirect === 'manual' && asked[0][1].headers['user-agent'].includes('Android'), 'the counter hears which browser it was and follows nothing');
check(open('no-such-card').headers.get('location') === '/play', 'an unknown card opens the game');
open('port-de', { 'user-agent': 'WhatsApp/2.23' }); check(asked[0][1].headers['user-agent'].startsWith('WhatsApp'), 'the preview of a messenger is told from a person by the server');
open('port-de', {}, 'HEAD'); check(!asked.length, 'only an opened page is a scan');
answer = async () => { throw new Error('down'); }; check(open('tuk-es').headers.get('location') === CARDS['tuk-es'], 'the card works when the counter does not answer');
const left = await Promise.allSettled(waits); check(left.every((r) => r.status === 'fulfilled'), 'a silent counter breaks nothing');
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
