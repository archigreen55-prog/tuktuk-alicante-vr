// The look of one tuk-tuk (0.21.0): repaints the vertex colours of the body, tells its material the livery (shine.js) and builds the
// extras of a style (src/vehicle/style.js) as at most four small meshes: the thing on the roof, the glowing parts, the light on the ground, the name plate. Used for the player and for every rival.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STYLE, cleanStyle } from './style.js';
import { fleetCar } from './fleet.js';

const UA = [0x0057b7, 0xffd700], BULBS = [0xff4040, 0xffd23c, 0x44e05a, 0x4aa8ff, 0xff5fd0];
let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d');
  g.scale(1, 2); const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.55, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return (glowTex = new THREE.CanvasTexture(cv));
}

export class TukStyle {
  // geo: the merged body (aSlot says which paint a vertex takes); ext: m the body is longer than the short one; shine: shineMaterial()
  constructor(group, geo, ext, shine) { this.group = group; this.ext = ext; this.shine = shine; this.key = ''; this.extras = []; this.setBody(geo, 'tuk', 0); }
  // another body (tuktuk.js setCar): painted again by the next set(). model: the one a vehicle of fleet.js is built on
  setBody(geo, car, lift, model = null) { this.geo = geo; this.car = car; this.lift = lift; this.model = model; this.key = ''; }

  // locked: seen in the garage before it is bought: all paint is grey
  set(style, name = '', locked = false) {
    const s = cleanStyle(style), key = JSON.stringify(s) + name + (locked ? ' locked' : ''); if (key === this.key) return; this.key = key; this.locked = locked;
    const hex = (k) => STYLE[k][s[k]][1];
    const body = new THREE.Color(hex('body')), dark = body.clone().multiplyScalar(0.78), roof = new THREE.Color(hex('roof')), rim = new THREE.Color(s.rims ? hex('rims') : 0x3a3d42), col = this.col = locked ? [null, 0x8b929a, 0x6f767e, 0x7d848c, 0x565c63].map((c) => c && new THREE.Color(c)) : [null, body, dark, roof, rim];
    this.copyPaint(this.geo);
    for (const m of this.extras) { m.removeFromParent(); m.geometry.dispose(); if (m.userData.own) { m.material.map.dispose(); } m.material.dispose(); }
    this.extras = [];
    this.build(s, hex, name);
  }

  // the paint onto a body (the near one, the far one)
  copyPaint(geo) { const a = geo.attributes.color, slot = geo.attributes.aSlot.array; for (let v = 0; v < a.count; v++) { const q = this.col[slot[v]]; if (q) a.setXYZ(v, q.r, q.g, q.b); } a.needsUpdate = true; }

  build(s, hex, name) {
    const M = this.model, fixed = this.car === 'limo' || !!M;   // drawn after photos: no livery, nothing on the roof
    const paint = [], glow = [], rear = M ? M.tail : 1.48 + this.ext, midZ = 0.65 + this.ext / 2, len = 1.55 + this.ext, roofZ = 0.22 + this.ext / 2, roofLen = 2.7 + this.ext;
    const add = (list, geo, color, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z);
      const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g);
    };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r1, r0, h, n);
    const livery = STYLE.livery[s.livery][0], pair = { stripes: [s.body === 6 ? 0x20242b : 0xffffff, 0], checker: [0xffffff, 0x15181c], ua: UA, bluewhite: [0xffffff, 0x2f7fd6] }[livery] || [];
    this.shine.setLivery(fixed ? 'none' : livery, pair[0], pair[1]);
    // --- on the roof ---
    const top = this.car === 'sleigh' || fixed ? 'none' : STYLE.topper[s.topper][0], R = 1.985;
    if (top === 'taxi') { add(paint, box(0.7, 0.05, 0.24), 0x20242b, 0, R + 0.025, -0.4); add(glow, box(0.62, 0.2, 0.18), 0xffd23c, 0, R + 0.15, -0.4); for (let i = 0; i < 6; i++) add(paint, box(0.052, 0.05, 0.19), 0x15181c, -0.26 + i * 0.104, R + 0.1, -0.4); }
    else if (top === 'surf') {
      const b = new THREE.SphereGeometry(1, 20, 8); b.scale(0.28, 0.045, 1.35); add(paint, b, 0xf4f1ea, 0.12, R + 0.17, 0.75, 0, 0.12);
      const l = new THREE.SphereGeometry(1, 20, 8); l.scale(0.07, 0.049, 1.3); add(paint, l, 0xff5a4d, 0.12, R + 0.172, 0.75, 0, 0.12);
      add(paint, box(0.03, 0.17, 0.2), 0xff5a4d, 0.25, R + 0.26, 1.85, -0.35, 0.12);
      for (const z of [0.1, 1.35]) add(paint, box(1.2, 0.05, 0.06), 0x20242b, 0, R + 0.09, z);
    } else if (top === 'speakers') {
      for (const x of [-0.36, 0.36]) { add(paint, box(0.6, 0.5, 0.4), 0x20242b, x, R + 0.17, 1.55); for (const k of [-1, 1]) { add(paint, cyl(0.16, 0.16, 0.02, 18), 0xd8dde2, x, R + 0.21, 1.55 + k * 0.205, Math.PI / 2); add(paint, cyl(0.12, 0.05, 0.02, 18), 0x3a3f47, x, R + 0.21, 1.55 + k * 0.215, k * Math.PI / 2); } }
    } else if (top === 'garland') {
      const w = 0.73, z0 = roofZ - roofLen / 2, n = 14; let i = 0;
      const bulb = (x, z) => add(glow, new THREE.SphereGeometry(0.042, 7, 5), BULBS[i++ % BULBS.length], x, 1.87 - 0.035 * (i % 2), z);
      for (let j = 0; j <= n; j++) { bulb(-w - 0.02, z0 + roofLen * j / n); bulb(w + 0.02, z0 + roofLen * j / n); }
      for (let j = 1; j < 7; j++) { const x = -w + 2 * w * j / 7; bulb(x, z0 + roofLen + 0.02); bulb(x, z0 - 0.06); }
    } else if (top === 'santa') { add(paint, new THREE.TorusGeometry(0.36, 0.1, 8, 18), 0xffffff, 0, R + 0.09, 0.2, Math.PI / 2); add(paint, cyl(0.36, 0.2, 0.42, 18), 0xd01f2e, 0, R + 0.3, 0.2); add(paint, cyl(0.2, 0.04, 0.42, 18), 0xd01f2e, 0.1, R + 0.66, 0.24, 0, 0, -0.5); add(paint, new THREE.SphereGeometry(0.12, 12, 8), 0xffffff, 0.24, R + 0.84, 0.24); }

    const mesh = (geo, mat, nm) => { const m = new THREE.Mesh(geo, mat); m.name = `tuktuk ${nm}`; this.group.add(m); this.extras.push(m); return m; };
    if (paint.length) mesh(mergeGeometries(paint), new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x555555, shininess: 40 }), 'topper');
    if (s.neon) {
      const c = hex('neon');
      for (const x of [-0.63, 0.63]) add(glow, box(0.05, 0.035, 1.35), c, x, 0.315, 0.35);
      add(glow, box(1.2, 0.035, 0.05), c, 0, 0.325, rear);
      const m = mesh(new THREE.PlaneGeometry(2.9, 5), new THREE.MeshBasicMaterial({ map: glowTexture(), color: c, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 'neon');
      m.rotation.x = -Math.PI / 2; m.position.set(0, 0.09 - this.lift, 0.6); m.renderOrder = 2;
    }
    if (glow.length) mesh(mergeGeometries(glow), new THREE.MeshBasicMaterial({ vertexColors: true }), 'glow');
    if (M) name = name || fleetCar(this.car)?.plate || 'ALICANTE';   // it has a place for a plate: the player's name, else the driver's word, never a real number
    if (name) {   // the plate at the back: the chase camera always sees it
      const lines = name.split('\n'), two = lines.length > 1, H = two ? 144 : 64;   // a driver's word in two lines makes a taller plate
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = H; const g = cv.getContext('2d');
      const limo = this.car === 'limo'; g.fillStyle = limo ? '#1747a6' : '#fff'; g.fillRect(0, 0, 256, H); g.fillStyle = '#1747a6'; g.fillRect(0, 0, 26, H); g.strokeStyle = '#15181c'; g.lineWidth = 5; g.strokeRect(2, 2, 252, H - 4);
      g.fillStyle = limo ? '#fff' : '#15181c'; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((line, i) => { let px = two ? 60 : 44; do g.font = `800 ${px}px system-ui, sans-serif`; while (g.measureText(line).width > 210 && (px -= 2) > 14); g.fillText(line, 141, two ? 42 + i * 62 : 35); });
      const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      const m = mesh(new THREE.PlaneGeometry(0.72, 0.18), new THREE.MeshBasicMaterial({ map }), 'plate'); m.userData.own = true; m.position.set(0, 0.96, rear + 0.034); if (limo) { m.position.set(-0.12, 0.405, rear + 0.068); m.scale.setScalar(0.72); }   // the blue plate of a taxi, low on the bumper
      if (M) { m.position.set(0, M.plate.y, rear + M.plate.z); m.scale.set(M.plate.w / 0.72, (two ? M.plate.w * H / 256 : M.plate.h) / 0.18, 1); }   // under its own lamp
    }
  }
}
