// The houses inside the Castillo de Santa Bárbara: ochre walls, small square windows, flat pale roofs with a low rim (no tiles). Footprints of the map;
// heights and openings by eye after drone views (docs/report-castle-walk.md).
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { col } from './kit.js';
import { HOUSES } from './castleData.js';

const ROOF = col('#d9bd9a', 0.8), RIM = col('#ead3ae', 1.08), GLASS = col('#1d1b19'), FRAME = col('#f3e2c6', 1.1), RED = col('#8e3b35');
export function buildHouses(k, city, H, face) {
  const up = Array(4).fill([0, 1, 0]);
  for (const b of city.buildings) {
    const S = HOUSES[b.id]; if (!S) continue; const p = pairs(b.p), n = p.length, top = b.y + b.h, rim = S.rim || 0.45, mat = S.mat || 'plaster', wall = col(S.tone, 1), foot = col(S.tone, 0.82);
    let area = 0; p.forEach((a, i) => { const c = p[(i + 1) % n]; area += a[0] * c[1] - c[0] * a[1]; }); const w = Math.sign(area) || 1;
    for (const f of THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const q = [f[0], f[1], f[2], f[2]].map((i) => [p[i][0], top + 0.02, p[i][1]]); k.quad('plaster', q, up, q.flatMap(([x, , z]) => [x / 3, z / 3]), ROOF); }
    let u = 0; p.forEach((a, i) => {
      const c = p[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 0.05) return; const d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], o = [w * d[1], -w * d[0]], inn = o.map((v) => -v), at = (s, z) => [a[0] + d[0] * s + o[0] * z, a[1] + d[1] * s + o[1] * z];
      face(k, mat, a, c, Math.min(H(...at(0, 0.2)), top) - 1.2, Math.min(H(...at(l, 0.2)), top) - 1.2, top + rim, top + rim, o, foot, u, wall);
      face(k, mat, at(0, -0.35), at(l, -0.35), top, top, top + rim, top + rim, inn, foot, u, wall); k.quad('stone', [at(0, 0.06), at(l, 0.06), at(l, -0.4), at(0, -0.4)].map(([x, z]) => [x, top + rim + 0.01, z]), up, [u / 2.6, 0, (u + l) / 2.6, 0, (u + l) / 2.6, 0.18, u / 2.6, 0.18], RIM); u += l;
      const m = l < 3 ? 0 : Math.max(1, Math.round(l / S.every)); for (let j = 0; j < m; j++) for (const [r, y] of S.rows.entries()) {
        const s = (j + 0.5) / m * l + (rand(i * 7 + j * 3 + r) - 0.5) * 0.8, g = Math.max(H(...at(s - 0.6, 0.4)), H(...at(s + 0.6, 0.4))), v = top - y; if (v < g + 0.9) continue;
        const door = r === S.rows.length - 1 && j === m >> 1 && v - g < 3.6, y0 = door ? g : v - 0.6, y1 = door ? g + 2.3 : v + 0.6, h = door ? 0.6 : 0.45; if (y1 > top - 0.5) continue;
        face(k, 'plaster', at(s - h - 0.14, 0.025), at(s + h + 0.14, 0.025), y0 - 0.12, y0 - 0.12, y1 + 0.14, y1 + 0.14, o, FRAME); face(k, 'iron', at(s - h, 0.045), at(s + h, 0.045), y0, y0, y1, y1, o, GLASS);
      }
    });
    if (S.hut) { const [[x, z], sx, sz, h] = S.hut, q = [[x - sx / 2, z - sz / 2], [x + sx / 2, z - sz / 2], [x + sx / 2, z + sz / 2], [x - sx / 2, z + sz / 2]]; q.forEach((a, i) => { const c = q[(i + 1) % 4], o = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; face(k, 'plaster', a, c, top, top, top + h, top + h, o, wall); }); k.quad('plaster', q.map(([a, c]) => [a + Math.sign(a - x) * 0.4, top + h + 0.05, c + Math.sign(c - z) * 0.4]), up, [0, 0, 1, 0, 1, 1, 0, 1], RED); }
  }
}
