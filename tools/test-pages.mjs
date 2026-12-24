// The pages for Google (tools/build-pages.mjs), built into a temporary folder and read back: node tools/test-pages.mjs [folder that is already built]
import { readFileSync, existsSync, mkdtempSync, readdirSync, statSync, rmSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { hours } from './pages/doors.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), own = !process.argv[2], dir = own ? mkdtempSync(join(tmpdir(), 'pages-')) : resolve(process.argv[2]);
if (own) execFileSync(process.execPath, [join(HERE, 'build-pages.mjs'), '--out', dir, '--site', 'https://example.pages.dev'], { stdio: 'ignore' });
let bad = 0, n = 0; const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log('✗', what, more); } };
const size = (f) => { const b = readFileSync(f); for (let i = 2; i < b.length;) { if (b[i] !== 255) return ''; const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return `${b.readUInt16BE(i + 7)}x${b.readUInt16BE(i + 5)}`; i += 2 + b.readUInt16BE(i + 2); } return ''; };
const files = []; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) files.push(p); } }; walk(dir);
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
  for (const m of body.matchAll(/(?:href|src)="([^"]+)"|srcset="([^"]+)"/g)) for (const u of m[1] ? [m[1]] : m[2].split(',').map((x) => x.trim().split(' ')[0])) {
    if (/^(https?:|tel:|mailto:|data:)/.test(u)) continue; if (u[0] === '#') { ok(`${path} ${u}`, ids.has(u.slice(1))); continue; }
    const p = join(dir, path, u.split('?')[0]), root = resolve(p) === resolve(dir); ok(`${path} ${u}`, root || existsSync(p));
  }
  for (const m of body.matchAll(/<img [^>]*>/g)) ok(`${path} picture has words and a size`, / alt="[^"]+"/.test(m[0]) && / width="\d+" height="\d+"/.test(m[0]), m[0].slice(0, 90));
}
for (const [p, L] of alts) for (const q of L) ok(`${p} and ${q} know each other`, (alts.get(q) || []).includes(p));
const map = readFileSync(join(dir, 'sitemap.xml'), 'utf8'); for (const f of files) { const p = f.slice(dir.length + 1).replace(/index\.html$/, ''); ok(`${p} in the sitemap`, map.includes(`<loc>${site}/${p}</loc>`)); }
if (own) rmSync(dir, { recursive: true, force: true });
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
    if (H !== false) ok(`${who}: the door is open`, H && H.some(([a, b]) => t >= a && Math.min(leave, t + STAY[s.key]) <= b), JSON.stringify(H));
    const a = POINT[s.key] || s.key, b = POINT[next.key] || next.key; if (['lunch', 'tapas', 'rest'].some((k) => k === s.key || k === next.key) || !s.m) continue;
    let j = full.indexOf(a, place), k = full.indexOf(b, j + 1), sum = 0; ok(`${who}: is on the walk`, j >= 0 && k > j, p.walk); for (let q = j; q < k; q++) sum += step(full[q], full[q + 1]); place = j; ok(`${who}: ${s.m} m to the next stop`, Math.abs(sum - s.m) <= Math.max(70, sum * 0.08), `${sum} m by the streets`);
  }
}
console.log(bad ? `${bad} of ${n} checks failed` : `${files.length} pages, ${n} checks passed`); process.exitCode = bad ? 1 : 0;
