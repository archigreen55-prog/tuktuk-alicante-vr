// The address for everybody, written into every place that names it: SITE in src/config.js (links to friends, the way back to the landing page, the pages the server lets in),
// the previews for messengers in index.html (the game, at /play there), README.md, the landing page, which is built again, and the pages for Google, which are built into the
// repository (es/, en/, de/, sitemap.xml, robots.txt). docs/address.md tells the whole move.
//   node tools/set-site.mjs                              shows the address in use
//   node tools/set-site.mjs https://name.pages.dev       writes a new one; it must already open this game (--force: do not ask it)
// Then: node tools/bump-version.mjs, node tools/check-all.mjs.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fullName } from '../src/config.js';
import { siteOf } from './lib/site.mjs';

const now = siteOf(), [arg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!arg) { console.log(now.base); process.exit(0); }
const url = new URL(arg), next = url.origin;
if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash) throw new Error(`an https address without a path is needed, not ${arg}`);
if (!process.argv.includes('--force')) {
  const v = await fetch(`${next}/version.json`, { cache: 'no-store' }).then((r) => r.json()).catch(() => null), title = await fetch(`${next}/play`).then((r) => r.text()).catch(() => '');
  if (!v || !v.version || !title.includes(`<title>${fullName()}</title>`)) throw new Error(`${next}/play does not open this game`);
  console.log(`${next} opens version ${v.version}`);
}
const put = (file, from, to) => { const s = readFileSync(file, 'utf8'); if (!s.includes(from)) throw new Error(`${file}: ${from} not found`); writeFileSync(file, s.replaceAll(from, to)); console.log(file); };
put('src/config.js', `export const SITE = '${now.site}';`, `export const SITE = '${next}';`);
put('index.html', `"${now.game}"`, `"${next}/play"`); put('index.html', `${now.base}/`, `${next}/`);
put('README.md', `${now.base}/`, `${next}/`);
execFileSync(process.execPath, ['tools/make-landing.mjs'], { stdio: 'inherit' });   // in a process of its own: it reads the new address
execFileSync(process.execPath, ['tools/build-pages.mjs', '--here'], { stdio: 'inherit' });
