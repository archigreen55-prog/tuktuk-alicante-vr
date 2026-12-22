// Small round bits that fly and fall (0.29.0): the shine of a taken thing, the green of a sick passenger. One pool, one draw call.
import * as THREE from 'three';

export class Bits {
  constructor(scene, n = 110) {
    this.n = n; this.i = 0; this.live = 0; this.o = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), t: 1, life: 0, size: 0.1, g: 9.8 }));
    this.mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 9), new THREE.MeshBasicMaterial({ fog: false, toneMapped: false }), n); this.mesh.name = 'bits'; this.mesh.frustumCulled = false; this.mesh.visible = false;
    this.c = new THREE.Color(); this.m = new THREE.Matrix4(); this.s = new THREE.Vector3(); for (let i = 0; i < n; i++) this.mesh.setColorAt(i, this.c.set(0xffffff)); scene.add(this.mesh);
  }
  // v: the speed of the source, spread: m/s to every side, up: m/s
  add(x, y, z, { color, v = [0, 0, 0], spread = 2, up = 1, size = 0.12, life = 0.5, g = 9.8 }) {
    const j = this.i, o = this.o[j], r = () => (Math.random() - 0.5) * 2 * spread; this.i = (j + 1) % this.n;
    o.p.set(x, y, z); o.v.set(v[0] + r(), v[1] + up + r() * 0.5, v[2] + r()); o.t = 0; o.life = life * (0.7 + Math.random() * 0.6); o.size = size * (0.6 + Math.random() * 0.8); o.g = g;
    this.mesh.setColorAt(j, this.c.set(color)); this.mesh.instanceColor.needsUpdate = true; this.mesh.visible = true;
  }
  update(dt, cam) {
    if (!this.mesh.visible) return; let on = false;
    for (let j = 0; j < this.n; j++) {
      const o = this.o[j]; let s = 0;
      if (o.t < o.life) { on = true; o.t += dt; o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt); s = o.size * Math.max(0, 1 - (o.t / o.life) ** 2); }
      this.mesh.setMatrixAt(j, this.m.compose(o.p, cam.quaternion, this.s.setScalar(s)));
    }
    this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = on;
  }
}
