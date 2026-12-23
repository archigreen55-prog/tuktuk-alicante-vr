// The hills beyond the edge of the play area: the 5 m terrain model of the Spanish IGN on the 30 m lattice of src/city/real/outskirtsGrid.js.
// Usage: node tools/build-outskirts-dem.mjs <file>   -> writes data/outskirts-dem.bin (Int16, decimetres; -30 = under the sea)
// <file>: the answer of https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&REQUEST=GetCoverage&VERSION=2.0.1&COVERAGEID=Elevacion4258_5&FORMAT=ArcGrid&SUBSET=lat(38.3300,38.3660)&SUBSET=long(-0.5100,-0.4580)
// Data: MDT05 © Instituto Geográfico Nacional (CNIG), CC BY 4.0.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { lattice } from '../src/city/real/outskirtsGrid.js';
const root = fileURLToPath(new URL('..', import.meta.url)), { meta } = JSON.parse(await readFile(root + 'data/city.json', 'utf8')), text = await readFile(process.argv[2], 'utf8');
const L = text.slice(text.indexOf('ncols')).split('\n'), hd = Object.fromEntries(L.slice(0, 5).map((l) => l.trim().split(/\s+/))), cols = +hd.ncols, rows = +hd.nrows, cell = +hd.cellsize, a = L.slice(5, 5 + rows).map((l) => l.trim().split(/\s+/).map(Number));
if (a.length !== rows || a.some((r) => r.length !== cols)) throw new Error('the grid is not complete');
const raw = (x, z) => { const lon = x / meta.metresPerDeg.lon + meta.origin.lon, lat = meta.origin.lat - z / meta.metresPerDeg.lat, i = Math.round((lon - +hd.xllcorner) / cell - 0.5), j = Math.round((+hd.yllcorner + rows * cell - lat) / cell - 0.5); return a[Math.min(rows - 1, Math.max(0, j))][Math.min(cols - 1, Math.max(0, i))]; };
const mean = (x, z) => { let s = 0; for (const [u, v] of [[0, 0], [-10, 0], [10, 0], [0, -10], [0, 10]]) s += raw(x + u, z + v) / 5; return s; };
const PAD = { x: 1166, z: -1168, r: 135, soft: 80 }, padY = mean(PAD.x, PAD.z);   // the pyramid stands level
const { X, Z } = lattice(meta.terrain), out = new Int16Array(X.v.length * Z.v.length); let k = 0, top = 0, wet = 0;
for (const z of Z.v) for (const x of X.v) { let h = mean(x, z); if (h < 0.35) { h = -3; wet++; } else { const d = Math.hypot(x - PAD.x, z - PAD.z), f = Math.min(1, Math.max(0, (d - PAD.r) / PAD.soft)); h = padY + (h - padY) * f; } top = Math.max(top, h); out[k++] = Math.round(h * 10); }
await writeFile(root + 'data/outskirts-dem.bin', Buffer.from(out.buffer)); console.log(`${X.v.length} x ${Z.v.length} points, highest ${top.toFixed(0)} m, ${wet} in the sea, the pyramid at ${padY.toFixed(1)} m, ${out.byteLength >> 10} KB`);
