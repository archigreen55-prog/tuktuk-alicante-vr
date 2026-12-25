// The landing page: landing/index.html (in the language of the browser), es, en, de, uk .html, names.json and the manifest of the game at /play, built from tools/landing/ (words,
// markup, styles, scripts, the drawing of the tuk-tuk), the address, the number and the company in src/config.js, the booking lines of src/i18n, the stories of the places. Never edit the built files.
//   node tools/make-landing.mjs                    after a change of any of these; tools/test-landing.mjs says when it has been forgotten
//   node tools/make-landing.mjs --preview <folder> one page to show before a release: with the booking and a made-up company, the game opens from the public copy
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BOOKING, GAME, GOOGLE_VERIFY, SITE, hasTicket } from '../src/config.js';
import { LANGS, PLACES, TEXT } from './landing/text.mjs';
import { page } from './landing/page.mjs';
import { siteOf } from './lib/site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), at = (p) => join(ROOT, p), read = (p) => readFileSync(at(p), 'utf8');
const SHARED = ['sum.book', 'book.how', 'book.open', 'book.who'];   // said by the game and by the page alike
export const LIVE = JSON.parse(read('data/races/index.json')).live;   // the server with the counter

// every file of the page: { name: content }; booking: as in src/config.js; site: the address, '' = not yet
export async function build({ booking = BOOKING, site = SITE, preview = false } = {}) {
  const stories = Object.fromEntries(JSON.parse(read('data/stories.json')).stories.map((s) => [s.id, s]));
  const files = site || siteOf().base, phone = String(booking.whatsapp || '').replace(/\D/g, ''), book = preview || hasTicket(booking);
  // who sells on the ticket, each with its lengths and prices; the page before a release shows all that it is given, made up or not
  const firms = [booking, ...(booking.more || [])].filter((c) => preview || hasTicket(c)).map((c) => ({ c: c.company, n: c.nif, phone: String(c.whatsapp || '').replace(/\D/g, ''), tours: (c.tours || []).filter((x) => x.min > 0) }));
  const priced = firms.some((f) => f.tours.length), lengths = [...new Set(firms.flatMap((f) => f.tours.map((x) => x.min)))].sort((a, b) => a - b);
  const text = {}, places = {}, who = { c: booking.company, n: booking.nif };
  for (const [l] of LANGS) {
    const game = (await import(pathToFileURL(at(`src/i18n/${l}.js`)))).default, own = TEXT[l], out = text[l] = {};
    for (const k of Object.keys(own)) if (!/\.(solo|noprice)$/.test(k)) out[k] = (!book && own[`${k}.solo`]) || (!priced && own[`${k}.noprice`]) || own[k];
    for (const k of SHARED) out[k] = game[k];
    if (preview) out['doc.title'] = `Лендінг ${GAME.name}`;   // its name in the list of pages
    for (const k of Object.keys(out)) out[k] = out[k].replace(/tuk-tuk/gi, (m) => m.replace('-', '\u2011')).replace(/тук-тук/gi, (m) => m.replace('-', '\u2011')).replace(/(?<=^|[\s(«¡¿])([\p{L}]{1,2}) (?=[\p{L}\d])/gu, '$1\u00a0');   // a tuk-tuk is never torn at the end of a line, and no small word is left alone there
  }
  for (const [id, real] of PLACES) places[id] = { real, ...Object.fromEntries(LANGS.map(([l]) => [l, stories[id][l].name])) };
  // under a tile, the page for Google about that place, once the pages stand on the site (tools/build-pages.mjs --here); in Ukrainian there is none, so the English one
  const about = {};
  if (site && !preview) {
    const pages = [(await import('./pages/basilica.mjs')).default, ...await Promise.all(readdirSync(at('tools/pages/places')).map(async (f) => (await import(pathToFileURL(at(`tools/pages/places/${f}`)))).default))];
    for (const p of pages) if (places[p.id]) about[p.id] = Object.fromEntries(LANGS.map(([l]) => [l, `${site}/${p.path[l] || p.path.en}`]));
  }
  const data = { name: GAME.name, langs: Object.fromEntries(LANGS.map(([l, short]) => [l, short])), who, phone, firms, text, places, names: 'names.json', count: LIVE ? `${LIVE.replace(/^ws/, 'http').replace(/\/$/, '')}/count` : '' };
  if (Object.keys(about).length) data.about = about;
  if (preview) Object.assign(data, { home: false, play: `${files}/`, count: '' });
  const css = read('tools/landing/style.css').trim(), drawing = read('tools/landing/tuk.js').trim(), tuk = new Function(`${drawing}\nreturn Tuk;`)(), js = `${drawing}\n\n${read('tools/landing/page.js').trim()}${preview ? KEEP : ''}`;
  const make = (lang, path, first, head = '') => page({ lang, path, first, head, css, js, data, book, firms, priced, lengths: lengths.length ? lengths : [30, 60, 90], tuk, base: preview ? '' : site || `${files}/landing`, files, names: Object.fromEntries(PLACES.map(([id]) => [id, places[id][lang]])), playUrl: preview ? data.play : 'play', t: (k) => text[lang][k].replace(/\{(\w)\}/g, (m, x) => who[x] ?? m) });
  if (preview) return { 'index.html': make('uk', '', '', `<meta name="claude:search" content="${SEARCH}">\n`) };
  const out = { 'names.json': `${JSON.stringify(Object.fromEntries(Object.values(stories).filter((s) => !places[s.id]).map((s) => [s.id, (s.es || s.en || s.uk).name || (s.es || s.en || s.uk).title])), null, 0).replace(/","/g, '",\n"')}\n` };
  for (const [l] of LANGS) out[`${l}.html`] = make(l, l, FORWARD(site, l));
  out['index.html'] = make('en', '', FORWARD(site, '') + CHOOSE, GOOGLE_VERIFY ? `<meta name="google-site-verification" content="${GOOGLE_VERIFY}">\n` : '');
  // the installed icon opens the game, not this page; the page itself is outside of the app, so out of the game it opens over it and closes back into it
  const app = JSON.parse(read('manifest.webmanifest')); Object.assign(app, { id: '/play', start_url: '/play?pwa=1', scope: '/play', icons: app.icons.map((i) => ({ ...i, src: `/${i.src}` })) });
  out['manifest.webmanifest'] = `${JSON.stringify(app, null, 2)}\n`;
  return out;
}

// only for the page that is shown before a release: what it is for a search among such pages, and what has been marked outlives a new version of it
const SEARCH = 'Landing page of Alicantuk, a browser game about driving a tuk-tuk through Alicante. The white cartoon tuk-tuk of the YouTube channel hosts it and speaks for himself: he pulls the line between a photo and the game at ten sights, invites to drive, and helps to put together a real tour (places, day, people, a ready WhatsApp message). Also: home page, booking page, website.';
const KEEP = `

{ const h = window.claude && claude.hot, back = (d) => { if (!d || !d.picked) return; picked.splice(0, 9, ...d.picked); Object.assign(ask, d.ask); speak(d.lang); };
  if (h) { if (h.snapshot) h.snapshot(() => ({ picked, ask, lang })); if (h.ready) h.ready(back); else back(h.data); } }`;

// the old addresses of the game (links to friends, printed cards, the installed icon, the owner's link to the level editor) led to the root: they go on into the game. GitHub Pages is not for business, and the server's
// address is for the server: from both to the site
const FORWARD = (site, path) => `(function () {
  var q = new URLSearchParams(location.search), home = /^\\/(es|en|de|uk)?$/.test(location.pathname);
  if (/^#([ktr]|tuk)=/i.test(location.hash) || ['from', 'place', 'mode', 'level', 'tour', 'time', 'look', 'editor', 'pwa', 'autostart'].some(function (k) { return q.has(k); })) location.replace((home ? '/play' : '../') + location.search + location.hash);
${site ? `  else if (/\\.(github\\.io|workers\\.dev)$/.test(location.hostname)) location.replace('${site}/${path}' + location.search + location.hash);\n` : ''}})();`;
const CHOOSE = `
(function () {   // the language of the browser, as in the game (src/i18n.js); hidden until the texts are changed, the script at the end of the page does it
  var all = (navigator.languages || [navigator.language || 'en']).map(function (x) { return x.slice(0, 2).toLowerCase(); }), l = all.indexOf('uk') >= 0 ? 'uk' : all.filter(function (x) { return /^(es|en|de)$/.test(x); })[0];
  if (l && l !== 'en') { document.documentElement.dataset.own = l; document.documentElement.style.visibility = 'hidden'; }
})();`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--preview'), to = i > 0 ? process.argv[i + 1] : at('landing');
  if (!to) { console.error('--preview needs a folder'); process.exit(1); }
  // made-up companies and lengths without prices: the real ones come from the companies
  const unknown = (...min) => min.map((m) => ({ min: m, price: '?' })), SAMPLE = { whatsapp: '', company: '[назва компанії]', nif: '[NIF компанії]', tours: unknown(30, 60, 90), more: [{ whatsapp: '', company: '[друга компанія]', nif: '[її NIF]', tours: unknown(60, 90) }] };
  const files = await build(i > 0 ? { preview: true, booking: SAMPLE } : {});
  mkdirSync(to, { recursive: true }); for (const [name, s] of Object.entries(files)) writeFileSync(join(to, name), s);
  if (i > 0) for (const f of new Set(files['index.html'].match(/(img|font)\/[\w-]+\.\w+/g))) { mkdirSync(dirname(join(to, f)), { recursive: true }); cpSync(at(`landing/${f}`), join(to, f)); }
  console.log(`${to}: ${Object.entries(files).map(([n, s]) => `${n} ${(Buffer.byteLength(s) / 1024).toFixed(0)} KB`).join(', ')}`);
}
