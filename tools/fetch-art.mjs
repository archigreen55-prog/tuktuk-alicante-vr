// OpenStreetMap: monuments, sculptures, fountains, playgrounds, named trees and park things -> data/raw/art.osm.json
// NODE_USE_ENV_PROXY=1 node tools/fetch-art.mjs. Reads the plain map calls of the OSM API in small squares. Data © OpenStreetMap contributors, ODbL.
import { mkdir, writeFile } from 'node:fs/promises';
import { BBOX as B, proj } from './area.mjs';
const want = (t) => /^(monument|memorial|cannon|wayside_cross|city_gate|castle)$/.test(t.historic) || /^(artwork|attraction)$/.test(t.tourism) || t.amenity === 'fountain' || /^(playground|fitness_station|bandstand|garden|park|dog_park)$/.test(t.leisure) || t.playground || t.attraction || /^(obelisk|flagpole|lighthouse)$/.test(t.man_made) || (t.natural === 'tree' && (t.name || t.species || t.genus)) || t.shop === 'kiosk' || t.amenity === 'bench' || t.leisure === 'pitch';
const N = 4, out = new Map();
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
  const w = B.west + (B.east - B.west) * i / N, e = B.west + (B.east - B.west) * (i + 1) / N, s = B.south + (B.north - B.south) * j / N, n = B.south + (B.north - B.south) * (j + 1) / N;
  let d = null; for (let k = 0; k < 4 && !d; k++) { try { const r = await fetch(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${w.toFixed(5)},${s.toFixed(5)},${e.toFixed(5)},${n.toFixed(5)}`, { headers: { 'user-agent': 'open-data-fetch/1.0' }, signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status); d = await r.json(); } catch (x) { console.log(i, j, x.message); await new Promise((f) => setTimeout(f, 4000 * (k + 1))); } }
  if (!d) process.exit(1);
  const nodes = new Map(d.elements.filter((q) => q.type === 'node').map((q) => [q.id, proj(q.lat, q.lon).map((v) => +v.toFixed(2))]));
  for (const q of d.elements) if (q.tags && want(q.tags)) { const id = q.type + '/' + q.id; if (!out.has(id)) out.set(id, { id, tags: q.tags, p: q.type === 'node' ? [nodes.get(q.id)] : (q.nodes || []).map((v) => nodes.get(v)).filter(Boolean) }); }
  await new Promise((f) => setTimeout(f, 1500));
}
await mkdir(new URL('../data/raw/', import.meta.url), { recursive: true }); await writeFile(new URL('../data/raw/art.osm.json', import.meta.url), JSON.stringify([...out.values()])); console.log(out.size, 'things');
