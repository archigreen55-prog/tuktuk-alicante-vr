// The ground mesh (plan-terrain.md 4.1): the height grid is resampled onto a 2^k + 1 square grid and
// triangulated with an error bound (RTIN, after mapbox/martini: flat blocks become big triangles, the hill
// keeps small ones), then split into chunks for frustum culling. Around the grid a skirt of flat quads
// continues the edge heights out to the fog, so there is no cliff at the edge of the data.
// Vertex colours: sand / dry scrub by height, rock on steep slopes. One MeshLambertMaterial.
import * as THREE from 'three';
import { rand } from './geo.js';
import { Rtin } from './rtin.js';
import { discardInFootprint } from './footprint.js';

const GRID = 513;            // RTIN grid (2^9 + 1)
const SKIRT = 1500;          // m the skirt reaches beyond the grid
const COL = {
  low: new THREE.Color(0xd9ccb0),    // the city ground colour (flat land)
  scrub: new THREE.Color(0xa8a06a),  // dry scrub on the hill
  rock: new THREE.Color(0xb8a78e),   // bare rock on steep slopes
  high: new THREE.Color(0xc4b48c),
};

export const groundColor = (c, y, slope) => c.copy(COL.low).lerp(COL.scrub, THREE.MathUtils.smoothstep(y, 6, 30)).lerp(COL.high, THREE.MathUtils.smoothstep(y, 60, 150)).lerp(COL.rock, THREE.MathUtils.smoothstep(slope, 0.35, 0.8));

// terrain: Terrain (src/city/terrain.js). Returns { group, heightAt(x, z) (height of the ground MESH, NaN outside), stats }
// options.mask (from buildFootprintMask): the ground is not drawn where the flat layers lie
export function buildGround(terrain, { chunks = 4, maxError = 0.55, farError = 1.4, far = 900, mask = null, bed = null, fine: careful = null } = {}) {
  const t0 = performance.now();
  const x0 = terrain.x0, z0 = terrain.z0, x1 = terrain.x1, z1 = terrain.z1;
  const N = GRID, sx = (x1 - x0) / (N - 1), sz = (z1 - z0) / (N - 1);
  const H = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = terrain.height(x0 + i * sx, z0 + j * sz);
  const rtin = new Rtin(N);
  // careful: { x0, x1, z0, z1, k }, a place whose slopes need a tighter bound (k times the usual error)
  let tol = null; if (careful) { tol = new Float32Array(N * N).fill(1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + i * sx, z = z0 + j * sz; if (x > careful.x0 && x < careful.x1 && z > careful.z0 && z < careful.z1) tol[j * N + i] = careful.k; } }
  const tile = rtin.tile(H, tol);
  const centre = [(x0 + x1) / 2, (z0 + z1) / 2];
  const group = new THREE.Group();
  group.name = 'ground';
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (mask) { mat.side = THREE.DoubleSide; discardInFootprint(mat, mask); }   // two-sided: rays that slip under a cut edge meet the underside, not the background
  let tris = 0;
  // two meshes per chunk would double the draw calls; instead one mesh at the fine error and the far
  // chunks (from the centre) at the coarse one — the player rarely sees far chunks up close
  const fine = tile.mesh(maxError), coarse = tile.mesh(farError);
  const cw = (x1 - x0) / chunks, ch = (z1 - z0) / chunks;
  const buckets = new Map();
  const put = (mesh, filter) => {
    const { vertices, triangles } = mesh;
    for (let k = 0; k < triangles.length; k += 3) {
      const a = triangles[k], b = triangles[k + 1], c = triangles[k + 2];
      const cx = ((vertices[a * 2] + vertices[b * 2] + vertices[c * 2]) / 3) * sx + x0;
      const cz = ((vertices[a * 2 + 1] + vertices[b * 2 + 1] + vertices[c * 2 + 1]) / 3) * sz + z0;
      const ci = Math.min(chunks - 1, Math.floor((cx - x0) / cw)), cj = Math.min(chunks - 1, Math.floor((cz - z0) / ch));
      if (!filter(ci, cj)) continue;
      const key = ci + ',' + cj;
      let g = buckets.get(key);
      if (!g) buckets.set(key, (g = { pos: [], col: [] }));
      for (const v of [a, b, c]) {
        const gx = vertices[v * 2], gz = vertices[v * 2 + 1];
        g.pos.push(x0 + gx * sx, H[gz * N + gx], z0 + gz * sz);
      }
      tris++;
    }
  };
  // which chunks are "far": those whose centre is beyond `far` from the area centre
  const isFar = (ci, cj) => Math.hypot(x0 + (ci + 0.5) * cw - centre[0], z0 + (cj + 0.5) * ch - centre[1]) > far;
  put(fine, (ci, cj) => !isFar(ci, cj));
  put(coarse, (ci, cj) => isFar(ci, cj));
  for (const [key, g] of buckets) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(g.pos);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    // normals from the height grid (smooth across triangle edges), colours by height and slope
    const n = pos.length / 3, nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const tmp = new THREE.Color();
    for (let v = 0; v < n; v++) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
      const [gx, gz] = terrain.gradient(x, z);
      const nx = -gx, ny = 1, nz = -gz, l = Math.hypot(nx, ny, nz);
      nor[v * 3] = nx / l; nor[v * 3 + 1] = ny / l; nor[v * 3 + 2] = nz / l;
      groundColor(tmp, y, Math.hypot(gx, gz));
      const j = 0.97 + 0.06 * rand(Math.round(x * 3 + z * 7));
      col[v * 3] = tmp.r * j; col[v * 3 + 1] = tmp.g * j; col[v * 3 + 2] = tmp.b * j;
    }
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'ground ' + key;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  }
  group.add(buildSkirt(terrain, mat, bed));
  const heightAt = triangleLookup(buckets);
  return { group, heightAt, stats: { groundTris: tris, groundChunks: buckets.size, fineTris: fine.triangles.length / 3, coarseTris: coarse.triangles.length / 3, groundMs: Math.round(performance.now() - t0) } };
}

// Flat quads from the grid edge outwards, at the edge heights (the sea side is 0 anyway)
function buildSkirt(terrain, mat, bed) {
  const x0 = terrain.x0, z0 = terrain.z0, x1 = terrain.x1, z1 = terrain.z1;
  const pos = [], col = [];
  const c = COL.low;
  const STEP = 40;
  const height = (x, z) => { const y = terrain.height(x, z); return bed != null && y < -0.2 ? bed : y; };   // bed: the ground under the sea, where the water lies below 0
  const quad = (ax, az, bx, bz, cx, cz, dx, dz, ya, yb) => { // a-b along the edge, c-d outside (same heights)
    pos.push(ax, ya, az, bx, yb, bz, cx, yb, cz, ax, ya, az, cx, yb, cz, dx, ya, dz);
    for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
  };
  for (let x = x0; x < x1 - 0.01; x += STEP) {
    const xb = Math.min(x1, x + STEP);
    quad(x, z0, xb, z0, xb, z0 - SKIRT, x, z0 - SKIRT, height(x, z0), height(xb, z0)); // north
    quad(xb, z1, x, z1, x, z1 + SKIRT, xb, z1 + SKIRT, height(xb, z1), height(x, z1)); // south
  }
  for (let z = z0; z < z1 - 0.01; z += STEP) {
    const zb = Math.min(z1, z + STEP);
    quad(x0, zb, x0, z, x0 - SKIRT, z, x0 - SKIRT, zb, height(x0, zb), height(x0, z)); // west
    quad(x1, z, x1, zb, x1 + SKIRT, zb, x1 + SKIRT, z, height(x1, z), height(x1, zb)); // east
  }
  // corners
  for (const [cx, cz, ox, oz] of [[x0, z0, -1, -1], [x1, z0, 1, -1], [x1, z1, 1, 1], [x0, z1, -1, 1]]) {
    const y = height(cx, cz);
    const p = [[cx, cz], [cx + ox * SKIRT, cz], [cx + ox * SKIRT, cz + oz * SKIRT], [cx, cz + oz * SKIRT]];
    const order = ox * oz > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const k of order) { pos.push(p[k][0], y, p[k][1]); col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const n = pos.length / 3, nor = new Float32Array(n * 3);
  for (let v = 0; v < n; v++) nor[v * 3 + 1] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ground skirt';
  mesh.matrixAutoUpdate = false;
  return mesh;
}

// Height of the ground mesh at a point (not of the height grid: the mesh is simplified and differs from it by up to the
// error bound). Triangles are bucketed on a 8 m grid; used to hang the curb skirts at the right height.
function triangleLookup(buckets, cell = 8) {
  const tris = [], map = new Map();
  for (const g of buckets.values()) {
    const p = g.pos;
    for (let k = 0; k < p.length; k += 9) {
      const id = tris.length / 9;
      for (let q = 0; q < 9; q++) tris.push(p[k + q]);
      const x0 = Math.min(p[k], p[k + 3], p[k + 6]), x1 = Math.max(p[k], p[k + 3], p[k + 6]), z0 = Math.min(p[k + 2], p[k + 5], p[k + 8]), z1 = Math.max(p[k + 2], p[k + 5], p[k + 8]);
      for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) {
        const key = i + ',' + j; const list = map.get(key); if (list) list.push(id); else map.set(key, [id]);
      }
    }
  }
  return (x, z) => {
    const list = map.get(Math.floor(x / cell) + ',' + Math.floor(z / cell));
    if (!list) return NaN;
    for (const id of list) {
      const o = id * 9, ax = tris[o], ay = tris[o + 1], az = tris[o + 2], bx = tris[o + 3], by = tris[o + 4], bz = tris[o + 5], cx = tris[o + 6], cy = tris[o + 7], cz = tris[o + 8];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l3 = 1 - l1 - l2;
      if (l1 >= -1e-6 && l2 >= -1e-6 && l3 >= -1e-6) return l1 * ay + l2 * by + l3 * cy;
    }
    return NaN;
  };
}
