// A far copy of a vehicle's body (0.29.0): the corners of one small cell that face the same way and wear the same paint become one, and the triangles
// that lose a side go. Works for every body without a second model.
import * as THREE from 'three';

export function coarse(geo, cell = 0.16) {
  const A = geo.attributes, p = A.position, n = A.normal, c = A.color, keep = [], at = new Map(), to = new Uint32Array(p.count), q = (v, i) => Math.round(v / (A.aGlow.getX(i) ? cell * 0.45 : cell)), top = (x, y, z) => { const a = Math.abs(x), b = Math.abs(y), d = Math.abs(z); return a > b && a > d ? (x > 0 ? 1 : 2) : b > d ? (y > 0 ? 3 : 4) : z > 0 ? 5 : 6; };
  for (let i = 0; i < p.count; i++) {
    const key = `${q(p.getX(i), i)},${q(p.getY(i), i)},${q(p.getZ(i), i)},${top(n.getX(i), n.getY(i), n.getZ(i))},${A.aSlot.getX(i)},${A.aPart.getX(i)},${A.aGlow.getX(i)},${Math.round(c.getX(i) * 9)}${Math.round(c.getY(i) * 9)}${Math.round(c.getZ(i) * 9)}`;
    let j = at.get(key); if (j === undefined) { j = keep.length; keep.push(i); at.set(key, j); } to[i] = j;
  }
  const idx = geo.index.array, out = [], seen = new Set();
  for (let t = 0; t < idx.length; t += 3) { const a = to[idx[t]], b = to[idx[t + 1]], d = to[idx[t + 2]]; if (a === b || b === d || a === d) continue; const k = [a, b, d].sort((x, y) => x - y).join(); if (!seen.has(k)) { seen.add(k); out.push(a, b, d); } }
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(A)) { const w = a.itemSize, arr = new Float32Array(keep.length * w); keep.forEach((i, j) => { for (let k = 0; k < w; k++) arr[j * w + k] = a.array[i * w + k]; }); g.setAttribute(name, new THREE.BufferAttribute(arr, w)); }
  g.setIndex(out); return g;
}
