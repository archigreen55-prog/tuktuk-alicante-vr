// What the common town adds to the street: the gifts of the mission "gifts" and the other players when they are on foot or in the air.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WalkerView } from './walkerView.js';
import { label } from './rivals.js';

function gift() {
  const box = (w, h, d, x, y, z, c, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(rz); g.translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3), q = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  return mergeGeometries([box(1.3, 1, 1.3, 0, 0.5, 0, 0xc8102e), box(1.42, 0.26, 1.42, 0, 1.08, 0, 0xe0263f), box(0.26, 1.23, 1.45, 0, 0.61, 0, 0xffd166), box(1.45, 1.23, 0.26, 0, 0.61, 0, 0xffd166), box(0.6, 0.2, 0.26, -0.27, 1.36, 0, 0xffd166, -0.5), box(0.6, 0.2, 0.26, 0.27, 1.36, 0, 0xffd166, 0.5)]);
}

export class TownView {
  constructor(scene, groundY, amb) { Object.assign(this, { scene, groundY, amb, pool: [], men: new Map(), t: 0 }); this.gifts = new THREE.InstancedMesh(gift(), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x331010 }), 20); this.gifts.count = 0; this.gifts.frustumCulled = false; this.gifts.name = 'town gifts'; scene.add(this.gifts); }
  // list: [[x, z], ...]
  setGifts(list) { this.list = list; this.gifts.count = Math.min(20, list.length); }
  man(m, color) {
    let v = this.men.get(m.id); if (v) return v; v = this.pool.pop() || { view: new WalkerView(this.scene, this.amb) }; v.view.setColor(color); v.w = { id: m.id, x: 0, y: 0, z: 0, heading: 0, h: 0, v: 0, vx: 0, vz: 0, speed: 0, mode: 'walk', thrust: 0, events: [], tip: { phi: 0 }, seen: false };
    v.name = v.tag = label(m.name, false); this.scene.add(v.tag); v.view.show(true); this.men.set(m.id, v); return v;
  }
  say(id, text, sec = 4) { const v = this.men.get(id); if (!v) return; this.unsay(v); v.name.visible = false; v.tag = label(text, true); this.scene.add(v.tag); v.until = performance.now() + sec * 1000; }
  unsay(v) { if (v.tag === v.name) return; this.kill(v.tag); v.tag = v.name; }
  kill(tag) { this.scene.remove(tag); tag.material.map.dispose(); tag.material.dispose(); }
  gone(id) { const v = this.men.get(id); if (!v) return; this.unsay(v); this.kill(v.name); v.view.show(false); this.men.delete(id); this.pool.push(v); }
  update(dt, cam) {
    this.t += dt; const M = this.m || (this.m = new THREE.Matrix4()), G = this.gifts;
    if (G.count) { for (let i = 0; i < G.count; i++) { const [x, z] = this.list[i]; M.makeRotationY(this.t * 1.2 + i); M.setPosition(x, this.groundY(x, z) + 0.5 + Math.sin(this.t * 2 + i) * 0.18, z); G.setMatrixAt(i, M); } G.instanceMatrix.needsUpdate = true; }
    for (const v of this.men.values()) {
      const w = v.w; if (v.tag !== v.name && performance.now() > v.until) this.unsay(v); const d = Math.hypot(cam.x - w.x, cam.y - w.y, cam.z - w.z), on = w.seen && d < 350; v.view.show(on); v.tag.visible = on && d < 160; if (!on) continue;
      v.view.update(dt, w, this.groundY(w.x, w.z)); const q = Math.max(1, d / 14); v.tag.position.set(w.x, w.y + 2 + 0.3 * q, w.z); v.tag.scale.set(2.6 * q, 0.65 * q, 1);
    }
  }
  clear() { for (const id of [...this.men.keys()]) this.gone(id); this.setGifts([]); }
}
