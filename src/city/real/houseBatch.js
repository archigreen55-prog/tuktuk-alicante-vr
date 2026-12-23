// The redrawn houses in a few draw calls. Every house is a handful of meshes (one per material) in two copies, near and far; as meshes of
// their own they cost the phone up to ten calls a house. Here all pieces of one material are one BatchedMesh, and each piece is still
// hidden and culled by itself.
import * as THREE from 'three';

// Material.clone() leaves these three behind. A material of its own: one shared by batched and plain meshes looks its program up again at every change
const twin = (m) => { const c = m.clone(); if (m.defines) c.defines = { ...m.defines }; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };

// parts: [{ near, far }], groups made by Kit.build(). Gives each part show(near) and returns the batches (none without WEBGL_multi_draw: the meshes stay).
export function batchHouses(parts, name, renderer) {
  const by = new Map(), out = [];
  for (const l of parts) { l.on = null; l.ids = [[], []]; }
  if (renderer.extensions.has('WEBGL_multi_draw')) for (const l of parts) [l.far, l.near].forEach((g, near) => { for (const m of g.children) { const q = by.get(m.material) || []; q.push({ m, l, near }); by.set(m.material, q); } });
  for (const [mat, list] of by) {
    if (list.length < 4) continue; const sum = (f) => list.reduce((a, q) => a + f(q.m.geometry), 0), B = new THREE.BatchedMesh(list.length, sum((g) => g.attributes.position.count), sum((g) => g.index.count), twin(mat)), still = new THREE.Matrix4();
    B.name = `${name} ${list[0].m.name.split(' ').pop()}`; B.sortObjects = false; B.receiveShadow = true; B.castShadow = false; B.matrixAutoUpdate = false;
    for (const q of list) {
      const { m, l, near } = q, g = m.geometry; g.computeBoundingBox(); g.computeBoundingSphere(); const id = B.addGeometry(g), at = B.getGeometryRangeAt(id); B.setMatrixAt(B.addInstance(id), still); l.ids[near].push([B, id]);
      // the piece itself stays, never drawn: the shadow map (shadowCache.js) and the man on the roofs (foot.js) read its range of the common buffers
      const own = new THREE.BufferGeometry(); own.setAttribute('position', B.geometry.attributes.position); own.setIndex(B.geometry.index); own.setDrawRange(at.start, at.count); own.boundingSphere = g.boundingSphere.clone(); own.boundingBox = g.boundingBox.clone();
      g.dispose(); m.geometry = own; m.visible = false; m.userData.shadowOnly = true;
    }
    B.computeBoundingBox(); B.computeBoundingSphere(); out.push(B);   // now, while the vertices are still in the page (slim.js)
  }
  for (const l of parts) l.show = (near) => { if (l.on === near) return; l.on = near; l.near.visible = near; l.far.visible = !near; l.ids.forEach((q, i) => { for (const [B, id] of q) B.setVisibleAt(id, near === !!i); }); };
  return out;
}
