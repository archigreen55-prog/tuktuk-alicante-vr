// The other vehicles of the garage (0.27.1), built from the parts of bodyShell.js: what the monster has instead of the small wheels, and Santa's sleigh
// with two reindeer. The frame is the cab's: the seats, the hands and the pedal are where they are in the tuk-tuk; `lift` = how high the cab stands.
import * as THREE from 'three';
import { finish, at, rbox, pipe, skin, cyl, SLOT, PART } from './bodyShell.js';

const HP = Math.PI / 2, CHROME = 0xe4e8ec, DARK = 0x1d1e20, GOLD = 0xe2ab35, smooth = THREE.MathUtils.smoothstep;
export const MONSTER = { lift: 0.8, r: 0.58, x: 0.86, front: -1.02, rear: 1.5 };

export function monsterParts(P, { slots, REAR }) {
  const add = (g, c, o) => P.push(finish(g, c, o)), chrome = { shine: 1 }, bar = { shine: 0.35 }, M = MONSTER, y = M.r - M.lift;
  // frame, axles, differentials, springs, shock absorbers
  for (const s of [-1, 1]) add(rbox(0.09, 0.13, 3.1, 0.02), DARK, { ...bar, m: at(s * 0.36, 0.17, 0.45) });
  for (const z of [M.front, M.rear]) {
    add(cyl(0.05, 0.05, M.x * 2, 12), 0x3a3d42, { ...bar, m: at(0, y, z, 0, 0, HP) }); add(new THREE.SphereGeometry(0.14, 14, 10), slots.bodyDark, { shine: 0.5, slot: SLOT.lower, m: at(0, y, z) });
    for (const s of [-1, 1]) {
      const turns = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 10; turns.push([s * 0.47 + Math.cos(a) * 0.065, y + 0.05 + 0.34 * i / 40, z + Math.sin(a) * 0.065]); }
      add(pipe(turns, 0.014, 90, 5), 0xd62828, { shine: 0.5 }); add(cyl(0.022, 0.022, 0.42, 8), CHROME, { ...chrome, m: at(s * 0.47, y + 0.2, z) });
      add(pipe([[s * 0.3, 0.2, z + (z < 0 ? 0.75 : -0.75)], [s * 0.42, y, z]], 0.025, 2, 6), slots.bodyDark, { shine: 0.5, slot: SLOT.lower });
    }
  }
  // wheels: deep rims, a tread of blocks
  for (const [z, part] of [[M.front, PART.front], [M.rear, PART.rear]]) for (const s of [-1, 1]) {
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part, m: at(s * M.x, y, z, 0, 0, -s * HP) })), R = M.r, W = 0.19;   // +y of the wheel points outwards
    put(new THREE.LatheGeometry([[0.3, -W + 0.02], [0.4, -W], [0.5, -W + 0.015], [R - 0.045, -W * 0.62], [R - 0.035, 0], [R - 0.045, W * 0.62], [0.5, W - 0.015], [0.4, W], [0.3, W - 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 30), 0x17181a, { shine: 0.04 });
    for (let i = 0; i < 20; i++) for (const k of [-1, 1]) { const a = (i + (k > 0 ? 0.5 : 0)) / 20 * Math.PI * 2; put(rbox(0.05, W * 0.92, 0.085, 0.01).rotateX(k * 0.35).translate(R - 0.026, k * W * 0.48, 0).rotateY(a), 0x101113, {}); }
    put(new THREE.LatheGeometry([[0.06, W * 0.55], [0.2, W * 0.2], [0.27, W * 0.55], [0.315, W * 0.98], [0.3, W - 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 28), slots.rim, { shine: 0.92, slot: SLOT.rim });
    put(new THREE.CircleGeometry(0.3, 24).rotateX(HP).translate(0, -W + 0.03, 0), DARK, {});
    put(cyl(0.075, 0.055, 0.08, 14).translate(0, W * 0.62, 0), CHROME, chrome); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; put(cyl(0.014, 0.014, 0.03, 6).translate(Math.cos(a) * 0.235, W * 0.42, Math.sin(a) * 0.235), CHROME, chrome); }
  }
  // the face: a bull bar and teeth; lamps on the roof, exhaust stacks behind the driver
  for (const s of [-1, 1]) add(pipe([[s * 0.2, 0.36, -1.2], [s * 0.21, 0.52, -1.43], [s * 0.2, 0.98, -1.4], [s * 0.18, 1.06, -1.22]], 0.026, 14, 8), CHROME, chrome);
  add(pipe([[-0.4, 0.62, -1.34], [0, 0.62, -1.45], [0.4, 0.62, -1.34]], 0.022, 12, 8), CHROME, chrome);
  for (let i = -4; i <= 4; i++) { const a = i * 0.24; add(new THREE.ConeGeometry(0.045, 0.13, 6), 0xf7f3e6, { shine: 0.25, m: at(Math.sin(a) * 0.62, 0.53, -0.72 - Math.cos(a) * 0.53, Math.PI, 0, 0) }); }
  add(rbox(1.1, 0.05, 0.06, 0.015), DARK, { ...bar, m: at(0, 2.02, -0.98) });
  for (let i = 0; i < 5; i++) { const x = -0.44 + i * 0.22; add(cyl(0.085, 0.07, 0.09, 16), DARK, { ...bar, m: at(x, 2.12, -0.98, HP) }); add(new THREE.SphereGeometry(0.075, 14, 5, 0, Math.PI * 2, 0, HP).scale(1, 0.35, 1), 0xfff1cf, { shine: 0.4, glow: 1, m: at(x, 2.12, -1.025, -HP) }); }
  for (const s of [-1, 1]) { add(pipe([[s * 0.72, 0.5, 0.75], [s * 0.76, 0.6, 0.75], [s * 0.77, 1.2, 0.75], [s * 0.77, 2.05, 0.75], [s * 0.77, 2.2, 0.83]], 0.045, 18, 9), CHROME, chrome); add(cyl(0.036, 0.036, 0.02, 10), 0x050505, { m: at(s * 0.77, 2.212, 0.838, 0.5) }); }
  return { hubFront: new THREE.Vector3(M.x, y, M.front), hubRear: new THREE.Vector3(M.x, y, M.rear), rear: REAR };
}

// ---------- the sleigh ----------
const HIP_Y = 0.88, DEER_F = -2.62, DEER_H = -1.92;
export function sleighParts(P, { slots, REAR, gift }) {
  const add = (g, c, o) => P.push(finish(g, c, o)), paint = { shine: 0.5, slot: SLOT.body }, gold = { shine: 0.9 }, both = (rows, c, o) => { add(skin(rows, true), c, o); add(skin(rows, false), c, o); };
  // the front: one plate that curls over
  const curl = [[-0.5, 0.36], [-0.78, 0.4], [-0.97, 0.52], [-1.06, 0.7], [-1.05, 0.88], [-0.95, 1.01], [-0.82, 1.03], [-0.77, 0.96]];
  both(curl.map(([z, y]) => Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [u * 0.64, y, z - 0.05 * (1 - u * u)]; })), slots.body, paint);
  add(pipe([[-0.64, 0.965, -0.77], [0, 0.965, -0.82], [0.64, 0.965, -0.77]], 0.024, 12, 8), GOLD, gold);
  // the sides: low where one gets in, a high swept back
  const top = (z) => 0.64 + 0.36 * smooth(-z, 0.2, 0.85) + 0.5 * smooth(z, REAR - 1.15, REAR), zs = Array.from({ length: 25 }, (_, i) => -1.0 + (REAR + 1.0) * i / 24);
  for (const s of [-1, 1]) {
    const rows = zs.map((z) => { const t = top(z), b = 0.36 + 0.3 * smooth(-z, 0.7, 1.0); return [0, 0.3, 0.7, 1].map((k) => [s * (0.63 + 0.05 * Math.sin(k * Math.PI)), b + (t - b) * k, z]); });
    both(rows, slots.body, paint); add(pipe(rows.map((r) => [r[3][0], r[3][1] + 0.008, r[3][2]]), 0.024, 50, 7), GOLD, gold);
    for (const [z, y, r] of [[0.35, 0.51, 0.075], [0.62, 0.51, 0.055], [1.55, 0.62, 0.1], [1.85, 0.72, 0.075]]) add(new THREE.TorusGeometry(r, 0.012, 6, 20, 5), GOLD, { ...gold, m: at(s * 0.69, y, z, 0, s * HP) });
    // lights along the edge, a lantern in front
    const BULB = [0xff4040, 0xffd23c, 0x44e05a, 0x4aa8ff]; for (let i = 0; i < 12; i++) { const z = -0.7 + i * 0.26; add(new THREE.SphereGeometry(0.026, 7, 5), BULB[i % 4], { glow: 1, m: at(s * 0.7, top(z) - 0.07, z) }); }
    add(cyl(0.045, 0.045, 0.1, 10), 0xffd98a, { glow: 1, m: at(s * 0.56, 1.13, -0.93) }); for (const y of [1.075, 1.19]) add(cyl(0.056, 0.05, 0.02, 10), GOLD, { ...gold, m: at(s * 0.56, y, -0.93) });
    // the runner and its struts
    add(pipe([[s * 0.56, 0.12, REAR + 0.12], [s * 0.56, 0.05, REAR - 0.15], [s * 0.56, 0.045, 0.8], [s * 0.56, 0.05, -0.9], [s * 0.56, 0.14, -1.25], [s * 0.56, 0.38, -1.42], [s * 0.56, 0.6, -1.32], [s * 0.56, 0.6, -1.19]], 0.03, 60, 8), GOLD, gold);
    for (const z of [-0.6, 0.35, 1.3, REAR - 0.25]) add(cyl(0.018, 0.018, 0.32, 7), GOLD, { ...gold, m: at(s * 0.56, 0.2, z) });
  }
  both([0.36, 0.7, 1.0, top(REAR)].map((y) => [[-0.63, y, REAR], [-0.3, y, REAR + 0.012], [0.3, y, REAR + 0.012], [0.63, y, REAR]]), slots.body, paint); add(pipe([[-0.63, 1.145, REAR], [0, 1.2, REAR], [0.63, 1.145, REAR]], 0.026, 12, 8), GOLD, gold);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.05, 14, 6, 0, Math.PI * 2, 0, HP).scale(1, 0.5, 1), 0xc4120e, { shine: 0.5, glow: 2, m: at(s * 0.45, 0.62, REAR + 0.014, HP) });
  // presents on the free bench: the sack and boxes with ribbons
  add(new THREE.SphereGeometry(0.29, 16, 12).scale(1, 1.15, 0.8), 0x8a5a34, { m: at(-0.24, 0.98, gift) }); add(cyl(0.11, 0.17, 0.14, 12), 0x8a5a34, { m: at(-0.24, 1.33, gift) }); add(new THREE.TorusGeometry(0.115, 0.018, 6, 16), GOLD, { ...gold, m: at(-0.24, 1.28, gift, HP) });
  for (const [x, y, z, w, h, c, r] of [[0.3, 0.86, gift, 0.32, 0.26, 0x1f6b45, 0xffd166], [0.26, 1.08, gift + 0.02, 0.22, 0.18, 0xd62828, 0xf4f1ea], [0.42, 1.05, gift - 0.08, 0.12, 0.13, 0x2f7fd6, 0xffd166]]) { add(rbox(w, h, w, 0.012), c, { shine: 0.25, m: at(x, y, z) }); add(rbox(w + 0.008, h + 0.008, 0.04, 0.004), r, { m: at(x, y, z) }); add(rbox(0.04, h + 0.008, w + 0.008, 0.004), r, { m: at(x, y, z) }); for (const k of [-1, 1]) add(new THREE.TorusGeometry(0.03, 0.01, 5, 10), r, { m: at(x + k * 0.025, y + h / 2 + 0.028, z, 0, 0.4 * k) }); }
  // two reindeer; the right one is Rudolph
  for (const s of [-1, 1]) deer(add, s * 0.4, s > 0);
  add(pipe([[0, 0.5, -1.05], [0, 0.72, -1.5], [0, 0.86, -2.4]], 0.028, 10, 7), 0x6b3a22, { shine: 0.1 }); add(rbox(0.86, 0.05, 0.05, 0.015), 0x6b3a22, { shine: 0.1, m: at(0, 0.88, -2.36) });
  for (const s of [-1, 1]) add(pipe([[s * 0.27, 1.12, -0.5], [s * 0.34, 1.13, -1.3], [s * 0.5, 1.2, -2.2], [s * 0.48, 1.45, -2.98]], 0.008, 16, 5), 0x5a2a18, {});
  return { hubFront: new THREE.Vector3(0, HIP_Y, DEER_F), hubRear: new THREE.Vector3(0, HIP_Y, DEER_H), rear: REAR };
}
function deer(add, x, red) {
  const FUR = 0x8a5a36, DEEP = 0x5e3a22, PALE = 0xe9dcc4, ball = (rx, ry, rz) => new THREE.SphereGeometry(1, 16, 12).scale(rx, ry, rz), HORN = 0xcbb287;
  add(ball(0.19, 0.21, 0.46), FUR, { m: at(x, 1.03, -2.26) }); add(ball(0.175, 0.23, 0.22), FUR, { m: at(x, 1.05, -2.56, -0.3) }); add(ball(0.12, 0.13, 0.3), PALE, { m: at(x, 0.93, -2.26) }); add(ball(0.05, 0.08, 0.05), PALE, { m: at(x, 1.16, -1.8, -0.5) });
  add(new THREE.CylinderGeometry(0.085, 0.14, 0.46, 12), FUR, { m: at(x, 1.33, -2.74, -0.5) });
  add(ball(0.095, 0.105, 0.14), FUR, { m: at(x, 1.57, -2.9, 0.25) }); add(ball(0.06, 0.06, 0.12), PALE, { m: at(x, 1.52, -3.03, 0.25) });
  add(ball(0.034, 0.03, 0.03), red ? 0xff2418 : 0x1b1512, { shine: 0.3, glow: red ? 1 : 0, m: at(x, 1.515, -3.15) });
  for (const k of [-1, 1]) {
    add(ball(0.017, 0.02, 0.017), 0x120c08, { shine: 0.4, m: at(x + k * 0.078, 1.6, -2.97) }); add(ball(0.075, 0.03, 0.02), FUR, { m: at(x + k * 0.13, 1.64, -2.84, 0, k * 0.3, k * 0.35) });
    add(pipe([[x + k * 0.05, 1.65, -2.86], [x + k * 0.12, 1.8, -2.8], [x + k * 0.22, 1.94, -2.78], [x + k * 0.2, 2.1, -2.86]], 0.014, 14, 6), HORN, {});
    for (const [a, b] of [[[0.12, 1.8, -2.8], [0.1, 1.9, -2.93]], [[0.18, 1.88, -2.78], [0.3, 1.99, -2.72]], [[0.22, 1.97, -2.79], [0.13, 2.08, -2.72]]]) add(pipe([[x + k * a[0], a[1], a[2]], [x + k * b[0], b[1], b[2]]], 0.01, 2, 5), HORN, {});
    // the legs swing about the hip (shine.js: parts 4 and 5)
    for (const [z, part, bend] of [[DEER_F, PART.legF, 0.06], [DEER_H, PART.legH, -0.06]]) { const X = x + k * 0.1, o = { part }; add(pipe([[X, HIP_Y + 0.06, z], [X, 0.62, z + bend * 0.6], [X, 0.42, z + bend], [X, 0.16, z]], 0.034, 10, 7), FUR, o); add(ball(0.075, 0.15, 0.09), FUR, { part, m: at(X, HIP_Y - 0.02, z) }); add(new THREE.CylinderGeometry(0.032, 0.045, 0.09, 9), DEEP, { part, m: at(X, 0.11, z) }); }
  }
  // the harness with bells
  add(new THREE.TorusGeometry(0.135, 0.024, 7, 20), 0xc1121f, { shine: 0.2, m: at(x, 1.24, -2.68, 1.05) }); for (let i = -2; i <= 2; i++) add(new THREE.SphereGeometry(0.024, 8, 6), GOLD, { shine: 0.9, m: at(x + Math.sin(i * 0.5) * 0.15, 1.2 - Math.cos(i * 0.5) * 0.04, -2.72 - Math.cos(i * 0.5) * 0.1) });
  add(new THREE.TorusGeometry(0.205, 0.018, 6, 22), 0xc1121f, { shine: 0.2, m: at(x, 1.03, -2.32) });
}
