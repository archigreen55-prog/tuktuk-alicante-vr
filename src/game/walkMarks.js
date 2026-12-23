// The marks of a walk (walks.js): a row of chevrons on the ground in front of him, brighter in a wave that runs the way he should go, and a ring at the end. They are wider than
// he is, because the camera stands right behind him, and have a dark edge, because the stone of the old town is as light as they are.
import * as THREE from 'three';

const N = 18, GAP = 2.3, LIFT = 0.17, FIRST = 1.3, W = 0.92, EDGE = 0.1;   // marks, metres between them, above the ground, before the first one, half the width, the dark edge

const chevron = (e) => [[-W - e, -0.42 - e * 1.6], [0, 0.2 - e * 1.3], [W + e, -0.42 - e * 1.6], [W + e, -0.04 + e * 0.9], [0, 0.6 + e * 1.3], [-W - e, -0.04 + e * 0.9]];
function shape() {
  const pos = [], col = []; for (const [e, y, c] of [[EDGE, 0, 0.06], [0, 0.012, 1]]) { const p = chevron(e); for (const i of [0, 1, 4, 0, 4, 5, 1, 2, 3, 1, 3, 4]) { pos.push(p[i][0], y, -p[i][1]); col.push(c, c, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

export class WalkMarks {
  constructor(scene, groundY) { this.scene = scene; this.H = groundY; this.t = 0; this.row = null; }
  make() {
    const m = (o) => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false, ...o });
    this.row = new THREE.InstancedMesh(shape(), m({ vertexColors: true }), N); this.row.name = 'walk marks'; this.row.frustumCulled = false; this.row.renderOrder = 5; this.row.setColorAt(0, new THREE.Color(1, 1, 1));
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.5, 40).rotateX(-Math.PI / 2), m({ color: '#ffb703' })); this.ring.name = 'walk end'; this.ring.renderOrder = 5; this.scene.add(this.row, this.ring);
  }
  // way: way.js, s: metres he has done
  show(way, s, dt) {
    if (!this.row) this.make(); this.t += dt; const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), c = new THREE.Color(), from = Math.ceil((s + FIRST) / GAP); let n = 0;
    for (let i = 0; i < N; i++) {
      const u = (from + i) * GAP; if (u > way.L - 1.6) break; const q = way.at(u), y = this.H(q.x, q.z), up = this.H(q.x + q.dx * 0.4, q.z + q.dz * 0.4) - this.H(q.x - q.dx * 0.4, q.z - q.dz * 0.4), k = 1 - 0.25 * i / N;
      Z.set(-q.dx, -Math.max(-0.9, Math.min(0.9, up)) / 0.8, -q.dz).normalize(); X.set(-q.dz, 0, q.dx); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z).scale(X.set(k, k, k)).setPosition(q.x, y + LIFT, q.z); this.row.setMatrixAt(n, M);
      const w = 0.72 + 0.28 * Math.max(0, Math.sin(this.t * 5 - (from + i) * 0.75)); this.row.setColorAt(n, c.setRGB(w, w * 0.62, w * w * 0.04)); n++;
    }
    this.row.count = n; this.row.visible = n > 0; this.row.instanceMatrix.needsUpdate = true; this.row.instanceColor.needsUpdate = true;
    const e = way.at(way.L), k = 1 + 0.08 * Math.sin(this.t * 4); this.ring.visible = way.L - s < 60; this.ring.position.set(e.x, this.H(e.x, e.z) + LIFT, e.z); this.ring.scale.set(k, 1, k);
  }
  hide() { if (this.row) this.row.visible = this.ring.visible = false; }
}
