// The city beyond the edge of the play area: every real outline and street up to 950 m farther (OpenStreetMap, data/outskirts.json), with one simple look for
// all. It is there to be seen from inside, so that neither the last streets nor the flight over the roofs end in a desert. The file comes after the first screen
// and is built piece by piece. The hills are those of the IGN terrain model (data/outskirts-dem.bin).
import * as THREE from 'three';
import { rand } from '../geo.js';
import { groundColor } from '../ground.js';
import { lattice } from './outskirtsGrid.js';

const BAY = 3.1, FLOOR = 3.05, BAYS = 8, FLOORS = 8, STEP = 40, BLANK = [0.004, 0.996];   // one picture: eight bays by eight storeys; BLANK: a place on it without a window
const WALLS = ['#ece2cf', '#d8bf9b', '#c4967a', '#efe9dd', '#b58a70', '#d9d2c6', '#e3c9a6', '#c99a72'].map((c) => new THREE.Color(c)), ROOFS = ['#b0705a', '#c8bfb0', '#a9a49b', '#b98a70', '#d3cabb', '#9f5a48'].map((c) => new THREE.Color(c));
const ROAD = new THREE.Color('#4b4a4c'), KERB = new THREE.Color('#b5aea2'), GREEN = new THREE.Color('#6f8a4a'), LEAF = ['#33502a', '#3d5a2e', '#486335'].map((c) => new THREE.Color(c));

// windows with blinds, balconies with rails and awnings; lit: the same windows at night
function sheet(lit) {
  const S = 1024, m = S / BAYS, f = S / FLOORS, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(0, 0, S, S, lit ? '#000' : '#fbfaf7'); if (!lit) for (let i = 0; i < 300; i++) { g.globalAlpha = 0.04; R(rand(i) * S, rand(i + 0.3) * S, 10 + rand(i + 0.5) * 70, 20 + rand(i + 0.7) * 120, i % 2 ? '#6a5a48' : '#fff'); } g.globalAlpha = 1;
  for (let j = 0; j < FLOORS; j++) for (let i = 0; i < BAYS; i++) {
    const s = i * 17 + j * 5.3, x = i * m, y = j * f, balcony = [1, 2, 5, 6].includes(i), w = m * (balcony ? 0.62 : 0.42), h = f * (balcony ? 0.68 : 0.44), u = x + (m - w) / 2, v = y + f * (balcony ? 0.2 : 0.24);
    if (lit) { if (rand(s + 3) < 0.2) R(u, v, w, h, ['#ffcf87', '#f2b566', '#ffe0ae'][Math.floor(rand(s) * 3)]); continue; }
    R(u - 3, v - 3, w + 6, h + 6, '#d9d2c6'); R(u, v, w, h, '#3b444b'); const d = rand(s + 1); if (d < 0.75) R(u + 2, v, w - 4, h * (0.3 + d * 0.7), rand(s + 2) < 0.5 ? '#e9e4d9' : '#cfc8ba'); if (d > 0.4) R(u + w / 2 - 2, v, 4, h, '#e4dfd5');
    if (balcony) { R(x + 4, y + f * 0.88, m - 8, f * 0.08, '#cfc6b8'); R(x + 4, y + f * 0.96, m - 8, 4, '#8d8578'); for (let q = 0; q < 13; q++) R(x + 8 + q * (m - 18) / 12, y + f * 0.6, 3, f * 0.28, '#4a4a4c'); R(x + 6, y + f * 0.59, m - 12, 4, '#3f3f42'); if (rand(s + 4) < 0.25) R(u - 6, v - 4, w + 12, f * 0.2, ['#3f7a5c', '#c66f3d', '#4f7fae'][Math.floor(rand(s + 5) * 3)]); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const open = (a, i) => { const p = []; let x = 0, z = 0; for (; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; p.push([x / 2, z / 2]); } return p; };

export function buildOutskirts({ H, terrain, city, T, low, skirt, sea, pyramid, url = 'data/outskirts.json', dem = 'data/outskirts-dem.bin' }) {
  const CHUNK = low ? 760 : 480, group = new THREE.Group(); group.name = 'real outskirts'; const night = T.lamps > 1, stats = { tris: 0, houses: 0 }, R = city.meta.rect, D = terrain;
  // the ground: inside the terrain grid the drawn mesh, beyond it the lattice of outskirtsGrid.js, two triangles a cell, exactly as hills() draws them
  const { X, Z } = lattice(D), nx = X.v.length, y = new Float32Array(nx * Z.v.length), cell = (L, t) => { let a = 0, b = L.v.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L.v[m] <= t) a = m; else b = m; } return a; };
  const ground = (x, z) => { if (x >= D.x0 && x <= D.x1 && z >= D.z0 && z <= D.z1) return H(x, z); const i = cell(X, x), j = cell(Z, z), k = j * nx + i, u = (x - X.v[i]) / (X.v[i + 1] - X.v[i]), v = (z - Z.v[j]) / (Z.v[j + 1] - Z.v[j]); return u >= v ? y[k] + u * (y[k + 1] - y[k]) + v * (y[k + nx + 1] - y[k + 1]) : y[k] + v * (y[k + nx] - y[k]) + u * (y[k + nx + 1] - y[k + nx]); };
  function heights(raw) {   // on the edge itself the lattice takes the height of the drawn ground, so that the two meet
    for (let k = 0; k < y.length; k++) y[k] = raw[k] / 10; const at = (i, j) => { const h = H(X.v[i], Z.v[j]); y[j * nx + i] = h < -0.2 ? -3 : h; };
    for (let i = X.lo; i <= X.hi; i++) { at(i, Z.lo); at(i, Z.hi); } for (let j = Z.lo; j <= Z.hi; j++) { at(X.lo, j); at(X.hi, j); }
  }
  function hills(skirt) {   // takes the place of the level skirt of src/city/ground.js, with its material
    const N = 12, c = new THREE.Color(); for (let J = 0; J < Z.v.length - 1; J += N) for (let I = 0; I < nx - 1; I += N) {
      const p = [], n = [], col = [], ix = [], ids = new Map(), node = (i, j) => { const k = j * nx + i; let q = ids.get(k); if (q !== undefined) return q; const a = Math.max(0, i - 1), b = Math.min(nx - 1, i + 1), e = Math.max(0, j - 1), f = Math.min(Z.v.length - 1, j + 1), dx = (y[j * nx + b] - y[j * nx + a]) / (X.v[b] - X.v[a]), dz = (y[f * nx + i] - y[e * nx + i]) / (Z.v[f] - Z.v[e]), l = Math.hypot(dx, 1, dz); groundColor(c, y[k], Math.hypot(dx, dz)); p.push(X.v[i], y[k], Z.v[j]); n.push(-dx / l, 1 / l, -dz / l); col.push(c.r, c.g, c.b); ids.set(k, (q = ids.size)); return q; };
      for (let j = J; j < Math.min(J + N, Z.v.length - 1); j++) for (let i = I; i < Math.min(I + N, nx - 1); i++) { if (i >= X.lo && i < X.hi && j >= Z.lo && j < Z.hi) continue; const k = j * nx + i; if (y[k] < -2 && y[k + 1] < -2 && y[k + nx] < -2 && y[k + nx + 1] < -2) continue; const a = node(i, j), b = node(i + 1, j), d = node(i, j + 1), e = node(i + 1, j + 1); ix.push(a, e, b, a, d, e); }
      if (!ix.length) continue; const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, skirt.material); m.name = 'real outskirts hills'; m.matrixAutoUpdate = false; m.renderOrder = skirt.renderOrder; m.receiveShadow = skirt.receiveShadow; group.add(m); stats.tris += ix.length / 3;
    }
    skirt.removeFromParent(); if (!sea) return;
    // the sea of the map stops at the north-east corner; the coast goes on there
    const p = [], from = sea.geometry.attributes, level = from.position.getY(0) + sea.position.y; for (let j = 0; j < Z.v.length - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; if (X.v[i] < D.x1 - 1 || Z.v[j] > -150 || Math.min(y[k], y[k + 1], y[k + nx], y[k + nx + 1]) > -2) continue; const [a, b, e, f] = [X.v[i], X.v[i + 1], Z.v[j], Z.v[j + 1]]; p.push(a, level, e, a, level, f, b, level, f, a, level, e, b, level, f, b, level, e); }
    if (!p.length) return; const g = new THREE.BufferGeometry(), n = p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); for (const [k, a] of Object.entries(from)) if (k !== 'position') { const v = new a.array.constructor(n * a.itemSize); for (let i = 0; i < n; i++) for (let q = 0; q < a.itemSize; q++) v[i * a.itemSize + q] = a.array[q]; g.setAttribute(k, new THREE.BufferAttribute(v, a.itemSize, a.normalized)); }
    const m = new THREE.Mesh(g, sea.material); m.name = 'real outskirts sea'; m.renderOrder = sea.renderOrder; m.matrixAutoUpdate = false; group.add(m);
  }
  const wallMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: sheet(false), ...(night ? { emissive: 0xffffff, emissiveMap: sheet(true), emissiveIntensity: 0.9 } : {}) }), flatMat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), roadMat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 }), treeMat = new THREE.MeshLambertMaterial({ vertexColors: false });
  const away = (x, z) => Math.hypot(Math.max(R.minX - x, 0, x - R.maxX), Math.max(R.minZ - z, 0, z - R.maxZ));   // m beyond the edge
  const buf = () => ({ p: [], n: [], uv: [], c: [], i: [] }), chunks = new Map(), at = (x, z) => { const k = Math.floor(x / CHUNK) + ',' + Math.floor(z / CHUNK); let c = chunks.get(k); if (!c) chunks.set(k, (c = { w: buf(), f: buf(), a: buf(), jobs: [] })); return c; };
  const put = (b, x, y, z, nx, ny, nz, u, v, c) => { b.p.push(x, y, z); b.n.push(nx, ny, nz); b.uv.push(u, v); b.c.push(c.r, c.g, c.b); return b.p.length / 3 - 1; };
  function house(b, [lv, hall, ...o], seed) {
    const p = open(o, 0), n = p.length, ys = p.map(([x, z]) => ground(x, z)), y0 = Math.min(...ys) - 1.5, top = Math.max(...ys) + lv * FLOOR + 0.6, c = WALLS[Math.floor(rand(seed) * WALLS.length)], u0 = Math.floor(rand(seed + 0.3) * BAYS), v0 = Math.floor(rand(seed + 0.6) * FLOORS);
    let peri = 0; for (let i = 0; i < n; i++) {
      const a = p[i], e = p[(i + 1) % n], dx = e[0] - a[0], dz = e[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.2) continue; peri += l; const nx = dz / l, nz = -dx / l, bays = Math.round(l / BAY), blank = hall || l < 2.4 || rand(seed + i * 0.17) < 0.16, U = blank ? [BLANK[0], BLANK[0]] : [(u0 + i * 3) / BAYS, (u0 + i * 3 + bays) / BAYS], V = (y) => (blank ? BLANK[1] : (v0 + (y - (top - 0.6)) / FLOOR) / FLOORS);
      const k = put(b, a[0], y0, a[1], nx, 0, nz, U[0], V(y0), c); put(b, e[0], y0, e[1], nx, 0, nz, U[1], V(y0), c); put(b, e[0], top, e[1], nx, 0, nz, U[1], V(top), c); put(b, a[0], top, a[1], nx, 0, nz, U[0], V(top), c); b.i.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
    const r = ROOFS[Math.floor(rand(seed + 0.8) * ROOFS.length)], k = b.p.length / 3; for (const [x, z] of p) put(b, x, top - 0.02, z, 0, 1, 0, ...BLANK, r); for (const t of THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), [])) b.i.push(k + t[0], k + t[2], k + t[1]);
    if (!low && lv > 3 && peri > 45) { const [x, z] = p.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]); if (inside(p, x, z)) box(b, x, z, 2, top, top + 2.6, c); }   // the stair hut on the roof
    stats.houses++;
  }
  const inside = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  function box(b, x, z, r, y0, y1, c) { const q = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; for (let i = 0; i < 4; i++) { const a = q[i], e = q[(i + 1) % 4], nx = Math.sign(e[1] - a[1]), nz = -Math.sign(e[0] - a[0]), k = put(b, a[0], y0, a[1], nx, 0, nz, ...BLANK, c); put(b, e[0], y0, e[1], nx, 0, nz, ...BLANK, c); put(b, e[0], y1, e[1], nx, 0, nz, ...BLANK, c); put(b, a[0], y1, a[1], nx, 0, nz, ...BLANK, c); b.i.push(k, k + 2, k + 1, k, k + 3, k + 2); } const k = b.p.length / 3; for (const [u, v] of q) put(b, u, y1, v, 0, 1, 0, ...BLANK, c); b.i.push(k, k + 2, k + 1, k, k + 3, k + 2); }
  const trees = [];
  function street(f, r, a, seed) {
    const w = a[0] / 2, p = open(a, 1); for (let i = 1; i < p.length; i++) {
      const [A, E] = [p[i - 1], p[i]], dx = E[0] - A[0], dz = E[1] - A[1], l = Math.hypot(dx, dz); if (l < 0.3) continue; const near = A[0] > D.x0 - 10 && A[0] < D.x1 + 10 && A[1] > D.z0 - 10 && A[1] < D.z1 + 10, n = Math.max(1, Math.ceil(l / (near ? 7 : STEP))), ux = dx / l, uz = dz / l;
      for (const [b, h, y, c, e] of low ? [[f, w / 2, 0.2, ROAD, 1.2]] : [[f, w / 2 + 2, 0.12, KERB, 0.6], [r, w / 2, 0.2, ROAD, 1.2]]) for (let j = 0; j < n; j++) { const s = l * j / n - (j ? 0 : e), t = l * (j + 1) / n + (j === n - 1 ? e : 0), Q = [[s, -h], [t, -h], [t, h], [s, h]].map(([m, o]) => [A[0] + ux * m - uz * o, A[1] + uz * m + ux * o]), k = b.p.length / 3; for (const [x, z] of Q) put(b, x, ground(x, z) + y, z, 0, 1, 0, 0, 0, c); b.i.push(k, k + 2, k + 1, k, k + 3, k + 2); }
      if (w >= 9) for (let s = 6; s < l - 4; s += low ? 26 : 13) for (const o of [-1, 1]) if (rand(seed + i + s * 0.01 + o) < 0.6) trees.push([A[0] + ux * s - uz * o * (w / 2 + 1.2), A[1] + uz * s + ux * o * (w / 2 + 1.2), 1.7 + rand(seed + s) * 0.8]);
    }
  }
  function park(b, a, seed) { const p = open(a, 0), k = b.p.length / 3; for (const [x, z] of p) put(b, x, ground(x, z) + 0.13, z, 0, 1, 0, 0, 0, GREEN); for (const t of THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), [])) b.i.push(k + t[0], k + t[2], k + t[1]);
    const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), W = Math.max(...xs) - x0, L = Math.max(...zs) - z0, m = Math.min(low ? 14 : 40, W * L / (low ? 260 : 110)); for (let i = 0; i < m; i++) { const x = x0 + rand(seed + i * 0.37) * W, z = z0 + rand(seed + i * 0.71 + 5) * L; if (inside(p, x, z)) trees.push([x, z, 1.9 + rand(seed + i) * 1.5]); } }
  const mesh = (b, mat, name) => { if (!b.i.length) return; const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', b.p, 3], ['normal', b.n, 3], ['uv', b.uv, 2], ['color', b.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(b.i); const m = new THREE.Mesh(g, mat); m.name = 'real outskirts ' + name; m.matrixAutoUpdate = false; group.add(m); stats.tris += b.i.length / 3; };
  function plant() {
    const g = new THREE.IcosahedronGeometry(1, low ? 0 : 1), cells = new Map(); for (const t of trees) { const k = Math.floor(t[0] / CHUNK) + ',' + Math.floor(t[1] / CHUNK); (cells.get(k) || cells.set(k, []).get(k)).push(t); }
    const M = new THREE.Matrix4(); for (const L of cells.values()) { const m = new THREE.InstancedMesh(g, treeMat, L.length); m.name = 'real outskirts trees'; L.forEach(([x, z, r], i) => { m.setMatrixAt(i, M.makeScale(r, r * 0.95, r).setPosition(x, ground(x, z) + r * 1.75, z)); m.setColorAt(i, LEAF[i % 3]); }); m.computeBoundingSphere(); group.add(m); stats.tris += L.length * g.attributes.position.count / 3; }
  }
  const rest = () => new Promise((r) => setTimeout(r, 12));
  // called when the first picture stands; pieces of a few milliseconds
  let started = null; const start = () => (started ||= (async () => {
    const [res, bin] = await Promise.all([fetch(url), fetch(dem)]); if (!res.ok || !bin.ok) throw new Error(`outskirts ${res.status} ${bin.status}`); const d = await res.json(), raw = new Int16Array(await bin.arrayBuffer()); if (raw.length !== y.length) throw new Error('outskirts: the heights belong to another grid');
    heights(raw); if (skirt) hills(skirt); if (pyramid) { pyramid.position.y += ground(1166, -1168) - H(1166, -1168) + 0.15; pyramid.updateMatrix(); THREE.Object3D.prototype.updateMatrixWorld.call(pyramid, true); } const first = (a, i) => [a[i] / 2, a[i + 1] / 2];
    d.r.forEach((a, i) => at(...first(a, 1)).jobs.push((c) => street(c.f, c.a, a, i + 0.5))); d.g.forEach((a, i) => at(...first(a, 0)).jobs.unshift((c) => park(c.f, a, i + 700))); d.b.forEach((a, i) => { if (low && ((a[0] < 2 && a.length < 14) || (a[0] < 7 && away(...first(a, 2)) > 560))) return; at(...first(a, 2)).jobs.push((c) => house(c.w, a, i + 0.123)); });
    for (const c of chunks.values()) { let t = performance.now(); for (const job of c.jobs) { job(c); if (performance.now() - t > 5) { await rest(); t = performance.now(); } } mesh(c.w, wallMat, 'houses'); mesh(c.f, flatMat, 'pavements and parks'); mesh(c.a, roadMat, 'streets'); c.w = c.f = c.a = c.jobs = null; await rest(); }
    chunks.clear(); plant(); return stats;
  })().catch((e) => { console.warn('outskirts: not loaded', e.message); return null; }));
  return { group, start, stats, rect: R };
}
