// The sun's shadow map of the still city, redrawn in small portions. The map covers a square around the camera and has to follow it;
// drawing all of it in one frame costs as much as a third of the frame itself and was felt as a jerk every dozen metres. Here a second
// map is filled over several frames and the two are swapped when it is complete.
import * as THREE from 'three';
import { Packed, viewPlanes } from './packed.js';

const SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };

export class ShadowCache {
  // half: half of the side of the square, m; size: pixels of the map; portion: triangles drawn in one frame; moved: m the centre may drift
  constructor({ renderer, sun, dir, half, size, portion, moved }) {
    Object.assign(this, { renderer, sun, half, portion, moved }); this.dir = dir.clone(); this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.items = []; this.mats = new Map();
    this.cam = new THREE.OrthographicCamera(-half, half, half, -half, 10, 520); this.centre = new THREE.Vector3(1e9, 0, 0); this.next = new THREE.Vector3(); this.todo = null; this.passes = 0;
    const target = () => { const t = new THREE.WebGLRenderTarget(size, size, { format: THREE.RedFormat }); /* only its depth is read: the smallest colour there is */ t.depthTexture = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; };
    this.maps = [target(), target()]; this.texel = 2 * half / size;
    this.right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), this.dir).normalize(); this.up = new THREE.Vector3().crossVectors(this.dir, this.right).normalize();
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; this.sphere = new THREE.Sphere();
  }
  material(m) {
    let d = this.mats.get(m.uuid); if (d) return d;
    d = new THREE.MeshBasicMaterial({ side: SIDE[m.side], colorWrite: false, fog: false, toneMapped: false }); if (m.alphaTest > 0) { d.map = m.map; d.alphaTest = m.alphaTest; }
    this.mats.set(m.uuid, d); return d;
  }
  // everything that throws a shadow now; meshes added later (the tuk-tuk, rivals) do not
  collect(root) {
    root.traverse((o) => {
      if (!o.isMesh || !o.castShadow || Array.isArray(o.material)) return; const mat = this.material(o.material), k = o.userData.packed, g = o.geometry; let mesh, packed = null;
      if (k) { packed = new Packed(g, mat, { n: k.store.n, version: 0, lists: { matrix: k.store.lists.matrix } }, { r: k.r, y: k.y }); mesh = packed.mesh; }
      else if (o.isInstancedMesh) { mesh = new THREE.InstancedMesh(g, mat, 1); mesh.instanceMatrix = o.instanceMatrix; mesh.count = o.count; if (!o.boundingSphere) o.computeBoundingSphere(); this.own = true; }
      else mesh = new THREE.Mesh(g, mat);
      o.updateWorldMatrix(true, false); mesh.matrixAutoUpdate = false; mesh.matrixWorld.copy(o.matrixWorld); mesh.frustumCulled = false; mesh.visible = false; this.scene.add(mesh);
      if (!k && !o.isInstancedMesh && !g.boundingSphere) g.computeBoundingSphere();
      this.items.push({ src: o.userData.shadowOnly ? o.parent : o, mesh, packed, each: Math.min(g.drawRange.count, g.index ? g.index.count : g.attributes.position.count) / 3, sphere: k ? null : (o.isInstancedMesh ? o.boundingSphere : g.boundingSphere).clone().applyMatrix4(o.matrixWorld) });
    });
  }
  shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  // at: the wanted centre; all: finish in this frame (the start, a jump)
  update(at, all = false) {
    if (!this.todo && this.centre.distanceTo(at) > this.moved) this.begin(at);
    if (this.todo && (all || this.centre.distanceTo(at) > this.half * 0.9)) while (this.todo) this.step(Infinity); else if (this.todo) this.step(this.portion);
  }
  begin(at) {
    // whole pixels of the map: the edges of the shadows stay where they are when it moves
    const c = this.next.copy(at), snap = (axis) => { const v = c.dot(axis); c.addScaledVector(axis, Math.round(v / this.texel) * this.texel - v); }; snap(this.right); snap(this.up);
    this.cam.position.copy(c).addScaledVector(this.dir, 260); this.cam.lookAt(c); this.cam.updateMatrixWorld(true); const planes = viewPlanes(this.cam); this.todo = [];
    for (const i of this.items) {
      if (i.packed) { if (!this.shown(i.src.userData.packed.group || i.src.parent)) continue; i.packed.pack(planes, 0, 0, 0); i.mesh.visible = false; if (i.packed.count > 0) this.todo.push(i); continue; }
      if (!this.shown(i.src)) continue; const s = i.sphere; let inside = true; for (let k = 0; k < 24; k += 4) if (planes[k] * s.center.x + planes[k + 1] * s.center.y + planes[k + 2] * s.center.z + planes[k + 3] < -s.radius) { inside = false; break; }
      if (inside) this.todo.push(i);
    }
    this.fresh = true;
  }
  step(budget) {
    const r = this.renderer, map = this.maps[1], now = []; let n = 0;
    while (this.todo.length && (n === 0 || n < budget)) { const i = this.todo.pop(); n += i.each * (i.mesh.isInstancedMesh ? i.mesh.count : 1); i.mesh.visible = true; now.push(i); }
    const old = r.getRenderTarget(), auto = r.autoClear, xr = r.xr.enabled; r.autoClear = false; r.xr.enabled = false; r.setRenderTarget(map); if (this.fresh) { r.clear(); this.fresh = false; } if (now.length) r.render(this.scene, this.cam);
    r.setRenderTarget(old); r.autoClear = auto; r.xr.enabled = xr; for (const i of now) i.mesh.visible = false; if (this.todo.length) return;
    this.todo = null; this.passes++; this.maps.reverse(); this.centre.copy(this.next); const { sun } = this; sun.shadow.map = this.maps[0];
    sun.target.position.copy(this.next); sun.position.copy(this.cam.position); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); sun.shadow.updateMatrices(sun);
  }
}
