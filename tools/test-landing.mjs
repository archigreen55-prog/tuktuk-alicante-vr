// The landing page (tools/make-landing.mjs, tools/landing/): the built files are those of the sources, every language says everything, the pictures are there, the booking appears
// only with the number, the company and its tax number together, and the addresses of docs/address.md lead where they should (_redirects, the script in the head of the page).
//   node tools/test-landing.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { GAME, GOOGLE_VERIFY } from '../src/config.js';
import { LANGS, LICENCES, PHOTOS, PLACES, TEXT } from './landing/text.mjs';
import { build } from './make-landing.mjs';
import { meta, siteOf } from './lib/site.mjs';
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const text = (f) => readFileSync(f, 'utf8'), langs = LANGS.map(([l]) => l), NEW = 'https://name.pages.dev', WHO = { whatsapp: '+34 600 000 000', company: 'Tuk Uno S.L.', nif: 'B00000000' };

// the files
const built = await build(), stale = Object.entries(built).filter(([f, s]) => !existsSync(`landing/${f}`) || text(`landing/${f}`) !== s).map(([f]) => f);
check(!stale.length, 'landing/ is what the sources give (node tools/make-landing.mjs)', stale.join(' '));
const pages = Object.entries(built).filter(([f]) => f.endsWith('.html')), used = new Set(pages.flatMap(([, s]) => s.match(/(?:img|font)\/[\w-]+\.\w+/g))), kept = ['img', 'font'].flatMap((d) => readdirSync(`landing/${d}`).map((f) => `${d}/${f}`));
check([...used].every((f) => existsSync(`landing/${f}`)), 'every picture and font is there', used.size); check(kept.every((f) => used.has(f) || f.endsWith('.txt')), 'and none is left over', kept.filter((f) => !used.has(f)).join(' '));
const first = pages.map(([, s]) => s.length + [`img/${PLACES[0][0]}-game-s.webp`, `img/${PLACES[0][0]}-real-s.webp`, 'img/ten.webp', 'img/tuk.webp', 'img/drive.webp', 'font/unbounded-caps.woff2', 'font/montserrat.woff2', 'font/caveat.woff2'].reduce((n, f) => n + statSync(`landing/${f}`).size, 0));
check(Math.max(...first) < 560e3, 'what a phone loads before it is scrolled is light', `${Math.round(Math.max(...first) / 1024)} KB`);

const shown = PLACES.filter(([id]) => ['', '-real-s', '-real-l', '-game-s', '-game-l'].every((s) => used.has(`img/${id}${s}.webp`)) && langs.every((l) => TEXT[l][`s.${id}`])).length;
check(PLACES.length === 10 && shown === 10, 'ten places on the first screen, each as a photograph and in the game, and he has something to say about each', shown);
check(PHOTOS.length === PLACES.length && PHOTOS.every(([what, who, lic, url]) => what && who && LICENCES[lic] && /^https:\/\/commons\.wikimedia\.org\//.test(url)), 'every photograph has its author and licence', PHOTOS.length);

// the words
const keys = (l) => Object.keys(TEXT[l]).sort().join(' '), odd = langs.filter((l) => keys(l) !== keys(langs[0])), empty = langs.flatMap((l) => Object.entries(TEXT[l]).filter(([, s]) => !String(s).trim()).map(([k]) => `${l} ${k}`));
check(!odd.length && !empty.length, 'every language has every text', [...odd, ...empty].join(' '));
const stories = new Map(JSON.parse(text('data/stories.json')).stories.map((s) => [s.id, s])); check(PLACES.every(([id]) => stories.has(id) && langs.every((l) => stories.get(id)[l])), 'every place has its story in every language', PLACES.length);
const dir = { ...JSON.parse(built['names.json']), ...Object.fromEntries(PLACES) }; check([...stories.keys()].every((id) => /^[\w-]{2,40}$/.test(id) && dir[id]), 'any place of the game can be written into the ticket', Object.keys(dir).length);

// the booking
const seen = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' '), full = await build({ booking: WHO });
check(langs.every((l) => { const s = full[`${l}.html`]; return s.includes('id="tour"') && s.includes('"phone":"34600000000"') && seen(s).includes(WHO.company) && seen(s).includes(WHO.nif); }), 'with the number, the company and its tax number there is a ticket, and it says who drives');
for (const lost of Object.keys(WHO)) { const s = await build({ booking: { ...WHO, [lost]: '' } }); check(langs.every((l) => !s[`${l}.html`].includes('id="tour"') && !/WhatsApp/i.test(seen(s[`${l}.html`]))), `without ${lost} the page is about the game alone`); }

// the ticket's lengths, prices and companies (src/config.js: tours, more): the guest marks how long, then whose tour and at what price
{
  const TWO = { ...WHO, tours: [{ min: 60, price: 60, per: 'tuk' }, { min: 30, price: 35 }], more: [{ company: 'Tuk Dos S.L.', nif: 'B11111111', whatsapp: '+34 611 111 111', tours: [{ min: 60, price: 55 }, { min: 120, price: 100 }] }, { company: 'Half S.L.', nif: '', whatsapp: '34622000000', tours: [{ min: 45, price: 1 }] }] };
  const es = (await build({ booking: TWO }))['es.html'], opts = [...(/data-ask="long">([\s\S]*?)<\/div>/.exec(es) || [, ''])[1].matchAll(/data-v="(\d+)"/g)].map((m) => +m[1]);
  check(String(opts) === '30,60,120' && [...es.matchAll(/class="opt firm"[^>]*><b>([^<]*)<\/b>/g)].map((m) => m[1]).join() === 'Tuk Uno S.L.,Tuk Dos S.L.' && es.includes('id="price"') && !es.includes('Half S.L.'), 'the ticket offers the lengths of the companies that are complete, and their names', opts.join(' '));
  check(!full['es.html'].includes('id="firmAsk"') && !full['es.html'].includes('id="price"') && /data-v="90"/.test(full['es.html']), 'one company without prices: no choice of companies and no price, the guest says how long he would like');
  const D = JSON.parse(/id="data">([\s\S]*?)<\/script>/.exec(es)[1]), code = es.slice(es.indexOf('const tourOf'), es.indexOf('// the lengths in the guest'));
  const say = (ask, l = 'es') => new Function('D', 'ask', 'picked', 'firms', `${code}; return { to: (chosen() || {}).phone || '-', text: message('${l}').join(' | ').replace(/\\u00a0/g, ' ').replace(/\\u2011/g, '-') };`)(D, ask, [], D.firms);
  const none = say({}), one = say({ long: '120' }), two = say({ long: '60' }), dos = say({ long: '60', firm: '1' }), uno = say({ long: '60', firm: '0' }, 'en'), half = say({ long: '30' });
  check(none.to === '-' && two.to === '-' && !/Precio|Empresa/.test(two.text) && one.to === '34611111111' && half.to === '34600000000', 'no company is marked for him unless only one does that length', `${two.to} ${one.to} ${half.to}`);
  check(dos.to === '34611111111' && /Empresa: Tuk Dos S\.L\. \| Duraci[^|]*1 hora \| Precio en la web: 55/.test(dos.text) && uno.to === '34600000000' && /Price on the website: €60 per tuk-tuk/.test(uno.text) && /Duración: 2 h \| Precio en la web: 100/.test(one.text), 'the message says whose tour, how long and the price he has seen, and goes to that company', dos.text);
}

// the addresses
const rules = text('_redirects').split('\n').map((l) => l.replace(/#.*/, '').trim().split(/\s+/)).filter((r) => r.length === 3), to = (p) => { for (const [a, b, code] of rules) if (a === p || (a.endsWith('*') && p.startsWith(a.slice(0, -1)))) return [b.replace(':splat', p.slice(a.length - 1)), +code]; return null; };
check(String(to('/')) === '/landing/,200' && String(to('/play')) === '/,200' && String(to('/play/')) === '/play,301', 'the page is at the root and the game at /play');
check(langs.every((l) => String(to(`/${l}`)) === `/landing/${l},200` && String(to(`/${l}/`)) === `/${l},301` && to(`/${l}/lift/`) === null) && [...used, 'names.json', 'manifest.webmanifest'].every((f) => String(to(`/${f}`)) === `/landing/${f},200`), 'its languages and files are found there too, and the pages for Google keep their folders es/, en/, de/');
check(!['img', 'font', 'play', 'names.json', ...langs.map((l) => `${l}/index.html`)].some((f) => existsSync(f)), 'the game has no file that these addresses would hide'); check(!text('.assetsignore').split('\n').includes('landing'), 'the server gives the page away');
const app = JSON.parse(built['manifest.webmanifest']), own = JSON.parse(text('manifest.webmanifest'));
check(app.start_url.startsWith(app.scope) && app.scope === '/play' && app.name === own.name && app.icons.length === own.icons.length && app.icons.every((i) => i.src.startsWith('/') && existsSync(i.src.slice(1))), 'the installed icon opens the game');
const site = await build({ site: NEW, booking: WHO }), head = (l) => Object.fromEntries([...site[l ? `${l}.html` : 'index.html'].matchAll(/<(?:meta property|link rel)="(og:url|og:image|canonical)" (?:content|href)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
check(['', ...langs].every((l) => { const h = head(l); return h.canonical === `${NEW}/${l}` && h['og:url'] === `${NEW}/${l}` && h['og:image'] === `${NEW}/landing/img/og.jpg`; }), 'the previews for messengers name the address of the page');
check(Object.values(site).every((s) => !/archigreen/i.test(s.replace(/"count":"[^"]*"/, ''))), 'nothing on it names the account of the owner');
check(!GOOGLE_VERIFY || built['index.html'].includes(`<meta name="google-site-verification" content="${GOOGLE_VERIFY}">`), 'the home page keeps the proof for Google Search Console');
const old = siteOf(); check(old.site ? meta('landing/index.html').canonical === `${old.site}/` : meta('landing/index.html').canonical === `${old.base}/landing/`, 'the built page names its address', meta('landing/index.html').canonical);

// the script in its head: the old addresses of the game go on into the game, the others stay
function goes(files, page, address) {
  const at = new URL(address), run = /<script>\n([\s\S]*?)\n<\/script>/.exec(files[page])[1]; let out = null;
  new Function('location', 'navigator', 'document', run)({ pathname: at.pathname, search: at.search, hash: at.hash, hostname: at.hostname, replace: (x) => { out = x; } }, { languages: ['de-DE'] }, { documentElement: { dataset: {}, style: {} } }); return out;
}
const G = 'https://someone.github.io/game/landing/', bare = await build({ site: '' });
check(goes(built, 'index.html', `${NEW}/#k=AB2C`) === '/play#k=AB2C' && goes(built, 'index.html', `${NEW}/#tuk=alicante-tours-nl`) === '/play#tuk=alicante-tours-nl' && goes(built, 'index.html', `${NEW}/?from=tuk-es&lang=es`) === '/play?from=tuk-es&lang=es' && goes(built, 'index.html', `${NEW}/?pwa=1`) === '/play?pwa=1' && goes(built, 'index.html', `${NEW}/?editor=off`) === '/play?editor=off', 'a link to a friend, a printed card, an old icon and the link to the editor reach the game');
check([`${NEW}/`, `${NEW}/?utm_source=tiktok`, `${NEW}/?game=tuk-es&see=castle#tour`].every((a) => goes(built, 'index.html', a) === null) && goes(built, 'es.html', `${NEW}/es?game=1#tour`) === null, 'a guest of the page stays on it');
check(goes(bare, 'index.html', G) === null && goes(bare, 'index.html', `${G}#t=1`) === '../#t=1', 'on GitHub Pages the game is one folder up');
check(goes(site, 'es.html', `${G}es`) === `${NEW}/es` && goes(site, 'index.html', 'https://live.someone.workers.dev/?utm_source=x') === `${NEW}/?utm_source=x` && goes(site, 'index.html', `${NEW}/`) === null, 'once the address is set, the others lead to it');
check(pages.every(([, s]) => s.includes(GAME.name.toUpperCase())), 'it is called as the game', GAME.name);

// what the ticket takes out of the address: the places, the day of a ship; that he has been there in the game is said only to one who comes out of it
{
  const part = (from, to) => { const s = built['index.html'], i = s.indexOf(from), j = s.indexOf(to, i); return i < 0 || j < 0 ? '' : s.slice(i, j); }, code = part("const on = query.get('day')", "\n  if (see.length)");
  const ask = (search, today = '2027-03-01') => { const q = new URLSearchParams(search), game = q.get('game'), ask = {}, picked = [], line = { dataset: {} }, from = game === null ? 'page' : game === '1' ? '' : game;
    new Function('query', 'game', 'from', 'date', 'ask', 'picked', 'real', '$', 'speak', 'lang', `${code}; take();`)(q, game, from, { min: today, max: '2028-03-01' }, ask, picked, (id) => id !== 'nowhere', () => line, () => {}, 'es'); return [ask.day, ask.date, picked.join('+'), line.dataset.t].map((x) => x || '-').join(' '); };
  check(!!code && ask('?game=google&day=2027-04-05') === 'date 2027-04-05 - -' && ask('?game=google&day=2027-02-30') === '- - - -' && ask('?day=tomorrow') === '- - - -', 'the day of a ship is written in, a day that is over or none is not');
  check(ask('?game=google&see=luceros,nowhere') === '- - luceros -' && ask('?game=1&see=castle,mercado') === '- - castle+mercado r.came' && ask('?game=tuk-es&see=castle') === '- - castle r.came' && ask('?see=castle') === '- - castle -', 'the places are marked, and only a guest of the game is told that he has just been there');
}

// its counter
const counter = /const sent = new Set[\s\S]*?\n}\n/.exec(built['index.html'])[0];
function counted(editor, webdriver = false) {
  let n = 0; new Function('D', 'atHome', 'from', 'navigator', 'localStorage', `${counter}count('page'); count('page');`)({ count: '/count' }, true, 'page', { webdriver, sendBeacon: () => { n++; return true; } }, { getItem: (k) => (k === 'tuktuk.editor' ? editor : null) }); return n;
}
check(counted(null) === 1 && counted('false') === 1 && counted('true') === 0 && counted(null, true) === 0, "a guest is counted once, robots and the owner's own devices never");
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
