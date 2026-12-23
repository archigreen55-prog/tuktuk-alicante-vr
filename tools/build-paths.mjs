// data/raw/alicante.osm.json + data/raw/art.osm.json + data/city.json -> data/paths.json: footpaths and steps inside the parks, benches and sports courts.
// Real places from OpenStreetMap. Data © OpenStreetMap contributors, ODbL.
import fs from 'node:fs';
import { proj } from './area.mjs';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')), city = read('city.json'), raw = read('raw/alicante.osm.json'), art = read('raw/art.osm.json'), r1 = (v) => Math.round(v * 10) / 10;
const inRing = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) o = !o; return o; };
const parks = [...city.parks.map((p) => p.p || p), ...art.filter((a) => a.tags.leisure === 'park' && a.p.length > 3).map((a) => a.p.flat())], tossal = (x, z) => x > -670 && x < -350 && z > -810 && z < -470, castle = (x, z) => x > 395 && x < 610 && z > -470 && z < -110;   // the castle hill has its own paths (castlePath.js)
const green = (x, z) => !castle(x, z) && (tossal(x, z) || parks.some((p) => inRing(p, x, z)));
const roads = city.roads.filter((r) => !/pedestrian/.test(r.k)), dist = (x, z, r) => { let d = 1e9; for (let i = 2; i < r.p.length; i += 2) { const ax = r.p[i - 2], az = r.p[i - 1], ex = r.p[i] - ax, ez = r.p[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return d; }, clear = (x, z) => roads.every((r) => dist(x, z, r) > r.w / 2 + 0.3);
const paths = [];
for (const e of raw.elements) {
  const t = e.tags || {}; if (e.type !== 'way' || !/^(footway|path|steps|track)$/.test(t.highway || '') || /^(sidewalk|crossing)$/.test(t.footway || '') || t.tunnel || t.indoor === 'yes') continue;
  const steps = t.highway === 'steps', w = parseFloat(t.width) || (steps ? 2.4 : t.highway === 'path' ? 1.6 : 2.6), P = e.geometry.map((g) => proj(g.lat, g.lon)), S = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), n = Math.max(1, Math.ceil(l / 4)); for (let j = i > 1 ? 1 : 0; j <= n; j++) S.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / n, j === 0 || j === n]); }
  let run = []; const flush = () => { if (run.length > 1) paths.push([steps ? 's' : 'p', r1(w), run.filter((q, i) => q[2] || i === 0 || i === run.length - 1).flatMap((q) => [r1(q[0]), r1(q[1])])]); run = []; };
  for (const q of S) if (green(q[0], q[1]) && clear(q[0], q[1])) run.push(q); else flush(); flush();
}
const benches = []; for (const a of art) if (a.tags.amenity === 'bench') {
  const [x, z] = a.p[0]; if (!clear(x, z)) continue; let dir = parseFloat(a.tags.direction); if (Number.isFinite(dir)) dir = (dir - 90) * Math.PI / 180; else { let b = [1e9, 0]; for (const [, , p] of paths) for (let i = 2; i < p.length; i += 2) { const ex = p[i] - p[i - 2], ez = p[i + 1] - p[i - 1], t = Math.max(0, Math.min(1, ((x - p[i - 2]) * ex + (z - p[i - 1]) * ez) / (ex * ex + ez * ez || 1))), dx = p[i - 2] + ex * t - x, dz = p[i - 1] + ez * t - z, d = Math.hypot(dx, dz); if (d < b[0]) b = [d, d > 0.3 ? Math.atan2(dz, dx) : Math.atan2(ex, -ez)]; } dir = b[1]; }
  benches.push([r1(x), r1(z), Math.round(dir * 100) / 100]);
}
const courts = []; for (const a of art) if (a.tags.leisure === 'pitch' && a.tags.sport !== 'bullfighting' && a.p.length >= 5 && a.p.length <= 6 && a.p.slice(0, 4).every(([x, z]) => clear(x, z))) { const s = a.tags.sport || ''; courts.push([/basket|multi/.test(s) ? 'basket' : /soccer|futsal/.test(s) ? 'goal' : /boules/.test(s) ? 'sand' : 'plain', a.p.slice(0, 4).flat().map(r1)]); }
fs.writeFileSync(new URL('../data/paths.json', import.meta.url), JSON.stringify({ credit: '© OpenStreetMap contributors, ODbL', paths, benches, courts }).replace(/\],\[(?=")/g, '],\n['));
console.log(paths.length, 'paths', paths.filter((p) => p[0] === 's').length, 'steps', Math.round(paths.reduce((s, [, , p]) => { for (let i = 2; i < p.length; i += 2) s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return s; }, 0)), 'm', benches.length, 'benches', courts.length, 'courts');
