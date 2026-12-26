// The open electric tour tuk-tuk with two benches behind the driver (the maker's badge says EUROTUKTUK), measured and drawn after photos of two real
// ones: a short white cowl with a black grille and two clear lamps, a beak over the black front wheel, a raked windscreen in white pillars, two white hard
// roofs, a tub like a small pick-up bed with pressed sides, U-rails at the two entries on the right, black seats, a yellow board across the back.
// The sizes come from four photos (the cameras and the vehicle fitted together). The cab keeps the frame of tuktuk.js (the driver's hip, the bar, the pedal).
import * as THREE from 'three';
import { finish, at, rbox, pipe, skin, cyl, PART, SLOT } from './bodyShell.js';
import { BOARD, INK, PATHS } from './vamosArt.js';

const HP = Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d), lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const BLACK = 0x17181a, MATT = 0x101113, DARK = 0x0d0e10, HIDE = 0x191a1d, LINING = 0xd5d9da, CHROME = 0xd4d9de, STEEL = 0xaeb3b8, RED = 0xc4211f, SIDES = [-1, 1];
const R = 0.254, ZF = -0.84, ZR = 1.37, TW = 0.62, HW = 0.70, ZB = 0.50, T = 1.97;   // wheels; the tub from its front wall to the tailgate
// what tuktuk.js and tukStyle.js ask of a model
export const EURO = {
  r: R, front: ZF, rear: ZR, tail: T, half: HW, seats: [0.95, 1.66].flatMap((z) => SIDES.map((s) => ({ x: s * 0.3, y: 0.97, z, top: 1.83 }))),
  plate: { y: 0.785, z: 0.022, w: 0.34, h: 0.105 }, dash: { y: 1.03, z: -0.665, tilt: -0.45 }, shadow: [1.25, 0.8, 0.5], roof: [0.73, 1.86, -0.56, 2.1], parts: euroParts, glass: euroGlass, decals: euroDecals,
};

// ---------- the front: one surface over the angle a (0 = the middle, ±90° = the front edge of the door) and the height y ----------
const curve = (Y, v) => { const q = new THREE.CubicInterpolant(Y, v, 1, [0]); return (y) => q.evaluate(clamp(y, Y[0], Y[Y.length - 1]))[0]; };
const FY = [0.33, 0.40, 0.47, 0.56, 0.68, 0.80, 0.90, 0.95, 1.0];
const MIDDLE = curve(FY, [-0.64, -0.72, -0.79, -0.845, -0.872, -0.885, -0.875, -0.855, -0.80]);
const DOOR = curve(FY, [-0.58, -0.60, -0.62, -0.655, -0.70, -0.735, -0.748, -0.75, -0.73]);   // where the cowl meets the door panel
const WIDE = curve(FY, [0.50, 0.57, 0.62, 0.652, 0.664, 0.665, 0.665, 0.66, 0.645]);
const E = 3.1;
function skinAt(a, y) { const w = WIDE(y), zd = DOOR(y); return [Math.sign(a) * w * Math.abs(Math.sin(a)) ** (2 / E), y, zd - (zd - MIDDLE(y)) * Math.max(0, Math.cos(a)) ** (2 / E)]; }
function normalAt(a, y) { const d = (p, q) => V(p[0] - q[0], p[1] - q[1], p[2] - q[2]), u = d(skinAt(a, y + 0.006), skinAt(a, y - 0.006)), v = d(skinAt(Math.min(HP, a + 0.03), y), skinAt(Math.max(-HP, a - 0.03), y)); return u.cross(v).normalize(); }
const angle = (x, y) => Math.sign(x) * Math.asin(Math.min(1, (Math.abs(x) / WIDE(y)) ** (E / 2)));
// the point of the front at (x across, y up), `out` m proud of it
function face(x, y, out = 0) { const a = angle(x, y), p = skinAt(a, y); if (!out) return p; const n = normalAt(a, y); return [p[0] + n.x * out, p[1] + n.y * out, p[2] + n.z * out]; }
const patch = (xs, ys, out) => skin(ys.map((y) => xs.map((x) => face(x, typeof y === 'function' ? y(x) : y, out))), false);
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));

// the white pillar of the windscreen: [x, y, z] of the right one, from the door to the roof
const PILLAR = [[0.632, 0.93, -0.735], [0.624, 1.10, -0.725], [0.606, 1.32, -0.655], [0.588, 1.52, -0.54], [0.575, 1.66, -0.43], [0.563, 1.75, -0.33]];
const pillarAt = curve(PILLAR.map((p) => p[1]), PILLAR.map((p) => p[2]));

// a tyre (its tread is drawn by the shader)
const lathe = (p, n) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
const tyre = (put, R0, w, r) => put(lathe([[r, -w * 0.75], [r + 0.02, -w], [R0 - 0.045, -w], [R0 - 0.012, -w * 0.86], [R0, -w * 0.55], [R0, w * 0.55], [R0 - 0.012, w * 0.86], [R0 - 0.045, w], [r + 0.02, w], [r, w * 0.75]], 28), 0x202124, { shine: 0.04, slot: SLOT.tread });
// a flat plate with round corners, lying in x-z (a roof): half width, from z0 to z1, corner radius, its height over (u across -1..1, t along 0..1)
function slabRoof(half, z0, z1, r, yAt, under = false) {
  const zs = [0, 0.015, 0.04, 0.08, 0.16, 0.3, 0.5, 0.7, 0.84, 0.92, 0.96, 0.985, 1].map((t) => lerp(z0, z1, t)), us = [-1, -0.985, -0.95, -0.88, -0.7, -0.45, -0.2, 0, 0.2, 0.45, 0.7, 0.88, 0.95, 0.985, 1];
  const row = (z) => { const d = Math.min(z - z0, z1 - z), h = half - (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0); return us.map((u) => [u * h, yAt(u, (z - z0) / (z1 - z0)), z]); };
  return skin(zs.map(row), under);
}

function euroParts(P, F) {
  const add = (g, c, o) => P.push(finish(g, c, o)), WHITE = F.body, paint = { shine: 0.45 }, chrome = { shine: 1 }, matt = { shine: 0.06 }, plastic = { shine: 0.16 }, hide = { shine: 0.12 };
  const box = (w, h, d, c, o, x, y, z, rx = 0, ry = 0, rz = 0) => add(slab(w, h, d), c, { ...o, m: at(x, y, z, rx, ry, rz) });
  const round = (w, h, d, r, c, o, x, y, z, rx = 0, ry = 0, rz = 0) => add(rbox(w, h, d, r, 2), c, { ...o, m: at(x, y, z, rx, ry, rz) });
  const tube = (pts, r, c, o, s = 6) => add(pipe(pts, r, pts.length > 2 ? pts.length * 6 : 1, s), c, o);

  // ---------- the cowl ----------
  {
    const A = [-HP, -1.4, -1.24, -1.08, -0.92, -0.76, -0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6, 0.76, 0.92, 1.08, 1.24, 1.4, HP];
    const Y = [0.33, 0.36, 0.40, 0.47, 0.56, 0.68, 0.80, 0.90, 0.95, 0.985, 1.0];
    add(skin(Y.map((y) => A.map((a) => skinAt(a, y))), false), WHITE, paint);
    // under it, and the ledge in front of the windscreen
    add(skin([A.map((a) => skinAt(a, 0.33)), A.map((a) => { const p = skinAt(a, 0.33); return [p[0] * 0.8, 0.36, -0.5]; })], true), MATT, matt);
    add(skin([A.map((a) => skinAt(a, 1.0)), A.map((a) => { const p = skinAt(a, 1.0); return [p[0] * 0.985, 1.012, p[2] + 0.04]; }), A.map((a) => [skinAt(a, 1.0)[0] * 0.93, 1.008, -0.70])], false), WHITE, paint);
    // the black band under the windscreen
    add(patch(steps(-0.6, 0.6, 16), [0.964, 0.972], 0.004), 0x8d949b, { shine: 0.3 });
  }
  // the grille: a black band between the lamps with a block in the middle, the chrome blade over it that runs down to the lamps
  {
    const xs = steps(-0.33, 0.33, 14);
    add(patch(xs, [0.752, 0.792, 0.828], 0.006), 0x0b0c0e, { shine: 0.3 });
    add(patch(xs, [0.774, 0.782], 0.009), 0x2c2f33, { shine: 0.45 });
    box(0.085, 0.07, 0.03, 0x131416, { shine: 0.35 }, 0, 0.79, face(0, 0.79)[2] - 0.008);
    const top = (x) => 0.872 - 0.02 * (Math.abs(x) / 0.54) ** 6, low = (x) => top(x) - 0.034 - 0.012 * Math.max(0, (Math.abs(x) - 0.3) / 0.24);
    add(patch(steps(-0.54, 0.54, 24), [low, (x) => (low(x) + top(x)) / 2, top], 0.011), 0xb4bcc4, { shine: 0.85 });
    tube(steps(-0.54, 0.54, 12).map((x) => face(x, low(x) - 0.002, 0.012)), 0.004, 0x8f969d, { shine: 0.8 }, 4);
  }
  // the lamps: a black housing, a clear lens over bright cells, a small white light
  for (const s of SIDES) {
    const xs = steps(0.315, 0.535, 6).map((x) => s * x); if (s < 0) xs.reverse();
    const bot = (x) => lerp(0.715, 0.665, clamp((Math.abs(x) - 0.315) / 0.2, 0, 1)), up = (x) => lerp(0.808, 0.832, clamp((Math.abs(x) - 0.315) / 0.2, 0, 1));
    add(patch(xs, [bot, (x) => lerp(bot(x), up(x), 0.5), up], 0.012), 0x16181b, { shine: 0.35 });
    const inner = steps(0.335, 0.52, 6).map((x) => s * x); if (s < 0) inner.reverse();
    add(patch(inner, [(x) => bot(x) + 0.014, (x) => lerp(bot(x), up(x), 0.4), (x) => up(x) - 0.012], 0.019), 0xaab4bd, { shine: 0.9 });
    // the silver rim of the lens
    tube([...inner.map((x) => face(x, up(x) - 0.006, 0.021)), ...[...inner].reverse().map((x) => face(x, bot(x) + 0.01, 0.021)), face(inner[0], up(inner[0]) - 0.006, 0.021)], 0.006, 0xd5dbe0, { shine: 0.9 }, 4);
    for (const [x, y] of [[0.38, 0.757], [0.445, 0.748]]) add(cyl(0.022, 0.026, 0.02, 10), 0xfdfaf0, { shine: 0.6, glow: 1, m: at(...face(s * x, y, 0.018), HP, 0, -s * 0.2) });
    tube([0.335, 0.4, 0.47, 0.52].map((x) => face(s * x, up(x) - 0.006, 0.022)), 0.0045, 0xffffff, { shine: 0.5, glow: 1 }, 4);
  }
  // the mudguard: a white beak over the front wheel, black underneath
  {
    const rows = [[-0.80, 0.27, 0.635, 0.50], [-0.90, 0.25, 0.64, 0.525], [-0.99, 0.215, 0.628, 0.548], [-1.06, 0.165, 0.605, 0.552], [-1.105, 0.095, 0.585, 0.555], [-1.12, 0.012, 0.574, 0.562]];
    const ring = ([z, w, y1, y0], g = 0) => [-1, -0.92, -0.6, -0.3, 0, 0.3, 0.6, 0.92, 1].map((u) => [u * (w - g), Math.max(y0, y1 - (y1 - y0) * Math.abs(u) ** 2.6) - g, z + g]);
    const steer = { part: PART.steer };
    add(skin(rows.map((r) => ring(r)), true), WHITE, { ...paint, ...steer }); add(skin(rows.map((r) => ring(r, 0.012)), false), DARK, steer);
    for (const s of [-1, 1]) add(pipe(rows.map(([z, w, , y0]) => [s * w, y0 - 0.002, z]), 0.008, 14, 4), MATT, { ...matt, ...steer });
  }
  // the fork with its red caliper, the front wheel: black, with a brake disc
  {
    const steer = { part: PART.steer };
    for (const s of SIDES) { add(pipe([[s * 0.095, R, ZF], [s * 0.095, 0.56, -0.74]], 0.024, 2, 8), 0x1b1c1f, { shine: 0.35, ...steer }); add(cyl(0.038, 0.038, 0.11, 10), 0x34373b, { shine: 0.4, ...steer, m: at(s * 0.095, 0.48, -0.768, 0.33) }); }
    add(rbox(0.035, 0.09, 0.06, 0.012), RED, { shine: 0.35, ...steer, m: at(-0.082, 0.30, -0.73, 0.33) });
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.front, m: at(0, R, ZF, 0, 0, HP) }));
    tyre(put, R, 0.058, 0.165);
    put(lathe([[0.166, -0.045], [0.158, -0.05], [0.148, -0.035], [0.145, 0], [0.148, 0.035], [0.158, 0.05], [0.166, 0.045]], 24), 0x1c1d20, { shine: 0.35 });
    put(cyl(0.147, 0.147, 0.012, 22), 0x0c0d0f, matt);
    for (let i = 0; i < 6; i++) put(slab(0.11, 0.05, 0.03).translate(0.085, 0, 0).rotateY(i * Math.PI / 3), 0x202226, { shine: 0.3 });
    put(cyl(0.05, 0.05, 0.1, 14), 0x1b1c1f, { shine: 0.35 }); put(cyl(0.09, 0.09, 0.006, 24).translate(0, 0.062, 0), 0x9aa0a6, { shine: 0.75 }); put(cyl(0.05, 0.05, 0.012, 14).translate(0, 0.066, 0), 0x26282c, { shine: 0.3 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; put(cyl(0.008, 0.008, 0.004, 6).translate(Math.cos(a) * 0.07, 0.066, Math.sin(a) * 0.07), 0x2a2c30, {}); }
  }

  // ---------- the doors' panels beside the driver: flat, with a black edge and an amber reflector; the mirrors on their black arms ----------
  for (const s of SIDES) {
    const x = s * 0.665, edge = [0.33, 0.40, 0.47, 0.56, 0.68, 0.80, 0.90, 0.955].map((y) => [y, DOOR(y)]), rows = edge.map(([y, z]) => [z, lerp(z, -0.425, 0.5), -0.425].map((q) => [x, y, q]));
    add(skin(rows, s < 0), WHITE, paint); add(skin(rows.map((r) => r.map(([a, y, z]) => [a - s * 0.035, y, z])), s > 0), 0x2a2d31, matt);
    tube([...edge.map(([y, z]) => [x, y, z]), [x, 0.962, -0.60], [x, 0.962, -0.44], [x, 0.94, -0.425], [x, 0.62, -0.425], [x, 0.33, -0.425]], 0.009, MATT, { shine: 0.2 }, 4);
    add(cyl(0.032, 0.032, 0.012, 16), 0xe98a14, { shine: 0.55, m: at(s * 0.672, 0.865, -0.565, 0, 0, HP) });
    box(0.028, 0.085, 0.045, MATT, plastic, s * 0.68, 0.875, -0.665);
    tube([[s * 0.685, 0.885, -0.665], [s * 0.725, 0.905, -0.655], [s * 0.755, 0.955, -0.58], [s * 0.757, 1.03, -0.48], [s * 0.757, 1.10, -0.455]], 0.012, MATT, plastic, 5);
    add(rbox(0.165, 0.265, 0.07, 0.035, 2), 0x141517, { shine: 0.22, m: at(s * 0.757, 1.20, -0.455, 0, -s * 0.14) }); add(rbox(0.135, 0.22, 0.008, 0.03, 2), 0xb4c4d4, { ...chrome, m: at(s * 0.762, 1.20, -0.417, 0, -s * 0.14) });
  }

  // ---------- the windscreen: white pillars, the black seal, the header board under the roof, the wiper ----------
  for (const s of SIDES) {
    const p = PILLAR.map(([x, y, z]) => [s * x, y, z]);
    add(pipe(p, 0.036, 26, 8), WHITE, paint);
    add(pipe(p.slice(0, -1).map(([x, y, z]) => [x - s * 0.04, y + 0.004, z - 0.006]), 0.012, 22, 5), MATT, { shine: 0.2 });
  }
  tube([[-0.59, 1.012, -0.778], [0, 1.012, -0.808], [0.59, 1.012, -0.778]], 0.012, MATT, { shine: 0.2 }, 5);
  { const rows = [1.665, 1.71, 1.765].map((y) => steps(-0.56, 0.56, 8).map((x) => [x, y, pillarAt(y) - 0.035 * (1 - (x / 0.56) ** 2)])); add(skin(rows, false), WHITE, paint); add(skin(rows.map((r) => r.map(([x, y, z]) => [x, y, z + 0.02])), true), LINING, matt); }
  tube([[0.02, 1.035, -0.83], [-0.1, 1.085, -0.815], [-0.27, 1.16, -0.785]], 0.008, MATT, plastic, 5); tube([[-0.14, 1.07, -0.822], [-0.33, 1.20, -0.765]], 0.012, 0x0c0d0e, plastic, 5);
  // inside: the black dashboard under the glass, the frame of the display
  round(1.16, 0.09, 0.13, 0.03, 0x1b1d20, matt, 0, 0.965, -0.705); round(0.54, 0.29, 0.04, 0.02, 0x121315, { shine: 0.2 }, 0, 1.024, -0.700, -0.45);
  box(1.1, 0.56, 0.02, 0xe1e4e6, { shine: 0.1 }, 0, 0.645, -0.675);

  // ---------- the front roof: white, a black edge, a rail of white tube on it ----------
  {
    const Z0 = -0.56, Z1 = 0.47, H = 0.60, y = (u, t) => 1.772 + 0.038 * (1 - u * u) * Math.min(1, t * 6) + 0.012 * Math.min(1, t * 3) - 0.028 * Math.abs(u) ** 6;
    add(slabRoof(H, Z0, Z1, 0.09, y), WHITE, paint); add(slabRoof(H, Z0, Z1, 0.09, (u, t) => y(u, t) - 0.045, true), LINING, matt);
    const rim = (dy) => { const n = 12, left = [], right = []; for (let i = 0; i <= n; i++) { const t = i / n, z = lerp(Z0, Z1, t), d = Math.min(z - Z0, Z1 - z), h = H - (d < 0.09 ? 0.09 - Math.sqrt(Math.max(0, 0.0081 - (0.09 - d) ** 2)) : 0); left.push([-h, y(-1, t) + dy, z]); right.push([h, y(1, t) + dy, z]); } return { left, right }; };
    const lo = rim(-0.045), hi = rim(0);
    for (const k of ['left', 'right']) { add(skin([lo[k], hi[k]], k === 'right'), WHITE, paint); add(pipe(lo[k], 0.009, 20, 4), MATT, matt); }
    const front = (dy) => [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map((u) => [u * (H - 0.09), y(u, 0) + dy, Z0]);
    add(skin([front(-0.045), front(0)], false), WHITE, paint); add(pipe(front(-0.045), 0.009, 16, 4), MATT, matt);
    add(skin([0, 1].map((k) => [-1, -0.5, 0, 0.5, 1].map((u) => [u * (H - 0.09), y(u, 1) - 0.045 * k, Z1])), false), WHITE, paint);
    const rail = [[-0.42, 1.868, -0.40], [0.42, 1.868, -0.40]];
    tube(rail, 0.014, WHITE, paint); tube([[-0.42, 1.868, 0.44], [0.42, 1.868, 0.44]], 0.014, WHITE, paint);
    for (const s of SIDES) { tube([[s * 0.42, 1.868, -0.40], [s * 0.42, 1.874, 0.02], [s * 0.42, 1.868, 0.44]], 0.014, WHITE, paint); for (const z of [-0.36, 0.05, 0.4]) box(0.022, 0.07, 0.022, WHITE, paint, s * 0.42, 1.835, z); }
  }
  // ---------- the rear roof: longer, wider and higher; the white header board behind the driver's head ----------
  {
    const Z0 = 0.42, Z1 = 2.11, H = 0.735, y = (u) => 1.862 + 0.028 * (1 - u * u) - 0.02 * Math.abs(u) ** 8;
    add(slabRoof(H, Z0, Z1, 0.1, (u) => y(u)), WHITE, paint); add(slabRoof(H, Z0, Z1, 0.1, (u) => y(u) - 0.05, true), LINING, matt);
    const ring = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), k = (Math.abs(c) ** 14 + Math.abs(sn) ** 14) ** (-1 / 14); ring.push([c * k * H, lerp(Z0, Z1, (sn * k + 1) / 2)]); }
    add(skin([ring.map(([x, z]) => [x, y(x / H) - 0.05, z]), ring.map(([x, z]) => [x, y(x / H), z])], false), WHITE, paint); add(skin([ring.map(([x, z]) => [x, y(x / H) - 0.05, z]), ring.map(([x, z]) => [x, y(x / H), z])], true), WHITE, paint);
    add(pipe(ring.map(([x, z]) => [x * 1.003, y(x / H) - 0.05, z]), 0.01, 70, 4), MATT, matt);
    round(1.33, 0.235, 0.035, 0.015, WHITE, paint, 0, 1.70, 0.50);
    box(0.075, 0.105, 0.002, 0xf2f3f4, matt, 0.16, 1.70, 0.519);
  }

  // ---------- posts: black where one gets in behind the driver and at the rear corners, white at the front of the tub ----------
  for (const s of SIDES) {
    tube([[s * 0.655, 0.40, 0.29], [s * 0.655, 1.83, 0.29]], 0.026, MATT, { shine: 0.2 }, 4);
    round(0.05, 1.22, 0.06, 0.012, WHITE, paint, s * 0.69, 1.22, 0.52);
    tube([[s * 0.68, 0.95, 1.945], [s * 0.68, 1.83, 1.945]], 0.025, MATT, { shine: 0.2 }, 4);
    tube([[s * 0.68, 1.80, 0.52], [s * 0.68, 1.80, 1.945]], 0.015, MATT, { shine: 0.2 }, 4);
    tube([[s * 0.66, 1.56, 0.29], [s * 0.69, 1.58, 0.50]], 0.012, MATT, matt, 4);
  }
  // the black hoop in the middle of the tub, with the belts that hang from it
  for (const z of [1.14]) {
    tube([[-0.085, 0.96, z], [-0.085, 1.70, z], [-0.075, 1.78, z], [-0.045, 1.815, z], [0, 1.825, z], [0.045, 1.815, z], [0.075, 1.78, z], [0.085, 1.70, z], [0.085, 0.96, z]], 0.019, MATT, { shine: 0.25 }, 6);
    for (const s of SIDES) { box(0.04, 0.5, 0.008, 0x0c0d0f, {}, s * 0.11, 1.38, z + 0.012, 0, 0, -s * 0.07); round(0.045, 0.07, 0.025, 0.008, BLACK, plastic, s * 0.13, 1.11, z + 0.012); }
  }

  // ---------- the cab floor, the sills along both sides, the chassis ----------
  round(1.16, 0.05, 1.2, 0.012, 0x141517, { shine: 0.1 }, 0, 0.36, -0.08);
  for (const s of SIDES) { round(0.12, 0.05, 0.96, 0.012, WHITE, paint, s * 0.60, 0.385, 0.05); box(0.07, 0.07, 1.75, MATT, matt, s * 0.36, 0.42, 1.0); }
  round(0.82, 0.19, 0.66, 0.02, DARK, matt, 0, 0.50, 0.84);   // the battery box under the first bench
  for (const z of [0.55, 1.2, 1.85]) box(0.8, 0.05, 0.06, MATT, matt, 0, 0.45, z);

  // ---------- the driver's bench on its white locker, the black back, the white grab handles ----------
  round(1.04, 0.31, 0.47, 0.025, WHITE, paint, 0, 0.585, 0.015);
  for (const s of SIDES) { box(0.004, 0.2, 0.3, 0xe4e7e9, { shine: 0.3 }, s * 0.522, 0.58, 0.03); box(0.012, 0.035, 0.024, 0xc9a34a, chrome, s * 0.527, 0.55, 0.12); }
  round(1.0, 0.085, 0.47, 0.035, HIDE, { ...hide, slot: 0 }, 0, 0.785, 0.005);
  round(0.98, 0.34, 0.075, 0.03, HIDE, hide, 0, 1.085, 0.285, 0.05);
  for (const s of SIDES) { tube([[s * 0.535, 0.74, -0.07], [s * 0.54, 0.86, -0.055], [s * 0.54, 0.915, 0.0], [s * 0.54, 0.93, 0.12], [s * 0.54, 0.93, 0.29]], 0.017, WHITE, paint, 7); tube([[s * 0.5, 0.74, 0.29], [s * 0.5, 1.28, 0.315]], 0.018, WHITE, paint, 6); }
  tube([[-0.5, 1.27, 0.318], [0.5, 1.27, 0.318]], 0.015, WHITE, paint, 6);

  // ---------- the tub: a floor, a closed pressed wall on the left, two low gates with U-rails on the right, black benches ----------
  box(1.38, 0.035, 1.45, 0x222427, { shine: 0.12, slot: 0 }, 0, 0.645, 1.235);
  // a pressed wall: a panel from z0 to z1 on the side s with its frame and ribs
  const wall = (s, z0, z1, y0, y1) => {
    const L = z1 - z0, zm = (z0 + z1) / 2, x = s * HW;
    box(0.022, y1 - y0, L, WHITE, paint, x - s * 0.011, (y0 + y1) / 2, zm);
    for (const y of [y0 + 0.022, y1 - 0.02]) box(0.02, 0.04, L, WHITE, paint, x + s * 0.004, y, zm);
    const n = Math.max(1, Math.round(L / 0.36));
    for (let i = 0; i <= n; i++) box(0.022, y1 - y0, 0.045, WHITE, paint, x + s * 0.005, (y0 + y1) / 2, clamp(z0 + L * i / n, z0 + 0.022, z1 - 0.022));
    for (let i = 0; i < n; i++) round(0.014, y1 - y0 - 0.15, L / n - 0.11, 0.006, WHITE, paint, x + s * 0.004, (y0 + y1) / 2, z0 + L * (i + 0.5) / n);
    box(0.034, 0.018, L, MATT, matt, x - s * 0.002, y1 + 0.006, zm);
  };
  wall(-1, ZB, T, 0.615, 0.955);
  for (const s of [-1]) { const x = s * HW; tube([[x, 0.96, 0.575], [x, 1.20, 0.575], [x, 1.225, 0.62], [x, 1.225, 1.87], [x, 1.20, 1.915], [x, 0.96, 1.915]], 0.018, WHITE, paint, 7); }
  // the right side: the sill, the two gates
  box(0.03, 0.06, T - ZB, WHITE, paint, HW - 0.015, 0.63, (ZB + T) / 2);
  for (const [z0, z1] of [[0.83, 1.26], [1.60, T]]) { wall(1, z0, z1, 0.66, 0.955); tube([[HW, 0.96, z0 + 0.05], [HW, 1.17, z0 + 0.05], [HW, 1.21, z0 + 0.09], [HW, 1.215, z1 - 0.09], [HW, 1.175, z1 - 0.05], [HW, 0.96, z1 - 0.05]], 0.018, WHITE, paint, 7); }
  // the front wall of the tub, behind the driver
  box(1.38, 0.36, 0.025, WHITE, paint, 0, 0.80, ZB + 0.012); for (const y of [0.74, 0.86]) box(1.3, 0.028, 0.012, WHITE, paint, 0, y, ZB - 0.004);
  // the benches: a white base, a black cushion, a tall black back; a red buckle at each place
  for (const [z, back] of [[0.92, 1.17], [1.64, 1.89]]) {
    round(1.22, 0.2, 0.34, 0.02, WHITE, paint, 0, 0.76, z + 0.02);
    round(1.24, 0.095, 0.40, 0.035, HIDE, hide, 0, 0.90, z);
    round(1.24, 0.47, 0.075, 0.03, HIDE, hide, 0, 1.215, back, 0.05);
    for (const s of SIDES) { tube([[s * 0.6, 0.86, back + 0.045], [s * 0.6, 1.47, back + 0.06]], 0.016, MATT, { shine: 0.2 }, 5); box(0.035, 0.05, 0.03, RED, { shine: 0.35 }, s * 0.12, 0.965, back - 0.09); }
  }

  // ---------- the tail: the pressed gate with its lamps, the lower panel, the black corner plates ----------
  {
    const X = 2 * HW;
    box(X, 0.265, 0.025, WHITE, paint, 0, 0.832, T - 0.015);
    for (const y of [0.715, 0.95]) box(X, 0.032, 0.018, WHITE, paint, 0, y, T + 0.004);
    for (const x of [-0.69, -0.355, -0.165, 0.165, 0.355, 0.69]) box(0.035, 0.24, 0.018, WHITE, paint, x, 0.832, T + 0.004);
    for (const s of SIDES) for (const y of [0.79, 0.875]) box(0.13, 0.034, 0.012, WHITE, paint, s * 0.26, y, T + 0.002);
    box(X, 0.016, 0.014, MATT, matt, 0, 0.692, T - 0.008);
    box(X, 0.235, 0.022, WHITE, paint, 0, 0.565, T - 0.02);
    for (const y of [0.462, 0.668]) box(X, 0.03, 0.02, WHITE, paint, 0, y, T - 0.002);
    for (const x of [-0.69, -0.36, 0.36, 0.69]) box(0.03, 0.2, 0.02, WHITE, paint, x, 0.565, T - 0.002);
    for (const s of SIDES) { box(0.085, 0.04, 0.02, MATT, plastic, s * 0.66, 0.675, T + 0.012); box(0.022, 0.13, 0.03, MATT, plastic, s * 0.705, 0.80, T - 0.01); box(0.09, 0.022, 0.028, 0xdfe2e5, { shine: 0.3 }, s * 0.40, 0.694, T + 0.008); }
    box(0.09, 0.022, 0.018, MATT, plastic, 0, 0.918, T + 0.014);
    // the lamps: a black case, amber beads outside, red ones inside (brighter when braking)
    for (const s of SIDES) {
      box(0.19, 0.085, 0.022, MATT, { shine: 0.3 }, s * 0.49, 0.795, T + 0.012);
      box(0.07, 0.066, 0.012, 0x9a4a08, { shine: 0.5 }, s * 0.533, 0.795, T + 0.024); box(0.092, 0.066, 0.012, 0x9a120d, { shine: 0.5, glow: 2 }, s * 0.447, 0.795, T + 0.024);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { box(0.014, 0.014, 0.004, 0xf2941c, { shine: 0.6 }, s * (0.512 + i * 0.021), 0.775 + j * 0.02, T + 0.031); box(0.016, 0.014, 0.004, 0xff2a1a, { shine: 0.5, glow: 2 }, s * (0.418 + i * 0.029), 0.775 + j * 0.02, T + 0.031); }
    }
  }
  // ---------- the board across the back, on the gate: yellow (the picture on it: euroDecals) ----------
  box(1.40, 0.50, 0.012, 0xf0dc34, { shine: 0.12 }, 0, 1.211, T + 0.008); box(1.39, 0.49, 0.004, 0xc9cdd0, matt, 0, 1.211, T);
  box(1.42, 0.022, 0.035, MATT, matt, 0, 0.958, T);

  // ---------- below: the axle, the motor, the controller, the white springs ----------
  {
    const y = R, z = ZR, X = (g, c, o, x, dy = 0, dz = 0) => add(g, c, { ...o, m: at(x, y + dy, z + dz, 0, 0, HP) });
    X(cyl(0.03, 0.03, 1.12, 10), 0x1d1f22, { shine: 0.2 }, 0);
    X(cyl(0.085, 0.085, 0.24, 18), STEEL, { shine: 0.5 }, 0.05, 0.0, 0.1); X(cyl(0.092, 0.092, 0.03, 18), 0x2a2c30, { shine: 0.3 }, -0.09, 0.0, 0.1); add(new THREE.SphereGeometry(0.095, 12, 8), 0x2a2c30, { shine: 0.15, m: at(-0.14, y, z) });
    round(0.16, 0.09, 0.11, 0.015, 0x1f4fa8, { shine: 0.3 }, -0.03, 0.38, 1.56);
    for (const s of SIDES) {
      const spring = []; for (let i = 0; i <= 14; i++) spring.push([i % 2 ? 0.043 : 0.028, i * 0.017]);
      add(lathe(spring.reverse(), 12), 0xe9ebed, { shine: 0.4, m: at(s * 0.45, 0.24, 1.72, 0.12) });
      box(0.06, 0.035, 0.52, MATT, matt, s * 0.45, 0.245, 1.53, -0.03);
      X(cyl(0.09, 0.09, 0.012, 18), 0x6c7177, { shine: 0.5 }, s * 0.52);
    }
    add(pipe([[0.45, 0.48, 1.55], [0.3, 0.40, 1.75], [0.05, 0.40, 1.82]], 0.011, 10, 5), 0xe87a18, matt);
  }
  // ---------- the rear wheels: black rims with holes, red hub caps ----------
  for (const s of SIDES) {
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.rear, m: at(s * TW, R, ZR, 0, 0, -s * HP) }));
    tyre(put, R, 0.062, 0.162);
    put(lathe([[0.163, 0.048], [0.155, 0.054], [0.14, 0.04], [0.12, 0.018], [0.06, 0.028], [0, 0.028]], 24), 0x1c1d20, { shine: 0.35 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; put(cyl(0.028, 0.028, 0.004, 10).translate(Math.cos(a) * 0.096, 0.029, Math.sin(a) * 0.096), 0x050506, {}); }
    put(cyl(0.055, 0.05, 0.03, 16).translate(0, 0.042, 0), 0x2a2c30, { shine: 0.35 }); put(cyl(0.03, 0.033, 0.04, 14).translate(0, 0.072, 0), RED, { shine: 0.4 });
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI * 2; put(cyl(0.007, 0.007, 0.012, 6).translate(Math.cos(a) * 0.043, 0.06, Math.sin(a) * 0.043), STEEL, { shine: 0.7 }); }
  }
  return { hubFront: V(0, R, ZF), hubRear: V(0, R, ZR), rear: T };
}

// ---------- the glass of the windscreen, between the pillars, bowed to the front ----------
function euroGlass() {
  const ys = [1.02, 1.12, 1.24, 1.38, 1.52, 1.66, 1.74], wide = curve(PILLAR.map((p) => p[1]), PILLAR.map((p) => p[0]));
  return skin(ys.map((y) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((u) => [u * (wide(y) - 0.04), y, pillarAt(y) - 0.005 - 0.055 * (1 - u * u) * (1 - (y - 1.02) * 0.5)])), false);
}

// ---------- what is written and drawn on it: one picture, one draw call ----------
const S = 1024, RECT = { board: [0, 0, 1024, 371], door: [0, 380, 300, 420], maker: [320, 380, 440, 56], emission: [320, 446, 330, 48], pollution: [320, 502, 330, 48] }, arts = {};
const FONT = (px, w = 800) => `${w} ${px}px Onest, system-ui, sans-serif`;
// the shapes of vamosArt.js, or a part of them, as they lie on the board
function shapes(g, names) { for (const k of names) { g.fillStyle = INK[k]; g.fill(new Path2D(PATHS[k]), 'evenodd'); } }
function drawArt(g, F) {
  const at2 = (name, fn) => { const [x, y, w, h] = RECT[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); };
  g.clearRect(0, 0, S, S); g.textAlign = 'center'; g.textBaseline = 'middle';
  at2('board', (w, h) => { g.fillStyle = BOARD.paper; g.fillRect(0, 0, w, h); g.scale(w / BOARD.w, h / BOARD.h); shapes(g, ['sun', 'terra', 'green', 'wave', 'red', 'city', 'ink', 'blue', 'wagreen', 'white']); });
  // on the panel beside the driver: the name as on the board, the red half-disc under it (the code to scan of the real sticker is left out)
  at2('door', (w) => {
    const k = w / 560; g.save(); g.scale(k, k); g.translate(-40, -10); shapes(g, ['red', 'city']); g.restore();
    g.fillStyle = INK.red; g.beginPath(); g.arc(w * 0.36, 215, 62, 0, Math.PI); g.fill(); g.fillStyle = INK.city; g.font = FONT(30, 700); g.fillText('BOOK NOW', w * 0.6, 312);
  });
  // the maker's badge: black slanted letters cut by two thin lines
  at2('maker', (w, h) => { g.fillStyle = '#15171a'; let px = 50; do g.font = `italic 900 ${px}px system-ui, sans-serif`; while (g.measureText('EUROTUKTUK').width > w - 16 && --px > 10); g.fillText('EUROTUKTUK', w / 2, h / 2 + 2); g.globalCompositeOperation = 'destination-out'; for (const y of [0.42, 0.58]) g.fillRect(0, h * y, w, 3); g.globalCompositeOperation = 'source-over'; });
  for (const [name, text] of [['emission', 'ZERO EMISSION'], ['pollution', 'ZERO POLLUTION']]) at2(name, (w, h) => { g.fillStyle = '#2f8ea6'; let px = 40; do g.font = FONT(px); while (g.measureText(text).width > w - 8 && --px > 10); g.fillText(text, w / 2, h / 2 + 2); });
}
function artOf(F) {
  if (arts[F.id]) return arts[F.id];
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c), draw = () => { drawArt(g, F); map.needsUpdate = true; }; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; draw();
  if (document.fonts && document.fonts.load) document.fonts.load(FONT(60), 'ZERO').then((l) => { if (l.length) draw(); }, () => {});   // the letters of the game, once they are here
  return (arts[F.id] = map);
}
function euroDecals(F) {
  const pos = [], uv = [], idx = [];
  // f(u, v): the point; u from the left to the right and v upwards as the reader sees it
  const put = (name, nu, nv, f) => { const [x, y, w, h] = RECT[name], o = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(...f(u, v)); uv.push((x + 1 + u * (w - 2)) / S, 1 - (y + 1 + (1 - v) * (h - 2)) / S); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); } };
  put('board', 1, 1, (u, v) => [(u - 0.5) * 1.40, 0.961 + 0.50 * v, T + 0.0155]);
  for (const s of SIDES) {
    const z = (u, w) => -0.575 - s * (u - 0.5) * w;   // on the left side the words run to the tail, on the right one to the front
    put('door', 1, 1, (u, v) => [s * 0.6665, 0.40 + 0.33 * v, z(u, 0.235)]);
    put('maker', 1, 1, (u, v) => [s * 0.6668, 0.745 + 0.036 * v, z(u, 0.26)]);
  }
  put('maker', 8, 1, (u, v) => face((0.5 - u) * 0.27, 0.892 + 0.036 * v, 0.004));
  put('maker', 1, 1, (u, v) => [(u - 0.5) * 0.34, 0.54 + 0.043 * v, T - 0.0075]);
  put('emission', 1, 1, (u, v) => [-0.65 + 0.26 * u, 0.55 + 0.038 * v, T - 0.0075]);
  put('pollution', 1, 1, (u, v) => [0.39 + 0.26 * u, 0.55 + 0.038 * v, T - 0.0075]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ map: artOf(F), specular: 0x070707, shininess: 30, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -3 })); m.name = 'tuktuk decals'; m.renderOrder = 3; return m;
}
