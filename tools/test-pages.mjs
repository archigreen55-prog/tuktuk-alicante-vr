// The pages for Google (tools/build-pages.mjs), built into a temporary folder and read back: node tools/test-pages.mjs [folder that is already built]
import { readFileSync, existsSync, mkdtempSync, readdirSync, statSync, rmSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { tmpdir } from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url)), own = !process.argv[2], dir = own ? mkdtempSync(join(tmpdir(), 'pages-')) : resolve(process.argv[2]);
if (own) execFileSync(process.execPath, [join(HERE, 'build-pages.mjs'), '--out', dir, '--site', 'https://example.pages.dev'], { stdio: 'ignore' });
let bad = 0, n = 0; const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log('✗', what, more); } };
const files = []; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html')) files.push(p); } }; walk(dir);
const one = (s, re) => { const m = [...s.matchAll(re)]; return m.length === 1 ? m[0][1] : null; }, site = one(readFileSync(join(dir, files[0].slice(dir.length + 1)), 'utf8'), /<link rel="canonical" href="(https:\/\/[^/"]+(?:\/tuktuk-alicante-vr)?)\/[^"]*">/g), alts = new Map();
for (const file of files) {
  const path = file.slice(dir.length + 1).replace(/index\.html$/, ''), s = readFileSync(file, 'utf8'), lang = path.slice(0, 2), body = s.slice(s.indexOf('<body')), text = body.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ');
  const title = one(s, /<title>([^<]*)<\/title>/g), desc = one(s, /<meta name="description" content="([^"]*)">/g);
  ok(`${path} title`, title && title.length >= 30 && title.length <= 65, `${title && title.length}: ${title}`); ok(`${path} description`, desc && desc.length >= 90 && desc.length <= 160, `${desc && desc.length}`);
  ok(`${path} one h1`, (s.match(/<h1[ >]/g) || []).length === 1); ok(`${path} lang`, s.includes(`<html lang="${lang}">`)); ok(`${path} canonical`, s.includes(`<link rel="canonical" href="${site}/${path}">`));
  ok(`${path} no holes`, !/undefined|NaN|\[object|\bnull\b/.test(body.replace(/<script[\s\S]*?<\/script>/g, '')), (body.match(/.{30}(undefined|NaN|\[object|\bnull\b).{20}/) || [''])[0]);
  ok(`${path} no Cyrillic`, !/[а-яіїєґ]/i.test(text), (text.match(/.{0,20}[а-яіїєґ]+.{0,20}/i) || [''])[0]); ok(`${path} no old name`, !/Crazy Tuk/.test(s)); ok(`${path} no long dash`, !/[—]/.test(text), (text.match(/.{20}—.{20}/) || [''])[0]);
  const ld = one(s, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g); let g = null; try { g = JSON.parse(ld)['@graph']; } catch { /* below */ } ok(`${path} data for Google`, g && g.length === 2 && g[0].name && g[0].url === `${site}/${path}`);
  if (g && g[0].geo) ok(`${path} is in Alicante`, Math.abs(g[0].geo.latitude - 38.345) < 0.02 && Math.abs(g[0].geo.longitude + 0.481) < 0.02);
  for (const m of s.matchAll(/<link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)">/g)) { const p = m[2].slice(site.length + 1); ok(`${path} → ${m[1]}`, existsSync(join(dir, p, 'index.html')), p); alts.set(path, [...(alts.get(path) || []), p]); }
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const m of body.matchAll(/(?:href|src)="([^"]+)"|srcset="([^"]+)"/g)) for (const u of m[1] ? [m[1]] : m[2].split(',').map((x) => x.trim().split(' ')[0])) {
    if (/^(https?:|tel:|data:)/.test(u)) continue; if (u[0] === '#') { ok(`${path} ${u}`, ids.has(u.slice(1))); continue; }
    const p = join(dir, path, u.split('?')[0]), root = resolve(p) === resolve(dir); ok(`${path} ${u}`, root || existsSync(p));
  }
  for (const m of body.matchAll(/<img [^>]*>/g)) ok(`${path} picture has words and a size`, / alt="[^"]+"/.test(m[0]) && / width="\d+" height="\d+"/.test(m[0]), m[0].slice(0, 90));
}
for (const [p, L] of alts) for (const q of L) ok(`${p} and ${q} know each other`, (alts.get(q) || []).includes(p));
const map = readFileSync(join(dir, 'sitemap.xml'), 'utf8'); for (const f of files) { const p = f.slice(dir.length + 1).replace(/index\.html$/, ''); ok(`${p} in the sitemap`, map.includes(`<loc>${site}/${p}</loc>`)); }
if (own) rmSync(dir, { recursive: true, force: true });
console.log(bad ? `${bad} of ${n} checks failed` : `${files.length} pages, ${n} checks passed`); process.exitCode = bad ? 1 : 0;
