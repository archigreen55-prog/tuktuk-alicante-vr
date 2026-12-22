// The pictures of the things on the road (pickups.js): round badges that face the camera, one draw call per kind, no textures to load.
// Also the speed lines past the camera at high speed (one draw call).
import * as THREE from 'three';
import { PICK } from './pickups.js';

const MAX = 48, SIZE = { coin: 1.25 }, BIG = 2.1;
const DRAW = {
  coin(g) { disc(g, '#ffc928', '#a86a00'); g.fillStyle = '#7a4a00'; g.font = '900 78px system-ui, sans-serif'; g.fillText('€', 64, 69); },
  nitro(g) { disc(g, '#19b7ff', '#eaf8ff'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(72, 18); g.lineTo(36, 70); g.lineTo(60, 70); g.lineTo(52, 110); g.lineTo(92, 54); g.lineTo(67, 54); g.closePath(); g.fill(); },
  super(g) { disc(g, '#ff3b1f', '#ffd166'); g.fillStyle = '#fff'; for (const x of [28, 58]) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 20, 32); g.lineTo(x + 46, 64); g.lineTo(x + 20, 96); g.lineTo(x, 96); g.lineTo(x + 26, 64); g.closePath(); g.fill(); } },
  magnet(g) { disc(g, '#8b3ff0', '#eadcff'); g.lineWidth = 19; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(41, 94); g.lineTo(41, 60); g.arc(64, 60, 23, Math.PI, 0); g.lineTo(87, 94); g.stroke(); g.fillStyle = '#ff5a6e'; g.fillRect(31, 80, 20, 17); g.fillRect(77, 80, 20, 17); },
  shield(g) { disc(g, '#20b26b', '#e2ffe9'); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 66, 40, Math.PI, 0); g.closePath(); g.fill(); g.fillStyle = '#ff7a3c'; g.beginPath(); g.moveTo(64, 26); g.quadraticCurveTo(44, 40, 48, 66); g.lineTo(80, 66); g.quadraticCurveTo(84, 40, 64, 26); g.fill(); g.fillStyle = '#fff'; g.fillRect(60, 64, 8, 42); },
  time(g) { disc(g, '#20b26b', '#e2ffe9'); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 38, 0, 7); g.fill(); g.strokeStyle = '#1b3a2a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(64, 40); g.lineTo(64, 65); g.lineTo(82, 74); g.stroke(); },
};
function disc(g, fill, rim) { g.fillStyle = rim; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = fill; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; }

export class PickupsView {
  constructor(scene, groundY) {
    this.scene = scene; this.groundY = groundY; this.t = 0; this.m = new THREE.Matrix4(); this.mesh = {};
    const geo = new THREE.PlaneGeometry(1, 1);
    for (const k of Object.keys(DRAW)) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; DRAW[k](cv.getContext('2d')); const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
      const m = this.mesh[k] = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, fog: false, toneMapped: false }), MAX); m.count = 0; m.visible = false; m.frustumCulled = false; m.name = 'pickup ' + k; scene.add(m);
    }
    const n = 44, p = new Float32Array(n * 6); this.seed = Array.from({ length: n }, () => { const a = Math.random() * Math.PI * 2, r = 3.2 + Math.random() * 6; return [Math.cos(a) * r, Math.sin(a) * r * 0.6, Math.random()]; });
    this.lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); this.lines.frustumCulled = false; this.lines.visible = false; this.lines.renderOrder = 7; scene.add(this.lines);
  }
  // picks: Pickups or null; me: { x, z }, cam: the camera, kmh
  update(dt, picks, me, cam, kmh) {
    this.t += dt; const count = {}, e = cam.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, rx = e[0] / l, rz = e[2] / l;   // upright, across the view
    if (picks) for (const it of picks.near) {
      const mesh = this.mesh[it.k], i = count[it.k] || 0; if (it.taken || i >= MAX) continue; count[it.k] = i + 1;
      if (it.y === undefined) it.y = this.groundY(it.x, it.z);
      const f = Math.min(1, it.fly / PICK.fly), x = it.x + (me.x - it.x) * f, z = it.z + (me.z - it.z) * f, s = (SIZE[it.k] || BIG) * (1 - 0.4 * f), w = it.k === 'coin' ? s * (0.25 + 0.75 * Math.abs(Math.cos(this.t * 2.6 + it.s * 0.12))) : s, y = it.y + (it.k === 'coin' ? 0.95 : 1.35) + Math.sin(this.t * 3 + it.s) * 0.1;
      this.m.set(rx * w, 0, -rz * w, x, 0, s, 0, y, rz * w, 0, rx * w, z, 0, 0, 0, 1); mesh.setMatrixAt(i, this.m);
    }
    for (const k in this.mesh) { const m = this.mesh[k]; m.count = count[k] || 0; m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; }
    const q = Math.max(0, Math.min(1, (kmh - 105) / 110)), L = this.lines; L.visible = q > 0.02; if (!L.visible) return;
    const a = L.geometry.attributes.position; L.material.opacity = 0.1 + 0.4 * q; cam.matrixWorld.decompose(L.position, L.quaternion, L.scale);
    this.seed.forEach((o, i) => { o[2] = (o[2] + dt * kmh / 3.6 / 40) % 1; const z = -42 + o[2] * 40; a.setXYZ(i * 2, o[0], o[1], z); a.setXYZ(i * 2 + 1, o[0], o[1], z - 1.5 - 4.5 * q); }); a.needsUpdate = true;
  }
}
