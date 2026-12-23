// Where the sign of a story hangs on its house: the wall that looks at a street or a square with the most open space in front of it. Writes "at": [x, z] into
// data/stories-map.json for every house that has none; --all works them all out anew, --dry-run only prints. A place put there by hand stays (without --all).
import fs from 'node:fs';
import { Sight } from '../src/game/stories.js';

const args = process.argv.slice(2), all = args.includes('--all'), dry = args.includes('--dry-run'), FILE = new URL('../data/stories-map.json', import.meta.url), CITY = new URL('../data/city.json', import.meta.url);
const city = JSON.parse(fs.readFileSync(CITY)), text = fs.readFileSync(FILE, 'utf8'), map = JSON.parse(text), sight = new Sight(city.buildings), houses = new Map(city.buildings.map((b) => [b.id, b]));
const segments = []; for (const r of city.roads) for (let i = 2; i < r.p.length; i += 2) segments.push([r.p[i - 2], r.p[i - 1], r.p[i], r.p[i + 1]]);
const toStreet = (x, z) => { let d = 1e9; for (const [ax, az, bx, bz] of segments) { if (Math.min(ax, bx) - x > 30 || x - Math.max(ax, bx) > 30 || Math.min(az, bz) - z > 30 || z - Math.max(az, bz) > 30) continue; const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)) : 0; d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return d; };

function best(ids) {
  let top = -1, at = null;
  for (const b of ids.map((id) => houses.get(id)).filter(Boolean)) {
    const p = b.p; let a = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) a += p[j] * p[i + 1] - p[i] * p[j + 1]; const s = a > 0 ? 1 : -1;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const dx = p[i] - p[j], dz = p[i + 1] - p[j + 1], l = Math.hypot(dx, dz); if (l < 3) continue; const nx = dz / l * s, nz = -dx / l * s, x = (p[i] + p[j]) / 2 + nx * 0.8, z = (p[i + 1] + p[j + 1]) / 2 + nz * 0.8; if (sight.over(x, z)) continue;
      const hit = sight.first([x, (b.y || 0) + 2.5, z], [nx, 0, nz], 40), free = hit ? hit.t : 40, step = Math.min(free / 2, 7), street = toStreet(x + nx * step, z + nz * step), q = Math.min(l, 20) / 40 + free / 40 + (street < 11 ? 0.7 : 0);
      if (q > top) { top = q; at = [Math.round(x * 10) / 10, Math.round(z * 10) / 10]; }
    }
  }
  return at;
}

let out = text, n = 0;
for (const part of ['stories', 'places']) for (const [id, m] of Object.entries(map[part])) {
  if (!m.osm || (m.at && !all)) continue; const at = best(m.osm); if (!at) { console.log('no wall for', id); continue; }
  const line = new RegExp(`^(\\s*${JSON.stringify(id)}: )(\\{.*\\})(,?)$`, 'm'); if (!line.test(out)) { console.log('no line for', id); continue; } out = out.replace(line, (_, a, body, c) => a + JSON.stringify({ ...JSON.parse(body), at }).replace(/":/g, '": ').replace(/,(?=["\d-])/g, ', ') + c); n++; console.log(id.padEnd(16), at.join(', '));
}
if (!dry && n) fs.writeFileSync(FILE, out); console.log(`${n} signs placed${dry ? ' (dry run)' : ''}`);
