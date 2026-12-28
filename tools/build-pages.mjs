// Builds the pages that people find in Google: one about a place, one about a call of a ship, each in Spanish, English and German.
//   node tools/build-pages.mjs --out <folder>            the pages as they will stand on the site (es/…, en/…, de/…, assets/pages/, sitemap.xml)
//   node tools/build-pages.mjs --here                    into the repository itself, for the address in SITE: tools/set-site.mjs runs it; again after the texts, hours or the number change
//   --today 2027-03-01                                    the day by which a stop with a last day is still there; --here notes it in sitemap.xml, so that the test builds the same
//   node tools/build-pages.mjs --sample <folder>         the same pages as pieces for the private preview, with Ukrainian and with the buttons that wait for a number
//   --site https://name.pages.dev                        the address; without it SITE of src/config.js, and without that the address of today
//   --landed                                             as if the landing page stood at the root already (docs/address.md); it is seen by itself from _redirects
// The texts about the things to see are data/stories.json, everything else is in tools/pages/<page>.mjs. The name of the game and the number for the tours come from src/config.js.
import { readFileSync, writeFileSync, mkdirSync, cpSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
import * as config from '../src/config.js';
import { body, data, NAMES } from './pages/template.mjs'; import { waves } from './pages/draw.mjs';
import { cityView } from './pages/view.mjs';
import { PHOTOS } from './pages/photos.mjs'; import { BLOCKS } from './pages/blocks.mjs';
import basilica from './pages/basilica.mjs'; import divina from './pages/msc-divina.mjs';

const { GAME, SITE, bookingLink } = config;
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..'), arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const TODAY = 'https://archigreen55-prog.github.io/tuktuk-alicante-vr', site = (arg('site') || SITE || TODAY).replace(/\/$/, '');
const here = process.argv.includes('--here'), today = arg('today') || new Date().toISOString().slice(0, 10);
// in the repository they are public at once, so only with our own address in them
if (here && (!SITE || arg('site'))) { console.error('the pages stand in the repository only with the address of src/config.js: node tools/set-site.mjs https://name.pages.dev'); process.exit(1); }
// The landing page at the root and the game at /play: then every button leads to the site itself, whichever copy of the page is open
const landed = process.argv.includes('--landed') || (site !== TODAY && existsSync(join(ROOT, '_redirects')) && /^\/play\s/m.test(readFileSync(join(ROOT, '_redirects'), 'utf8')));
const query = (o) => { const s = Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'); return s && `?${s}`; };
// home: the logo; game(place); tour(place, day of the ship): the ticket on the landing page, or WhatsApp itself while there is none, null without a number
const ways = (lang, up) => (landed
  ? { home: `${site}/${lang}`, game: (id) => `${site}/play${query({ place: id, from: 'google', lang })}`, tour: (id, day) => (config.hasTicket && config.hasTicket() ? `${site}/${lang}${query({ game: 'google', see: id, day })}#tour` : null) }
  : { home: up, game: (id) => up + query({ place: id, lang }), tour: (id) => bookingLink(lang, id ? story(id).es.name : '') });
const all = (dir) => Promise.all(readdirSync(join(HERE, 'pages', dir)).filter((f) => f.endsWith('.mjs')).map(async (f) => (await import(`./pages/${dir}/${f}`)).default));
const CALLS = [divina, ...await all('calls')].sort((a, b) => (a.date < b.date ? -1 : 1)), PLACES = [basilica, ...await all('places')], PAGES = [...PLACES, ...CALLS], byId = Object.fromEntries(PAGES.map((p) => [p.id, p])), LANGS = ['es', 'en', 'de'];
const stories = new Map(JSON.parse(readFileSync(join(ROOT, 'data/stories.json'), 'utf8')).stories.map((s) => [s.id, s]));
const map = JSON.parse(readFileSync(join(ROOT, 'data/stories-map.json'), 'utf8')), spots = map.stories || map.places || map, spotList = Array.isArray(spots) ? spots : Object.entries(spots).map(([id, s]) => ({ id, ...s }));
const view = JSON.parse(readFileSync(join(HERE, 'pages/city-view.json'), 'utf8')), air = JSON.parse(readFileSync(join(HERE, 'pages/places-view.json'), 'utf8'));
const own = (pages, what) => [...new Set(pages.map((p) => p.block && p.block.kind).filter(Boolean))].map((k) => BLOCKS[k][what] || '').filter(Boolean);
const css = (font, pages) => `${[[400, ''], [800, ''], [900, '']].map(([w]) => `@font-face{font-family:"Alegreya Sans";font-weight:${w};font-display:swap;src:url(${font}${w}.woff2) format("woff2")}`).join('')}\n${[readFileSync(join(HERE, 'pages/page.css'), 'utf8'), ...own(pages, 'css')].join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '\n').trim()}\n.waves{background-image:${waves()}}`;
const js = (pages) => readFileSync(join(HERE, 'pages/page.js'), 'utf8').replace('    /* the drawings of the pages */\n', () => own(pages, 'js').map((s) => `    { ${s} }\n`).join(''));
const story = (id) => { const s = stories.get(id); if (!s) throw new Error(`no story ${id}`); return s; };
const spot = (id) => { const s = spotList.find((s) => s.id === id); return [Math.max(-10, Math.min(12.4, s.e)), s.v]; };
const slug = (p) => p.path.en.split('/').at(-2), others = (p) => CALLS.filter((q) => q !== p).map((q) => [q.date, q.ship, q.port.join('–'), q.id]);
// the calls whose walk comes past a place (the points of city-view.json)
const ships = (keys) => CALLS.filter((q) => q.stops.some((s) => s.n && keys.includes(s.key))).map((q) => [q.date, q.ship, q.port.join('–'), q.id]);
const context = (lang, o) => ({ lang, today, name: GAME.name, story, spot, air, ships, has: (id) => !!byId[id], hasStory: (id) => !!(PHOTOS[id] || (stories.get(id) || {}).photo), city: (p) => cityView(view, p, p.stops.filter((s) => s.n).map((s) => p[lang].labels[s.n])), root: site + '/', share: `${site}/assets/pages/share.jpg`, ...o });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// one more guest of these pages: only a sum of the day, as on the landing page; not robots, not the owner's own devices, not once more on the next page
const live = JSON.parse(readFileSync(join(ROOT, 'data/races/index.json'), 'utf8')).live, COUNT = landed && live ? `<script>try { if (location.origin === '${site}' && !navigator.webdriver && localStorage.getItem('tuktuk.editor') !== 'true' && !document.referrer.startsWith('${site}/')) navigator.sendBeacon('${live.replace(/^ws/, 'http').replace(/\/$/, '')}/count', '{"e":"page","from":"google"}'); } catch { /* no storage: not counted */ }</script>\n` : '';
// GitHub Pages is not for business and the server's address is for the server: from both to the site
const HOME = `<script>if (/\\.(github\\.io|workers\\.dev)$/.test(location.hostname)) location.replace(document.querySelector('link[rel=canonical]').href + location.hash);</script>\n`;
function head(c, page, url, css) {
  const t = page.t, alt = LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${site}/${page.path[l]}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${site}/${page.path.en}">`;
  const shot = page.air || c.slug, pre = page.kind === 'place' ? `<link rel="preload" as="image" imagesrcset="${c.img}air-${shot}-640.webp 640w, ${c.img}air-${shot}.webp 1200w" imagesizes="(min-width:760px) min(58vw, 860px), 100vw" fetchpriority="high">` : page.kind === 'church' ? `<link rel="preload" as="image" imagesrcset="${c.img}facade-1000.webp 1000w, ${c.img}facade-1400.webp 1400w, ${c.img}facade-1800.webp 1800w" imagesizes="(min-width:1180px) 780px, (min-width:760px) 66vw, 118vw" fetchpriority="high">` : '';
  return `<!doctype html>\n<html lang="${c.lang}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(t.title)}</title>\n<meta name="description" content="${esc(t.desc)}">\n<link rel="canonical" href="${url}">\n${landed ? HOME : ''}${alt}\n<meta name="theme-color" content="#0a64b4">\n<meta property="og:type" content="article">\n<meta property="og:site_name" content="${esc(GAME.name)}">\n<meta property="og:title" content="${esc(t.title)}">\n<meta property="og:description" content="${esc(t.desc)}">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${c.share}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:locale" content="${{ es: 'es_ES', en: 'en_GB', de: 'de_DE' }[c.lang]}">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" type="image/png" href="${c.img.replace('pages/', 'icons/')}icon-192.png">\n<link rel="preload" as="font" type="font/woff2" href="${c.font}900.woff2" crossorigin>\n${pre}\n<style>${css}</style>\n<script type="application/ld+json">${JSON.stringify(data(c, page, url)).replace(/</g, '\\u003c')}</script>\n</head>\n`;
}

const out = here ? ROOT : arg('out'), sample = arg('sample');
if (out) {
  const dir = resolve(out), done = [], used = new Set();
  // a page that is gone or has a new address does not stay behind in the repository
  if (here) for (const l of LANGS) if (existsSync(join(dir, l))) for (const f of readdirSync(join(dir, l))) {
    const old = join(dir, l, f, 'index.html');
    if (!PAGES.some((p) => p.path[l] === `${l}/${f}/`) && existsSync(old) && readFileSync(old, 'utf8').includes('<link rel="canonical"')) rmSync(join(dir, l, f), { recursive: true });
  }
  for (const p of PAGES) for (const lang of LANGS) {
    const path = p.path[lang], up = '../'.repeat(path.split('/').length - 1), img = `${up}assets/pages/`, page = { ...p, t: p[lang], ships: p.kind === 'liner' ? others(p) : null };
    const c = context(lang, { ...ways(lang, up), slug: slug(p), img, font: img + 'font/', photo: (id) => { const q = PHOTOS[id] || story(id).photo; used.add(q.src); return { src: up + q.src, credit: q.credit }; }, page: (q, l) => { const g = typeof q === 'string' ? byId[q] : byId[q.id]; return up + g.path[l]; } }), url = `${site}/${path}`;
    c.share = `${site}/assets/pages/share-${slug(p)}.jpg`;
    const html = `${head(c, page, url, css(c.font, [p]))}<body style="margin:0">\n${body(c, page)}\n<script>${js([p]).replace(/^\/\/.*\n/, '')}</script>\n${COUNT}</body>\n</html>\n`;
    mkdirSync(join(dir, path), { recursive: true }); writeFileSync(join(dir, path, 'index.html'), html); done.push([path, html.length]);
  }
  const urls = PAGES.flatMap((p) => LANGS.map((l) => `<url><loc>${site}/${p.path[l]}</loc><lastmod>${p.checked}</lastmod>${LANGS.map((k) => `<xhtml:link rel="alternate" hreflang="${k}" href="${site}/${p.path[k]}"/>`).join('')}</url>`));
  const FRONT = ['', ...LANGS, 'uk'], front = landed ? FRONT.map((l) => `<url><loc>${site}/${l}</loc>${FRONT.map((k) => `<xhtml:link rel="alternate" hreflang="${k || 'x-default'}" href="${site}/${k}"/>`).join('')}</url>`).join('\n') : `<url><loc>${site}/</loc></url>`;
  writeFileSync(join(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<!-- built ${today}: tools/build-pages.mjs -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${front}\n${urls.join('\n')}\n</urlset>\n`);
  if (site !== TODAY) writeFileSync(join(dir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);   // read only at the root of a domain
  if (existsSync(join(ROOT, 'assets/pages')) && resolve(ROOT) !== dir) { cpSync(join(ROOT, 'assets/pages'), join(dir, 'assets/pages'), { recursive: true }); mkdirSync(join(dir, 'assets/icons'), { recursive: true }); cpSync(join(ROOT, 'assets/icons/icon-192.png'), join(dir, 'assets/icons/icon-192.png')); for (const f of used) { mkdirSync(dirname(join(dir, f)), { recursive: true }); copyFileSync(join(ROOT, f), join(dir, f)); } }
  if (here) console.log(`${done.length} pages for Google: es/, en/, de/, sitemap.xml, robots.txt (${site})`);
  else for (const [p, n] of done) console.log(p, `${(n / 1024).toFixed(0)} KB`);
}
if (sample) {
  const dir = resolve(sample); mkdirSync(join(dir, 'page'), { recursive: true }); mkdirSync(join(dir, 'img/st'), { recursive: true }); const key = (p) => (p === basilica || p.id === basilica.id ? 'basilica' : slug(p));
  for (const p of PAGES) for (const lang of [...LANGS, 'uk']) {
    const page = { ...p, t: p[lang], ships: p.kind === 'liner' ? others(p) : null }, c = context(lang, { slug: slug(p), img: 'img/', photo: (id) => { const q = PHOTOS[id] || story(id).photo, to = `img/st/${id}.webp`; copyFileSync(join(ROOT, q.src), join(dir, to)); return { src: to, credit: q.credit }; }, home: `${TODAY}/`, game: (id) => `${TODAY}/${query({ place: id, lang })}`, page: (q, l) => `#${key(typeof q === 'string' ? byId[q] : q)}-${l}`, tour: (place) => bookingLink(lang, place ? story(place).es.name : '') || '#tour' });
    writeFileSync(join(dir, 'page', `${key(p)}-${lang}.json`), JSON.stringify({ title: p[lang].title, desc: p[lang].desc, path: p.path[lang] || p.path.es, body: body(c, page) }));
  }
  writeFileSync(join(dir, 'page.css'), css('font/', PAGES).replace(/src:url\(font\/(\d+)\.woff2\) format\("woff2"\)\}/g, 'src:url(font/$1.woff2) format("woff2");unicode-range:U+0000-024F,U+2000-206F,U+20AC,U+2212}@font-face{font-family:"Alegreya Sans";font-weight:$1;font-display:swap;src:url(font/$1-cyr.woff2) format("woff2");unicode-range:U+0400-045F,U+0490-0491,U+04B0-04B1}'));
  writeFileSync(join(dir, 'page.js'), js(PAGES)); console.log('sample', dir);
}
if (!out && !sample) { console.log('say --out <folder>, --here or --sample <folder>'); process.exitCode = 1; }
