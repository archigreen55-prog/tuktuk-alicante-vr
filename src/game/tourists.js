// Tourists (stage 6): 2-4 figures in one SkinnedMesh (1 draw call), ~11 bones each, posed
// by code (no animation files). They wait standing beside the road, walk to the tuk-tuk and take the
// passenger seats, and at the finish get off and walk away. A figure's root bone hangs under the
// world (standing / walking) or under the tuk-tuk group (seated), so seated tourists ride along.
// Stage 6a: poses only; the living reactions (sway, looks, photos, claps) come in 6b.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { torso, pelvis, head, limb, hand, shoe } from './figureKit.js';

const SKIN = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac, 0xf3d2b3];
const SHIRT = [0xe63946, 0x2a9d8f, 0xf4a261, 0x457b9d, 0xf8f8f2, 0xf72585, 0x90be6d, 0xffd166, 0x6d597a];
const LEGS = [0x264653, 0xe9c46a, 0x6c757d, 0x1d3557, 0xa8dadc, 0xf1faee, 0x3d405b];
const HAIR = [0x2b1d14, 0x4a3222, 0x8c6239, 0xd8b36a, 0x9a9a9a, 0x1a1a1a];
const HAT = [0xe9d8a6, 0xf8f8f2, 0x1d3557, 0xe63946, 0x2a9d8f];
const SHOES = [0xf8f8f2, 0x3a2a20, 0x1a1a1a, 0x457b9d];
const WALK_SPEED = 1.2;          // m/s
const HOP_TIME = 0.4;            // s from the door onto the seat
// bones of one figure (index within the figure)
const B = { root: 0, hips: 1, spine: 2, head: 3, lArm: 4, lFore: 5, rArm: 6, rFore: 7, lThigh: 8, lShin: 9, rThigh: 10, rShin: 11 };
const NB = 12;

function pick(arr, r) { return arr[Math.floor(r * arr.length) % arr.length]; }

// one figure's geometry (bind pose: standing, facing -z, feet at y = 0) with skinIndex = base + bone
function figureGeometry(s, look, base) {
  const parts = [];
  const add = (geo, color, bone, x, y, z) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    g.translate(x * s, y * s, z * s);
    const n = g.attributes.position.count, col = new THREE.Color(color);
    const c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; si[i * 4] = base + bone; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    parts.push(g);
  };
  // the parts of figureKit.js round (x, y, z), in metres of a figure of the usual height
  const put = (list, bone, x, y, z = 0) => { for (const [g, color] of list) add(g.scale(s, s, s), color, bone, x, y, z); };
  const box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 1, r);
  // legs (thigh 0.92 -> 0.5, shin 0.5 -> 0.08), shoes
  for (const [side, thigh, shin] of [[-1, B.lThigh, B.lShin], [1, B.rThigh, B.rShin]]) {
    put(look.shorts ? limb(0.084, 0.06, 0.42, look.legs, look.skin, 0.85) : limb(0.084, 0.062, 0.42, look.legs), thigh, side * 0.095, 0.92);
    put(limb(0.058, 0.042, 0.42, look.shorts ? look.skin : look.legs), shin, side * 0.095, 0.5); put(shoe(look.shoes), shin, side * 0.1, 0);
  }
  put(pelvis(look.legs), B.hips, 0, 0.95);
  put(torso(look), B.spine, 0, 1.03);
  if (look.bag) put([[box(0.26, 0.32, 0.12, 0.05), look.bag], [box(0.18, 0.13, 0.05, 0.02).translate(0, -0.05, 0.075), look.bag]], B.spine, 0, 1.3, 0.175);
  put(head(look), B.head, 0, 1.69);
  // arms: upper 1.45 -> 1.16, forearm 1.16 -> 0.9, hand
  for (const [side, arm, fore] of [[-1, B.lArm, B.lFore], [1, B.rArm, B.rFore]]) {
    put(look.sleeves ? limb(0.052, 0.043, 0.29, look.shirt) : limb(0.052, 0.043, 0.29, look.shirt, look.skin, 0.55), arm, side * 0.215, 1.45);
    put(limb(0.042, 0.032, 0.26, look.skin), fore, side * 0.23, 1.16); put(hand(look.skin, side), fore, side * 0.23, 0.9);
  }
  if (look.camera) put([[box(0.11, 0.075, 0.05), 0x222222], [new THREE.CylinderGeometry(0.026, 0.028, 0.05, 14).rotateX(Math.PI / 2).translate(0, 0, -0.04), 0x111111]], B.spine, 0.03, 1.18, -0.145);
  return parts;
}

// bones of one figure in bind pose (root on the ground under the figure)
function figureBones(s) {
  const b = [];
  for (let i = 0; i < NB; i++) b.push(new THREE.Bone());
  const set = (i, parent, x, y, z) => { b[i].position.set(x * s, y * s, z * s); if (parent !== null) b[parent].add(b[i]); };
  set(B.root, null, 0, 0, 0);
  set(B.hips, B.root, 0, 0.95, 0);
  set(B.spine, B.hips, 0, 0.05, 0);
  set(B.head, B.spine, 0, 0.5, 0);
  set(B.lArm, B.spine, -0.235, 0.45, 0); set(B.lFore, B.lArm, 0, -0.29, 0);
  set(B.rArm, B.spine, 0.235, 0.45, 0); set(B.rFore, B.rArm, 0, -0.29, 0);
  set(B.lThigh, B.hips, -0.1, -0.03, 0); set(B.lShin, B.lThigh, 0, -0.42, 0);
  set(B.rThigh, B.hips, 0.1, -0.03, 0); set(B.rShin, B.rThigh, 0, -0.42, 0);
  return b;
}

export class Tourists {
  // world: Object3D for standing figures (the scene); vehicle: the tuk-tuk group; seats: SEATS (tuk-tuk frame)
  // groundY(x, z): ground height for standing / walking figures
  constructor(world, vehicle, seats, groundY = () => 0) {
    this.world = world; this.vehicle = vehicle; this.seats = seats; this.groundY = groundY;
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.mesh = null; this.figs = [];
    this.ride = { lat: 0, lon: 0, kmh: 0 }; this.latS = 0; this.lonS = 0;   // the ride the seated ones feel (set by the game every frame)
    this.live = false;  // Crazy Tuk only: the seated ones follow the ride and react (the real tour keeps its still poses)
    this.mood = null;   // { kind, t, dur }: a reaction of the passengers (Crazy Tuk)
    this.up = 0; this.queasy = 0; this.wasSick = false; this.events = [];   // hands up in the bends; how sick the drifts made them (s); 'sick' | 'jump' | 'back' for the game's texts
    this.bits = null;   // Bits: what a sick passenger leaves behind
    this.tmpV = new THREE.Vector3(); this.tmpQ = new THREE.Quaternion();
  }

  // New group of `count` tourists standing at pos [x, z] (row along the road), facing [fx, fz]
  // seatFrom: the first seat index to use (2 = the second bench: Crazy Tuk keeps the first bench free so the driver is seen)
  setup(count, pos, facing, seatFrom = 0) {
    this.dispose();
    const figs = [], geos = [], bones = [];
    const along = [-facing[1], facing[0]];
    for (let i = 0; i < count; i++) {
      const r = Math.random;
      const s = 0.92 + Math.random() * 0.16;
      const look = {
        skin: pick(SKIN, r()), shirt: pick(SHIRT, r()), legs: pick(LEGS, r()), hair: pick(HAIR, r()), shoes: pick(SHOES, r()),
        shorts: r() < 0.55, sleeves: r() < 0.35, glasses: r() < 0.5, camera: r() < 0.35, bag: r() < 0.3 ? pick([0x3d405b, 0xe07a5f, 0x81b29a], r()) : 0,
        hat: r() < 0.35 ? 'sun' : r() < 0.55 ? 'cap' : '', hatColor: pick(HAT, r()), long: r() < 0.45, stripes: r() < 0.3 ? pick([0xffffff, 0x1d3557, 0xffd166], r()) : 0,
      };
      const fb = figureBones(s);
      fb[0].updateMatrixWorld(true);
      const own = figureGeometry(s, look, i * NB), v0 = geos.reduce((a, g) => a + g.attributes.position.count, 0); geos.push(...own);
      bones.push(...fb);
      const off = (i - (count - 1) / 2) * 0.85;
      const stand = [pos[0] + along[0] * off, pos[1] + along[1] * off];
      figs.push({ bones: fb, root: fb[0], s, stand, state: 'stand', t: 0, seat: this.seats[Math.min(this.seats.length - 1, seatFrom + i)], path: null, skin: new THREE.Color(look.skin), from: v0, n: own.reduce((a, g) => a + g.attributes.position.count, 0) });
    }
    const geo = mergeGeometries(geos);
    const skeleton = new THREE.Skeleton(bones);
    this.mesh = new THREE.SkinnedMesh(geo, this.mat);
    this.mesh.name = 'tourists';
    this.mesh.frustumCulled = false;
    this.mesh.bind(skeleton, new THREE.Matrix4());
    this.world.add(this.mesh);
    this.facing = facing;
    this.figs = figs;
    for (const f of figs) this.standAt(f);
  }

  dispose() {
    if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); this.mesh = null; }
    for (const f of this.figs) f.root.removeFromParent();
    this.figs = []; this.queasy = this.up = 0; this.wasSick = false; this.events.length = 0;
  }
  set visible(v) { if (this.mesh) this.mesh.visible = v; }

  standAt(f) {
    this.world.add(f.root);
    f.root.position.set(f.stand[0], this.groundY(f.stand[0], f.stand[1]), f.stand[1]);
    f.root.rotation.set(0, Math.atan2(-this.facing[0], -this.facing[1]), 0);
    f.state = 'stand';
    pose(f, 'stand', 0);
  }

  // walk to the tuk-tuk side next to the own seat, then hop in
  board() {
    this.side = this.sideOf(this.figs.length ? this.figs[0].stand : [0, 0]);
    for (const f of this.figs) {
      const doorLocal = this.doorLocal(f);
      const door = this.vehicle.localToWorld(this.tmpV.set(doorLocal.x, 0, doorLocal.z)).clone();
      f.path = { from: [f.root.position.x, f.root.position.z], to: [door.x, door.z] };
      f.state = 'walkIn'; f.t = 0;
    }
  }
  abortBoard() { for (const f of this.figs) this.standAt(f); }
  seatAll() { for (const f of this.figs) this.sit(f); }

  // Crazy Tuk: the passengers react ('cheer' | 'laugh' | 'scream' | 'gasp'); the voice is the game's (arcadeSound), this is the body
  react(kind) { const dur = { cheer: 1.8, laugh: 1.6, scream: 1.8, gasp: 1.0 }[kind] || 1.2; this.mood = { kind, t: 0, dur }; }
  // lateral / longitudinal acceleration (m/s², + lateral = to the left of the tuk-tuk) and the speed, from the physics
  setRide(lat, lon, kmh, slide = 0, vx = 0, vz = 0) { Object.assign(this.ride, { lat, lon, kmh, slide, vx, vz }); }
  // the fun of the ride (Crazy Tuk, the races, the free ride): hands up in the bends and drifts; after a few seconds of drifting somebody is sick over the
  // side; whoever keeps drifting loses a passenger: he jumps out, runs after the tuk-tuk and drops back onto his seat from the sky
  fun(dt) {
    const R = this.ride, hold = R.kmh > 35 && (R.slide > 0.2 || Math.abs(R.lat) > 7) ? 1 : 0; this.up += (hold - this.up) * (1 - Math.exp(-dt * (hold ? 7 : 3)));
    this.queasy = Math.max(0, this.queasy + (R.slide > 0.2 ? dt : -dt * 0.12));
    const seated = this.figs.filter((f) => f.state === 'seated'); if (seated.length < this.figs.length || seated.some((f) => f.sick)) return;   // one joke at a time
    if (this.queasy > 7 && R.kmh > 20) { this.jump(seated[Math.floor(Math.random() * seated.length)]); this.queasy = 0; this.wasSick = false; }
    else if (this.queasy > 3.2 && !this.wasSick) { const f = seated[Math.floor(Math.random() * seated.length)]; f.sick = 2.8; f.puffs = 0; this.wasSick = true; this.tint(f, 0.75); this.events.push('sick'); }
    else if (this.queasy < 1.5) this.wasSick = false;
  }
  // the face and the hands turn green (k 0..1)
  tint(f, k) {
    const a = this.mesh.geometry.attributes.color, s = f.skin, g = this.green || (this.green = new THREE.Color(0x6fae3a)), c = new THREE.Color().lerpColors(s, g, k);
    if (!f.skinAt) { f.skinAt = []; for (let i = f.from; i < f.from + f.n; i++) if (Math.abs(a.getX(i) - s.r) + Math.abs(a.getY(i) - s.g) + Math.abs(a.getZ(i) - s.b) < 1e-4) f.skinAt.push(i); }
    for (const i of f.skinAt) a.setXYZ(i, c.r, c.g, c.b); a.needsUpdate = true;
  }
  jump(f) {
    const side = f.seat.x < 0 ? -1 : 1, h = this.vehicle.rotation.y, out = [Math.cos(h) * side, -Math.sin(h) * side]; this.world.attach(f.root); f.root.rotation.set(0, h, 0);
    f.v = [this.ride.vx * 0.55 + out[0] * 4.5, 6, this.ride.vz * 0.55 + out[1] * 4.5]; f.state = 'leap'; f.t = 0; this.events.push('jump');
  }
  away(f, dt) {
    const p = f.root.position, b = f.bones;
    if (f.state === 'leap') {
      f.v[1] -= 12 * dt; p.x += f.v[0] * dt; p.y += f.v[1] * dt; p.z += f.v[2] * dt; f.root.rotation.x = -Math.min(1, f.t / 0.9) * Math.PI * 2; pose(f, 'walk', f.t * 22);
      b[B.lArm].rotation.x = -2.6 + Math.sin(f.t * 25) * 0.5; b[B.rArm].rotation.x = -2.6 - Math.sin(f.t * 25) * 0.5; const gy = this.groundY(p.x, p.z);
      if (f.v[1] < 0 && p.y <= gy) { p.y = gy; f.root.rotation.x = 0; f.state = 'chase'; f.t = 0; }
    } else if (f.state === 'chase') {   // after the tuk-tuk, arms in the air
      const dx = this.vehicle.position.x - p.x, dz = this.vehicle.position.z - p.z, L = Math.hypot(dx, dz) || 1, v = f.t < 0.5 ? 0 : 6; p.x += dx / L * v * dt; p.z += dz / L * v * dt; p.y = this.groundY(p.x, p.z);
      f.root.rotation.set(0, Math.atan2(-dx, -dz), 0); pose(f, v ? 'walk' : 'stand', f.t * 15); b[B.lArm].rotation.x = -2.7 + Math.sin(f.t * 13) * 0.4; b[B.rArm].rotation.x = -2.7 - Math.sin(f.t * 13) * 0.4;
      if (f.t > 3.5) { f.state = 'drop'; f.t = 0; this.vehicle.add(f.root); f.root.rotation.set(0, 0, 0); }
    } else {   // from the sky onto the seat, the arms up
      const k = Math.min(1, f.t / 0.6); pose(f, 'sit', 0); b[B.lArm].rotation.x = b[B.rArm].rotation.x = -2.9; f.root.position.set(f.seat.x, f.seat.y - 0.95 * f.s + 0.03 + (1 - k * k) * 6, f.seat.z);
      if (k >= 1) { this.sit(f); this.tint(f, 0); this.react('laugh'); this.events.push('back'); }
    }
  }
  sickPose(f, dt) {
    const b = f.bones, side = f.seat.x < 0 ? -1 : 1, w = Math.min(1, (2.8 - f.sick) / 0.35, f.sick / 0.3); f.sick -= dt; const heave = Math.sin(f.t * 11) * 0.1 * w;
    b[B.spine].rotation.set(-0.25 * w, 0, -side * 0.85 * w + heave); b[B.head].rotation.set(-0.45 * w, -side * 0.9 * w, 0); const a = side > 0 ? B.rArm : B.lArm, o = side > 0 ? B.lArm : B.rArm; b[a].rotation.x = 0.9 * w; b[o].rotation.x = 0.9; b[o].rotation.z = side * 0.5 * w;
    if (w < 1 || !this.bits) { if (f.sick <= 0) { f.sick = 0; this.tint(f, 0); } return; }
    f.puffs += dt * 30; const h = this.vehicle.rotation.y, ox = Math.cos(h) * side, oz = -Math.sin(h) * side, q = this.tmpV; b[B.head].getWorldPosition(q);
    while (f.puffs >= 1) { f.puffs--; if (Math.sin(f.t * 5.5) > -0.3) this.bits.add(q.x + ox * 0.2, q.y - 0.02, q.z + oz * 0.2, { color: Math.random() < 0.3 ? 0xd7e05a : 0x7fbf35, v: [this.ride.vx * 0.75 + ox * 2.6, 0, this.ride.vz * 0.75 + oz * 2.6], spread: 0.5, up: 0.6, size: 0.13, life: 0.75 }); }
  }
  // seated: the body follows the ride and the mood (arms up, head back, shoulders shaking)
  animateSeated(f, dt, i) {
    const b = f.bones, k = 1 - Math.exp(-dt * 6);
    this.latS += (this.ride.lat - this.latS) * k; this.lonS += (this.ride.lon - this.lonS) * k;
    pose(f, 'sit', 0);
    const ph = i * 1.7, c = (v, a) => Math.max(-a, Math.min(a, v));
    b[B.spine].rotation.z = c(this.latS * 0.018, 0.3);
    b[B.spine].rotation.x = 0.06 + c(this.lonS * 0.02, 0.3);
    b[B.head].rotation.z = -b[B.spine].rotation.z * 0.6;
    b[B.head].rotation.x = -c(this.lonS * 0.012, 0.2) + Math.sin(f.t * 31 + ph) * 0.012 * Math.min(1.5, this.ride.kmh / 100);
    if (f.sick > 0) { this.sickPose(f, dt); return; }
    if (this.up > 0.02) {   // the hands up: the outer one far out past the edge of the roof, where it is seen from behind, the inner one straight up
      const w = Math.max(0, Math.min(1, this.up * 1.25 - (i % 2) * 0.2)), wave = Math.sin(f.t * 12 + ph) * 0.2; for (const [arm, fore, s] of [[B.lArm, B.lFore, -1], [B.rArm, B.rFore, 1]]) { b[arm].rotation.x += (-2.85 + wave - b[arm].rotation.x) * w; const out = s * f.seat.x > 0; b[arm].rotation.z = s * (out ? 0.75 + wave * 0.8 : 0.12) * w; b[fore].rotation.x += (0.2 - b[fore].rotation.x) * w; }
      b[B.head].rotation.x -= 0.16 * w;
    }
    const m = this.mood;
    if (m) {
      const a = Math.min(1, m.t / 0.15, (m.dur - m.t) / 0.3), w = Math.max(0, a);   // quick in, softer out
      if (m.kind === 'cheer' || m.kind === 'scream') {
        const up = m.kind === 'cheer' ? -2.9 : -2.5, wave = Math.sin(f.t * 14 + ph) * 0.25;
        b[B.lArm].rotation.x = b[B.rArm].rotation.x = (b[B.lArm].rotation.x) * (1 - w) + (up + wave) * w;
        b[B.lArm].rotation.z = -0.2 * w; b[B.rArm].rotation.z = 0.2 * w;
        b[B.lFore].rotation.x = b[B.rFore].rotation.x = 0.3 * (1 - w) + 0.15 * w;
        b[B.head].rotation.x -= 0.3 * w; b[B.spine].rotation.x += 0.08 * w;
      } else if (m.kind === 'laugh') {
        b[B.spine].rotation.x += Math.sin(f.t * 20 + ph) * 0.07 * w; b[B.head].rotation.x -= (0.25 + Math.sin(f.t * 20 + ph) * 0.05) * w;
        b[B.lArm].rotation.x = b[B.rArm].rotation.x = 0.35 + 0.5 * w;   // hands to the belly
      } else if (m.kind === 'gasp') {
        b[B.lArm].rotation.x = b[B.rArm].rotation.x = 0.35 - 1.1 * w; b[B.lFore].rotation.x = b[B.rFore].rotation.x = 0.9 + 0.9 * w;
        b[B.head].rotation.x -= 0.18 * w; b[B.spine].rotation.x += 0.12 * w;
      }
    }
  }

  // get off at the finish and walk to `goal` [x, z], then disappear
  dropOff(goal) {
    this.side = this.sideOf(goal);
    for (const f of this.figs) {
      const d = this.doorLocal(f);
      const door = this.vehicle.localToWorld(this.tmpV.set(d.x, 0, d.z)).clone();
      this.world.add(f.root);
      f.root.position.set(door.x, this.groundY(door.x, door.z), door.z);
      const dx = goal[0] - door.x, dz = goal[1] - door.z, L = Math.hypot(dx, dz) || 1;
      const walk = Math.min(8, L);
      f.path = { from: [door.x, door.z], to: [door.x + dx / L * walk + (Math.random() - 0.5), door.z + dz / L * walk + (Math.random() - 0.5)] };
      f.state = 'walkOut'; f.t = -Math.random() * 0.4;
    }
  }

  // the tuk-tuk side (-1 left, +1 right) a world point [x, z] is on
  sideOf(p) { return this.vehicle.worldToLocal(this.tmpV.set(p[0], 0, p[1])).x < 0 ? -1 : 1; }
  doorLocal(f) { return { x: (this.side || 1) * 1.05, z: f.seat.z }; }

  sit(f) {
    this.vehicle.add(f.root);
    f.root.position.set(f.seat.x, f.seat.y - 0.95 * f.s + 0.03, f.seat.z);
    f.root.rotation.set(0, 0, 0);
    f.state = 'seated';
    pose(f, 'sit', 0);
  }

  update(dt) {
    if (this.mood) { this.mood.t += dt; if (this.mood.t >= this.mood.dur) this.mood = null; }
    if (this.live && this.figs.length) this.fun(dt);
    for (const f of this.figs) {
      f.t += dt; if (f.state === 'leap' || f.state === 'chase' || f.state === 'drop') { this.away(f, dt); continue; }
      if (f.state === 'walkIn' || f.state === 'walkOut') {
        if (f.t < 0) continue;
        const [x0, z0] = f.path.from, [x1, z1] = f.path.to;
        const L = Math.hypot(x1 - x0, z1 - z0), T = Math.max(0.3, L / WALK_SPEED);
        const k = Math.min(1, f.t / T);
        const wx = x0 + (x1 - x0) * k, wz = z0 + (z1 - z0) * k;
        f.root.position.set(wx, this.groundY(wx, wz), wz);
        if (L > 0.05) f.root.rotation.set(0, Math.atan2(-(x1 - x0), -(z1 - z0)), 0);
        pose(f, 'walk', f.t * 7);
        if (k >= 1) {
          if (f.state === 'walkIn') { f.state = 'hop'; f.t = 0; this.vehicle.add(f.root); const d = this.doorLocal(f); f.root.position.set(d.x, -(this.vehicle.userData.lift || 0), d.z); }
          else { f.state = 'gone'; f.root.visible = false; }
        }
      } else if (f.state === 'seated' && this.live) {
        this.animateSeated(f, dt, this.figs.indexOf(f));
      } else if (f.state === 'hop') {
        const k = Math.min(1, f.t / HOP_TIME), d = this.doorLocal(f);
        const y = f.seat.y - 0.95 * f.s + 0.03, y0 = -(this.vehicle.userData.lift || 0);
        f.root.position.set(d.x + (f.seat.x - d.x) * k, y0 + (y - y0) * k + Math.sin(k * Math.PI) * 0.25, d.z + (f.seat.z - d.z) * k);
        f.root.rotation.set(0, (1 - k) * (this.side || 1) * Math.PI / 2, 0);
        pose(f, k < 0.5 ? 'walk' : 'sit', 0);
        if (k >= 1) this.sit(f);
      }
    }
    if (this.mesh && this.figs.every((f) => f.state === 'gone')) this.mesh.visible = false;
  }
}

// set bone rotations for a pose ('stand' | 'sit' | 'walk' with phase)
function pose(f, kind, phase) {
  const b = f.bones;
  for (let i = 1; i < NB; i++) b[i].rotation.set(0, 0, 0);
  b[B.lArm].rotation.z = -0.1; b[B.rArm].rotation.z = 0.1;
  if (kind === 'sit') {
    b[B.lThigh].rotation.x = b[B.rThigh].rotation.x = Math.PI / 2;     // thighs forward
    b[B.lShin].rotation.x = b[B.rShin].rotation.x = -Math.PI / 2 + 0.12; // shins down
    b[B.lThigh].rotation.z = -0.06; b[B.rThigh].rotation.z = 0.06;
    b[B.lArm].rotation.x = b[B.rArm].rotation.x = 0.35;                 // hands on the lap
    b[B.lFore].rotation.x = b[B.rFore].rotation.x = 0.9;
    b[B.spine].rotation.x = 0.06;                                        // leaning back a little
  } else if (kind === 'walk') {
    const a = Math.sin(phase) * 0.45;
    b[B.lThigh].rotation.x = a; b[B.rThigh].rotation.x = -a;
    b[B.lShin].rotation.x = -Math.max(0, -Math.sin(phase)) * 0.6; b[B.rShin].rotation.x = -Math.max(0, Math.sin(phase)) * 0.6;
    b[B.lArm].rotation.x = -a * 0.7; b[B.rArm].rotation.x = a * 0.7;
    b[B.lFore].rotation.x = b[B.rFore].rotation.x = 0.25;
  }
}
