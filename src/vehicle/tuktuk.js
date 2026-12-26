// The tuk-tuk: the shell (bodyShell.js), the pedal and the driver's legs merged into a single vertex-coloured mesh (1 draw call, the material of
// shine.js), the windscreen, the soft shadow, the turning handlebar, the dashboard panel (canvas texture) and a seat anchor for the camera.
// Stage 6: the body is stretched by REAR_EXT for a second passenger bench (4 passengers).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Dashboard } from '../ui/dashboard.js';
import { TukStyle } from './tukStyle.js';
import { buildShell, windscreen, finish, rbox, at, WHEEL_R, FRONT_Z } from './bodyShell.js';
import { LIMO, limoDecals, limoGlass } from './limo.js';
import { GT } from './gt.js';
import { EURO } from './euro.js';
import { fleetCar } from './fleet.js';
import { MONSTER } from './otherCars.js';
import { coarse } from './lod.js';
import { carName } from './style.js';
import { shineMaterial, glassMaterial, contactShadow } from './shine.js';

export const REAR_EXT = 0.85;   // m added behind the first passenger bench (knee room for the second row)
const BENCH_Z = [0.98, 0.98 + REAR_EXT];
// passenger seats in the tuk-tuk frame (hip point on the bench top), first row first
export const SEATS = [
  { x: -0.27, y: 0.84, z: BENCH_Z[0] + 0.08 }, { x: 0.27, y: 0.84, z: BENCH_Z[0] + 0.08 },
  { x: -0.27, y: 0.84, z: BENCH_Z[1] + 0.08 }, { x: 0.27, y: 0.84, z: BENCH_Z[1] + 0.08 },
];

const C = {
  body: 0xf2c230, bodyDark: 0xd9a51f, roof: 0x1f6b45, rim: 0xd8dde3, frame: 0x2a2a2a,
  chrome: 0xc8c8c8, tire: 0x161616, grip: 0x111111, light: 0xfff4c0,
  rubber: 0x1b1b1b, glove: 0x3a2a20, gloveCuff: 0x2a1e17,
  trousers: 0x3a4250, shoe: 0x2a1f18, sole: 0x111111,
};

function colorize(g, color) {
  const col = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}
function part(geo, color, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz);
  g.translate(x, y, z);
  return colorize(g, color);
}
// geometry placed with a transform matrix
function placed(geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.applyMatrix4(m);
  return colorize(g, color);
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r, l, s = 12) => new THREE.CylinderGeometry(r, r, l, s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Brake pedal: part of the body mesh, pressed in the vertex shader (no extra draw call).
const PEDAL_HINGE = V(0.14, 0.42, -0.56);
const PEDAL_MAX = 0.42; // rad at full brake (pad ends up flat)
// Driver's legs (stage 5b): low-poly, part of the body mesh. The right foot rests with the heel on
// the floor and the toe on the pedal pad; each vertex carries a weight aPedal (heel 0 .. pad 1) and
// turns about the pedal hinge by weight x pedal angle, so the toe follows the pad and the heel stays.
const HEEL_Z = -0.28, PAD_Z = -0.47;      // right foot: heel on the floor, sole meets the pad here
const FLOOR_Y = 0.41;                     // top of the cab floor
const SHOE_TILT = Math.atan2(0.47 - FLOOR_Y, HEEL_Z - PAD_Z); // sole rises from the heel to the pad
// tube between two points (for limbs)
function limb(a, b, r0, r1, sides = 12) {
  const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return new THREE.CylinderGeometry(r1, r0, d.length(), sides).applyMatrix4(new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1)));
}

// The body is the same for everybody: built once, shared corners joined (a phone then shades about a quarter of the vertices), and copied for each
// tuk-tuk, because the garage paints into the copy.
const bases = {}, LIFT = { monster: MONSTER.lift, sleigh: 0.1 }, ROLL = { monster: MONSTER.r, sleigh: 0.9, limo: LIMO.r };
// The models for the rows of fleet.js. A model: r (the wheels), tail (z of the back), seats, plate { y, z, w, h }, dash { y, z, tilt }, shadow [across, along, z],
// roof [half the width, height, z, z] (its shade: shine.js), parts(list, row), glass(), decals(row, uniforms of shine.js)
const SHADOW_Y = 0.095;   // m: above the asphalt of the real streets, which is drawn up to 8 cm over the ground the wheels stand on
const MODELS = { gt: GT, euro: EURO }, modelOf = (car) => { const f = fleetCar(car); return f ? MODELS[f.base] : null; }, DASH = { y: 1.134, z: -0.875, tilt: -0.45 };
function bodyGeometry(car) {
  if (bases[car]) return { ...bases[car], geo: bases[car].geo.clone() };
  const M = modelOf(car), own = [], shell = M ? { parts: own, ...M.parts(own, fleetCar(car)) } : buildShell({ slots: { body: C.body, bodyDark: C.bodyDark, roof: C.roof, rim: C.rim }, ext: REAR_EXT, benches: BENCH_Z, car }), sleigh = car === 'sleigh', trousers = sleigh ? 0xb5121f : C.trousers;
  const P = shell.parts, add = (g, c, o) => P.push(finish(g, c, o)), chrome = { shine: 1 };
  // steering column along the steering axis (the handlebar on top turns: see createHandlebar)
  if (!sleigh) add(cyl(0.025, 0.3, 12), C.chrome, { ...chrome, m: at(0, 0.884, -0.723, BAR_TILT) });
  // brake pedal under the driver's right foot: bracket (fixed) + arm and pad (hinged)
  add(box(0.06, 0.02, 0.04), C.chrome, { ...chrome, m: at(PEDAL_HINGE.x, 0.42, PEDAL_HINGE.z) });
  add(box(0.016, 0.016, 0.1), C.chrome, { ...chrome, pedal: 1, m: at(PEDAL_HINGE.x, 0.44, -0.515, -0.45) });
  add(rbox(0.085, 0.016, 0.075, 0.006, 1), C.rubber, { pedal: 1, m: at(PEDAL_HINGE.x, 0.462, -0.47, -0.45) });
  // driver's legs: thighs from the seat, shins down to the ankles; left foot flat on the floor
  for (const s of [1, -1]) {
    const hip = V(s * 0.12, 0.79, -0.02), knee = V(s * 0.15, 0.8, -0.4), ankle = V(s * 0.145, 0.5, HEEL_Z - 0.02);
    add(limb(hip, knee, 0.088, 0.066), trousers); add(new THREE.SphereGeometry(0.066, 12, 8), trousers, { m: at(knee.x, knee.y, knee.z) }); add(limb(knee, ankle, 0.064, 0.052), trousers);
  }
  // shoes: the left one flat; the right one from the heel on the floor up to the pad, weighted heel 0 -> pad 1 (the toe rides with the pad)
  const toe = (x, y, z) => THREE.MathUtils.clamp((HEEL_Z - z) / (HEEL_Z - PAD_Z), 0, 1), up = V(0, Math.cos(SHOE_TILT), Math.sin(SHOE_TILT)), mid = V(0.145, FLOOR_Y + Math.tan(SHOE_TILT) * 0.135, HEEL_Z - 0.135);
  add(rbox(0.095, 0.075, 0.265, 0.034), C.shoe, { shine: 0.15, m: at(-0.145, FLOOR_Y + 0.05, HEEL_Z - 0.135) }); add(rbox(0.1, 0.024, 0.275, 0.01, 1), C.sole, { m: at(-0.145, FLOOR_Y + 0.012, HEEL_Z - 0.135) });
  add(rbox(0.095, 0.075, 0.265, 0.034), C.shoe, { shine: 0.15, pedal: toe, m: at(mid.x, mid.y + up.y * 0.05, mid.z + up.z * 0.05, SHOE_TILT) }); add(rbox(0.1, 0.024, 0.275, 0.01, 1), C.sole, { pedal: toe, m: at(mid.x, mid.y + up.y * 0.012, mid.z + up.z * 0.012, SHOE_TILT) });
  bases[car] = { geo: mergeVertices(mergeGeometries(P), 1e-4), hubFront: shell.hubFront, hubRear: shell.hubRear, rear: shell.rear };
  return { ...bases[car], geo: bases[car].geo.clone() };
}

// rival: a tuk-tuk of another racer (src/game/rivals.js): no dashboard panel
export function createTukTuk({ version = '', rival = false } = {}) {
  const shell = bodyGeometry('tuk'); let geo = shell.geo, car = 'tuk';
  const shine = shineMaterial({ hubFront: shell.hubFront, hubRear: shell.hubRear, pedalHinge: PEDAL_HINGE, front: FRONT_Z, rear: shell.rear });
  const body = new THREE.Mesh(geo, shine.material);
  body.name = 'tuktuk body';

  const group = new THREE.Group();
  group.name = 'tuktuk';
  const glass = new THREE.Mesh(windscreen(), glassMaterial()); glass.name = 'tuktuk glass'; glass.renderOrder = 4;
  const shadow = contactShadow(2.05, 4.5); shadow.position.set(0, SHADOW_Y, 0.55);
  group.add(body, glass, shadow);

  const handlebar = createHandlebar();
  group.add(handlebar.pivot);

  const dashboard = rival ? null : new Dashboard(version);
  if (dashboard) {
    dashboard.mesh.position.set(0, DASH.y, DASH.z); dashboard.mesh.rotation.x = DASH.tilt;
    group.add(dashboard.mesh);
  }

  // Seat anchor: origin at the driver's seat on the cab floor. Desktop camera sits at eye height;
  // in VR the XR camera is placed under this anchor with local-floor reference space.
  const seat = new THREE.Group();
  seat.name = 'seat';
  seat.position.set(0, 0.0, -0.05);
  group.add(seat);

  // brake: 0..1 -> pedal pressed
  const setPedal = (brake) => { const b = Math.min(1, Math.max(0, brake)); shine.u.uPedal.value = PEDAL_MAX * b; shine.u.uBrake.value = b; };
  // the wheels: metres rolled since the last frame (backwards < 0), the front one follows the handlebar; or the gallop of the reindeer. dt: s
  const roll = (dist, dt = 1 / 60) => {
    const u = shine.u, sl = car === 'sleigh', turn = dist / wheel; u.uSpin.value = (u.uSpin.value - (sl ? Math.max(-0.35, Math.min(0.35, turn)) : turn)) % (Math.PI * 2); u.uPulse.value.multiplyScalar(Math.exp(-dt * 7));
    if (sl) { u.uGait.value += (Math.min(0.75, Math.abs(dist) / Math.max(dt, 1e-3) * 0.08) - u.uGait.value) * (1 - Math.exp(-dt * 5)); api.lift = LIFT.sleigh + Math.sin(u.uSpin.value) * 0.05 * u.uGait.value; }
    shine.u.uSteer.value = THREE.MathUtils.clamp(handlebar.steer.rotation.y, -0.5, 0.5);
  };

  // the garage (src/vehicle/style.js): paint, livery, neon, the thing on the roof, rims, the name plate
  const look = new TukStyle(group, geo, REAR_EXT, shine);

  // another vehicle on the same seats: a new body; what stands on the group (driver, passengers, camera) goes up with `lift` (main.js, rivals.js)
  // a rival far away: the coarse body, no handlebar (rivals.js)
  let decals = null, far = null, isFar = false, wheel = WHEEL_R, model = null;
  const setFar = (on) => {
    if (on === isFar) return; isFar = on; if (on && !far) { const b = bases[car]; far = (b.far || (b.far = coarse(b.geo))).clone(); look.copyPaint(far); }
    body.geometry = on ? far : geo; handlebar.pivot.visible = !on;
  };
  const dispose = () => { geo.dispose(); if (far) far.dispose(); };
  const setCar = (next) => {
    if (next === car) return; car = next; model = modelOf(car); wheel = model ? model.r : ROLL[car] || WHEEL_R; const lift = LIFT[car] || 0, S = model ? model.shadow : [car === 'monster' ? 1.35 : 1, car === 'sleigh' ? 1.3 : 1, car === 'sleigh' ? -0.2 : 0.55], D = (model && model.dash) || DASH; const s = bodyGeometry(car); dispose(); far = null; isFar = false; handlebar.pivot.visible = true; geo = body.geometry = s.geo; look.setBody(geo, car, lift, model);
    shine.u.uHubF.value = s.hubFront; shine.u.uHubR.value = s.hubRear; shine.u.uSpin.value = shine.u.uGait.value = 0; shine.u.uRoof.value.fromArray((model && model.roof) || [0, 0, 0, 0]);
    if (decals) { decals.removeFromParent(); decals.geometry.dispose(); decals.material.dispose(); decals = null; }
    if (car === 'limo') group.add(decals = limoDecals()); else if (model) group.add(decals = model.decals(fleetCar(car), shine.u));
    glass.geometry.dispose(); glass.geometry = car === 'limo' ? limoGlass() : model ? model.glass() : windscreen(); glass.visible = car !== 'sleigh'; handlebar.show(car !== 'sleigh'); shadow.position.set(0, SHADOW_Y - lift, S[2]); shadow.scale.set(S[0], 1, S[1]);
    if (dashboard) { dashboard.mesh.position.set(0, D.y, D.z); dashboard.mesh.rotation.x = D.tilt; }
    api.lift = lift; api.car = car; group.userData.lift = lift;
  };
  const api = { group, dashboard, seat, handlebar, setPedal, roll, setFar, dispose, lift: 0, car, pulse: (color, k = 1) => shine.u.uPulse.value.set(color).multiplyScalar(k), get seats() { return model ? model.seats : SEATS; }, setStyle: (style, name, locked = false) => { setCar(carName(style)); look.set(style, name, locked); if (far) look.copyPaint(far); }, get triangles() { return body.geometry.index.count / 3; } };
  return api;
}

// ---------- handlebar ----------
// Steering axis: through the top of the column, leaning back towards the rider.
export const BAR_PIVOT = V(0, 1.02, -0.66);
export const BAR_TILT = 25 * Math.PI / 180;
export const BAR_LOCK = 35 * Math.PI / 180;  // max turn either way
// V-shaped moped/Ape-style bar (tuk-tuk frame, right half; the left half is mirrored): risers go out
// and slightly up from the clamp, bend and sweep back towards the driver, grips at the ends.
const BAR_BEND1 = V(0.15, 1.05, -0.63);
const BAR_BEND2 = V(0.235, 1.085, -0.545);
const GRIP_DIR = V(0.77, 0.08, 0.64).normalize(); // outward and back towards the driver
const GRIP_LEN = 0.13;
// Grip centre where the driver's right hand rests: ~0.42 m ahead of the seat anchor, ~0.6 m apart.
export const GRIP_RIGHT = BAR_BEND2.clone().addScaledVector(GRIP_DIR, 0.02 + GRIP_LEN / 2);

// tuk-tuk frame -> handlebar (steer group) frame
const TO_BAR = new THREE.Matrix4().makeRotationX(-BAR_TILT).multiply(new THREE.Matrix4().makeTranslation(-BAR_PIVOT.x, -BAR_PIVOT.y, -BAR_PIVOT.z));
const mirror = (v) => V(-v.x, v.y, v.z);

// Grip frame in the tuk-tuk frame. X: along the grip, outward for the right grip and inward for the
// left one (so both frames are right-handed); Z: towards the driver; Y: up. Twisting the throttle
// = rotation about +X, top of the grip rolling towards the driver.
function gripBasis(side) {
  const x = side > 0 ? GRIP_DIR.clone() : V(GRIP_DIR.x, -GRIP_DIR.y, -GRIP_DIR.z); // left: inward = -mirror
  const z = V(0, 0, 1).addScaledVector(x, -x.z).normalize();
  const y = new THREE.Vector3().crossVectors(z, x).normalize();
  return new THREE.Matrix4().makeBasis(x, y, z);
}
// transform of a grip frame (centre + basis) in the steer group
function gripMatrix(side) {
  const c = side > 0 ? GRIP_RIGHT : mirror(GRIP_RIGHT);
  return TO_BAR.clone().multiply(new THREE.Matrix4().makeTranslation(c.x, c.y, c.z)).multiply(gripBasis(side));
}
// tube between two tuk-tuk-frame points, in the steer group
function tube(a, b, r, color) {
  const d = new THREE.Vector3().subVectors(b, a);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  const m = TO_BAR.clone().multiply(new THREE.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1)));
  return placed(cyl(r, d.length(), 8), color, m);
}

// Handlebar assembly. pivot: at the clamp, local Y = steering axis. steer: turns about it
// (rotation.y > 0 = left turn). rightGrip: twists about its own X = grip axis (rotation.x > 0 =
// throttle). Gloves show while the player holds the grips.
function createHandlebar() {
  const pivot = new THREE.Group();
  pivot.name = 'handlebar pivot';
  pivot.position.copy(BAR_PIVOT);
  pivot.rotation.x = BAR_TILT;
  const steer = new THREE.Group();
  pivot.add(steer);
  const mat = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x666666, shininess: 50 });

  const P = [part(cyl(0.032, 0.06, 8), C.chrome, 0, -0.01, 0)]; // clamp on the column
  for (const side of [1, -1]) {
    const f = side > 0 ? (v) => v : mirror;
    const b1 = f(BAR_BEND1), b2 = f(BAR_BEND2);
    const gripDir = side > 0 ? GRIP_DIR : mirror(GRIP_DIR);
    P.push(tube(BAR_PIVOT, b1, 0.017, C.chrome));
    P.push(tube(b1, b2, 0.017, C.chrome));
    P.push(tube(b2, b2.clone().addScaledVector(gripDir, 0.03), 0.017, C.chrome));
    for (const j of [b1, b2]) P.push(placed(new THREE.SphereGeometry(0.019, 8, 6), C.chrome, TO_BAR.clone().multiply(new THREE.Matrix4().makeTranslation(j.x, j.y, j.z))));
    // brake lever in front of the grip
    P.push(placed(box(0.11, 0.01, 0.022), C.frame, gripMatrix(side).multiply(new THREE.Matrix4().makeTranslation(0, 0.012, -0.052))));
  }
  // left grip is fixed; the right one twists
  P.push(placed(cyl(0.028, GRIP_LEN, 8).rotateZ(Math.PI / 2), C.grip, gripMatrix(-1)));
  const bar = new THREE.Mesh(mergeGeometries(P), mat);
  bar.name = 'handlebar';
  steer.add(bar);

  const rightGripBase = new THREE.Object3D();
  gripMatrix(1).decompose(rightGripBase.position, rightGripBase.quaternion, rightGripBase.scale);
  steer.add(rightGripBase);
  const rightGrip = new THREE.Mesh(mergeGeometries([
    part(cyl(0.028, GRIP_LEN, 8), C.grip, 0, 0, 0, 0, 0, Math.PI / 2),
    part(box(GRIP_LEN - 0.01, 0.008, 0.012), C.light, 0, 0.028, 0),  // index line, shows the twist
    part(cyl(0.03, 0.015, 8), C.chrome, GRIP_LEN / 2 + 0.006, 0, 0, 0, 0, Math.PI / 2), // bar end
  ]), mat);
  rightGrip.name = 'throttle grip';
  rightGripBase.add(rightGrip);

  // simple fists around the grips (grip frame: X along the grip, Y up, Z towards the driver)
  const glove = (inner) => mergeGeometries([
    part(rbox(0.105, 0.085, 0.092, 0.03), C.glove, 0, 0.005, 0.004),
    part(rbox(0.032, 0.03, 0.062, 0.013), C.glove, inner * 0.055, 0.032, -0.008), // thumb on the inner side
    part(rbox(0.08, 0.07, 0.09, 0.025), C.gloveCuff, 0, -0.035, 0.075),     // wrist, towards the driver
  ]);
  const leftGripFrame = new THREE.Object3D();
  gripMatrix(-1).decompose(leftGripFrame.position, leftGripFrame.quaternion, leftGripFrame.scale);
  steer.add(leftGripFrame);
  const leftGlove = new THREE.Mesh(glove(1), mat);   // left frame X points inward
  leftGlove.visible = false;
  leftGripFrame.add(leftGlove);
  const rightGlove = new THREE.Mesh(glove(-1), mat); // right frame X points outward
  rightGlove.visible = false;
  rightGrip.add(rightGlove);
  // no bar in the sleigh: the fists hold the reins
  const grip = rightGrip.geometry, none = new THREE.BufferGeometry(); none.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  const show = (on) => { bar.visible = on; rightGrip.geometry = on ? grip : none; };
  return { show, pivot, steer, rightGripBase, rightGrip, leftGlove, rightGlove };
}
