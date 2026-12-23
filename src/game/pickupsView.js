// The pictures of the things on the road (pickups.js): round badges that face the camera, one draw call per kind, no textures to load.
// Also the speed lines past the camera at high speed (one draw call).
import * as THREE from 'three';
import { PICK } from './pickups.js';
import { Bits } from './bits.js';

const MAX = 48, SIZE = { coin: 1.25 }, BIG = 2.1, SWALLOW = 0.4;   // s: a taken thing jumps up, whirls and dives into the tuk-tuk
export const PICK_COLOR = { coin: 0xffc928, nitro: 0x35c4ff, super: 0xff5a2c, magnet: 0xa565ff, shield: 0x35d084, time: 0x35d084 };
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
    this.bits = new Bits(scene); this.fx = []; this.onArrive = null;   // fx: the things on their way into the tuk-tuk
    this.rings = Array.from({ length: 4 }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 36), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); r.visible = false; r.t = 9; r.renderOrder = 6; scene.add(r); return r; }); this.ri = 0;
    this.sum = document.createElement('div'); this.sum.className = 'coin-sum'; this.sum.style.cssText = 'position:fixed;left:calc(50% + 92px);top:50%;z-index:6;pointer-events:none;opacity:0;font:900 26px/1 system-ui,sans-serif;color:#ffd84a;text-shadow:0 2px 5px #000,0 0 2px #000;white-space:nowrap'; document.body.append(this.sum); this.sumN = 0; this.sumT = 9;
    const n = 44, p = new Float32Array(n * 6); this.seed = Array.from({ length: n }, () => { const a = Math.random() * Math.PI * 2, r = 3.2 + Math.random() * 6; return [Math.cos(a) * r, Math.sin(a) * r * 0.6, Math.random()]; });
    this.lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); this.lines.frustumCulled = false; this.lines.visible = false; this.lines.renderOrder = 7; scene.add(this.lines);
  }
  // a thing was just taken by `me`: it is not simply gone, the tuk-tuk swallows it
  take(it, me) {
    const f = Math.min(1, it.fly / PICK.fly); this.fx.push({ k: it.k, dx: (it.x - me.x) * (1 - f), dz: (it.z - me.z) * (1 - f), y: it.k === 'coin' ? 0.95 : 1.35, t: 0 });
    if (it.k !== 'coin') return;
    this.sumN = this.sumT < 1.1 ? this.sumN + PICK.coin.eur : PICK.coin.eur; this.sumT = 0; this.sum.textContent = `+${this.sumN} €`;
  }
  // how many coins in a row (the sound climbs with them)
  get chain() { return this.sumT < 1.1 ? this.sumN : 0; }
  arrive(f, me, gy) {
    const color = PICK_COLOR[f.k], big = f.k !== 'coin'; for (let i = big ? 22 : 7; i--;) this.bits.add(me.x, gy + 1.3, me.z, { color: i % 3 ? color : 0xffffff, v: [me.vx || 0, 0, me.vz || 0], spread: big ? 5 : 3, up: 2.5, size: big ? 0.17 : 0.11, life: big ? 0.6 : 0.38 });
    const r = this.rings[this.ri = (this.ri + 1) % this.rings.length]; r.t = 0; r.big = big; r.material.color.set(color); if (this.onArrive) this.onArrive(f.k, color);
  }
  effects(dt, me, cam, count) {
    const gy = this.groundY(me.x, me.z), e = cam.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, rx = e[0] / l, rz = e[2] / l;
    this.fx = this.fx.filter((f) => {
      f.t += dt / SWALLOW; if (f.t >= 1) { this.arrive(f, me, gy); return false; }
      const mesh = this.mesh[f.k], i = count[f.k] || 0; if (i >= MAX) return true; count[f.k] = i + 1;
      const t = f.t, a = t * 5, k = (1 - t) ** 1.5, x = me.x + (f.dx * Math.cos(a) - f.dz * Math.sin(a)) * k, z = me.z + (f.dx * Math.sin(a) + f.dz * Math.cos(a)) * k, y = gy + f.y + (1.2 - f.y) * t + Math.sin(t * Math.PI) * 2.3;
      const s = (SIZE[f.k] || BIG) * (t < 0.25 ? 1 + t * 1.4 : 1.35 * (1 - ((t - 0.25) / 0.75) ** 2 * 0.85)), w = s * (0.2 + 0.8 * Math.abs(Math.cos(t * 9)));
      this.m.set(rx * w, 0, -rz * w, x, 0, s, 0, y, rz * w, 0, rx * w, z, 0, 0, 0, 1); mesh.setMatrixAt(i, this.m); return true;
    });
    for (const r of this.rings) { r.t += dt / 0.35; r.visible = r.t < 1; if (!r.visible) continue; r.position.set(me.x, gy + 1.2, me.z); r.quaternion.copy(cam.quaternion); r.scale.setScalar((r.big ? 1.2 : 0.8) + r.t * (r.big ? 3 : 1.5)); r.material.opacity = 0.8 * (1 - r.t); }
    this.bits.update(dt, cam);
    if (this.sumT < 3) { this.sumT += dt; const q = this.sumT; this.sum.style.opacity = q < 0.9 ? 1 : Math.max(0, 1 - (q - 0.9) / 0.3); this.sum.style.transform = `translateY(${-Math.max(0, q - 0.6) * 40}px) scale(${1 + 0.45 * Math.max(0, 1 - q / 0.18)})`; }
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
    this.effects(dt, me, cam, count);
    for (const k in this.mesh) { const m = this.mesh[k]; m.count = count[k] || 0; m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; }
    const q = Math.max(0, Math.min(1, (kmh - 105) / 110)), L = this.lines; L.visible = q > 0.02; if (!L.visible) return;
    const a = L.geometry.attributes.position; L.material.opacity = 0.1 + 0.4 * q; cam.matrixWorld.decompose(L.position, L.quaternion, L.scale);
    this.seed.forEach((o, i) => { o[2] = (o[2] + dt * kmh / 3.6 / 40) % 1; const z = -42 + o[2] * 40; a.setXYZ(i * 2, o[0], o[1], z); a.setXYZ(i * 2 + 1, o[0], o[1], z - 1.5 - 4.5 * q); }); a.needsUpdate = true;
  }
}
