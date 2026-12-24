// The pages for Google (tools/build-pages.mjs), built into a temporary folder and read back: node tools/test-pages.mjs [folder that is already built]
import { readFileSync, existsSync, mkdtempSync, readdirSync, statSync, rmSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { hours } from './pages/doors.mjs'; import { MORE } from './pages/liner.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), own = !process.argv[2], dir = own ? mkdtempSync(join(tmpdir(), 'pages-')) : resolve(process.argv[2]);
if (own) execFileSync(process.execPath, [join(HERE, 'build-pages.mjs'), '--out', dir, '--site', 'https://example.pages.dev'], { stdio: 'ignore' });
let bad = 0, n = 0; const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log('✗', what, more); } };
const size = (f) => { const b = readFileSync(f); for (let i = 2; i < b.length;) { if (b[i] !== 255) return ''; const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return `${b.readUInt16BE(i + 7)}x${b.readUInt16BE(i + 5)}`; i += 2 + b.readUInt16BE(i + 2); } return ''; };
const files = [], seen = new Map(); const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) files.push(p); } }; walk(dir);
const one = (s, re) => { const m = [...s.matchAll(re)]; return m.length === 1 ? m[0][1] : null; }, site = one(readFileSync(join(dir, files[0].slice(dir.length + 1)), 'utf8'), /<link rel="canonical" href="(https:\/\/[^/"]+(?:\/tuktuk-alicante-vr)?)\/[^"]*">/g), alts = new Map();
for (const file of files) {
  const path = file.slice(dir.length + 1).replace(/index\.html$/, ''), s = readFileSync(file, 'utf8'), lang = path.slice(0, 2), body = s.slice(s.indexOf('<body')), text = body.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ');
  const title = one(s, /<title>([^<]*)<\/title>/g), desc = one(s, /<meta name="description" content="([^"]*)">/g);
  ok(`${path} title`, title && title.length >= 30 && title.length <= 65, `${title && title.length}: ${title}`); ok(`${path} description`, desc && desc.length >= 90 && desc.length <= 160, `${desc && desc.length}`);
  ok(`${path} one h1`, (s.match(/<h1[ >]/g) || []).length === 1); ok(`${path} lang`, s.includes(`<html lang="${lang}">`)); ok(`${path} canonical`, s.includes(`<link rel="canonical" href="${site}/${path}">`));
  ok(`${path} no holes`, !/undefined|NaN|\[object|\bnull\b/.test(body.replace(/<script[\s\S]*?<\/script>|auf null\b/g, '')), (body.match(/.{30}(undefined|NaN|\[object|\bnull\b).{20}/) || [''])[0]);
  ok(`${path} no Cyrillic`, !/[а-яіїєґ]/i.test(text), (text.match(/.{0,20}[а-яіїєґ]+.{0,20}/i) || [''])[0]); ok(`${path} no old name`, !/Crazy Tuk/.test(s)); ok(`${path} no long dash`, !/[—]/.test(text), (text.match(/.{20}—.{20}/) || [''])[0]);
  const ld = one(s, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g); let g = null; try { g = JSON.parse(ld)['@graph']; } catch { /* below */ } ok(`${path} data for Google`, g && g.length === 2 && g[0].name && g[0].url === `${site}/${path}`);
  const share = one(s, /<meta property="og:image" content="([^"]+)">/g), jpg = share && join(dir, share.slice(site.length + 1)); ok(`${path} picture to share`, jpg && existsSync(jpg) && size(jpg) === '1200x630', `${share} ${jpg && existsSync(jpg) ? size(jpg) : 'is not there'}`);
  if (g && g[0].geo) ok(`${path} is in Alicante`, Math.abs(g[0].geo.latitude - 38.345) < 0.02 && Math.abs(g[0].geo.longitude + 0.481) < 0.02);
  for (const m of s.matchAll(/<link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)">/g)) { const p = m[2].slice(site.length + 1); ok(`${path} → ${m[1]}`, existsSync(join(dir, p, 'index.html')), p); alts.set(path, [...(alts.get(path) || []), p]); }
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  const every = [...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); ok(`${path} every id once`, every.length === ids.size, every.filter((x, i) => every.indexOf(x) !== i).join(' '));
  for (const m of body.matchAll(/class="dot[^"]*"[^>]*style="left:([\d.-]+)%;top:([\d.-]+)%/g)) ok(`${path} number inside the picture`, +m[1] >= 2 && +m[1] <= 98 && +m[2] >= 2 && +m[2] <= 98, `${m[1]} ${m[2]}`);
  for (const h of (g && g[0].openingHoursSpecification) || []) ok(`${path} hours for Google`, /^\d\d:\d\d$/.test(h.opens) && /^\d\d:\d\d$/.test(h.closes) && h.opens < h.closes && (!h.validFrom || h.validFrom <= h.validThrough), JSON.stringify(h));
  seen.set(path, { title, desc, shape: ['li', 'h2', 'h3', 'dt', 'img', 'details'].map((t) => (body.match(new RegExp(`<${t}[ >]`, 'g')) || []).length).join(' '), links: new Set([...body.matchAll(/href="(\.\.\/[^"?#]*)"/g)].map((m) => join(path, m[1]).replace(/\/?$/, '/'))) });
  for (const m of body.matchAll(/(?:href|src)="([^"]+)"|srcset="([^"]+)"/g)) for (const u of m[1] ? [m[1]] : m[2].split(',').map((x) => x.trim().split(' ')[0])) {
    if (/^(https?:|tel:|mailto:|data:)/.test(u)) continue; if (u[0] === '#') { ok(`${path} ${u}`, ids.has(u.slice(1))); continue; }
    const p = join(dir, path, u.split('?')[0]), root = resolve(p) === resolve(dir); ok(`${path} ${u}`, root || existsSync(p));
  }
  for (const m of body.matchAll(/<img [^>]*>/g)) ok(`${path} picture has words and a size`, / alt="[^"]+"/.test(m[0]) && / width="\d+" height="\d+"/.test(m[0]), m[0].slice(0, 90));
}
for (const [p, L] of alts) for (const q of L) ok(`${p} and ${q} know each other`, (alts.get(q) || []).includes(p));
const map = readFileSync(join(dir, 'sitemap.xml'), 'utf8'); for (const f of files) { const p = f.slice(dir.length + 1).replace(/index\.html$/, ''); ok(`${p} in the sitemap`, map.includes(`<loc>${site}/${p}</loc>`)); }
// one page is not another: no two with the same title or description; the three languages of a page have the same parts; each page can be reached from another one
for (const k of ['title', 'desc']) { const by = new Map(); for (const [p, v] of seen) { ok(`${p} its own ${k}`, !by.has(v[k]), by.get(v[k])); by.set(v[k], p); } }
for (const [p, L] of alts) for (const q of L) ok(`${p} is built like ${q}`, seen.get(p).shape === seen.get(q).shape, `${seen.get(p).shape} | ${seen.get(q).shape}`);
for (const p of seen.keys()) ok(`${p} has a way in`, [...seen].some(([q, v]) => !alts.get(p).includes(q) && v.links.has(p)));
if (own) rmSync(dir, { recursive: true, force: true });
// the same pages once the landing page stands at the root (docs/address.md): the root is no longer the game, so no button may lead there by a relative link
if (own) {
  const at = mkdtempSync(join(tmpdir(), 'pages-')), base = 'https://example.pages.dev'; execFileSync(process.execPath, [join(HERE, 'build-pages.mjs'), '--out', at, '--site', base, '--landed'], { stdio: 'ignore' });
  for (const path of seen.keys()) {
    const s = readFileSync(join(at, path, 'index.html'), 'utf8'), lang = path.slice(0, 2), to = [...s.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    ok(`${path} the logo leads to the landing page`, s.includes(`<a class="brand" href="${base}/${lang}">`)); ok(`${path} the game is at /play`, to.some((u) => u.startsWith(`${base}/play?`) && u.endsWith(`from=google&lang=${lang}`)));
    ok(`${path} nothing leads to the old root`, !to.some((u) => /^(\.\.\/)+(\?|$)/.test(u)), to.find((u) => /^(\.\.\/)+(\?|$)/.test(u))); ok(`${path} a copy leads to the site`, s.includes("location.replace(document.querySelector('link[rel=canonical]').href")); ok(`${path} its guests are counted`, s.includes(`/count', '{"e":"page","from":"google"}')`));
  }
  const all = readFileSync(join(at, 'sitemap.xml'), 'utf8'); for (const l of ['', 'es', 'en', 'de', 'uk']) ok(`the landing page /${l} in the sitemap`, all.includes(`<loc>${base}/${l}</loc>`));
  ok('robots.txt names the sitemap', readFileSync(join(at, 'robots.txt'), 'utf8').includes(`Sitemap: ${base}/sitemap.xml`)); rmSync(at, { recursive: true, force: true });
}
// the places: a walk is as long one way as the other, and a ship that stops at a place links to its page
const church = (await import('./pages/basilica.mjs')).default, places = Object.fromEntries((await Promise.all(readdirSync(join(HERE, 'pages/places')).map(async (f) => (await import(`./pages/places/${f}`)).default))).map((p) => [p.id, p]));
for (const p of Object.values(places)) for (const [id, m] of p.walks) { const back = places[id] && places[id].walks.find(([q]) => q === p.id); if (back) ok(`${p.id} and ${id}: the same metres both ways`, Math.abs(back[1] - m) <= Math.max(25, m * 0.06), `${m} and ${back[1]}`); }
// the days ashore: can they be walked, and is each door open when the reader stands at it
const metres = JSON.parse(readFileSync(join(HERE, 'pages/city-view.json'), 'utf8')).metres, POINT = { off: 'terminal', back: 'terminal', stamps: 'hall', crafts: 'faz' }, min = (t) => { const [a, b] = t.split(':'); return +a * 60 + +b; };
const STAY = { lift: 8, castle: 45, cruz: 14, maria: 14, market: 30, hall: 9, nicolas: 8, lunch: 40, maca: 35, race: 35, beach: 14, expl: 9, luceros: 10, canalejas: 12, castanos: 15, stamps: 12, crafts: 8, rest: 60, tapas: 25 };
for (const f of ['msc-divina.mjs', ...readdirSync(join(HERE, 'pages/calls')).map((x) => 'calls/' + x)]) {
  const p = (await import(`./pages/${f}`)).default, S = p.stops, [from, to] = p.port.map(min); let place = 0;
  const step = (a, b) => (a === b || [a, b].sort().join() === 'castle,lift' ? 0 : metres[`${a}>${b}`] || metres[`${b}>${a}`] || NaN), full = p.walk.split(' ');
  for (let i = 0; i < S.length; i++) {
    const s = S[i], next = S[i + 1], t = min(s.time), who = `${p.ship} ${s.time} ${s.key}`;
    if (!next) { ok(`${who}: on board in time`, t + S[i - 1].m / 75 <= to - 40, `${to - t - S[i - 1].m / 75} min left`); continue; }
    ok(`${who}: metres`, Number.isFinite(s.m)); const walk = next.key === 'back' ? 0 : s.m / 75, leave = min(next.time) - walk - (next.key === 'castle' && s.key === 'lift' ? 5 : 0);
    if (s.key === 'off') ok(`${who}: after the ship is in`, t >= from + 10); else ok(`${who}: time to stay`, leave - t >= (s.outside ? 5 : STAY[s.key]) - 0.5, `${(leave - t).toFixed(0)} min, wants ${STAY[s.key]}`);
    const H = ['lift', 'castle', 'maria', 'market', 'hall', 'nicolas', 'maca', 'race', 'stamps', 'crafts'].includes(s.key) && !s.outside ? hours(s.key, p.date, p.holiday) : false;
    if (MORE[s.key]) for (const l of ['es', 'en', 'de']) { const to = (places[MORE[s.key][0]] || church).path[l]; ok(`${who}: links to ${to}`, seen.get(p.path[l]).links.has(to)); }
    if (H !== false) ok(`${who}: the door is open`, H && H.some(([a, b]) => t >= a && Math.min(leave, t + STAY[s.key]) <= b), JSON.stringify(H));
    const a = POINT[s.key] || s.key, b = POINT[next.key] || next.key; if (['lunch', 'tapas', 'rest'].some((k) => k === s.key || k === next.key) || !s.m) continue;
    let j = full.indexOf(a, place), k = full.indexOf(b, j + 1), sum = 0; ok(`${who}: is on the walk`, j >= 0 && k > j, p.walk); for (let q = j; q < k; q++) sum += step(full[q], full[q + 1]); place = j; ok(`${who}: ${s.m} m to the next stop`, Math.abs(sum - s.m) <= Math.max(70, sum * 0.08), `${sum} m by the streets`);
  }
}
// the pages in the repository (build-pages.mjs --here): none while there is no address of our own, then exactly what the builder makes of today's texts, hours and number
if (own) {
  const ROOT = join(HERE, '..'), { SITE } = await import('../src/config.js'), LANGS = ['es', 'en', 'de'], text = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : null);
  const pagesIn = (d) => LANGS.flatMap((l) => (existsSync(join(d, l)) ? readdirSync(join(d, l)).map((f) => `${l}/${f}/index.html`) : [])).sort();
  const there = pagesIn(ROOT), map = text(join(ROOT, 'sitemap.xml'));
  if (!SITE) ok('no pages in the repository while there is no address', !there.length && map === null, there.slice(0, 3).join(' '));
  else {
    const at = mkdtempSync(join(tmpdir(), 'pages-')), day = /<!-- built (\d{4}-\d\d-\d\d)/.exec(map || '');
    execFileSync(process.execPath, [join(HERE, 'build-pages.mjs'), '--out', at, '--site', SITE, ...(day ? ['--today', day[1]] : [])], { stdio: 'ignore' });
    const fresh = pagesIn(at), old = [...new Set([...fresh, ...there, 'sitemap.xml', 'robots.txt'])].filter((f) => text(join(at, f)) !== text(join(ROOT, f)));
    ok('the pages in the repository are those of today: node tools/build-pages.mjs --here', !old.length, `${old.length} differ: ${old.slice(0, 3).join(' ')}`);
    rmSync(at, { recursive: true, force: true });
  }
}
console.log(bad ? `${bad} of ${n} checks failed` : `${files.length} pages, ${n} checks passed`); process.exitCode = bad ? 1 : 0;
