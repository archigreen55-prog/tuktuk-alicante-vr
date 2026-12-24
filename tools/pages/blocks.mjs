// The one drawing that only this page has, each in blocks/<kind>.mjs: { html: (c, page, words) => section, css, js }. css and js go only into the pages that use the drawing.
// What moves is a gift on top: without a script everything is there to read. In js `root` is the page, `still` says that the visitor asked for no motion.
import { readdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = join(dirname(fileURLToPath(import.meta.url)), 'blocks'), names = readdirSync(DIR).filter((f) => f.endsWith('.mjs') && f !== 'kit.mjs').map((f) => f.slice(0, -4));
export const BLOCKS = Object.fromEntries(await Promise.all(names.map(async (n) => [n, (await import(`./blocks/${n}.mjs`)).default])));
