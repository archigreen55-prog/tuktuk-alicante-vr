// The lists of index.html (what the first screen asks for at once) against the files: every name exists, every level, race and wall photo is named,
// every module of src/ is in the import map, and nothing of the first screen comes from another site.
// Usage: node tools/test-preload.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), html = readFileSync(root + 'index.html', 'utf8');
let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const list = (name, end) => { const m = new RegExp(`const ${name} = (\\[[^\\]]*\\])`).exec(html); return m ? JSON.parse(m[1].replaceAll("'", '"')) : []; };
const data = list('DATA'), walls = list('WALLS'), json = (dir) => readdirSync(root + 'data/' + dir).filter((f) => f.endsWith('.json')).map((f) => `${dir}/${f}`);
check(data.length > 15, `data files named: ${data.length}`);
const gone = data.filter((f) => !existsSync(root + 'data/' + f)); check(!gone.length, 'every named data file exists', gone.join(', '));
const forgot = [...json('levels'), ...json('races')].filter((f) => !data.includes(f)); check(!forgot.length, 'every level and race is named', forgot.join(', '));
const used = [...readFileSync(root + 'src/city/real/index.js', 'utf8').matchAll(/\[((?:'\w+',? ?)+)\]\.map\(\(n\) => TX\.(?:surfaceSet|photo)/g)].flatMap((m) => m[1].match(/\w+/g)).sort();
check(used.length > 5 && used.join() === [...walls].sort().join(), 'the wall photos are the ones the city uses', `${used.join()} / ${walls.join()}`);
const relief = [...(/flatMap\(\(n\) => \[n \+ '\/normal\.jpg'/.test(html) ? /: (\[[^\]]*\])\.flatMap/.exec(html)[1].match(/\w+/g) : [])];
const pictures = [...walls.map((n) => n + '/color.webp'), 'plaster/wave.webp', ...relief.flatMap((n) => [n + '/normal.jpg', n + '/rough.jpg'])].filter((f) => !existsSync(root + 'assets/real/' + f));
check(relief.length > 3 && !pictures.length, 'every wall photo exists', pictures.join(', '));
const { imports } = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]), src = []; (function walk(d) { for (const e of readdirSync(root + d, { withFileTypes: true })) if (e.isDirectory()) walk(d + '/' + e.name); else if (e.name.endsWith('.js')) src.push('./' + d + '/' + e.name); })('src');
const out = src.filter((f) => !imports[f]), extra = Object.keys(imports).filter((k) => k.startsWith('./src/') && !src.includes(k)); check(!out.length && !extra.length, `the import map names every module (${src.length}); if not, run tools/bump-version.mjs`, [...out, ...extra].join(', '));
const far = Object.values(imports).filter((u) => !u.startsWith('./')); check(!far.length, 'no module comes from another site', far.join(', '));
const three = [imports.three, imports['three/addons/']].map((u) => root + u.replace(/\?.*/, '')).filter((f) => !existsSync(f)); check(!three.length, 'three.js is in vendor/', three.join(', '));
console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
