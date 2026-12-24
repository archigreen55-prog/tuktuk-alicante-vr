// Which address and which name the files of the game carry: for tools/set-site.mjs, tools/set-name.mjs and tools/test-address.mjs
import { readFileSync } from 'node:fs';
import { SITE, fullName } from '../../src/config.js';

export const meta = (file) => { const s = readFileSync(file, 'utf8'), out = {}; for (const m of s.matchAll(/<(?:meta (?:property|name)|link rel)="([^"]+)" (?:content|href)="([^"]*)"/g)) out[m[1]] = m[2]; return out; };
const PICTURE = '/assets/og-image.jpg';
// site: as in src/config.js; base: where the files of the game are; game: where the game itself is opened (at /play on its own address, _redirects)
export function siteOf() { const { 'og:image': img, 'og:url': game } = meta('index.html'); return { site: SITE, base: img.slice(0, -PICTURE.length), game }; }

// the places outside the modules that show the name of the game, as they stand in the files: [file, text]; the landing page takes it from src/config.js (tools/make-landing.mjs)
export function named(game) {
  const full = fullName(game), { name } = game, big = name.toUpperCase();
  return [
    ['index.html', `<title>${full}</title>`], ['index.html', `<meta property="og:site_name" content="${full}">`], ['index.html', `<meta property="og:title" content="${full}">`], ['index.html', `<meta name="twitter:title" content="${full}">`],
    ['index.html', `<meta property="og:image:alt" content="${name}: a tuk-tuk`], ['index.html', `<div class="ts-name">${big}</div><div class="ts-sub">${game.city.toUpperCase()}</div>`],
    ['manifest.webmanifest', `"name": "${full}"`], ['manifest.webmanifest', `"short_name": "${name}"`],
    ['sw.js', `<title>${name}</title>`], ['sw.js', `<h1>${big}</h1>`], ['404.html', `<title>${name}</title>`], ['404.html', `<h1>${big}</h1>`],
    ['stats.html', `<title>Лічильник ${name}</title>`], ['stats.html', `<h1>Лічильник ${name}</h1>`],
    ['README.md', `# ${full}`], ['docs/STATUS.md', `# ${full} — `],
  ];
}
