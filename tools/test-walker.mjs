// The man on foot and the jetpack (src/game/walker.js) in the real city: walls hold, roofs carry, the shore stops, the pack never drops him.
// Usage: node tools/test-walker.mjs
import { readFile } from 'node:fs/promises';
import { FootWorld, Walker, HeightGrid, WALK, open3 } from '../src/game/walker.js';
import { Terrain } from '../src/city/terrain.js';
const pairs = (f) => Array.from({ length: f.length / 2 }, (_, i) => [f[i * 2], f[i * 2 + 1]]), rand = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

let bad = 0; const check = (c, m, x = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const city = JSON.parse(await readFile('data/city.json', 'utf8')), raw = await readFile(city.meta.terrain.file);
const terrain = Terrain.fromBin(city.meta.terrain, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), H = (x, z) => terrain.height(x, z), R = city.meta.rect;
const bounds = { minX: R.minX + 5, maxX: R.maxX - 5, minZ: R.minZ + 5, maxZ: R.maxZ - 5 }, W = new FootWorld({ city, groundY: H, bounds });
const DT = 1 / 60, IN = { x: 0, y: 0, yaw: 0, up: false, down: false, boost: false };
const go = (w, s, i, dt = DT, each) => { for (let k = 0; k < s / dt; k++) { w.update(dt, { ...IN, ...i }); if (each) each(w); } return w; };

// 400 runs from random streets in random directions, at 60 and at 12 frames a second: never inside a house, never in the sea
let inside = 0, wet = 0, sunk = 0, moved = 0; const roads = city.roads.filter((r) => r.p.length >= 4);
for (let n = 0; n < 400; n++) {
  const r = roads[Math.floor(rand(n * 3) * roads.length)], [x, z] = [r.p[0], r.p[1]]; if (W.solid(x, z, H(x, z) + 1) || W.overSea(x, z)) continue;
  const w = new Walker(W); w.place(x, z, 0); const a = rand(n * 7) * 6.283;
  go(w, 6, { x: Math.sin(a), y: Math.cos(a), boost: n % 2 }, n % 4 ? DT : 1 / 12, () => { if (W.near(w.x, w.z).some((s) => W.inside(s, w.x, w.z) && s.top > w.y + WALK.step)) inside++; if (w.mode === 'walk' && W.overSea(w.x, w.z)) wet++; if (w.y < H(w.x, w.z) - 0.3) sunk++; });
  if (Math.hypot(w.x - x, w.z - z) > 5) moved++;
}
check(inside === 0, 'walking: never inside a house', inside); check(wet === 0, 'walking: never in the sea', wet); check(sunk === 0, 'walking: never under the ground', sunk); check(moved > 200, 'walking: he gets somewhere', moved);

// fast low flight through the whole city
inside = 0; for (let n = 0; n < 200; n++) {
  const r = roads[Math.floor(rand(n * 5 + 1) * roads.length)], [x, z] = [r.p[0], r.p[1]]; if (W.solid(x, z, H(x, z) + 1)) continue;
  const w = new Walker(W); w.place(x, z, 0); go(w, 0.6 + rand(n) * 2, { up: true }); const a = rand(n * 11) * 6.283;
  go(w, 8, { x: Math.sin(a), y: Math.cos(a), boost: true }, n % 3 ? DT : 1 / 12, () => { if (W.near(w.x, w.z).some((s) => W.inside(s, w.x, w.z) && s.top > w.y + WALK.step)) inside++; });
}
check(inside === 0, 'flying at full speed: never inside a house', inside);

// onto a roof, a walk there, over the edge, down
const b = city.buildings.filter((q) => q.h > 15 && q.h < 25 && !q.holes && q.p.length === 8)[3], p = pairs(b.p), cx = p.reduce((a, q) => a + q[0], 0) / 4, cz = p.reduce((a, q) => a + q[1], 0) / 4, top = b.y + b.h;
let w = new Walker(W); w.place(cx, cz, 0, top + 12); w.mode = 'fall'; let fastest = 0; go(w, 4, {}, DT, () => { fastest = Math.min(fastest, w.vy); });
check(w.mode === 'walk' && Math.abs(w.y - top) < 0.05, 'a roof carries him', `${w.y.toFixed(2)} / ${top}`);
go(w, 14, { y: 1 }, DT, () => { fastest = Math.min(fastest, w.vy); }); check(w.y < top - 5 && w.mode === 'walk', 'over the edge and down on his feet', w.y.toFixed(2)); check(fastest > -WALK.softFall - 2.5, 'the jetpack softens the fall', fastest.toFixed(1));

// the button: a tap jumps, holding it flies, released he hovers, down lands
w = new Walker(W); w.place(city.start.x, city.start.z, 0); const y0 = w.y; let peak = 0;
go(w, 0.1, { up: true }); go(w, 1.5, {}, DT, () => { peak = Math.max(peak, w.y - y0); }); check(w.mode === 'walk' && peak > 0.7 && peak < 2, 'a tap is a jump', peak.toFixed(2));
go(w, 3, { up: true }); check(w.mode === 'fly' && w.y > y0 + 20, 'holding it flies', (w.y - y0).toFixed(1)); go(w, 2, {}); const h = w.y; go(w, 5, {}); check(w.mode === 'fly' && Math.abs(w.y - h) < 0.1, 'released: he hovers');
go(w, 6, { down: true }); check(w.mode === 'walk', 'down: he lands'); go(w, 60, { up: true }); check(w.y <= WALK.ceiling, 'the ceiling holds', w.y);

// the sea and the edge of the map
let sx = 0, sz = 0; for (let n = 0; n < 5000; n++) { const x = bounds.minX + rand(n) * (bounds.maxX - bounds.minX), z = bounds.minZ + rand(n + 9000) * (bounds.maxZ - bounds.minZ); if (W.overSea(x, z)) { sx = x; sz = z; break; } }
w = new Walker(W); w.place(sx, sz, 0, 20); w.mode = 'fall'; go(w, 6, { down: true }); check(w.mode === 'fly' && w.y >= WALK.seaGap, 'over the water the jetpack holds him', w.y.toFixed(2));
go(w, 90, { x: 1, boost: true }); check(w.x <= bounds.maxX && w.x > bounds.maxX - 3, 'the edge of the map holds', w.x.toFixed(1));

// out of the moving tuk-tuk: he rolls on with its speed, the stick does nothing until he is up, no wall lets him through
w = new Walker(W); w.place(city.start.x, city.start.z, 0); w.roll(0, -17); go(w, 0.5, { x: 1, up: true }); const far = Math.hypot(w.x - city.start.x, w.z - city.start.z); check(w.tumble > 0 && far > 4 && far < 9 && w.mode === 'walk', 'he rolls on', far.toFixed(1)); go(w, 1.6, {}); check(!w.tumble && w.speed < 1, 'and stands up', w.speed.toFixed(2));
{ let through = 0; for (let n = 0; n < 400; n++) { const a = rand(n) * 6.283; w.place(city.start.x, city.start.z, 0); w.roll(Math.sin(a) * 21, Math.cos(a) * 21); go(w, 2.2, {}); if (W.solid(w.x, w.z, w.y + 1)) through++; } check(!through, 'never into a house', through); }

// the drawn roofs (roofMap.js): a house with a low terrace, a tower on it and an aerial; he stands on what is seen, not on the lid of city.json
{
  const wide = (q) => { const r = pairs(q.p), x = r.reduce((a, c) => a + c[0], 0) / 4, z = r.reduce((a, c) => a + c[1], 0) / 4; return r.length === 4 && !q.holes && q.h > 15 && [[5, 0], [-5, 0], [0, 5], [0, -5]].every(([i, j]) => W.near(x, z).some((k) => W.inside(k, x + i, z + j) && k.top === q.y + q.h)) && [x, z]; };
  const b = city.buildings.find(wide), [cx, cz] = wide(b), top = b.y + b.h, q = b.id, gy = H(cx, cz), low = top - 4, tower = top + 6; let known = true;
  const skin = { at: (x, z) => !known ? -Infinity : Math.abs(x - cx) < 1.5 && Math.abs(z - cz) < 1.5 ? tower : W.inside(W.near(cx, cz).find((s) => W.inside(s, cx, cz)), x, z) ? low : H(x, z) };
  const V = new FootWorld({ city, groundY: H, bounds, skin, drawn: new Set([q]) }), off = 3;
  w = new Walker(V); w.place(cx, cz, 0, tower + 8); w.mode = 'fall'; go(w, 4, {}); check(w.mode === 'walk' && Math.abs(w.y - tower) < 0.05, 'on the top of a tower', `${w.y.toFixed(2)} / ${tower.toFixed(2)}`);
  w.place(cx + off, cz, 0, low + 8); w.mode = 'fall'; go(w, 4, {}); check(w.mode === 'walk' && Math.abs(w.y - low) < 0.05, 'on the drawn terrace, lower than the lid', `${w.y.toFixed(2)} / ${low.toFixed(2)}`);
  go(w, 3, { x: -1 }); check(Math.abs(w.y - low) < 0.05 && V.over(w.x, w.z) && Math.abs(w.x - cx) >= 1.4, 'the tower stops him, he stays on the roof', (w.x - cx).toFixed(2));
  known = false; w.place(cx + off, cz, 0, top + 2); w.mode = 'fall'; go(w, 2, {}); const lid = w.y; known = true; go(w, 1, {}); check(Math.abs(lid - top) < 0.05 && Math.abs(w.y - low) < 0.05, 'a roof that becomes known late: down to it', w.y.toFixed(2)); check(gy < low, 'the house is higher than its terrace');
  const n = 24, h = new Float32Array(n * n).fill(10); for (let k = 0; k < n; k++) h[5 * n + k] = 30; for (let r = 10; r < 16; r++) for (let c = 10; c < 16; c++) h[r * n + c] = 20; open3(h, n);
  check(h[5 * n + 5] === 10 && h[12 * n + 12] === 20 && h[10 * n + 10] === 20 && h[9 * n + 9] === 10, 'the filter drops a cable and keeps a tower');
}

const g = new HeightGrid([0, 5, 0, 10, 5, 0, 0, 5, 10, 10, 5, 0, 10, 9, 10, 0, 5, 10, 4, 20, 4, 5, 20, 4, 4, 20, 5]); check(Math.abs(g.at(1, 1) - 5) < 1e-3 && g.at(9.7, 9.7) > 8.5 && g.at(4.3, 4.3) === 20 && g.at(50, 0) === -Infinity, 'the height grid keeps the upper surface');
console.log(bad ? `${bad} FAILED` : 'all ok'); process.exit(bad ? 1 : 0);
