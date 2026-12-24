// Less memory for the still city: a phone keeps every vertex twice (the page's copy and the GPU's), and a browser short of memory reloads the page.
// slim() packs the normals and colours of still meshes before their first upload and drops the page's copy after it; freeCanvases() empties the
// canvases the GPU has read. Nothing here can be uploaded a second time: a lost WebGL context is a reload (src/game/resume.js).
import * as THREE from 'three';

export const OWN = /^(real |wide )/; const STILL = /^(real |wide |(far-)?buildings |ground |roads |parks|plazas|curb skirts|depth-skin)/, FEW = 300;   // meshes smaller than this many vertices are left alone
// what the walker reads later (src/game/foot.js, surfaces): the vertices of these stay in the page
export const PAVED = /^real street\|(paving|asphalt)$/;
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

// what has just been built, in two thirds of the memory: the meshes of Kit.build() that wait for their batch (houseBatch.js)
const BARE = / (vertex|slats|wood|metal|iron|cloth2?)$/;   // materials without a picture: no shader reads the uv
export function pack(group) { for (const { name, geometry: g } of group.children) { g.setAttribute('normal', packNormals(g.attributes.normal)); g.setAttribute('color', packColors(g.attributes.color)); if (BARE.test(name)) g.deleteAttribute('uv'); } return group; }
// Finished geometries (their bounds known) and rows of things go to the GPU at once and out of the page, while the rest of the city is still being
// built: one triangle of each is drawn where nobody sees it.
let plain = null, tiny = null, dot = null;
export function send(geometries, renderer, rows = []) {
  if (!plain) { plain = new THREE.MeshBasicMaterial({ side: THREE.BackSide, colorWrite: false, fog: false, toneMapped: false }); tiny = new THREE.WebGLRenderTarget(1, 1); dot = new THREE.BufferAttribute(new Float32Array(9), 3); }   // the material of the shadows (shadowCache.js): no shader more
  const scene = new THREE.Scene(), old = renderer.getRenderTarget(), ranges = [], put = (g) => { const o = new THREE.Mesh(g, plain); o.frustumCulled = false; scene.add(o); ranges.push([g, g.drawRange.start, g.drawRange.count]); g.setDrawRange(0, 3); };
  geometries.forEach(put); if (rows.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', dot); g.boundingSphere = new THREE.Sphere(); rows.forEach((a, i) => g.setAttribute('row' + i, a)); put(g); }
  renderer.setRenderTarget(tiny); renderer.render(scene, new THREE.Camera()); renderer.setRenderTarget(old); for (const [g, start, count] of ranges) g.setDrawRange(start, count);
}
export const forget = (g) => { for (const a of [...Object.values(g.attributes), g.index]) if (a) drop(a.isInterleavedBufferAttribute ? a.data : a); return g; };

// walkable: meshes whose corners stay in the page; renderer: send everything now, not at the first picture; names: which meshes
export function slim(root, { walkable = [], renderer = null, names = STILL } = {}) {
  const kept = new Set(walkable); root.traverse((o) => { if (o.isMesh && PAVED.test(o.name)) kept.add(o); });
  const read = new Set([...kept].flatMap((o) => [o.geometry.attributes.position, o.geometry.index])), seen = new Set(), done = new Map(), ready = [], rows = []; let bytes = 0;
  const free = (a) => { if (!a || !a.isBufferAttribute || a.usage !== THREE.StaticDrawUsage || !a.array || !a.array.length || done.has(a) || read.has(a)) return false; done.set(a, a); bytes += a.array.byteLength; drop(a); return true; };
  root.traverse((o) => {
    if (!o.isMesh || !names.test(o.name)) return;
    if (o.isInstancedMesh && /^wide /.test(o.name)) for (const a of [o.instanceMatrix, o.instanceColor]) if (free(a)) rows.push(a);   // set once (wideProps.js, roofs.js); other rows of things move
    const g = o.geometry; if (seen.has(g)) return; seen.add(g);
    const p = g.attributes.position; if (!p || !p.array || !p.array.length || p.count < FEW || g.morphAttributes.position) return;
    if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
    for (const [k, pack] of [['normal', packNormals], ['color', packColors]]) {
      const a = g.attributes[k]; if (!a || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || !(a.array instanceof Float32Array) || a.itemSize !== 3) continue;
      if (!done.has(a)) { done.set(a, pack(a)); bytes += a.array.byteLength; } g.setAttribute(k, done.get(a));
    }
    for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInstancedBufferAttribute) free(a);
    ready.push(g);
  });
  if (renderer && ready.length + rows.length) send(ready, renderer, rows); return bytes;
}

export function freeCanvases(root, renderer) {
  let bytes = 0; const seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || !OWN.test(o.name)) return;
    for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'alphaMap']) {
      const t = m[k], c = t && t.image; if (!c || seen.has(t) || typeof HTMLCanvasElement === 'undefined' || !(c instanceof HTMLCanvasElement) || c.width * c.height < 1 << 18) continue; seen.add(t);
    }
  });
  // a canvas may stand behind several textures: only when the GPU has read them all
  const by = new Map(); for (const t of seen) { const l = by.get(t.image) || []; l.push(t); by.set(t.image, l); }
  for (const [c, l] of by) if (l.every((t) => t.version > 0 && renderer.properties.get(t).__version === t.version)) { bytes += c.width * c.height * 4; c.width = c.height = 0; }
  return bytes;
}
