// The look of one tuk-tuk (0.21.0): repaints the vertex colours of the body and builds the extras of a style (src/vehicle/style.js) as at most
// four small meshes: the painted parts, the glowing parts, the light on the ground, the name plate. Used for the player and for every rival.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STYLE, cleanStyle } from './style.js';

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
  // geo: the merged body; slots: { body, bodyDark, roof } = its factory colours; ext: m the body is longer than the short one
  constructor(group, geo, slots, ext) {
    this.group = group; this.geo = geo; this.ext = ext; this.key = ''; this.extras = [];
    const c = geo.attributes.color; this.slot = new Uint8Array(c.count);
    Object.values(slots).forEach((hex, i) => {
      const q = new THREE.Color(hex);
      for (let v = 0; v < c.count; v++) if (Math.abs(c.getX(v) - q.r) + Math.abs(c.getY(v) - q.g) + Math.abs(c.getZ(v) - q.b) < 1e-4) this.slot[v] = i + 1;
    });
  }

  set(style, name = '') {
    const s = cleanStyle(style), key = JSON.stringify(s) + name; if (key === this.key) return; this.key = key;
    const hex = (k) => STYLE[k][s[k]][1];
    const body = new THREE.Color(hex('body')), dark = body.clone().multiplyScalar(0.78), roof = new THREE.Color(hex('roof')), col = [null, body, dark, roof], attr = this.geo.attributes.color;
    for (let v = 0; v < attr.count; v++) { const q = col[this.slot[v]]; if (q) attr.setXYZ(v, q.r, q.g, q.b); }
    attr.needsUpdate = true;
    for (const m of this.extras) { m.removeFromParent(); m.geometry.dispose(); if (m.userData.own) { m.material.map.dispose(); } m.material.dispose(); }
    this.extras = [];
    this.build(s, hex, name);
  }

  build(s, hex, name) {
    const paint = [], glow = [], rear = 1.48 + this.ext, midZ = 0.65 + this.ext / 2, len = 1.55 + this.ext, roofZ = 0.22 + this.ext / 2, roofLen = 2.7 + this.ext;
    const add = (list, geo, color, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z);
      const c = new THREE.Color(color), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g);
    };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, n = 12) => new THREE.CylinderGeometry(r1, r0, h, n);
    // a band on both sides, the back and the front of the body: from y0 to y1
    const band = (color, y0, y1) => { const h = y1 - y0, y = (y0 + y1) / 2; for (const k of [-1, 1]) add(paint, box(0.012, h, len), color, k * 0.676, y, midZ); add(paint, box(0.8, h, 0.012), color, 0, y, -1.262); };

    // --- livery ---
    const livery = STYLE.livery[s.livery][0];
    if (livery === 'stripes') {
      const c = s.body === 6 ? 0x20242b : 0xffffff;
      for (const x of [-0.17, 0.17]) { add(paint, box(0.18, 0.012, roofLen), c, x, 1.992, roofZ); add(paint, box(0.13, 0.55, 0.012), c, x * 0.75, 0.66, -1.262); add(paint, box(0.16, 0.74, 0.012), c, x, 0.78, rear + 0.008); }
      band(c, 0.53, 0.61);
    } else if (livery === 'checker') {
      const q = 0.1, n = Math.floor(len / q);
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) for (const k of [-1, 1]) add(paint, box(0.012, q, q), (i + j) % 2 ? 0x15181c : 0xffffff, k * 0.676, 0.58 + j * q, midZ - len / 2 + q * (i + 0.5));
      for (let i = 0; i < 13; i++) for (let j = 0; j < 2; j++) add(paint, box(q, q, 0.012), (i + j) % 2 ? 0x15181c : 0xffffff, -0.6 + q * i, 0.5 + j * q, rear + 0.008);
    } else if (livery === 'flames') {
      const tongue = (l, h, color, k, z, out) => { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(l * 0.5, h * 0.1, l, h * 0.9); f.quadraticCurveTo(l * 0.4, h * 0.85, 0, h); f.lineTo(0, 0); const g = new THREE.ShapeGeometry(f, 5); add(paint, g, color, k * out, 0.44, z, 0, -Math.PI / 2, 0); };
      for (const k of [-1, 1]) for (const [l, h, c, o] of [[1.9, 0.34, 0xff5a1f, 0.674], [1.35, 0.24, 0xffa51f, 0.678], [0.8, 0.14, 0xffe14d, 0.682]]) tongue(l, h, c, k, midZ - len / 2, o);
      add(paint, box(0.8, 0.2, 0.012), 0xff5a1f, 0, 0.5, -1.262); add(paint, box(0.8, 0.09, 0.014), 0xffa51f, 0, 0.45, -1.263);
    } else if (livery === 'ua' || livery === 'bluewhite') {
      const [a, b] = livery === 'ua' ? UA : [0xffffff, 0x2f7fd6];
      band(a, 0.6, 0.81); band(b, 0.39, 0.6);
      add(paint, box(1.28, 0.37, 0.012), a, 0, 0.965, rear + 0.008); add(paint, box(1.28, 0.37, 0.012), b, 0, 0.595, rear + 0.008);
      add(paint, box(0.72, 0.012, roofLen), a, -0.365, 1.992, roofZ); add(paint, box(0.72, 0.012, roofLen), b, 0.365, 1.992, roofZ);
    }
    // --- rims: a disc and a hub on both faces of every wheel ---
    if (s.rims) {
      const c = hex('rims'), wz = 0.98 + this.ext * 0.55;
      for (const [x, z] of [[0, -1.08], [-0.62, wz], [0.62, wz]]) { add(paint, cyl(0.165, 0.165, 0.176, 16), c, x, 0.26, z, 0, 0, Math.PI / 2); add(paint, cyl(0.05, 0.05, 0.2, 8), 0x20242b, x, 0.26, z, 0, 0, Math.PI / 2); }
    }
    // --- on the roof ---
    const top = STYLE.topper[s.topper][0], R = 1.985;
    if (top === 'taxi') { add(paint, box(0.7, 0.05, 0.24), 0x20242b, 0, R + 0.025, -0.4); add(glow, box(0.62, 0.2, 0.18), 0xffd23c, 0, R + 0.15, -0.4); for (let i = 0; i < 6; i++) add(paint, box(0.052, 0.05, 0.19), 0x15181c, -0.26 + i * 0.104, R + 0.1, -0.4); }
    else if (top === 'surf') {
      const b = new THREE.SphereGeometry(1, 20, 8); b.scale(0.28, 0.045, 1.35); add(paint, b, 0xf4f1ea, 0.12, R + 0.17, 0.75, 0, 0.12);
      const l = new THREE.SphereGeometry(1, 20, 8); l.scale(0.07, 0.049, 1.3); add(paint, l, 0xff5a4d, 0.12, R + 0.172, 0.75, 0, 0.12);
      add(paint, box(0.03, 0.17, 0.2), 0xff5a4d, 0.25, R + 0.26, 1.85, -0.35, 0.12);
      for (const z of [0.1, 1.35]) add(paint, box(1.2, 0.05, 0.06), 0x20242b, 0, R + 0.09, z);
    } else if (top === 'speakers') {
      for (const x of [-0.36, 0.36]) { add(paint, box(0.6, 0.42, 0.4), 0x20242b, x, R + 0.21, 1.55); for (const k of [-1, 1]) { add(paint, cyl(0.16, 0.16, 0.02, 18), 0xd8dde2, x, R + 0.21, 1.55 + k * 0.205, Math.PI / 2); add(paint, cyl(0.12, 0.05, 0.02, 18), 0x3a3f47, x, R + 0.21, 1.55 + k * 0.215, k * Math.PI / 2); } }
    } else if (top === 'garland') {
      const w = 0.73, z0 = roofZ - roofLen / 2, n = 14; let i = 0;
      const bulb = (x, z) => add(glow, new THREE.SphereGeometry(0.042, 7, 5), BULBS[i++ % BULBS.length], x, 1.87 - 0.035 * (i % 2), z);
      for (let j = 0; j <= n; j++) { bulb(-w - 0.02, z0 + roofLen * j / n); bulb(w + 0.02, z0 + roofLen * j / n); }
      for (let j = 1; j < 7; j++) { const x = -w + 2 * w * j / 7; bulb(x, z0 + roofLen + 0.02); bulb(x, z0 - 0.06); }
    } else if (top === 'santa') { add(paint, new THREE.TorusGeometry(0.36, 0.1, 8, 18), 0xffffff, 0, R + 0.09, 0.2, Math.PI / 2); add(paint, cyl(0.36, 0.2, 0.42, 18), 0xd01f2e, 0, R + 0.3, 0.2); add(paint, cyl(0.2, 0.04, 0.42, 18), 0xd01f2e, 0.1, R + 0.66, 0.24, 0, 0, -0.5); add(paint, new THREE.SphereGeometry(0.12, 12, 8), 0xffffff, 0.24, R + 0.84, 0.24); }

    const mesh = (geo, mat, nm) => { const m = new THREE.Mesh(geo, mat); m.name = `tuktuk ${nm}`; this.group.add(m); this.extras.push(m); return m; };
    if (paint.length) mesh(mergeGeometries(paint), new THREE.MeshLambertMaterial({ vertexColors: true, side: livery === 'flames' ? THREE.DoubleSide : THREE.FrontSide }), 'livery');
    if (s.neon) {
      const c = hex('neon');
      for (const x of [-0.6, 0.6]) add(glow, box(0.05, 0.035, len), c, x, 0.325, midZ);
      add(glow, box(1.2, 0.035, 0.05), c, 0, 0.325, rear);
      const m = mesh(new THREE.PlaneGeometry(2.9, 5), new THREE.MeshBasicMaterial({ map: glowTexture(), color: c, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 'neon');
      m.rotation.x = -Math.PI / 2; m.position.set(0, 0.09, 0.6); m.renderOrder = 2;
    }
    if (glow.length) mesh(mergeGeometries(glow), new THREE.MeshBasicMaterial({ vertexColors: true }), 'glow');
    if (name) {   // the plate at the back: the chase camera always sees it
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1747a6'; g.fillRect(0, 0, 26, 64); g.strokeStyle = '#15181c'; g.lineWidth = 5; g.strokeRect(2, 2, 252, 60);
      let px = 44; do g.font = `800 ${px}px system-ui, sans-serif`; while (g.measureText(name).width > 210 && (px -= 2) > 14);
      g.fillStyle = '#15181c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 141, 35);
      const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      const m = mesh(new THREE.PlaneGeometry(0.72, 0.18), new THREE.MeshBasicMaterial({ map }), 'plate'); m.userData.own = true; m.position.set(0, 0.96, rear + 0.022);
    }
  }
}
