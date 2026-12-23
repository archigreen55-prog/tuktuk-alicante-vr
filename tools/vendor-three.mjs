// Puts three.js into vendor/three, minified: the game then asks nothing from other sites. On mobile data that is one address
// instead of two and less than half of the bytes, and no third party sees the players.
//   mkdir /tmp/v && cd /tmp/v && npm i three@0.186.1 esbuild      # any folder outside the repository
//   node tools/vendor-three.mjs /tmp/v
// Writes vendor/three/three.min.js (the whole library in one file), vendor/three/addons/** (only the add-ons that src/ names, with
// what they import) and the licence; index.html names both in its import map. Run it again for another version or a new add-on.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = fileURLToPath(new URL('..', import.meta.url)), from = process.argv[2];
if (!from) throw new Error('usage: node tools/vendor-three.mjs <folder with node_modules/three and node_modules/esbuild>');
const pkg = join(from, 'node_modules/three'), out = join(root, 'vendor/three');
const { build, transform } = createRequire(pathToFileURL(join(from, 'x.js')))('esbuild');
const version = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).version, banner = `// three.js ${version}, MIT licence (LICENSE), minified by tools/vendor-three.mjs\n`;

rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
await build({ stdin: { contents: "export * from 'three';", resolveDir: from }, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', banner: { js: banner.trim() }, outfile: join(out, 'three.min.js') });
writeFileSync(join(out, 'LICENSE'), readFileSync(join(pkg, 'LICENSE')));

const names = new Set(), done = new Set();
(function walk(dir) { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) for (const m of readFileSync(p, 'utf8').matchAll(/(?:from\s*|import\(\s*)'three\/addons\/([^']+)'/g)) names.add(m[1]); } })(join(root, 'src'));
async function add(name) {
  if (done.has(name)) return; done.add(name);
  const code = readFileSync(join(pkg, 'examples/jsm', name), 'utf8'), r = await transform(code, { minify: true, format: 'esm', target: 'es2022', legalComments: 'inline' });
  mkdirSync(dirname(join(out, 'addons', name)), { recursive: true }); writeFileSync(join(out, 'addons', name), banner + r.code);
  for (const m of code.matchAll(/^\s*(?:import|export)[^;]*?from\s*'(\.[^']+)'/gm)) await add(join(dirname(name), m[1]).split('\\').join('/'));
}
for (const n of [...names].sort()) await add(n);

const file = join(root, 'index.html'), html = readFileSync(file, 'utf8');
writeFileSync(file, html.replace(/"three": "[^"]*"/, `"three": "./vendor/three/three.min.js?v=${version}"`).replace(/"three\/addons\/": "[^"]*"/, '"three/addons/": "./vendor/three/addons/"'));
console.log(`three.js ${version}: vendor/three, add-ons: ${[...done].join(', ')}`);
