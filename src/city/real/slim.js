// Less memory for the still city: a phone keeps every vertex twice (the page's copy and the GPU's), and a browser short of memory reloads the page.
// slim() packs the normals and colours of still meshes before their first upload and drops the page's copy after it; freeCanvases() empties the
// canvases the GPU has read. Nothing here can be uploaded a second time: a lost WebGL context is a reload (src/game/resume.js).
import * as THREE from 'three';

const STILL = /^(real |wide )/, FEW = 300;   // meshes smaller than this many vertices are left alone
// what the walker reads later (src/game/foot.js, surfaces): the vertices of these stay in the page
export const PAVED = /^real street\|(paving|asphalt)$/, ROOFED = /^real (landmark|house) far .*(plaster|stone|stone2|trim|brick|lm|slats)$|^real b\d+\|plaster$/;
// an empty array of the same kind, not null: BatchedMesh asks its index for the size of an element at every draw
const drop = (a) => a.onUpload(function () { this.array = new this.array.constructor(0); });

function packNormals(a) {
  const n = a.count, s = a.array, q = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(Math.max(-1, Math.min(1, s[i * 3 + k])) * 127);
  return new THREE.InterleavedBufferAttribute(drop(new THREE.InterleavedBuffer(q, 4)), 3, 0, true);
}
// half floats: the colours go above 1. Three numbers in steps of four, so the shader still sees a vec3
function packColors(a) {
  const n = a.count, s = a.array, q = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat; let v = NaN, h = 0;
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const x = s[i * 3 + k]; if (x !== v) { v = x; h = half(x); } q[i * 4 + k] = h; }
  const b = drop(new THREE.InterleavedBuffer(q, 4)); b.isFloat16BufferAttribute = true; return new THREE.InterleavedBufferAttribute(b, 3, 0, false);
}

export function slim(root, walkable = []) {
  const kept = new Set(walkable); root.traverse((o) => { if (o.isMesh && (PAVED.test(o.name) || ROOFED.test(o.name))) kept.add(o); });
  const read = new Set([...kept].flatMap((o) => [o.geometry.attributes.position, o.geometry.index])), seen = new Set(), done = new Map(); let bytes = 0;
  root.traverse((o) => {
    const g = o.isMesh && STILL.test(o.name) && o.geometry; if (!g || seen.has(g)) return; seen.add(g);
    const p = g.attributes.position; if (!p || !p.array || p.count < FEW || g.morphAttributes.position) return;
    if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
    for (const [k, pack] of [['normal', packNormals], ['color', packColors]]) {
      const a = g.attributes[k]; if (!a || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || !(a.array instanceof Float32Array) || a.itemSize !== 3) continue;
      if (!done.has(a)) { done.set(a, pack(a)); bytes += a.array.byteLength; } g.setAttribute(k, done.get(a));
    }
    for (const a of [p, g.attributes.uv, g.index]) if (a && a.isBufferAttribute && !a.isInstancedBufferAttribute && a.array && !done.has(a) && !read.has(a)) { done.set(a, a); bytes += a.array.byteLength; drop(a); }
  });
  return bytes;
}

export function freeCanvases(root, renderer) {
  let bytes = 0; const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || !STILL.test(o.name)) return;
    for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'alphaMap']) {
      const t = m[k], c = t && t.image; if (!c || seen.has(t) || typeof HTMLCanvasElement === 'undefined' || !(c instanceof HTMLCanvasElement) || c.width * c.height < 1 << 18) continue; seen.add(t);
    }
  });
  // a canvas may stand behind several textures: only when the GPU has read them all
  const by = new Map(); for (const t of seen) { const l = by.get(t.image) || []; l.push(t); by.set(t.image, l); }
  for (const [c, l] of by) if (l.every((t) => t.version > 0 && renderer.properties.get(t).__version === t.version)) { bytes += c.width * c.height * 4; c.width = c.height = 0; }
  return bytes;
}
