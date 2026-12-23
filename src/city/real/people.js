// People on the photoreal street: passers-by on both pavements, guests at the café tables and on the benches.
// One body mesh per silhouette, instanced; the walk (hips, knees, shoulders, elbows) and the sitting pose are done in the vertex
// shader, clothes, skin and hair come from per-instance colours. Walkers step aside from the tuk-tuk, nobody can be run over.
import * as THREE from 'three';
import { rand } from '../geo.js';
import { Packed, Store } from './packed.js';

const SLOT = { skin: 0, top: 1, bottom: 2, hair: 3, shin: 4, shoe: 5, sleeve: 6 }, LIMB = { none: 0, legL: 1, legR: 2, armL: 3, armR: 4 };
const HIP = 0.93, KNEE = 0.5, SHOULDER = 1.41, ELBOW = 1.13;

class Body {
  constructor(detail) { this.detail = detail; this.pos = []; this.part = []; this.idx = []; }
  // rings: [y, x, z, rx, rz, slot] from the bottom up; low(y) = weight of the lower limb
  loft(rings, limb = 0, seg = 10, low = () => 0) {
    if (this.detail < 0.5) { if (seg === 6) return; rings = rings.filter((_, i) => i === 0 || i === rings.length - 1 || i % 2 === 0); }   // seen from afar: every second ring, no nose
    seg = Math.max(this.detail < 0.5 ? 4 : 5, Math.round(seg * this.detail)); const base = this.pos.length / 3, n = rings.length;
    for (const [y, x, z, rx, rz, slot] of rings) for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2; this.pos.push(x + Math.cos(a) * rx, y, z + Math.sin(a) * rz); this.part.push(slot, limb, low(y)); }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * seg + k, b = base + i * seg + (k + 1) % seg; this.idx.push(a, a + seg, b, b, a + seg, b + seg); }
    for (const [i, up] of [[0, false], [n - 1, true]]) { const c = this.pos.length / 3, [y, x, z, , , slot] = rings[i]; this.pos.push(x, y, z); this.part.push(slot, limb, low(y)); for (let k = 0; k < seg; k++) { const a = base + i * seg + k, b = base + i * seg + (k + 1) % seg; this.idx.push(...(up ? [a, c, b] : [b, c, a])); } }
  }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(this.part, 3)); g.setIndex(this.idx); g.computeVertexNormals(); return g; }
}
function body(kind, detail) {   // 0 man, 1 woman with trousers, 2 woman in a skirt
  const B = new Body(detail), S = SLOT, w = kind > 0, sh = w ? 0.172 : 0.205, waist = w ? 0.118 : 0.15, hip = w ? 0.168 : 0.158;
  for (const s of [-1, 1]) {
    const x = s * 0.088, leg = s < 0 ? LIMB.legL : LIMB.legR, bend = (y) => THREE.MathUtils.smoothstep(KNEE + 0.05 - y, 0, 0.1), k = w ? 0.92 : 1;
    B.loft([[0.07, x, -0.012, 0.043 * k, 0.047 * k, S.shin], [0.2, x, -0.018, 0.05 * k, 0.056 * k, S.shin], [0.34, x, -0.018, 0.061 * k, 0.066 * k, S.shin], [0.47, x, 0, 0.058 * k, 0.062 * k, S.shin], [0.53, x, 0.004, 0.063 * k, 0.067 * k, S.bottom], [0.72, x, 0.004, 0.078 * k, 0.084 * k, S.bottom], [0.92, x, 0, 0.088 * k, 0.1 * k, S.bottom]], leg, 9, bend);
    B.loft([[0.0, x, 0.045, 0.044, 0.125, S.shoe], [0.035, x, 0.045, 0.047, 0.128, S.shoe], [0.07, x, 0.02, 0.043, 0.09, S.shoe], [0.1, x, -0.012, 0.04, 0.05, S.shoe]], leg, 10, () => 1);
    const ax = s * (sh + 0.014), arm = s < 0 ? LIMB.armL : LIMB.armR, bendA = (y) => THREE.MathUtils.smoothstep(ELBOW + 0.04 - y, 0, 0.08), a = w ? 0.86 : 1;
    B.loft([[0.76, ax + s * 0.012, 0.012, 0.018, 0.03, S.skin], [0.83, ax + s * 0.012, 0.01, 0.028, 0.04, S.skin], [0.875, ax + s * 0.01, 0.006, 0.025, 0.029, S.skin], [0.89, ax + s * 0.01, 0.004, 0.032 * a, 0.035 * a, S.sleeve], [1.05, ax + s * 0.006, 0, 0.04 * a, 0.043 * a, S.sleeve], [1.13, ax, 0, 0.042 * a, 0.045 * a, S.sleeve], [1.19, ax, 0, 0.045 * a, 0.049 * a, S.top], [1.32, ax, 0, 0.051 * a, 0.056 * a, S.top], [1.42, ax - s * 0.012, 0, 0.05 * a, 0.055 * a, S.top], [1.455, ax - s * 0.035, 0, 0.03, 0.036, S.top]], arm, 8, bendA);
  }
  if (kind === 2) B.loft([[0.56, 0, 0.005, 0.2, 0.17, S.bottom], [0.74, 0, 0.005, 0.188, 0.155, S.bottom], [0.92, 0, 0, 0.17, 0.125, S.bottom], [1.03, 0, 0, waist + 0.012, 0.1, S.bottom]], 0, 14);
  B.loft([[0.86, 0, 0, hip * 0.9, 0.1, S.bottom], [0.93, 0, 0, hip, 0.112, S.bottom], [0.965, 0, 0, hip + 0.008, 0.118, S.top], [1.08, 0, 0.004, waist, 0.1, S.top], [1.2, 0, w ? 0.018 : 0.008, waist + 0.018, w ? 0.118 : 0.113, S.top], [1.31, 0, w ? 0.02 : 0.006, sh - 0.012, w ? 0.122 : 0.118, S.top], [1.41, 0, -0.004, sh, 0.092, S.top], [1.465, 0, -0.008, sh * 0.66, 0.07, S.top], [1.49, 0, -0.008, 0.062, 0.058, S.top]], 0, 14);
  B.loft([[1.46, 0, -0.006, 0.05, 0.052, S.skin], [1.56, 0, 0.004, 0.047, 0.05, S.skin]], 0, 8);
  const face = [[1.525, 0.03, 0.028, 0.03], [1.545, 0.048, 0.054, 0.024], [1.585, 0.064, 0.078, 0.014], [1.635, 0.073, 0.089, 0.006], [1.685, 0.074, 0.092, 0.002], [1.725, 0.063, 0.078, -0.002], [1.75, 0.032, 0.04, -0.004]];
  B.loft(face.map(([y, rx, rz, z]) => [y, 0, z, rx, rz, S.skin]), 0, 12);
  B.loft([[1.612, 0, 0.09, 0.007, 0.008, S.skin], [1.625, 0, 0.094, 0.013, 0.015, S.skin], [1.665, 0, 0.088, 0.006, 0.008, S.skin]], 0, 6);   // nose
  B.loft([[w ? 1.42 : 1.59, 0, w ? -0.075 : -0.032, w ? 0.062 : 0.066, w ? 0.026 : 0.062, S.hair], [1.63, 0, -0.03, 0.082, 0.074, S.hair], [1.69, 0, -0.018, 0.085, 0.091, S.hair], [1.735, 0, -0.008, 0.075, 0.09, S.hair], [1.768, 0, -0.008, 0.04, 0.048, S.hair]], 0, 12);
  return B.build();
}

const hex = (list) => list.map((h) => new THREE.Color(h));
const SKIN = hex(['#e3b594', '#d6a07c', '#c48a63', '#eac3a6', '#a56f4b', '#7a4e34']), HAIR = hex(['#2a1c14', '#3d2818', '#5a3b22', '#17120f', '#8a6238', '#8f8a84', '#b5925c']);
const TOPS = hex(['#d9d4c8', '#2d3b52', '#7c2f2c', '#48584a', '#b98a4e', '#22252a', '#8fa3b5', '#c9b8a0', '#5b4a63', '#e8e4da', '#96412f', '#31504f']), BOTTOMS = hex(['#2b3446', '#1f2227', '#4a4f57', '#9b8a6e', '#3c4a63', '#5d4c3b', '#c4b699']);

// roam: { roads, site, bounds } -> no fixed street: a small crowd that always walks on the pavements around the tuk-tuk
export function buildPeople({ axis, H, street, tables, benches, roadHalf, kerb, low, amb, env, envIntensity, roam = null }) {
  const group = new THREE.Group(); group.name = 'real people';
  const list = [], R = (i, k) => rand(i * 613 + k * 7919 + 17), pick = (a, v) => a[Math.floor(v * a.length)];
  const person = (o) => { const i = list.length, kind = R(i, 1) < 0.48 ? 0 : R(i, 2) < 0.6 ? 1 : 2, p = { kind, scale: (kind ? 0.95 : 1.02) + (R(i, 3) - 0.5) * 0.1, skin: pick(SKIN, R(i, 4) ** 1.4), hair: pick(HAIR, R(i, 5)),  top: pick(TOPS, R(i, 6)), bottom: pick(BOTTOMS, R(i, 7)), shin: kind === 2 || R(i, 8) < 0.14 ? 1 : 0, sleeve: R(i, 9) < 0.3 ? 1 : 0, phase: R(i, 10) * 6.28, ...o }; if (p.shin && kind !== 2) p.sleeve = 1; if (p.skin.r < 0.4) p.hair = HAIR[3]; list.push(p); return p; };
  // walkers: two lanes on each pavement, one each way; a group is one to three people side by side
  if (!axis) axis = { length: 0 };
  const LANE = [roadHalf + 2.95, roadHalf + 2.3], gapS = low ? 21 : 13;
  if (roam) for (let i = 0; i < (low ? 60 : 110); i++) person({ walk: true, roam: true, speed: 1.1 + 0.35 * R(i, 20), dodge: 0, turn: null, seg: null });
  else for (const side of [1, -1]) for (const dir of [1, -1]) for (let s = 6 + R(side + 5, dir + 5) * 8, g = 0; s < axis.length - 6; s += gapS * (0.6 + 0.9 * rand(g * 31 + side * 7 + dir * 3 + 40)), g++) {
    const q = rand(g * 97 + side * 13 + dir * 5 + 200), n = q < 0.45 ? 1 : q < 0.88 ? 2 : 3, speed = 1.15 + 0.25 * rand(g + side * 50 + dir * 20 + 300);
    for (let k = 0; k < n; k++) person({ walk: true, side, dir, s: s + (k === 2 ? 0.75 : k * 0.12), off: n === 1 ? 0 : k === 2 ? 0 : (k - 0.5) * 0.5, speed, dodge: 0, t: null, turn: null, ...(k === 2 ? { scale: 0.7 } : {}) });
  }
  // guests at the tables (the three chairs of props.js), a waiter now and then, people on the benches
  if (!roam) tables.forEach((T, i) => {
    if (T.pair) { for (const k of [-1, 1]) if (rand(i * 5 + k + 960) < (low ? 0.28 : 0.5)) { const c = Math.cos(T.r), s = Math.sin(T.r); person({ x: T.x + k * 0.72 * c, z: T.z - k * 0.72 * s, y: T.y - 0.39, r: Math.atan2(-k * c, k * s), sit: true }); } return; }
    const taken = rand(i + 900) < (low ? 0.45 : 0.72) ? 1 + Math.floor(rand(i + 901) * 2.4) : 0;
    for (let k = 0; k < Math.min(3, taken); k++) { const a = k * 2.09, x = Math.cos(a) * 0.7, z = Math.sin(a) * 0.7, c = Math.cos(T.r), s = Math.sin(T.r), X = x * c + z * s, Z = -x * s + z * c; person({ x: T.x + X, z: T.z + Z, y: T.y - 0.39, r: Math.atan2(-X, -Z), sit: true }); }
    if (i % 2 === 0 && rand(i + 930) < 0.4) person({ x: T.x + 1.0, z: T.z + 0.75, y: T.y, r: Math.atan2(-1, -0.75), top: new THREE.Color('#ece9e2'), bottom: new THREE.Color('#17181a'), kind: 0, shin: 0, sleeve: 1 });
  });
  if (!roam) benches.forEach((b, i) => { const n = rand(i + 950) < 0.65 ? 1 + Math.floor(rand(i + 951) * 1.8) : 0; for (let k = 0; k < n; k++) { const x = n === 1 ? -0.3 : (k - 0.5) * 0.75, z = 0.02, c = Math.cos(b.r), s = Math.sin(b.r); person({ x: b.x + x * c + z * s, z: b.z - x * s + z * c, y: b.y - 0.39, r: b.r + Math.PI, sit: true }); } });

  const time = { value: 0 }, mat = low ? Object.assign(new THREE.MeshLambertMaterial(), { defines: { REAL_AMB: amb.toFixed(2) } }) : new THREE.MeshStandardMaterial({ roughness: 0.82, envMap: env, envMapIntensity: envIntensity });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aPart; attribute vec3 iSkin; attribute vec3 iHair; attribute vec3 iTop; attribute vec3 iBottom; attribute vec4 iAnim; attribute vec2 iBare; attribute float iHop;
uniform float uTime; varying vec3 vCloth;
vec3 turnX(vec3 p, float y, float a) { float c = cos(a), s = sin(a); p.y -= y; p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); p.y += y; return p; }
void limbs(inout vec3 p, inout vec3 n) {
  float limb = aPart.y, low = aPart.z, w = iAnim.x + uTime * iAnim.y, amp = iAnim.z * (1.0 - iHop), sit = iAnim.w * (1.0 - iHop);
  if (limb > 0.5) {
    bool leg = limb < 2.5; float sd = (limb < 1.5 || (limb > 2.5 && limb < 3.5)) ? 1.0 : -1.0, ph = sin(w) * sd, up = leg ? ${HIP} : ${SHOULDER}, mid = leg ? ${KNEE} : ${ELBOW};
    float bend = leg ? mix(0.08 + amp * 1.9 * max(0.0, cos(w) * sd), 1.5, sit) : -mix(0.25 + amp * 0.5, 1.15 + 0.12 * sin(uTime * 0.7 + iAnim.x), sit);
    float swing = leg ? -mix(ph * amp, 1.5, sit) : mix(ph * amp * 0.8, -0.45, sit);
    if (leg) { bend = mix(bend, 1.25, iHop); swing = mix(swing, -0.55 - 0.25 * sd, iHop); } else { bend = mix(bend, -0.5, iHop); swing = mix(swing, -2.5 - 0.35 * sin(uTime * 22.0 + sd), iHop); }   // a jump: arms up, knees bent
    p = turnX(p, mid, bend * low); n = turnX(n, 0.0, bend * low); p = turnX(p, up, swing); n = turnX(n, 0.0, swing);
  } else if (aPart.x > 1.5 && aPart.x < 2.5 && p.y < 0.9) { float f = (0.92 - p.y) / 0.36; p.z += f * mix(0.03 * sin(w * 2.0) * amp, 0.34, sit); p.y += f * sit * 0.32; }
  if (sit < 0.5) p.y += abs(cos(w)) * 0.035 * amp / 0.5; else if (limb < 0.5 && p.y > 1.0) p.z += 0.02 * sin(uTime * 0.6 + iAnim.x) * (p.y - 1.0);
}`)
      .replace('#include <beginnormal_vertex>', 'vec3 bodyP = position; vec3 objectNormal = normal; limbs(bodyP, objectNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = bodyP; float sl = aPart.x; vCloth = sl < 0.5 ? iSkin : sl < 1.5 ? iTop : sl < 2.5 ? iBottom : sl < 3.5 ? iHair : sl < 4.5 ? mix(iBottom, iSkin, iBare.x) : sl < 5.5 ? vec3(0.035, 0.03, 0.028) : mix(iTop, iSkin, iBare.y);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCloth;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vCloth;');
  };
  mat.customProgramCacheKey = () => 'real-people';
  // soft contact shadows (the shadow map is redrawn only when the camera moves, a walking shadow would lag behind)
  const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d'), rg = g2.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(0,0,0,.6)'); rg.addColorStop(0.5, 'rgba(0,0,0,.25)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = rg; g2.fillRect(0, 0, 64, 64);
  const walkers = list.filter((p) => p.walk), blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.75, 0.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), walkers.length);
  blob.frustumCulled = false; blob.renderOrder = 2; blob.name = 'real people shadows'; group.add(blob); walkers.forEach((p, i) => { p.blob = i; });
  let tris = 0; const packs = [], pack = (planes, eye) => { for (const k of packs) k.pack(planes, eye.x, eye.y, eye.z); };
  for (let kind = 0; kind < 3; kind++) {
    const L = list.filter((p) => p.kind === kind); if (!L.length) continue;
    const store = new Store(L.length).add('iSkin', 3, (i) => L[i].skin.toArray()).add('iHair', 3, (i) => L[i].hair.toArray()).add('iTop', 3, (i) => L[i].top.toArray()).add('iBottom', 3, (i) => L[i].bottom.toArray())
      .add('iAnim', 4, (i) => { const p = L[i]; return [p.phase, p.walk ? p.speed * 4.13 / p.scale : 0, p.walk ? 0.42 : 0, p.sit ? 1 : 0]; }).add('iBare', 2, (i) => [L[i].shin, L[i].sleeve]).add('iHop', 1, () => [0]);
    L.forEach((p, i) => { p.store = store; p.i = i; }); const NEAR = low ? 26 : 45, FAR = low ? 130 : 260;
    for (const [detail, near, far] of [[low ? 0.6 : 1, 0, NEAR], [0.4, NEAR, FAR]]) { const g = body(kind, detail), k = new Packed(g, mat, store, { near, far, r: 1.3, y: 0.9 }); k.mesh.receiveShadow = true; k.mesh.name = 'real people ' + kind; packs.push(k); group.add(k.mesh); if (!near) tris += g.index.count / 3 * L.length; }
  }
  // a jump out of the way: up and aside, the arms thrown up; everyone does it once and is calm again after a moment
  const HOP = 0.62, hopOf = (p) => p.store.lists.iHop.all;
  const startHop = (p) => { if (!(p.hop > 0) && !(p.calm > 0)) { p.hop = HOP; p.calm = 1.1 + rand(p.i * 7 + 3); } };
  function hop(p, dt) {   // -> the height above the ground
    if (p.calm > 0) p.calm -= dt; if (!(p.hop > 0)) return 0; p.hop -= dt; const q = Math.max(0, 1 - p.hop / HOP), v = p.hop > 0 ? Math.min(1, Math.sin(q * Math.PI) * 1.8) : 0; hopOf(p)[p.i] = v; return p.hop > 0 ? Math.sin(q * Math.PI) * (p.sit ? 0.45 : 0.75) : 0;
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const put = (p, x, y, z, r) => { p.store.setMatrix(p.i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(Y, r), S.setScalar(p.scale))); };
  const still = list.filter((p) => !p.walk); for (const p of still) put(p, p.x, p.y, p.z, p.r);
  const lerpAxis = (s, t) => { const i = Math.max(0, Math.min(axis.length - 2, Math.floor(s))), f = s - i, a = axis.at(i, t), b = axis.at(i + 1, t); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  // dt s; tx, tz: the tuk-tuk; walkers within a few metres hurry away from it, towards the houses
  function tick(dt, tx, tz, reach = 5) {   // reach: how near he may come before they jump aside (a man on foot: nearly touching)
    dt = Math.min(dt, 0.1); time.value += dt;
    for (const p of walkers) {
      p.s += p.dir * p.speed * dt; if (p.s > axis.length - 4) p.dir = -1; else if (p.s < 3) p.dir = 1;
      const lane = LANE[p.dir * p.side > 0 ? 0 : 1] + p.off; p.t = p.t === null ? lane : p.t + (lane - p.t) * Math.min(1, dt * 1.5);
      const i = Math.round(p.s), n = axis.n[i], base = lerpAxis(p.s, p.side * p.t), dx = base[0] - tx, dz = base[1] - tz;
      if (Math.hypot(dx, dz) < reach) {   // the point is judged in the lane, the way out is across the street, away from the tuk-tuk
        const across = (dx * n[0] + dz * n[1]) * p.side, along = Math.abs(dx * n[1] - dz * n[0]);
        const want = along < 3.2 && Math.abs(across) < 2.2 ? (across > -0.6 ? 2.2 - across : -2.2 - across) : 0; if (want) startHop(p); p.dodge += (want - p.dodge) * Math.min(1, dt * 7);
      } else p.dodge += -p.dodge * Math.min(1, dt * 1.2);
      const [x, z] = Math.abs(p.dodge) > 0.01 ? lerpAxis(p.s, p.side * (p.t + p.dodge)) : base, up = street.open[p.side > 0 ? 0 : 1][i] ? 0.08 : 0.08 + kerb;
      p.lift = p.lift === undefined ? up : p.lift + (up - p.lift) * Math.min(1, dt * 9);
      const want = Math.atan2(n[1] * p.dir, -n[0] * p.dir); let d = p.turn === null ? 0 : want - p.turn; d = Math.atan2(Math.sin(d), Math.cos(d)); p.turn = p.turn === null ? want : p.turn + d * Math.min(1, dt * 4);
      const y = H(x, z) + p.lift; put(p, x, y + hop(p, dt), z, p.turn); blob.setMatrixAt(p.blob, M.makeTranslation(x, y + 0.015, z));
    }
    // guests at the tables and on the benches jump up on the spot
    for (const p of still) if (p.hop > 0 || p.calm > 0 || (reach > 3 && Math.abs(p.x - tx) < 3.4 && Math.abs(p.z - tz) < 3.4)) { if (!(p.calm > 0)) startHop(p); put(p, p.x, p.y + hop(p, dt), p.z, p.r); }
    blob.instanceMatrix.needsUpdate = true;
  }
  // the roaming crowd: pavement pieces on a 60 m grid; whoever is left behind appears again further along the streets
  const pieces = [], grid = new Map(), RMAX = low ? 85 : 110;
  if (roam) roam.roads.forEach((r, id) => { if (!/^(primary|secondary|tertiary|residential|pedestrian)$/.test(r.k)) return; const off = r.k === 'pedestrian' ? r.w * 0.25 : r.w / 2 + 1.55; let prev = [null, null]; for (let i = 2; i < r.p.length; i += 2) { const ax = r.p[i - 2], az = r.p[i - 1], ex = r.p[i] - ax, ez = r.p[i + 1] - az, l = Math.hypot(ex, ez); if (l < 0.5) continue; prev = [1, -1].map((sd, k) => { const q = { x: ax - ez / l * sd * off, z: az + ex / l * sd * off, ux: ex / l, uz: ez / l, l, sd, id, n: 0, a: prev[k], b: null }; if (prev[k]) prev[k].b = q; pieces.push(q); if (l > 6) { const c = Math.floor((q.x + q.ux * l / 2) / 60) + ',' + Math.floor((q.z + q.uz * l / 2) / 60); if (!grid.has(c)) grid.set(c, []); grid.get(c).push(q); } return q; }); } });
  let seed = 1; const rnd = () => rand(seed++);
  function spawn(p, tx, tz, min) {
    for (let n = 0; n < 12; n++) { const a = rnd() * 6.283, d = min + rnd() * (RMAX - min), L = grid.get(Math.floor((tx + Math.cos(a) * d) / 60) + ',' + Math.floor((tz + Math.sin(a) * d) / 60)); if (!L) continue; const q = L[Math.floor(rnd() * L.length)], s = rnd() * q.l, x = q.x + q.ux * s, z = q.z + q.uz * s, e = Math.hypot(x - tx, z - tz); if (e < min || e > RMAX + 10 || q.n > q.l / 11 || !roam.free(x, z) || !roam.dry(x, z, q.id)) continue; if (p.seg) p.seg.n--; q.n++; Object.assign(p, { seg: q, s, dir: rnd() < 0.5 ? 1 : -1, x, z, dodge: 0, turn: null, wait: 0 }); return true; }
    return false;
  }
  function tickRoam(dt, tx, tz, reach = 5) {
    dt = Math.min(dt, 0.1); time.value += dt; let lost = 0; for (const p of walkers) if (!p.seg || Math.hypot(p.x - tx, p.z - tz) > RMAX + 15) lost++; const first = lost > walkers.length / 2;   // the start, or a jump to another place
    for (const p of walkers) {
      if (!p.seg || Math.hypot(p.x - tx, p.z - tz) > RMAX + 15) { if (!spawn(p, tx, tz, first ? 8 : RMAX * 0.5)) { if (p.seg) p.seg.n--; p.seg = null; p.x = tx; p.z = tz; put(p, 0, -50, 0, 0); blob.setMatrixAt(p.blob, M.makeTranslation(0, -50, 0)); continue; } }
      p.s += p.dir * p.speed * dt; let q = p.seg;
      if (p.s > q.l || p.s < 0) { const nx = p.dir > 0 ? q.b : q.a; if (nx && nx.ux * q.ux + nx.uz * q.uz > 0.2) { p.s = p.dir > 0 ? 0 : nx.l; q.n--; nx.n++; q = p.seg = nx; } else { p.dir *= -1; p.s = Math.max(0, Math.min(q.l, p.s)); } }
      let x = q.x + q.ux * p.s, z = q.z + q.uz * p.s; const fx = x + q.ux * p.dir * 0.5, fz = z + q.uz * p.dir * 0.5;   // a wall ahead, or another carriageway (side streets are crossed at the ends of a piece)
      if (!roam.free(fx, fz) || (p.s > 10 && p.s < q.l - 10 && !roam.dry(fx, fz, q.id))) { p.dir *= -1; p.s = Math.max(0, Math.min(q.l, p.s + p.dir * p.speed * dt * 2)); }
      const nx = -q.uz * q.sd, nz = q.ux * q.sd, dx = x - tx, dz = z - tz;   // n: from the road to the houses
      if (Math.hypot(dx, dz) < reach) { const across = dx * nx + dz * nz, along = Math.abs(dx * q.ux + dz * q.uz), want = along < 3.2 && Math.abs(across) < 2 ? (across > -0.6 && roam.free(x + nx * (2 - across), z + nz * (2 - across)) ? 2 - across : -2 - across) : 0; if (want) startHop(p); p.dodge += (want - p.dodge) * Math.min(1, dt * 7); } else p.dodge -= p.dodge * Math.min(1, dt * 1.2);
      x += nx * p.dodge; z += nz * p.dodge; p.x = x; p.z = z; const want = Math.atan2(q.ux * p.dir, q.uz * p.dir); let d = p.turn === null ? 0 : want - p.turn; d = Math.atan2(Math.sin(d), Math.cos(d)); p.turn = p.turn === null ? want : p.turn + d * Math.min(1, dt * 4);
      const y = H(x, z) + 0.05; put(p, x, y + hop(p, dt), z, p.turn); blob.setMatrixAt(p.blob, M.makeTranslation(x, y + 0.02, z));
    }
    blob.instanceMatrix.needsUpdate = true;
  }
  if (roam) return { group, pack, tick: tickRoam, walkers, count: list.length, tris };
  tick(0, 1e6, 1e6);
  return { group, pack, tick, walkers, count: list.length, tris };
}
