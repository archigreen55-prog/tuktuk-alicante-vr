// Which address and which name the files of the game carry: for tools/set-site.mjs, tools/set-name.mjs and tools/test-address.mjs
import { readFileSync } from 'node:fs';
import { SITE, fullName } from '../../src/config.js';

export const meta = (file) => { const s = readFileSync(file, 'utf8'), out = {}; for (const m of s.matchAll(/<(?:meta (?:property|name)|link rel)="([^"]+)" (?:content|href)="([^"]*)"/g)) out[m[1]] = m[2]; return out; };
export function siteOf() { return { site: SITE, base: meta('index.html')['og:url'].replace(/\/$/, '') }; }

// the places outside the modules that show the name of the game, as they stand in the files: [file, text]
export function named(game) {
  const full = fullName(game), { name } = game, big = name.toUpperCase(), logo = big.replace('TUK', '<span>TUK</span>');   // the second page: TUK in yellow
  return [
    ['index.html', `<title>${full}</title>`], ['index.html', `<meta property="og:site_name" content="${full}">`], ['index.html', `<meta property="og:title" content="${full}">`], ['index.html', `<meta name="twitter:title" content="${full}">`],
    ['index.html', `<meta property="og:image:alt" content="${name}: a tuk-tuk`], ['index.html', `<div class="ts-name">${big}</div><div class="ts-sub">${game.city.toUpperCase()}</div>`],
    ['manifest.webmanifest', `"name": "${full}"`], ['manifest.webmanifest', `"short_name": "${name}"`],
    ['sw.js', `<title>${name}</title>`], ['sw.js', `<h1>${big}</h1>`], ['404.html', `<title>${name}</title>`], ['404.html', `<h1>${big}</h1>`],
    ['stats.html', `<title>Лічильник ${name}</title>`], ['stats.html', `<h1>Лічильник ${name}</h1>`],
    ['landing/index.html', `<a class="logo" href="#top">${logo}</a>`], ['landing/index.html', `<h1>${logo.replace(' ', '<br>')}</h1>`], ['landing/index.html', `<title>${full} — `], ['landing/index.html', `<meta property="og:site_name" content="${full}">`], ['landing/index.html', `<meta property="og:title" content="${full}">`],
    ['landing/index.html', `titleAlt: 'The ${name} title screen on a phone`], ['landing/index.html', `titleAlt: 'Заставка ${name} на телефоні`], ['landing/index.html', `footerLeft: '${full} · game`], ['landing/index.html', `footerLeft: '${full} · гра`],
    ['README.md', `# ${full}`], ['docs/STATUS.md', `# ${full} — `],
  ];
}
