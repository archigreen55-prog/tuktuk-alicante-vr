// Draws the cars of src/game/traffic.js: the parked car's own shape, a soft shadow under it, rear lamps that light up when it brakes, head lamps in the evening.
import * as THREE from 'three';
import { propGeometry, CAR_COLORS } from './props.js';

const FAR = 175, box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const pair = (make) => { const a = make(-1).toNonIndexed(), b = make(1).toNonIndexed(), g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const p = a.attributes[k], q = b.attributes[k], v = new Float32Array(p.array.length * 2); v.set(p.array); v.set(q.array, p.array.length); g.setAttribute(k, new THREE.BufferAttribute(v, p.itemSize)); } return g; };
function shade() {
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 64; const g = cv.getContext('2d'); g.translate(16, 32); g.scale(1, 2); const r = g.createRadialGradient(0, 0, 4, 0, 0, 16); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(0.55, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(-16, -16, 32, 32);
  return new THREE.CanvasTexture(cv);
}
export function buildTrafficView({ mats, H, low, night, max = 24 }) {
  const group = new THREE.Group(), C = propGeometry(low).car, make = (g, m, name) => { const o = new THREE.InstancedMesh(g, m, max); o.name = 'traffic ' + name; o.count = 0; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = false; group.add(o); return o; };
  const body = make(C.body, mats.carPaint, 'body'), dark = make(C.dark, mats.carDark, 'glass'), under = make(new THREE.PlaneGeometry(2.7, 5.4).rotateX(-Math.PI / 2).translate(0, 0.03, 0), new THREE.MeshBasicMaterial({ map: shade(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'shade');
  const rear = make(pair((s) => box(0.22, 0.2, 0.05, s * 0.66, 0.79, 1.93)), new THREE.MeshBasicMaterial(), 'rear'), front = night ? make(pair((s) => box(0.3, 0.13, 0.04, s * 0.6, 0.67, -1.97)), new THREE.MeshBasicMaterial({ color: 0xfff2d6 }), 'head') : null;
  under.renderOrder = 3; const paints = CAR_COLORS.map((c) => new THREE.Color(c)), on = new THREE.Color(1, 0.06, 0.04), dim = new THREE.Color(night ? 0.45 : 0.2, 0.01, 0.01), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), F = new THREE.Vector3();
  const all = [body, dark, under, rear, front].filter(Boolean); for (const o of [body, rear]) o.setColorAt(0, dim);
  return { group, draw(cars, cam) {
    cam.getWorldDirection(F); let n = 0;
    for (const c of cars) {
      if (n >= max) break; const dx = c.x - cam.position.x, dz = c.z - cam.position.z, d = Math.hypot(dx, dz); if (d > FAR || (d > 8 && dx * F.x + dz * F.z < -4)) continue;
      const fx = -Math.sin(c.h), fz = -Math.cos(c.h), a = H(c.x + fx * 1.25, c.z + fz * 1.25), b = H(c.x - fx * 1.25, c.z - fz * 1.25);
      e.set(Math.atan2(a - b, 2.5), c.h, 0); q.setFromEuler(e); P.set(c.x, (a + b) / 2 + 0.07, c.z); M.compose(P, q, S); for (const o of all) o.setMatrixAt(n, M); body.setColorAt(n, paints[Math.floor(c.tint * paints.length) % paints.length]); rear.setColorAt(n, c.braking ? on : dim); n++;
    }
    for (const o of all) { o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; } body.instanceColor.needsUpdate = true; rear.instanceColor.needsUpdate = true;
  } };
}
