// Which address the files of the game name as its own: for tools/set-site.mjs and tools/test-address.mjs
import { readFileSync } from 'node:fs';
import { SITE } from '../../src/config.js';

export const meta = (file) => { const s = readFileSync(file, 'utf8'), out = {}; for (const m of s.matchAll(/<(?:meta (?:property|name)|link rel)="([^"]+)" (?:content|href)="([^"]*)"/g)) out[m[1]] = m[2]; return out; };
export function siteOf() { return { site: SITE, base: meta('index.html')['og:url'].replace(/\/$/, '') }; }
