// Instanced meshes that send only what is seen. three.js draws every instance of a mesh or none; here the full list stays in memory
// and before each frame the instances inside the view, between two distances, are packed into the front of the GPU buffer.
import * as THREE from 'three';

const F = new THREE.Frustum(), PM = new THREE.Matrix4();
// -> 24 numbers: the six planes of the view (normal, constant)
export function viewPlanes(camera, out = new Float64Array(24)) {
  F.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem);
  F.planes.forEach((p, i) => { out[i * 4] = p.normal.x; out[i * 4 + 1] = p.normal.y; out[i * 4 + 2] = p.normal.z; out[i * 4 + 3] = p.constant; });
  return out;
}

// the full lists; several meshes (a near and a far version) may share one store
export class Store {
  constructor(n) { this.n = n; this.lists = { matrix: { all: new Float32Array(n * 16), size: 16 } }; this.version = 0; }
  add(name, size, f) { const all = new Float32Array(this.n * size); for (let i = 0; i < this.n; i++) all.set(f(i), i * size); this.lists[name] = { all, size }; return this; }
  setMatrix(i, m) { m.toArray(this.lists.matrix.all, i * 16); this.version++; }
}

export class Packed {
  // o: { near, far: m from the eye, r: radius, y: height of the centre of one instance at scale 1 }
  constructor(geometry, material, store, o = {}) {
    this.store = store; this.near2 = (o.near || 0) ** 2; this.far2 = (o.far || 1e9) ** 2; this.r = o.r || 2; this.y = o.y ?? 1.5; this.ids = new Int32Array(store.n).fill(-1); this.seen = -1; this.count = -1;
    const im = this.mesh = new THREE.InstancedMesh(geometry, material, store.n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.out = [];
    for (const [name, l] of Object.entries(store.lists)) {
      let a; if (name === 'matrix') a = im.instanceMatrix; else { a = new THREE.InstancedBufferAttribute(new Float32Array(store.n * l.size), l.size).setUsage(THREE.DynamicDrawUsage); if (name === 'color') im.instanceColor = a; else geometry.setAttribute(name, a); }
      this.out.push({ a, all: l.all, size: l.size });
    }
    im.count = 0;
  }
  // planes: viewPlanes(camera), or null for everything within the distances
  pack(planes, ex, ey, ez) {
    const m = this.store.lists.matrix.all, ids = this.ids; let n = 0, same = this.seen === this.store.version;
    for (let i = 0, o = 0; i < this.store.n; i++, o += 16) {
      const s = m[o + 5], x = m[o + 12], y = m[o + 13] + this.y * s, z = m[o + 14], r = this.r * s, d = (x - ex) * (x - ex) + (y - ey) * (y - ey) + (z - ez) * (z - ez);
      if (d < this.near2 || d >= this.far2) continue;
      let inside = true; if (planes) for (let k = 0; k < 24; k += 4) if (planes[k] * x + planes[k + 1] * y + planes[k + 2] * z + planes[k + 3] < -r) { inside = false; break; }
      if (!inside) continue; if (ids[n] !== i) { ids[n] = i; same = false; } n++;
    }
    if (same && n === this.count) return;
    this.seen = this.store.version; this.count = this.mesh.count = n; this.mesh.visible = n > 0; if (!n) return;
    for (const { a, all, size } of this.out) { const to = a.array; for (let j = 0, t = 0; j < n; j++) for (let k = 0, f = ids[j] * size; k < size; k++) to[t++] = all[f++]; a.clearUpdateRanges(); a.addUpdateRange(0, n * size); a.needsUpdate = true; }
  }
}
