// The redrawn houses in a few draw calls. Every house is a handful of meshes (one per material) in two copies, near and far; as meshes of
// their own they cost the phone up to ten calls a house. Here all pieces of one material are one BatchedMesh, and each piece is still
// hidden and culled by itself.
import * as THREE from 'three';

// Seen from afar a house is walls and roofs: its small parts are a pixel or two there. The triangles of the far copy go by size, the big ones first, so the farther
// the house, the earlier its draw stops: from `afar` metres without the triangles shorter than ROUGH[0] metres, from twice as far without those under ROUGH[1], and so on.
const ROUGH = [0.75, 1.5, 3];
// puts the index in that order; returns where to stop: [everything, without the shortest, ...]
function bySize(g) {
  const P = g.attributes.position.array, I = g.index.array, bins = [[], ...ROUGH.map(() => [])], stop = [], side = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
  for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], l = Math.max(side(a, b), side(b, c), side(a, c)); bins[ROUGH.filter((r) => l >= r).length].push(a, b, c); }
  let n = 0; for (const b of bins.reverse()) { I.set(b, n); n += b.length; stop.unshift(n); } return stop;
}

// Material.clone() leaves these three behind. A material of its own: one shared by batched and plain meshes looks its program up again at every change
const twin = (m) => { const c = m.clone(); if (m.defines) c.defines = { ...m.defines }; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };

// parts: [{ near, far }], groups made by Kit.build(). Gives each part show(near) and returns the batches (none without WEBGL_multi_draw: the meshes stay).
export function batchHouses(parts, name, renderer, afar) {
  const by = new Map(), out = [];
  for (const l of parts) { l.on = null; l.ids = [[], []]; }
  if (renderer.extensions.has('WEBGL_multi_draw')) for (const l of parts) [l.far, l.near].forEach((g, near) => { for (const m of g.children) { const q = by.get(m.material) || []; q.push({ m, l, near }); by.set(m.material, q); } });
  for (const [mat, list] of by) {
    if (list.length < 4) continue; const sum = (f) => list.reduce((a, q) => a + f(q.m.geometry), 0), B = new THREE.BatchedMesh(list.length, sum((g) => g.attributes.position.count), sum((g) => g.index.count), twin(mat)), still = new THREE.Matrix4(), cut = [];
    B.name = `${name} ${list[0].m.name.split(' ').pop()}`; B.sortObjects = false; B.receiveShadow = true; B.castShadow = false; B.matrixAutoUpdate = false;
    for (const q of list) {
      const { m, l, near } = q, g = m.geometry; g.computeBoundingBox(); g.computeBoundingSphere(); const stop = near ? null : bySize(g), id = B.addGeometry(g), at = B.getGeometryRangeAt(id); B.setMatrixAt(B.addInstance(id), still); l.ids[near].push([B, id]); if (stop) cut.push({ part: B._geometryInfo[id], stop, at: g.boundingSphere.center.clone() });
      // the piece itself stays, never drawn: the shadow map (shadowCache.js) and the man on the roofs (foot.js) read its range of the common buffers
      const own = new THREE.BufferGeometry(); own.setAttribute('position', B.geometry.attributes.position); own.setIndex(B.geometry.index); own.setDrawRange(at.start, at.count); own.boundingSphere = g.boundingSphere.clone(); own.boundingBox = g.boundingBox.clone();
      g.dispose(); m.geometry = own; m.visible = false; m.userData.shadowOnly = true;
    }
    B.computeBoundingBox(); B.computeBoundingSphere(); out.push(B);   // now, while the vertices are still in the page (slim.js)
    const draw = B.onBeforeRender, eye = new THREE.Vector3(); B.onBeforeRender = function (r, s, camera, ...rest) { eye.setFromMatrixPosition(camera.matrixWorld); for (const c of cut) { const d = c.at.distanceTo(eye) / afar; c.part.count = c.stop[d < 1 ? 0 : d < 2 ? 1 : d < 4 ? 2 : 3]; } draw.call(this, r, s, camera, ...rest); };
  }
  for (const l of parts) l.show = (near) => { if (l.on === near) return; l.on = near; l.near.visible = near; l.far.visible = !near; l.ids.forEach((q, i) => { for (const [B, id] of q) B.setVisibleAt(id, near === !!i); }); };
  return out;
}
