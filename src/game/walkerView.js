// The figure of the man on foot (0.26.0): the taxi driver of src/game/driver.js, standing: the same cap, glasses, moustache and white shirt, with rounded
// limbs because the camera is close. One skinned mesh posed by code every frame (walk, run, jump, flight) and the jetpack on his back with its flames.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const B = { hips: 0, spine: 1, head: 2, lArm: 3, lFore: 4, rArm: 5, rFore: 6, lLeg: 7, lShin: 8, rLeg: 9, rShin: 10, lFoot: 11, rFoot: 12 };
const AT = { [B.hips]: [0, 0.94, 0], [B.spine]: [0, 1.02, 0], [B.head]: [0, 1.5, 0], [B.lArm]: [-0.225, 1.41, 0], [B.lFore]: [-0.245, 1.13, 0], [B.rArm]: [0.225, 1.41, 0], [B.rFore]: [0.245, 1.13, 0],
  [B.lLeg]: [-0.095, 0.92, 0], [B.lShin]: [-0.1, 0.5, 0], [B.rLeg]: [0.095, 0.92, 0], [B.rShin]: [0.1, 0.5, 0], [B.lFoot]: [-0.1, 0.09, 0.01], [B.rFoot]: [0.1, 0.09, 0.01] };
const PARENT = { [B.spine]: B.hips, [B.head]: B.spine, [B.lArm]: B.spine, [B.lFore]: B.lArm, [B.rArm]: B.spine, [B.rFore]: B.rArm, [B.lLeg]: B.hips, [B.lShin]: B.lLeg, [B.rLeg]: B.hips, [B.rShin]: B.rLeg, [B.lFoot]: B.lShin, [B.rFoot]: B.rShin };
const C = { skin: 0xc68642, shirt: 0xeeeee6, collar: 0xd9dbd6, trousers: 0x343c4a, belt: 0x2b1c12, buckle: 0xc9b26a, shoe: 0x33221a, sole: 0x14110f, hair: 0x2b1d14, cap: 0x1d3557, visor: 0x14233b, glasses: 0x101214, strap: 0x26282b, white: 0xf4f0e8 };

// parts are lofted from rings [y, x, z, rx, rz, colour, bone, bone2 = bone, share of bone2 = 0]; he faces -z
class Figure {
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.col = new THREE.Color(); }
  ring([y, x, z, rx, rz, color, a, b = a, w = 0], seg, square) {
    this.col.set(color); for (let k = 0; k < seg; k++) { const t = k / seg * Math.PI * 2, q = (v) => Math.sign(v) * Math.abs(v) ** square; this.p.push(x + q(Math.cos(t)) * rx, y, z + q(Math.sin(t)) * rz); this.c.push(this.col.r, this.col.g, this.col.b); this.si.push(a, b, 0, 0); this.sw.push(1 - w, w, 0, 0); }
  }
  loft(rings, { seg = 12, square = 1 } = {}) {
    // a change of colour gets its own ring, so the edge stays sharp
    const list = []; rings.forEach((r, i) => { if (i && rings[i - 1][5] !== r[5]) list.push([...r.slice(0, 5), rings[i - 1][5], ...r.slice(6)]); list.push(r); });
    const base = this.p.length / 3; for (const r of list) this.ring(r, seg, square);
    for (let j = 0; j < list.length - 1; j++) for (let k = 0; k < seg; k++) { const a = base + j * seg + k, b = base + j * seg + (k + 1) % seg; this.i.push(a, a + seg, b, b, a + seg, b + seg); }
    for (const [j, up] of [[0, false], [list.length - 1, true]]) { const r = list[j], c = this.p.length / 3; this.ring([r[0], r[1], r[2], 0, 0, ...r.slice(5)], 1, 1); for (let k = 0; k < seg; k++) { const a = base + j * seg + k, b = base + j * seg + (k + 1) % seg; this.i.push(...(up ? [a, c, b] : [b, c, a])); } }
    return this;
  }
  // any geometry, whole on one bone
  add(geo, color, bone, x, y, z, rx = 0, rz = 0) {
    const base = this.p.length / 3, g = geo.index ? geo : geo; g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); this.col.set(color); const a = g.attributes.position;
    for (let k = 0; k < a.count; k++) { this.p.push(a.getX(k), a.getY(k), a.getZ(k)); this.c.push(this.col.r, this.col.g, this.col.b); this.si.push(bone, 0, 0, 0); this.sw.push(1, 0, 0, 0); }
    if (g.index) for (const k of g.index.array) this.i.push(base + k); else for (let k = 0; k < a.count; k++) this.i.push(base + k);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.i); g.computeVertexNormals(); return g;
  }
}
function man() {
  const F = new Figure(), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ball = (r, a = 12, b = 9) => new THREE.SphereGeometry(r, a, b);
  // the body: a well-fed man in his fifties, the shirt over the belt
  F.loft([[0.84, 0, 0.005, 0.13, 0.1, C.trousers, B.hips], [0.9, 0, 0.006, 0.172, 0.128, C.trousers, B.hips], [0.985, 0, 0, 0.176, 0.134, C.trousers, B.hips], [0.987, 0, 0, 0.18, 0.138, C.belt, B.hips], [1.018, 0, -0.004, 0.182, 0.142, C.belt, B.hips],
    [1.02, 0, -0.008, 0.186, 0.148, C.shirt, B.hips, B.spine, 0.3], [1.09, 0, -0.02, 0.19, 0.162, C.shirt, B.spine], [1.18, 0, -0.016, 0.19, 0.155, C.shirt, B.spine], [1.29, 0, -0.004, 0.198, 0.138, C.shirt, B.spine], [1.38, 0, 0.004, 0.198, 0.118, C.shirt, B.spine], [1.435, 0, 0.006, 0.162, 0.098, C.shirt, B.spine], [1.465, 0, 0.004, 0.092, 0.078, C.shirt, B.spine], [1.468, 0, 0, 0.078, 0.074, C.collar, B.spine], [1.505, 0, 0, 0.069, 0.069, C.collar, B.spine]], { seg: 18, square: 0.88 });
  F.add(box(0.045, 0.032, 0.012), C.buckle, B.hips, 0, 1.003, -0.144); for (const y of [1.36, 1.27, 1.18, 1.09]) F.add(ball(0.008, 6, 4), C.collar, B.spine, 0, y, y < 1.2 ? -0.176 : y < 1.3 ? -0.148 : -0.122);
  F.add(box(0.07, 0.07, 0.008), C.collar, B.spine, -0.095, 1.31, -0.121, -0.08);   // the breast pocket
  // the head
  F.loft([[1.47, 0, 0.006, 0.054, 0.056, C.skin, B.spine], [1.545, 0, 0, 0.054, 0.058, C.skin, B.head]]);
  F.loft([[1.525, 0, -0.03, 0.034, 0.034, C.skin, B.head], [1.542, 0, -0.024, 0.058, 0.062, C.skin, B.head], [1.585, 0, -0.012, 0.074, 0.084, C.skin, B.head], [1.635, 0, -0.004, 0.08, 0.096, C.skin, B.head], [1.69, 0, 0, 0.081, 0.1, C.skin, B.head], [1.735, 0, 0.002, 0.072, 0.09, C.skin, B.head], [1.765, 0, 0.004, 0.045, 0.055, C.skin, B.head]], { seg: 16 });
  F.loft([[1.56, 0, 0.035, 0.066, 0.05, C.hair, B.head], [1.62, 0, 0.026, 0.084, 0.078, C.hair, B.head], [1.69, 0, 0.018, 0.086, 0.09, C.hair, B.head], [1.72, 0, 0.012, 0.08, 0.088, C.hair, B.head]], { seg: 16 });
  F.loft([[1.59, 0, -0.1, 0.008, 0.008, C.skin, B.head], [1.602, 0, -0.106, 0.017, 0.02, C.skin, B.head], [1.62, 0, -0.106, 0.014, 0.016, C.skin, B.head], [1.655, 0, -0.096, 0.008, 0.01, C.skin, B.head]], { seg: 8 });   // the nose
  for (const s of [-1, 1]) {
    F.add(ball(0.02, 8, 6).scale(0.5, 1.3, 1), C.skin, B.head, s * 0.083, 1.635, 0.008);
    F.add(ball(0.026, 10, 7).scale(1.25, 0.5, 0.55), C.hair, B.head, s * 0.024, 1.576, -0.098, 0, s * -0.22);   // the moustache
    F.add(ball(0.03, 12, 8).scale(1, 0.72, 0.3), C.glasses, B.head, s * 0.036, 1.652, -0.095); F.add(box(0.006, 0.01, 0.1), C.glasses, B.head, s * 0.082, 1.66, -0.045);
  }
  F.add(box(0.02, 0.007, 0.012), C.glasses, B.head, 0, 1.658, -0.104);
  F.loft([[1.7, 0, 0.004, 0.09, 0.107, C.cap, B.head], [1.73, 0, 0.004, 0.092, 0.109, C.cap, B.head], [1.745, 0, 0, 0.104, 0.12, C.cap, B.head], [1.785, 0, 0.004, 0.106, 0.12, C.cap, B.head], [1.805, 0, 0.01, 0.08, 0.09, C.cap, B.head]], { seg: 18 });
  F.loft([[1.695, 0, -0.1, 0.072, 0.066, C.visor, B.head], [1.705, 0, -0.098, 0.074, 0.068, C.visor, B.head]], { seg: 14 });
  F.add(ball(0.011, 8, 6), C.buckle, B.head, 0, 1.738, -0.115);
  for (const s of [-1, 1]) {
    const [arm, fore, leg, shin, foot] = s < 0 ? [B.lArm, B.lFore, B.lLeg, B.lShin, B.lFoot] : [B.rArm, B.rFore, B.rLeg, B.rShin, B.rFoot], x = s * 0.225, e = s * 0.243, L = s * 0.095, K = s * 0.1;
    // short sleeves, bare forearms, a watch on the left
    F.loft([[1.452, s * 0.185, 0.004, 0.035, 0.045, C.shirt, B.spine, arm, 0.5], [1.43, s * 0.212, 0.003, 0.056, 0.064, C.shirt, B.spine, arm, 0.6], [1.37, x, 0, 0.061, 0.067, C.shirt, arm], [1.24, s * 0.236, 0, 0.061, 0.066, C.shirt, arm], [1.235, s * 0.236, 0, 0.048, 0.052, C.skin, arm], [1.16, e, 0, 0.044, 0.047, C.skin, arm, fore, 0.25], [1.12, e, 0, 0.044, 0.046, C.skin, arm, fore, 0.7], [1.05, e, -0.002, 0.043, 0.046, C.skin, fore], [0.92, e, -0.004, 0.03, 0.034, C.skin, fore], [0.885, e, -0.006, 0.026, 0.035, C.skin, fore], [0.83, e, -0.01, 0.026, 0.046, C.skin, fore], [0.775, e, -0.014, 0.024, 0.042, C.skin, fore], [0.735, e, -0.018, 0.018, 0.026, C.skin, fore]].reverse(), { seg: 10 });
    F.loft([[0.76, e - s * 0.008, -0.052, 0.011, 0.013, C.skin, fore], [0.83, e - s * 0.004, -0.046, 0.014, 0.016, C.skin, fore]], { seg: 7 });   // the thumb
    if (s < 0) { F.loft([[0.905, e, -0.005, 0.034, 0.039, C.glasses, fore], [0.925, e, -0.005, 0.034, 0.039, C.glasses, fore]], { seg: 10 }); F.add(ball(0.017, 8, 5).scale(0.4, 1, 1), C.buckle, fore, e - 0.034, 0.915, -0.005); }
    F.loft([[0.085, K, 0.012, 0.062, 0.07, C.trousers, shin], [0.2, K, 0.012, 0.058, 0.066, C.trousers, shin], [0.36, K, 0.01, 0.066, 0.074, C.trousers, shin], [0.46, K, 0.002, 0.066, 0.072, C.trousers, leg, shin, 0.75], [0.54, s * 0.099, -0.002, 0.07, 0.075, C.trousers, leg, shin, 0.25], [0.7, L, 0, 0.083, 0.091, C.trousers, leg], [0.86, s * 0.092, 0.004, 0.092, 0.108, C.trousers, leg, B.hips, 0.2], [0.93, s * 0.088, 0.004, 0.085, 0.108, C.trousers, leg, B.hips, 0.7]], { seg: 12 });
    F.loft([[0, K, -0.05, 0.048, 0.142, C.sole, foot], [0.022, K, -0.05, 0.05, 0.145, C.sole, foot], [0.024, K, -0.05, 0.047, 0.14, C.shoe, foot], [0.055, K, -0.042, 0.047, 0.128, C.shoe, foot], [0.085, K, -0.01, 0.044, 0.082, C.shoe, foot], [0.115, K, 0.012, 0.04, 0.05, C.shoe, foot]], { seg: 14, square: 0.85 });
  }
  // the straps of the jetpack
  for (const s of [-1, 1]) { F.loft([[1.12, s * 0.115, -0.163, 0.02, 0.012, C.strap, B.spine], [1.22, s * 0.115, -0.148, 0.02, 0.012, C.strap, B.spine], [1.34, s * 0.115, -0.112, 0.02, 0.014, C.strap, B.spine], [1.43, s * 0.115, -0.06, 0.02, 0.022, C.strap, B.spine], [1.462, s * 0.112, 0.02, 0.02, 0.05, C.strap, B.spine]], { seg: 6 }); }
  F.loft([[1.11, 0, -0.02, 0.194, 0.166, C.strap, B.spine], [1.145, 0, -0.018, 0.195, 0.165, C.strap, B.spine]], { seg: 18, square: 0.88 }); F.add(box(0.06, 0.05, 0.015), C.buckle, B.spine, 0, 1.128, -0.186);
  return F.build();
}

// two tanks, the engine between them, nozzles and the two hand grips; the tanks wear the colour of the tuk-tuk
function pack() {
  const parts = { tank: [], dark: [], metal: [] }, put = (k, g, x, y, z, rx = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); parts[k].push(g); };
  const cyl = (a, b, h, n = 18, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  put('dark', box(0.25, 0.4, 0.05), 0, 0.02, 0.025); put('metal', cyl(0.05, 0.05, 0.3), 0, 0.05, 0.09); put('metal', new THREE.SphereGeometry(0.05, 14, 8), 0, 0.2, 0.09); put('dark', box(0.1, 0.07, 0.09), 0, -0.13, 0.09);
  for (const s of [-1, 1]) {
    const x = s * 0.125; put('tank', cyl(0.085, 0.085, 0.4), x, 0.03, 0.12); put('tank', new THREE.SphereGeometry(0.085, 18, 8, 0, 7, 0, Math.PI / 2), x, 0.23, 0.12); put('metal', cyl(0.018, 0.018, 0.05, 8), x, 0.33, 0.12);
    for (const y of [-0.1, 0.17]) put('metal', cyl(0.088, 0.088, 0.022), x, y, 0.12);
    put('dark', cyl(0.085, 0.05, 0.05), x, -0.195, 0.12); put('metal', cyl(0.042, 0.075, 0.1, 18, true), x, -0.265, 0.12);
    put('dark', cyl(0.012, 0.012, 0.42, 8), s * 0.245, 0.0, -0.13, Math.PI / 2); put('dark', cyl(0.018, 0.018, 0.13, 10), s * 0.245, 0.045, -0.335); put('metal', new THREE.SphereGeometry(0.019, 8, 6), s * 0.245, 0.115, -0.335); put('dark', cyl(0.014, 0.014, 0.12, 8), s * 0.2, 0.0, 0.08, 0, Math.PI / 2);
  }
  return Object.fromEntries(Object.entries(parts).map(([k, l]) => [k, mergeGeometries(l)]));
}
// the flame: bright and thin at the nozzle, fading out downwards
function flame(r, l, inner, outer) {
  const g = new THREE.CylinderGeometry(r * 0.6, r * 0.05, l, 12, 6, true).translate(0, -l / 2, 0), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(inner), b = new THREE.Color(outer), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const k = -p.getY(i) / l, w = 1 + 0.9 * Math.sin(Math.min(1, k * 2.2) * Math.PI) * (1 - k); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); q.copy(a).lerp(b, Math.min(1, k * 1.4)).multiplyScalar(Math.max(0, 1 - k) ** 1.3); c.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}

const mix = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
export class WalkerView {
  constructor(scene, amb = 0) {   // amb: the flat share of sky light the photoreal look gives its own light materials on a phone (src/city/real/index.js)
    this.group = new THREE.Group(); this.group.name = 'walker'; this.group.visible = false; scene.add(this.group);
    this.body = new THREE.Group(); this.group.add(this.body);   // leans in flight round the hips
    const b = this.b = Array.from({ length: 13 }, () => new THREE.Bone()); b[0].position.set(...AT[0]);
    for (const [i, p] of Object.entries(PARENT)) { b[p].add(b[i]); b[i].position.set(AT[i][0] - AT[p][0], AT[i][1] - AT[p][1], AT[i][2] - AT[p][2]); }
    this.mesh = new THREE.SkinnedMesh(man(), new THREE.MeshLambertMaterial({ vertexColors: true })); this.mesh.name = 'walker body'; this.mesh.frustumCulled = false; this.mesh.add(b[0]); b[0].updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(b), new THREE.Matrix4()); this.body.add(this.mesh);
    const P = pack(); this.pack = new THREE.Group(); this.pack.position.set(0, 0.24, 0.14); b[B.spine].add(this.pack); this.tank = new THREE.MeshPhongMaterial({ color: 0xf2c230, shininess: 70, specular: 0x555555 });
    this.pack.add(new THREE.Mesh(P.tank, this.tank), new THREE.Mesh(P.dark, new THREE.MeshLambertMaterial({ color: 0x24272b })), new THREE.Mesh(P.metal, new THREE.MeshPhongMaterial({ color: 0x9aa2a8, shininess: 90, specular: 0x888888, side: THREE.DoubleSide })));
    const fm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); this.flames = [];
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.125, -0.3, 0.12); f.add(new THREE.Mesh(flame(0.085, 0.95, 0xffa040, 0xff3208), fm), new THREE.Mesh(flame(0.05, 0.55, 0xffffff, 0x58b4ff), fm)); this.pack.add(f); this.flames.push(f); }
    // a soft spot under him: on a roof or a street it also shows from the air where he will land
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(0.5, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    this.spot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.spot.renderOrder = 4; this.spot.name = 'walker spot'; this.spot.visible = false; scene.add(this.spot);
    if (amb) this.group.traverse((o) => { if (o.isMesh && o.material !== fm) o.material.defines = { ...o.material.defines, REAL_AMB: amb.toFixed(2) }; });
    this.t = 0; this.phase = 0; this.air = 0; this.lean = 0; this.bank = 0; this.move = 0; this.squash = 0; this.last = 0;
  }
  show(v) { this.group.visible = v; this.spot.visible = v; }
  // he hits the ground, rolls over (once, or twice when fast) curled up, and stands up out of the last turn
  roll(w) {
    const b = this.b, k = clamp(w.rolled / w.tumble, 0, 1), turns = w.tumble > 1.5 ? 2 : 1, q = clamp(k / 0.82, 0, 1), curl = Math.min(1, k / 0.12) * (1 - THREE.MathUtils.smoothstep(k, 0.74, 1));
    this.body.rotation.set(-Math.PI * 2 * turns * (1 - (1 - q) ** 1.6), 0, 0); this.body.position.y = mix(0.94, 0.4 + 0.1 * Math.abs(Math.sin(this.body.rotation.x)), curl); b[B.hips].position.y = AT[0][1];
    b[B.spine].rotation.set(-0.75 * curl, 0, 0); b[B.head].rotation.set(-0.6 * curl, 0, 0);
    for (const [leg, shin, foot, arm, fore, s] of [[B.lLeg, B.lShin, B.lFoot, B.lArm, B.lFore, -1], [B.rLeg, B.rShin, B.rFoot, B.rArm, B.rFore, 1]]) { b[leg].rotation.set(1.75 * curl, 0, s * 0.06); b[shin].rotation.x = -2 * curl; b[foot].rotation.x = -0.3 * curl; b[arm].rotation.set(1.1 * curl, 0, s * 0.12); b[fore].rotation.x = 1.5 * curl; }
  }
  setColor(hex) { this.tank.color.set(hex); }
  // w: the Walker, floor: the height under him
  update(dt, w, floor) {
    this.t += dt; const b = this.b, sp = w.speed, t = this.t, k = 1 - Math.exp(-dt * 9), fly = w.mode === 'fly';
    this.air += ((w.mode === 'walk' ? 0 : 1) - this.air) * k; this.move += (Math.min(1, sp / 1.2) - this.move) * k;
    if (w.events.includes('land')) this.squash = 1; this.squash = Math.max(0, this.squash - dt * 3.5);
    const A = clamp(0.24 + sp * 0.085, 0, 0.92) * this.move, run = clamp((sp - 2.6) / 3, 0, 1); this.phase += dt * Math.PI * sp / Math.max(0.5, 1.72 * Math.sin(Math.max(0.25, A)) * (1 + 0.45 * run));
    const s = Math.sin(this.phase), c = Math.cos(this.phase), a = this.air, g = 1 - a, breath = Math.sin(t * 1.8) * 0.012, sway = Math.sin(t * 2.1) * 0.06, q = Math.sin(this.squash * Math.PI) * 0.5;
    const dh = Math.atan2(Math.sin(w.heading - this.last), Math.cos(w.heading - this.last)); this.last = w.heading;
    this.lean += ((fly ? clamp(sp / 34, 0, 1) ** 0.8 * 1.15 : 0) - this.lean) * (1 - Math.exp(-dt * 4)); this.bank += (clamp(dt > 0 ? dh / dt * sp * 0.012 : 0, -0.6, 0.6) - this.bank) * (1 - Math.exp(-dt * 5));
    this.group.position.set(w.x, w.y, w.z); this.group.rotation.y = w.heading;
    this.body.position.y = 0.94; this.mesh.position.y = -0.94; this.body.rotation.set(-this.lean, 0, this.bank * a);
    b[B.hips].position.y = AT[0][1] + g * (Math.abs(c) * (0.02 + 0.045 * run) * this.move - 0.02 * this.move - q * 0.28) + a * Math.sin(t * 2.6) * 0.02; b[B.hips].rotation.set(-g * run * 0.12, g * s * 0.08 * this.move, 0);
    b[B.spine].rotation.set(breath - g * (0.03 + run * 0.1) - q * 0.4, -g * s * 0.16 * this.move, 0);
    b[B.head].rotation.set(g * run * 0.15 + this.lean * 0.75 + q * 0.3, g * s * 0.06 * this.move + g * (1 - this.move) * Math.sin(t * 0.5) * 0.25, 0);
    for (const [e, leg, shin, foot, arm, fore, side] of [[1, B.lLeg, B.lShin, B.lFoot, B.lArm, B.lFore, -1], [-1, B.rLeg, B.rShin, B.rFoot, B.rArm, B.rFore, 1]]) {
      const swing = Math.max(0, c * e), knee = 0.06 * this.move + swing * (0.75 + run * 0.95) * this.move;
      b[leg].rotation.set(mix(s * e * A + 0.06 * run + q * 0.95, -0.12 + sway * e + (side > 0 ? 0.32 : 0) * (1 - Math.min(1, this.lean * 2)), a), 0, side * mix(0.01, 0.05, a));
      b[shin].rotation.x = -mix(knee + q * 1.7, 0.42 + (side > 0 ? 0.35 : 0) * (1 - Math.min(1, this.lean * 2)) - sway * e, a); b[foot].rotation.x = mix(clamp(-s * e * A * 0.35, -0.3, 0.3) + swing * 0.2 * this.move + q * 0.75, -0.55, a);
      b[arm].rotation.set(mix(-s * e * A * (0.75 + run * 0.35), 0.02, a), 0, side * mix(0.09 + run * 0.06, 0.0, a)); b[fore].rotation.x = mix(0.18 + run * 1.15 + Math.max(0, -s * e) * 0.3 * this.move, 1.5, a);
    }
    if (w.tumble > 0) this.roll(w);
    const T = w.thrust; for (const [i, f] of this.flames.entries()) { f.visible = T > 0.03; const n = 0.9 + 0.13 * Math.sin(t * 61 + i * 2) + 0.1 * Math.sin(t * 37 + i); f.scale.set(0.75 + 0.35 * T, (0.35 + 0.85 * T) * n, 0.75 + 0.35 * T); f.rotation.x = -this.lean * 0.25; }
    const h = Math.max(0, w.y - floor), z = 0.8 + Math.min(3, h * 0.05); this.spot.position.set(w.x, floor + 0.03, w.z); this.spot.scale.set(z, 1, z); this.spot.material.opacity = h < 0.6 ? 1 : Math.max(0.35, 0.8 - h * 0.012);
  }
}
