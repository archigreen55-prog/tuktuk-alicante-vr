// The name of the game, written into every place that shows it: GAME in src/config.js (the title, the booking message, reports) and the files that are no modules (index.html,
// manifest, sw.js, 404.html, stats.html, README, docs/STATUS.md; the list is named() in tools/lib/site.mjs, tools/test-address.mjs checks it). The landing page is built again.
//   node tools/set-name.mjs                       shows the name in use
//   node tools/set-name.mjs Fantastuk Alicante    "Fantastuk: Alicante", under the icon only "Fantastuk"
//   node tools/set-name.mjs Alicantuk             one word: the city is in the name already
// The arcade ride has a name of its own (title.crazy, ph.crazy in src/i18n/*.js). Then: node tools/bump-version.mjs, node tools/check-all.mjs.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { GAME, fullName } from '../src/config.js';
import { named } from './lib/site.mjs';

const [name, city = ''] = process.argv.slice(2);
if (!name) { console.log(fullName()); process.exit(0); }
if (/[<>"'`&\\$]/.test(name + city)) throw new Error('a name without quotes and angle brackets is needed: it stands in HTML and in code');
const old = named(GAME), next = named({ name, city }), files = new Map([['src/config.js', readFileSync('src/config.js', 'utf8')]]);
const swap = (file, from, to) => { const s = files.get(file) ?? readFileSync(file, 'utf8'); if (s.split(from).length !== 2) throw new Error(`${file}: "${from}" must stand there once`); files.set(file, s.replace(from, () => to)); };
swap('src/config.js', `export const GAME = { name: '${GAME.name}', city: '${GAME.city}' };`, `export const GAME = { name: '${name}', city: '${city}' };`);
old.forEach(([file, from], i) => swap(file, from, next[i][1]));
for (const [file, text] of files) { writeFileSync(file, text); console.log(file); }
execFileSync(process.execPath, ['tools/make-landing.mjs'], { stdio: 'inherit' });   // in a process of its own: it reads the new name
