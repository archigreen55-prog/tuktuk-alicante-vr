// The body parts of the driver and the passengers (0.26.0): rounded, with a face, hair, hats and shoes, in the measures of the old block figures,
// so the bones and the poses stay the same. Every function gives a list of [geometry, colour] round the point its caller names (metres, facing -z).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const ball = (r, n = 12, m = 8) => new THREE.SphereGeometry(r, n, m), dome = (r, part = 0.5, n = 16, m = 6) => new THREE.SphereGeometry(r, n, m, 0, Math.PI * 2, 0, Math.PI * part);
const tube = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r1, r0, h, n), box = (w, h, d, r = 0.01) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));

// rows of [y, half width, half depth, z]: a smooth skin with a slightly square outline
function lathe(rows, sides = 16) {
  const pos = [], idx = [], w = sides + 1;
  for (const [y, a, b, z = 0] of rows) for (let j = 0; j <= sides; j++) { const t = j / sides * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); pos.push(a * Math.sign(c) * Math.abs(c) ** 0.8, y, z + b * Math.sign(s) * Math.abs(s) ** 0.8); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < sides; j++) { const p = i * w + j; idx.push(p, p + w, p + 1, p + 1, p + w, p + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, k = rows.length; for (let i = 0; i < k; i++) { const a = i * w, b = a + sides, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }   // no seam
  return g;
}
const CHEST = [[-0.02, 0.15, 0.1], [0.08, 0.152, 0.106], [0.2, 0.16, 0.112, -0.004], [0.32, 0.178, 0.118, -0.006], [0.41, 0.19, 0.11], [0.46, 0.178, 0.094], [0.495, 0.12, 0.074], [0.525, 0.056, 0.052]];
// the shape of the chest at any height, for clothes over it
function slice(y0, y1, grow) {
  const at = (y) => { let i = 1; while (i < CHEST.length - 1 && CHEST[i][0] < y) i++; const p = CHEST[i - 1], q = CHEST[i], f = THREE.MathUtils.clamp((y - p[0]) / (q[0] - p[0]), 0, 1); return [y, p[1] + (q[1] - p[1]) * f + grow, p[2] + (q[2] - p[2]) * f + grow, (p[3] || 0) * (1 - f) + (q[3] || 0) * f]; };
  const ys = [y0, ...CHEST.map((c) => c[0]).filter((y) => y > y0 + 0.01 && y < y1 - 0.01), y1]; return lathe(ys.map(at));
}

// the torso, 0.5 m high, its origin at the waist. o: { shirt, vest, stripes }
export function torso(o) {
  const out = [[lathe(CHEST), o.shirt]];
  if (o.stripes) for (let i = 0; i < 4; i++) out.push([slice(0.05 + i * 0.095, 0.09 + i * 0.095, 0.0025), o.stripes]);
  if (o.belt) { out.push([slice(0.05, 0.105, 0.012), 0x1b1c1f], [box(0.07, 0.06, 0.012).translate(0, 0.078, -0.125), 0xe2ab35], [slice(-0.02, 0.03, 0.02), 0xf7f5f0]); for (const y of [0.18, 0.27]) out.push([ball(0.014, 8, 6).translate(0, y, -0.122), 0xf7f5f0]); out.push([box(0.035, 0.34, 0.012).translate(0, 0.25, -0.116), 0xf7f5f0]); }
  if (o.vest) { out.push([slice(0.01, 0.455, 0.012), o.vest]); out.push([slice(0.17, 0.205, 0.0145), 0xe9edf0]); for (const s of [-1, 1]) out.push([box(0.03, 0.26, 0.012).translate(s * 0.085, 0.3, 0.121), 0xe9edf0]); }
  return out;
}
export const pelvis = (color) => [[lathe([[-0.09, 0.1, 0.08], [-0.06, 0.15, 0.1], [0, 0.165, 0.112], [0.07, 0.156, 0.108], [0.09, 0.15, 0.1]]), color]];

// the head round its centre, the neck below. o: { skin, hair, long, hat, hatColor, glasses, moustache }
export function head(o) {
  const out = [], skin = new THREE.Color(o.skin), dark = skin.clone().multiplyScalar(0.82).getHex();
  const skull = ball(0.108, 18, 14); { const p = skull.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i) * 0.9, y = p.getY(i) * 1.17, z = p.getZ(i); const k = THREE.MathUtils.smoothstep(-y, 0, 0.12); x *= 1 - 0.3 * k; z = z * (1 - 0.18 * k) - 0.018 * k; p.setXYZ(i, x, y, z); } skull.computeVertexNormals(); }
  out.push([skull, o.skin], [tube(0.05, 0.046, 0.12, 12).translate(0, -0.14, 0.012), o.skin]);
  out.push([ball(0.017, 8, 6).scale(0.85, 1.3, 1).translate(0, -0.012, -0.112), o.skin], [box(0.044, 0.009, 0.012, 0.004).translate(0, -0.062, -0.1), 0xa8564a]);
  for (const s of [-1, 1]) {
    out.push([ball(0.022, 8, 6).scale(0.45, 1.15, 0.8).translate(s * 0.097, -0.005, 0.008), dark]);
    out.push([ball(0.0155, 8, 6).scale(1.15, 0.8, 0.6).translate(s * 0.037, 0.018, -0.0985), 0xf7f5f0], [ball(0.0085, 6, 5).translate(s * 0.036, 0.018, -0.106), 0x2a1c14], [box(0.036, 0.008, 0.012, 0.003).rotateZ(-s * 0.1).translate(s * 0.038, 0.043, -0.102), o.hair]);
  }
  if (o.hat !== 'helmet') {   // hair: a shell over the skull, pulled in where the face is
    const g = ball(0.118, 18, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i) * 0.93, y = p.getY(i) * 1.14 + 0.008, z = p.getZ(i) * 1.02 + 0.004; const face = z < 0.02 && y < 0.062 - Math.max(0, z + 0.06) * 0.7, low = y < (o.long ? -0.2 : -0.045); if (face || low) { x *= 0.6; y *= 0.6; z *= 0.6; } p.setXYZ(i, x, y, z); }
    g.computeVertexNormals(); out.push([g, o.hair]);
    if (o.long) out.push([lathe([[-0.26, 0.05, 0.018, 0.075], [-0.2, 0.082, 0.032, 0.07], [-0.08, 0.1, 0.045, 0.06], [0.02, 0.098, 0.06, 0.045]], 12), o.hair]);
  }
  if (o.hat === 'cap') { out.push([dome(0.123, 0.5).scale(0.95, 0.9, 1.04).translate(0, 0.045, 0.002), o.hatColor], [tube(0.105, 0.105, 0.012, 18).scale(0.86, 1, 1.05).rotateX(-0.12).translate(0, 0.05, -0.098), o.hatColor], [ball(0.011, 6, 5).translate(0, 0.157, 0), o.hatColor]); }
  if (o.hat === 'sun') {
    const brim = lathe([[0.066, 0.11, 0.116], [0.06, 0.15, 0.156], [0.052, 0.19, 0.196], [0.058, 0.212, 0.218], [0.064, 0.213, 0.219], [0.06, 0.19, 0.196], [0.071, 0.15, 0.156], [0.078, 0.114, 0.12]], 22); out.push([brim, o.hatColor]);
    out.push([lathe([[0.07, 0.113, 0.119], [0.13, 0.105, 0.111], [0.165, 0.09, 0.096], [0.175, 0.05, 0.055], [0.172, 0.001, 0.001]], 18), o.hatColor], [lathe([[0.076, 0.1155, 0.1215], [0.1, 0.112, 0.118]], 18), 0x6b3a22]);
  }
  if (o.hat === 'santa') {
    out.push([lathe([[0.03, 0.118, 0.128], [0.045, 0.134, 0.144], [0.075, 0.134, 0.144], [0.09, 0.115, 0.125]], 18), 0xf7f5f0], [lathe([[0.08, 0.112, 0.122], [0.15, 0.095, 0.1, 0.01], [0.2, 0.066, 0.07, 0.035], [0.225, 0.042, 0.045, 0.08], [0.21, 0.026, 0.028, 0.125]], 16), o.hatColor], [ball(0.036, 10, 8).translate(0, 0.19, 0.15), 0xf7f5f0]);
  }
  if (o.beard) { out.push([ball(0.075, 14, 10).scale(1.05, 1.35, 0.72).translate(0, -0.105, -0.075), 0xf7f5f0]); for (const s of [-1, 1]) out.push([ball(0.034, 10, 6).scale(1.5, 0.6, 0.7).rotateZ(-s * 0.3).translate(s * 0.034, -0.042, -0.108), 0xffffff], [ball(0.04, 8, 6).scale(0.55, 1.5, 0.8).translate(s * 0.082, -0.045, -0.025), 0xf7f5f0]); }
  if (o.hat === 'helmet') {
    out.push([dome(0.142, 0.56, 20, 9).scale(0.95, 1.05, 1.06).translate(0, 0.04, 0.008), o.hatColor], [lathe([[0.026, 0.135, 0.15, 0.008], [0.036, 0.138, 0.153, 0.008], [0.046, 0.135, 0.15, 0.008]], 20), 0x1b1c1f]);
    out.push([box(0.19, 0.062, 0.05, 0.022).translate(0, 0.012, -0.108), 0x1b1c1f], [box(0.166, 0.044, 0.05, 0.02).translate(0, 0.012, -0.119), 0xb0641c]);   // goggles
    for (const s of [-1, 1]) out.push([box(0.012, 0.13, 0.03, 0.005).rotateZ(s * 0.16).translate(s * 0.088, -0.07, 0), 0x1b1c1f]);
  }
  if (o.glasses) { for (const s of [-1, 1]) out.push([box(0.062, 0.042, 0.014, 0.006).translate(s * 0.038, 0.016, -0.116), 0x101113], [box(0.006, 0.008, 0.11, 0.002).translate(s * 0.098, 0.022, -0.055), 0x101113]); out.push([box(0.024, 0.008, 0.01, 0.003).translate(0, 0.024, -0.117), 0x101113]); }
  if (o.moustache) out.push([box(0.074, 0.02, 0.022, 0.009).translate(0, -0.042, -0.106), o.hair]);
  return out;
}

// a limb hanging down from its joint (length l); cuff: a second colour for the lower part from share c on (a short sleeve, shorts)
export function limb(r0, r1, l, color, cuff = null, c = 0.5) {
  const out = [[ball(r0, 10, 8), color]];
  if (cuff == null) out.push([tube(r1, r0, l).translate(0, -l / 2, 0), color], [ball(r1, 10, 6).translate(0, -l, 0), color]);
  else { const rm = r0 + (r1 - r0) * c; out.push([tube(rm * 1.1, r0, l * c).translate(0, -l * c / 2, 0), color], [tube(r1 * 0.92, rm * 0.92, l).translate(0, -l / 2, 0), cuff], [ball(r1 * 0.92, 10, 6).translate(0, -l, 0), cuff]); }
  return out;
}
// a relaxed hand below the wrist; side: +1 right, -1 left
export const hand = (color, side) => [[ball(0.042, 10, 8).scale(0.62, 1.25, 0.95).translate(0, -0.04, 0), color], [ball(0.014, 8, 6).scale(0.9, 2, 0.9).rotateX(0.4).translate(-side * 0.012, -0.035, -0.036), color]];
export const shoe = (color) => [[box(0.092, 0.075, 0.24, 0.034).translate(0, 0.045, -0.04), color], [box(0.098, 0.022, 0.255, 0.009).translate(0, 0.011, -0.042), 0xf1efe8]];
