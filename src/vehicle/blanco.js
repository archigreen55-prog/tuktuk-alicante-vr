// The white electric tour tuk-tuk (0.40.0), drawn after two photos of real ones in Alicante: a white tub with black lamp boxes, a cream canvas with clear
// panes, the spare wheel in its cover, black posts with grab handles, brown seats, a screen for the passengers, the silver motor on the axle.
// The photos show it from behind and from the left; the front (lamps, nose, bumper) is made up to go with the back. No real number plate, no company name.
// The cab keeps the frame of tuktuk.js (the driver's seat, the bar, the pedal); the passengers sit closer together than elsewhere: BLANCO.seats.
import * as THREE from 'three';
import { finish, at, rbox, pipe, skin, cyl, PART } from './bodyShell.js';

const HP = Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d), smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const WHITE = 0xf2f3f4, CANVAS = 0xe1ddd0, LINING = 0xcbc6b7, BLACK = 0x17181a, HIDE = 0x7c3b2e, SEAM = 0x4e231b, YELLOW = 0xf2b01e, SILVER = 0xc9ced4, STEEL = 0xaeb1b4, DARK = 0x0d0e10;
const ROW = [0.86, 1.64];   // the hips of the passengers
export const BLANCO = { r: 0.257, front: -1.35, rear: 1.7, tail: 2.04, half: 0.655, seats: ROW.flatMap((z) => [{ x: -0.27, y: 0.84, z }, { x: 0.27, y: 0.84, z }]) };

// ---------- the wall of the tub and of the canvas ----------
// Seen from above: s runs back along the side (there s = z), round the corner and across the back; MID is the middle of the back.
const T = BLANCO.tail, W = BLANCO.half, R = 0.17, S0 = T - R, S1 = S0 + R * HP, MID = S1 + W - R, TOP = 0.985, LOW = 0.412;
const lean = (y, k) => -lerp(0.012, 0.032, k) * smooth(y, 0.6, 1) - lerp(0.02, 0.03, k) * Math.max(0, y - 1) / 0.7;   // the walls lean in towards the top, the back (k = 1) more than the sides
function wall(side, s, y, out = 0) {
  let x = W, z = s, nx = 1, nz = 0;
  if (s >= S1) { x = MID - s; z = T; nx = 0; nz = 1; } else if (s > S0) { const a = (s - S0) / R; nx = Math.cos(a); nz = Math.sin(a); x = W - R + R * nx; z = S0 + R * nz; }
  const d = out + lean(y, nz); return [side * (x + nx * d), y, z + nz * d];
}
const around = (list, f) => [...list.map((q) => f(-1, q)), ...[...list].reverse().slice(1).map((q) => f(1, q))];   // left, back, right; the last of the list is the middle
const rearS = (x) => MID - x;
const archAt = (s, y) => Math.hypot(Math.max(Math.abs(s - 1.715) - 0.165, 0), Math.max(y - 0.445, 0)) - 0.06;      // m from the edge of the opening over the wheel
const ARCH = [[1.475, 0.335], [1.49, 0.36], [1.493, 0.43], [1.503, 0.475], [1.53, 0.5], [1.58, 0.508], [1.66, 0.51], [1.75, 0.509], [1.82, 0.503], [1.865, 0.487], [1.9, 0.46], [1.922, 0.435], [1.95, 0.418]];

// ---------- the roof: x across (u -1..1), z along; the edge is level, the rear corners are round ----------
const RZ1 = T - 0.045, RW = W - 0.012, RR = 0.155, roofFront = (u) => -0.625 - 0.125 * (1 - Math.abs(u) ** 4) ** 0.6;
const roofHalf = (z) => (z > RZ1 - RR ? RW - RR + Math.sqrt(Math.max(0, RR * RR - (z - RZ1 + RR) ** 2)) : lerp(0.622, RW, smooth(z, -0.6, 0.5)));
const edgeY = (z) => 1.735 - 0.015 * smooth(z, -0.6, 1.2);
function roofAt(u, t, dy = 0) {   // t 0..1 from the front to the back
  const z = lerp(roofFront(u), RZ1, t), half = roofHalf(z), a = Math.abs(u), up = (d) => 1 - (1 - Math.min(1, d / 0.05)) ** 3, front = smooth(t, 0, 0.24);
  const wallUp = 0.072 * up(half * (1 - a)) * up(RZ1 - z) * lerp(0.3, 1, front), crown = 0.088 * (1 - a ** 2.2) * (1 - (1 - Math.min(1, (RZ1 - z) / 0.75)) ** 2.4) * lerp(0.42, 1, front);
  return [half * u, edgeY(z) + wallUp + crown - 0.006 * Math.sin(t * 4 * Math.PI) ** 2 * (1 - u * u) + dy, z];
}

// ---------- the front, seen from above: the corner by the height, how far the middle stands before it, the edge of the door ----------
const FY = [0.335, 0.42, 0.55, 0.7, 0.85, 0.95, 1.05, 1.13, 1.25, 1.4, 1.55, 1.66, 1.75];
const CORNER = [-0.66, -0.72, -0.8, -0.855, -0.885, -0.89, -0.885, -0.87, -0.835, -0.775, -0.7, -0.645, -0.595], BOW = [0.24, 0.28, 0.29, 0.28, 0.25, 0.22, 0.19, 0.175, 0.165, 0.155, 0.145, 0.135, 0.125];
const DOOR = [-0.47, -0.55, -0.615, -0.65, -0.665, -0.668, -0.664, -0.655, -0.64, -0.61, -0.565, -0.53, -0.5];
const NY = [0.45, 0.5, 0.55, 0.61, 0.7, 0.8, 0.9, 1, 1.08], NOSE = [0, 0.085, 0.185, 0.225, 0.205, 0.145, 0.075, 0.02, 0];   // the hood over the fork: how far it stands out
const on = (A, y, Y = FY) => { let i = 0; while (i < Y.length - 2 && y > Y[i + 1]) i++; return lerp(A[i], A[i + 1], clamp((y - Y[i]) / (Y[i + 1] - Y[i]), 0, 1)); };
const FW = 0.585;   // half the width of the front between its corners
const face = (x, y) => on(CORNER, y) - on(BOW, y) * Math.max(0, 1 - Math.min(1, Math.abs(x) / FW) ** lerp(2.6, 4.2, smooth(y, 0.7, 1.1))) ** 0.6 - on(NOSE, y, NY) * Math.exp(-((Math.abs(x) / lerp(0.15, 0.23, smooth(y, 0.56, 0.98))) ** 2.6));
const PANE = [0.503, 0.482, 1.162, 1.67];   // the windscreen: half the width below and above, from, to
const XS = [FW, 0.565, 0.53, 0.47, 0.39, 0.31, 0.245, 0.195, 0.15, 0.1, 0.05, 0];   // the columns of the front, from the corner to the middle
const RIM = (() => { const q = [...[0, 0.35, 0.65, 0.87].map((t) => Math.atan(t)), ...XS.slice(0, -1).map((x) => Math.atan2(FW, x))], b = [...q.slice(1)].reverse(), P = Math.PI; return [...q, HP, ...b.map((a) => P - a), P, ...q.slice(1).map((a) => P + a), 3 * HP, ...b.map((a) => 2 * P - a), 2 * P]; })();   // the directions of a frame round the windscreen: its lower edge has the same columns
const loop = (w0, w1, y0, y1, e, dz) => RIM.map((a) => {
  const c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e), v = (s * k + 1) / 2, y = lerp(y0, y1, v), x = c * k * lerp(w0, w1, v); return [x, y, face(x, y) + dz];
});
const between = (a, b, fs) => fs.map((f) => a.map((p, i) => { const x = lerp(p[0], b[i][0], f), y = lerp(p[1], b[i][1], f); return [x, y, face(x, y) + lerp(p[2] - face(p[0], p[1]), b[i][2] - face(b[i][0], b[i][1]), f)]; }));   // the front between two frames

// a soft box, its outline w x h with round corners (R), the edges of its faces rounded by r: a seat, a mirror, a lamp box
function pad(w, h, d, R, r, q = 3) {
  const out = []; for (let k = 0; k < 4; k++) for (let i = 0; i <= q; i++) { const a = (k + i / q) * HP; out.push([(k === 0 || k === 3 ? 1 : -1) * (w / 2 - R), (k < 2 ? 1 : -1) * (h / 2 - R), Math.cos(a), Math.sin(a)]); } out.push(out[0]);
  const ring = (e, z) => out.map(([x, y, c, s]) => [x + c * (R - e), y + s * (R - e), z]), mid = (z) => out.map(() => [0, 0, z]);
  return skin([mid(-d / 2), ring(r, -d / 2), ring(0, -d / 2 + r), ring(0, d / 2 - r), ring(r, d / 2), mid(d / 2)], true);
}
// a tyre with three grooves
function tyre(put, R0, w, r) {
  const turn = (p, n = 28) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
  put(turn([[r, -w * 0.72], [r + 0.018, -w], [R0 - 0.045, -w], [R0 - 0.013, -w * 0.86], [R0, -w * 0.5], [R0, w * 0.5], [R0 - 0.013, w * 0.86], [R0 - 0.045, w], [r + 0.018, w], [r, w * 0.72]]), 0x1a1b1d, { shine: 0.04 });
  for (const y of [-0.42, 0, 0.42]) put(turn([[R0 + 0.0008, y * w - 0.0035], [R0 + 0.0008, y * w + 0.0035]]), 0x050506, {});
}

export function blancoParts(P) {
  const add = (g, c, o) => P.push(finish(g, c, o)), paint = { shine: 0.45 }, chrome = { shine: 1 }, matt = { shine: 0.06 }, plastic = { shine: 0.16 }, cloth = { shine: 0.04 };

  // ---------- floor, frame, sills ----------
  add(slab(1.12, 0.1, 0.82), BLACK, { shine: 0.08, m: at(0, 0.361, -0.2) }); add(slab(1.12, 0.04, 1.3), BLACK, { shine: 0.08, m: at(0, 0.325, 0.85) }); add(slab(0.86, 0.03, 0.56), BLACK, { m: at(0, 0.405, 1.73) });   // lower for the passengers: room for their shoes
  for (const s of [-1, 1]) { add(slab(0.05, 0.075, 2.0), DARK, { m: at(s * 0.34, 0.285, 0.5) }); add(rbox(0.07, 0.088, 1.86, 0.012), WHITE, { ...paint, m: at(s * 0.577, 0.379, 0.42) }); }
  for (const z of [-0.5, 0.25, 1.05]) add(slab(0.7, 0.05, 0.05), DARK, { m: at(0, 0.29, z) });

  // ---------- the tub ----------
  {
    const side = (sb, yb, st) => (v) => [lerp(sb, st, v), lerp(yb, TOP, v)], back = (x0, x1 = x0) => (v) => { const y = lerp(LOW, TOP, v); return [rearS(lerp(x0, x1, Math.min(1, (y - LOW) / 0.07))), y]; };
    const cols = [[1.28, 0.335, 1.52], [1.36, 0.335, 1.545], [1.43, 0.335, 1.57], ...ARCH.map(([s, y], i) => [s, y, Math.max(s, 1.6 + i * 0.027)]), [2, 0.413, 2], [2.06, LOW, 2.06]].map((q) => side(...q));
    cols.push(back(0.485), back(0.458, 0.416), back(0.446, 0.404), back(0.36), back(0.28), back(0.212), back(0.196), back(0.1), back(0));
    const V0 = [0, 0.035, 0.112, 0.131, 0.17, 0.21, 0.255, 0.31, 0.36, 0.42, 0.5, 0.58, 0.68, 0.8, 0.93, 1];
    const relief = (s, y, i) => {                                                                                   // pressed shapes: the flare over the wheel; the step along the foot of the back, the panel under the spare wheel
      if (s < S1) return 0.024 * (1 - smooth(archAt(s, y), 0.085, 0.13)) - (s > 1.49 && s < 1.88 && y > 0.675 && y < 0.955 ? 0.006 : 0);
      const x = MID - s; return i >= 18 && y < 0.482 ? -0.012 : x < 0.204 && y > 0.6 && y < 0.96 ? -0.007 : 0;
    };
    const idx = new Map(cols.map((c, i) => [c, i]));
    add(skin(around(cols, (sd, c) => { const p = V0.map((v) => { const [s, y] = c(v); return wall(sd, s, y, relief(s, y, idx.get(c))); }), [s0, y0] = c(0); return [wall(sd, s0, y0 + 0.004, -0.045), ...p, wall(sd, c(1)[0], TOP, -0.03)]; }), false), WHITE, paint);
    // inside, the jamb of the last door
    const inner = [1.5, 1.7, S0, 2, S1, rearS(0.2), MID]; add(skin(around(inner, (sd, s) => [0.42, 0.7, TOP].map((y) => wall(sd, s, y, -0.035))), true), WHITE, { shine: 0.1 });
    for (const sd of [-1, 1]) add(skin([0, 0.25, 0.5, 0.75, 1].map((v) => { const [s, y] = cols[0](v), a = wall(sd, s, y), b = wall(sd, s + 0.004, y, -0.075); return [a, b]; }), sd < 0), WHITE, paint);
    // the louvres on the sides
    for (const sd of [-1, 1]) {
      const rib = (y, z0, z1, h = 0.03, out = 0.0125) => { const q = (z, k) => [[y - h * 0.45, 0], [y - h * 0.3, out * k], [y + h * 0.55, 0]].map(([Y, o]) => wall(sd, z, Y, o - 0.0055)); return skin([q(z0, 0), q(z0 + 0.03, 1), q(z1 - 0.05, 1), q(z1, 0)], sd > 0).toNonIndexed(); };
      for (const [y, z0] of [[0.925, 1.555], [0.86, 1.54], [0.785, 1.525], [0.7, 1.51]]) { const g = rib(y, z0, 1.85); g.computeVertexNormals(); add(g, WHITE, paint); }
    }
    // short dents over the step, the screw under it, the red reflectors
    for (let i = 0; i < 7; i++) add(slab(0.07, 0.005, 0.004), 0xaab0b8, { m: at(-0.33 + i * 0.11, 0.4815, T - 0.001) });
    add(cyl(0.009, 0.009, 0.008, 8), BLACK, { m: at(0, 0.445, T - 0.008, HP) }); add(cyl(0.008, 0.008, 0.012, 8), BLACK, { m: at(0.315, 0.86, T - 0.018, HP) });
    for (const s of [-1, 1]) { add(slab(0.096, 0.034, 0.012), 0x5c0f0f, { shine: 0.3, m: at(s * 0.32, 0.533, T + 0.004) }); add(slab(0.084, 0.024, 0.012), 0xc4181c, { shine: 0.5, m: at(s * 0.32, 0.533, T + 0.008) }); }
  }
  // the wheel wells
  for (const s of [-1, 1]) {
    add(skin([[1.475, 0.27], ...ARCH, [2, 0.41]].map(([z, y]) => [[s * 0.4, y - 0.002, z], [s * 0.625, y - 0.002, z]]), s > 0), DARK, {}); add(slab(0.01, 0.3, 0.56), DARK, { m: at(s * 0.405, 0.38, 1.73) }); add(slab(0.2, 0.2, 0.01), DARK, { m: at(s * 0.51, 0.4, 1.473) });
  }

  // ---------- the lamp boxes on the rear corners ----------
  for (const s of [-1, 1]) {
    const q = new THREE.Shape([[0.432, 0.901], [0.411, 0.886], [0.384, 0.64], [0.397, 0.613], [0.55, 0.64], [0.567, 0.66], [0.563, 0.88], [0.546, 0.899]].map(([x, y]) => new THREE.Vector2(s * x, y)));
    add(new THREE.ExtrudeGeometry(q, { depth: 0.09, bevelEnabled: true, bevelSize: 0.011, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 1 }), 0x131416, { shine: 0.22, m: at(0, 0, T - 0.074) });
    add(slab(0.088, 0.218, 0.012), 0x08090a, { shine: 0.3, m: at(s * 0.474, 0.763, T + 0.026) });
    for (const [y, h, c, g] of [[0.838, 0.05, 0xe8860f, 0], [0.777, 0.064, 0xd0140e, 2], [0.7, 0.08, 0xb01210, 2]]) add(slab(0.072, h, 0.014), c, { shine: 0.45, glow: g, m: at(s * 0.474, y, T + 0.03) });
    add(new THREE.SphereGeometry(0.03, 12, 4, 0, Math.PI * 2, 0, HP).scale(1, 0.35, 1), 0xe9edf0, { shine: 0.8, m: at(s * 0.474, 0.701, T + 0.036, HP) });
    for (const [x, y] of [[0.45, 0.634], [0.495, 0.642], [0.44, 0.884], [0.515, 0.884]]) add(slab(0.009, 0.009, 0.006), STEEL, { shine: 0.6, m: at(s * x, y, T + 0.029) });
  }
  // the lamp over the plate, the lock, the spare wheel in its cover
  add(rbox(0.17, 0.028, 0.055, 0.012), BLACK, { shine: 0.3, m: at(0, 0.735, T + 0.01) }); add(slab(0.09, 0.008, 0.03), 0xfff1c4, { glow: 1, m: at(0, 0.719, T + 0.016) });
  add(rbox(0.062, 0.075, 0.05, 0.012), BLACK, { shine: 0.15, m: at(0.375, 0.935, T - 0.022) });
  add(cyl(0.05, 0.05, 0.08, 10), BLACK, { m: at(-0.01, 1.045, T - 0.01, HP) });
  add(new THREE.LatheGeometry([[0.1, 0], [0.225, 0.004], [0.25, 0.024], [0.259, 0.075], [0.255, 0.128], [0.239, 0.156], [0.21, 0.168], [0.12, 0.166], [0, 0.171]].map(([r, y]) => new THREE.Vector2(r, y)), 30), CANVAS, { ...cloth, m: at(-0.01, 1.045, T + 0.012, HP) });

  // ---------- the canvas: a band with folds, a hem, the strips between the clear panes ----------
  {
    const S = { front: [1.52, 1.56, 1.6], side: [1.66, 1.73, 1.8], corner: [1.86, 1.9, 1.94, 1.985, 2.035, 2.085, S1, rearS(0.45)], back: [0.36, 0.27, 0.18, 0.09, 0].map(rearS) }, all = [...S.front, ...S.side, ...S.corner, ...S.back];
    const fold = (s, y) => 0.005 * Math.sin(s * 13 + y * 31) + 0.004 * Math.sin(s * 22 - y * 44 + 2), puff = (y) => Math.sin(Math.PI * clamp((y - 0.99) / 0.165, 0, 1));
    const band = (list, ys, out) => around(list, (sd, s) => ys.map((y) => wall(sd, s, y, out(s, y)))), few = [1.52, 1.6, 1.86, S0 + 0.09, S0 + 0.18, S1, rearS(0.45), MID];
    add(skin(band(all, [0.99, 1.02, 1.055, 1.09, 1.125, 1.15], (s, y) => 0.004 + 0.011 * puff(y) + fold(s, y) * puff(y)), false), CANVAS, cloth);
    add(skin(band(all, [1.143, 1.152, 1.175, 1.205], (s, y) => (y < 1.145 ? 0.012 : y < 1.16 ? 0.017 : 0.011) + fold(s, y) * 0.3), false), CANVAS, cloth);
    add(skin(band(all, [1.665, 1.725], () => 0.009), false), CANVAS, cloth);
    for (const [y0, y1] of [[0.985, 1.205], [1.665, 1.725]]) add(skin(band(few, [y0, y1], () => 0), true), LINING, {});
    for (const sd of [-1, 1]) for (const list of [S.front, S.corner]) { const q = (l) => (sd < 0 ? l : [...l].reverse()); add(skin(q(list).map((s) => [1.205, 1.35, 1.5, 1.665].map((y) => wall(sd, s, y, 0.01))), false), CANVAS, cloth); add(skin(q(list).map((s) => [1.205, 1.665].map((y) => wall(sd, s, y, 0.001))), true), LINING, {}); }
    // the black band it is buttoned to, the black edge at the last door
    add(skin(around(all, (sd, s) => [[0.972, 0.003], [0.98, 0.011], [1.0, 0.011], [1.008, 0.004]].map(([y, o]) => wall(sd, s, y, o))), false), BLACK, matt);
    for (const s of [1.58, 1.76, 1.95, rearS(0.4)]) for (const sd of [-1, 1]) { const a = clamp((s - S0) / R, 0, HP), [x, y, z] = wall(sd, s, 0.99, 0.013); add(cyl(0.008, 0.008, 0.006, 6), 0x3a3c40, { shine: 0.6, m: at(x, y, z, HP, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(-sd * (HP - a))) }); }
    for (const sd of [-1, 1]) { add(rbox(0.05, 0.74, 0.03, 0.006), BLACK, { shine: 0.12, m: at(sd * (W - 0.05), 1.353, 1.51, 0, 0, sd * 0.028) }); }
  }

  // ---------- the roof with its black piping, the tube along each side with the straps, the bows ----------
  {
    const ts = [0, 0.03, 0.08, 0.15, 0.23, 0.32, 0.42, 0.52, 0.62, 0.71, 0.79, 0.86, 0.905, 0.94, 0.965, 0.983, 0.994, 1], us = Array.from({ length: 19 }, (_, j) => Math.sin((j / 18 - 0.5) * Math.PI));
    const out = ts.map((t) => us.map((u) => roofAt(u, t))), inn = [0, 0.1, 0.24, 0.4, 0.6, 0.8, 0.92, 0.985].map((t) => us.filter((_, j) => j % 2 === 0).map((u) => roofAt(u * 0.98, t, -0.014)));
    add(skin(out, false), CANVAS, { shine: 0.05 }); add(skin(inn, true), LINING, {});
    for (const f of [false, true]) add(skin(out[0].map(([x, y, z]) => [[x, y - 0.045, z + 0.004], [x, y - 0.02, z - 0.006], [x, y, z]]), f), CANVAS, cloth);
    // along the sides few pieces, round the rear corners many
    const edge = (u, a, b) => ts.slice(a, b).map((t) => roofAt(u, t)), hem = (list, n) => add(pipe(list.map(([x, y, z]) => [x * 1.004, y - 0.002, z + 0.002]), 0.0075, n, 4), BLACK, matt);
    hem(edge(-1, 0, 13), 12); hem(edge(1, 0, 13), 12); hem([...edge(-1, 12, -1), ...us.map((u) => roofAt(u, 1)), ...edge(1, 12, -1).reverse()], 40);
    for (const s of [-1, 1]) {
      add(pipe([[s * 0.598, 1.693, -0.745], [s * 0.602, 1.69, -0.4], [s * 0.607, 1.684, 0.4], [s * 0.607, 1.68, 1.5]], 0.014, 8, 6), 0xb7b2aa, { shine: 0.5 });
      for (let i = 0; i < 10; i++) { const z = -0.6 + i * 0.222; add(slab(0.036, 0.062, 0.018), BLACK, { m: at(s * 0.609, 1.704, z, (i % 3 - 1) * 0.12) }); }
    }
    for (const t of [0.24, 0.5, 0.76]) add(pipe([-0.96, -0.86, -0.5, 0, 0.5, 0.86, 0.96].map((u) => roofAt(u, t, -0.026)), 0.01, 12, 4), BLACK, plastic);
    for (const u of [-0.45, 0.45]) add(pipe([0.03, 0.24, 0.5, 0.76, 0.93].map((t) => roofAt(u, t, -0.028)), 0.008, 12, 4), BLACK, plastic);
  }

  // ---------- the front: the cowl, the frame of the windscreen, the pillars ----------
  {
    const ys = [0.335, 0.375, 0.42, 0.46, 0.5, 0.53, 0.56, 0.61, 0.67, 0.73, 0.8, 0.87, 0.94, 1.02, 1.08, 1.13], xs = XS;
    const strip = (y) => [[0.572, on(DOOR, y) + 0.002], [0.61, on(DOOR, y)], [0.612, lerp(on(DOOR, y), on(CORNER, y), 0.5)], [0.606, on(CORNER, y) + 0.028]];   // from the edge of the door forward
    // the light runs on over the seams between the cowl, the frame and the pillars: the normals there come from face() itself, on the sides from this list
    const SIDE = { 0.61: [0.75, 0.66], 0.612: [1, 0], 0.606: [0.9, -0.44] }, sleek = (g, front = true) => {
      const p = g.attributes.position, n = g.attributes.normal, d = (f, e) => (f(e) - f(-e)) / (2 * e);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.abs(x), q = SIDE[+a.toFixed(3)]; if (y > 1 && q) n.setXYZ(i, Math.sign(x) * q[0], 0, q[1]); else if (y > 1 && front && a < FW + 1e-4) n.setXYZ(i, ...V(d((e) => face(x + e, y), 0.012), d((e) => face(x, y + e), 0.05), -1).normalize().toArray()); } return g;
    };
    add(sleek(skin(ys.map((y) => { const h = [...strip(y), ...xs.map((x) => [x, face(x, y)])]; return [...h.map(([x, z]) => [x, y, z]), ...[...h].reverse().slice(1).map(([x, z]) => [-x, y, z])]; }), true)), WHITE, paint);
    const o = (dz) => loop(FW, FW, 1.1285, 1.76, 2000, dz);
    add(sleek(skin(between(o(0), loop(...PANE, 6, -0.004), [0, 0.4, 1]), false)), WHITE, paint); add(skin([...between(loop(...PANE, 6, 0.028), o(0.034), [0, 0.5, 1]), o(0)], false), WHITE, paint); add(skin([loop(...PANE, 6, -0.006), loop(...PANE, 6, 0.03)], false), BLACK, matt);
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop(...PANE, 6, -0.006).slice(0, -1).map((p) => V(...p)), true), 48, 0.017, 4, true), BLACK, matt);
    add(skin([[-0.001, 0.029], [0.003, 0.04], [0.013, 0.041], [0.017, 0.026]].map(([e, d]) => loop(PANE[0] + e, PANE[1] + e, PANE[2] - e, PANE[3] + e, 6, d)), false), BLACK, matt);   // the rubber seen from the seat
    for (const s of [-1, 1]) {
      add(sleek(skin([1.13, 1.25, 1.4, 1.55, 1.66, 1.745].map((y) => { const q = strip(y); return [[s * (FW - 0.03), y, face(FW - 0.03, y) + 0.034], [s * 0.572, y, q[0][1]], ...q.slice(1).map(([x, z]) => [s * x, y, z]), [s * FW, y, face(FW, y)]]; }), s > 0), false), WHITE, paint);
      add(pipe([0.36, 0.55, 0.75, 0.95, 1.13, 1.3, 1.5, 1.72].map((y) => [s * (FW + 0.004), y, face(FW, y) + 0.003]), 0.008, 14, 4), BLACK, matt);   // the rubber between the side and the front
      for (const y of [1.18, 1.32, 1.46, 1.6, 1.68, 0.5, 0.62, 0.74]) add(slab(0.004, 0.009, 0.009), 0x9da3aa, { shine: 0.6, m: at(s * 0.613, y, lerp(on(DOOR, y), on(CORNER, y), 0.62)) });
      add(rbox(0.014, 0.125, 0.062, 0.006), 0x3b2c28, { shine: 0.6, m: at(s * 0.612, 0.885, -0.79) });                                               // the smoked marker lamp
      // the mirrors
      add(pipe([[s * 0.6, 1.27, -0.78], [s * 0.66, 1.27, -0.76], [s * 0.715, 1.3, -0.72]], 0.012, 5, 5), BLACK, plastic); add(pad(0.15, 0.205, 0.055, 0.035, 0.014), BLACK, { shine: 0.1, m: at(s * 0.752, 1.4, -0.7, 0, -s * 0.14) }); add(slab(0.118, 0.17, 0.004), 0xb4c4d4, { ...chrome, m: at(s * 0.756, 1.4, -0.672, 0, -s * 0.14) });
    }
    // the black bumper, the seam of the front lid, the wiper
    add(skin([0.33, 0.35, 0.44, 0.455].map((y, i) => [...xs, ...[...xs].reverse().slice(1).map((x) => -x)].map((x) => [x * 1.012, y, face(x, y) - (i % 3 ? 0.016 : 0.002)])), true), BLACK, { shine: 0.2 });
    add(pipe([...xs, ...[...xs].reverse().slice(1).map((x) => -x)].map((x) => [x, 1.02, face(x, 1.02) - 0.001]), 0.0045, 40, 3), 0x6a7078, matt);
    const wipe = (pts, r) => add(pipe(pts.map(([x, y]) => [x, y, face(x, y) - 0.014]), r, 8, 4), BLACK, matt); wipe([[0.05, 1.12], [0.14, 1.26], [0.23, 1.4]], 0.007); wipe([[0.185, 1.23], [0.235, 1.4], [0.275, 1.58]], 0.0065);
    { const m = at(0, 0.735, face(0, 0.735) - 0.001, -HP + 0.5); add(cyl(0.044, 0.041, 0.012, 20), SILVER, { ...chrome, m }); add(cyl(0.034, 0.034, 0.014, 18), 0x15171a, { shine: 0.3, m }); }   // a plain badge, no name on it
    // the lamps: black boxes like the ones at the back, two lights one over the other, a small indicator
    for (const s of [-1, 1]) {
      const x = 0.385, y = 0.785, m = new THREE.Matrix4().multiplyMatrices(at(s * x, y, face(x, y) + 0.012, 0.03, -s * 0.42, 0), at(0, 0, 0)), put = (g, c, o, dx, dy, dz, rx = 0) => add(g, c, { ...o, m: m.clone().multiply(at(dx, dy, dz, rx)) });
      put(pad(0.17, 0.27, 0.075, 0.05, 0.016, 4), 0x131416, { shine: 0.14 }, 0, 0, 0);
      for (const dy of [0.062, -0.052]) { put(new THREE.TorusGeometry(0.052, 0.007, 5, 18), SILVER, chrome, 0, dy, -0.038); put(new THREE.SphereGeometry(0.05, 16, 4, 0, Math.PI * 2, 0, HP).scale(1, 0.36, 1), 0xfff6e2, { shine: 0.55, glow: 1 }, 0, dy, -0.034, -HP); }
      put(slab(0.09, 0.016, 0.012), 0xf08a12, { shine: 0.5 }, 0, -0.114, -0.036);
    }
  }
  // inside: the black dashboard with its shelf, the light wall in front of the feet
  {
    const xs = [-0.57, -0.4, -0.2, 0, 0.2, 0.4, 0.57], z = (x, y, d) => Math.max(face(Math.min(0.55, Math.abs(x)), y) + d, -1.2);
    add(skin([(x) => [x, 1.15, z(x, 1.15, 0.05)], (x) => [x, 1.125, z(x, 1.15, 0.12)], (x) => [x, 1.09, -0.735], (x) => [x, 1.05, -0.715], (x) => [x, 0.84, -0.7], (x) => [x, 0.825, -0.72], (x) => [x, 0.825, -0.84]].map((f) => xs.map(f)), false), 0x1b1d20, { shine: 0.07 });
    add(rbox(0.8, 0.075, 0.03, 0.02), 0x0a0b0c, { m: at(0, 0.965, -0.703) }); add(rbox(0.82, 0.016, 0.05, 0.007), 0x34373b, { shine: 0.2, m: at(0, 0.925, -0.7) });
    add(slab(1.14, 0.43, 0.02), 0xdfe2e5, { shine: 0.1, m: at(0, 0.62, -0.74) });
  }

  // ---------- the posts with their white boxes, grab handles, belts, yellow loops; the light walls behind the seats ----------
  for (const [z, zb] of [[0.3, 0.232], [1.085, 1.0]]) {
    for (const s of [-1, 1]) {
      add(slab(0.046, 0.72, 0.046), BLACK, { shine: 0.12, m: at(s * 0.578, 1.335, z) }); add(slab(0.05, 0.02, 0.05), STEEL, { shine: 0.5, m: at(s * 0.578, 0.988, z) });
      add(rbox(0.105, 0.643, 0.205, 0.008), WHITE, { ...paint, m: at(s * 0.559, 0.666, zb) });
      for (const y of [0.53, 0.56, 0.84, 0.87]) for (const d of [0.02]) add(slab(0.004, 0.008, 0.008), 0x8d939b, { m: at(s * 0.612, y, zb + 0.05 + d) });
      add(pipe([[s * 0.582, 1.21, z - 0.015], [s * 0.584, 1.212, z - 0.085], [s * 0.584, 1.19, z - 0.118], [s * 0.584, 1.12, z - 0.124], [s * 0.584, 1.05, z - 0.118], [s * 0.584, 1.028, z - 0.085], [s * 0.582, 1.03, z - 0.015]], 0.0145, 12, 6), 0x1b1d20, { shine: 0.25 });
      add(slab(0.045, 0.78, 0.005), 0x101113, { m: at(s * 0.516, 1.29, z + 0.032, 0, 0, s * 0.02) }); add(slab(0.095, 0.135, 0.062), BLACK, { shine: 0.08, m: at(s * 0.462, 0.835, zb + 0.095) });
      const y = 1.553, zh = z + 0.145; add(slab(0.024, 0.15, 0.006), YELLOW, { shine: 0.2, m: at(s * 0.45, y + 0.13, zh) }); add(slab(0.03, 0.06, 0.018), YELLOW, { shine: 0.2, m: at(s * 0.45, y + 0.07, zh) });
      add(new THREE.TorusGeometry(0.044, 0.0115, 5, 14).scale(1.12, 0.92, 1), YELLOW, { shine: 0.3, m: at(s * 0.45, y, zh) });
    }
    for (const y of [1.15, 1.31]) add(cyl(0.012, 0.012, 1.12, 7), BLACK, { shine: 0.15, m: at(0, y, z + 0.022, 0, 0, HP) });
    // pressed ribs in the lower half
    const prof = [[0.34, 0], [0.45, 0]]; for (let i = 0; i < 4; i++) { const y = 0.47 + i * 0.066; prof.push([y, 0], [y + 0.006, 0.009], [y + 0.044, 0.009], [y + 0.05, 0]); } prof.push([0.76, 0], [0.975, 0]);
    add(skin(prof.map(([y, d]) => [-0.52, 0.52].map((x) => [x, y, zb + d + lerp(-0.035, 0.012, (y - 0.41) / 0.57)])), false).toNonIndexed(), 0xeceff1, { shine: 0.3 });
    add(rbox(1.04, 0.022, 0.045, 0.006), WHITE, { ...paint, m: at(0, 0.976, zb + 0.004) });
  }

  // ---------- seats: brown hide, black shells ----------
  const seat = (x, z, w) => {
    const hide = { shine: 0.12 }, y0 = 0.925, h = 0.455, zb = z + 0.19, tilt = 0.07;
    add(pad(w, 0.43, 0.125, 0.06, 0.035), HIDE, { ...hide, m: at(x, 0.692, z - 0.045, HP - 0.04) }); add(slab(w * 0.94, 0.05, 0.38), BLACK, { m: at(x, 0.625, z - 0.04) });
    const back = (dx, dy, dz) => at(x + dx, y0 + dy, zb + dy * tilt + dz, tilt);
    add(pad(w, h, 0.084, 0.085, 0.026, 4), HIDE, { ...hide, m: back(0, h / 2, 0) }); add(pad(w * 0.78, h * 0.72, 0.012, 0.035, 0.004, 2), 0x141517, { shine: 0.05, m: back(0, h * 0.48, 0.0405) });
    for (const dx of [-0.18, 0, 0.18]) { add(slab(0.005, h * 0.7, 0.004), SEAM, { m: back(dx * w * 1.6, h * 0.5, -0.0425) }); add(slab(0.005, 0.004, 0.33), SEAM, { m: at(x + dx * w * 1.6, 0.7555, z - 0.05, -0.04) }); }
  };
  seat(0, 0.03, 0.6); for (const z of ROW) for (const s of [-1, 1]) seat(s * 0.268, z + 0.02, 0.51);
  for (const [z, w, y] of [[0.02, 0.62, 0.41], [ROW[0] - 0.05, 1, 0.34], [ROW[1] + 0.02, 1, 0.34]]) add(slab(w, 0.61 - y, 0.33), 0xeceff1, { shine: 0.2, m: at(0, (0.61 + y) / 2, z) });

  // ---------- the screen for the passengers under the roof ----------
  {
    const m = at(-0.27, 1.6, 0.4, 0.12), put = (g, c, o, x, y, z) => add(g, c, { ...o, m: m.clone().multiply(at(x, y, z)) });
    put(rbox(0.265, 0.17, 0.022, 0.009), BLACK, { shine: 0.2 }, 0, 0, 0); put(slab(0.24, 0.145, 0.004), 0x1f6fc4, { glow: 1 }, 0, 0, 0.011); put(slab(0.085, 0.11, 0.003), 0x8fd4ff, { glow: 1 }, -0.068, 0.002, 0.013); put(slab(0.05, 0.02, 0.003), 0x1b3a5c, {}, -0.068, -0.012, 0.0145);
    for (const [y, w, c] of [[0.045, 0.1, 0xf2f6fa], [0.018, 0.075, 0xffd34a], [-0.009, 0.09, 0xf2f6fa], [-0.036, 0.06, 0x7ff0a8]]) put(slab(w, 0.012, 0.003), c, { glow: 1 }, 0.0 + w / 2, y, 0.013);
    add(cyl(0.012, 0.012, 0.13, 7), BLACK, { m: at(-0.27, 1.745, 0.385) });
  }

  // ---------- below: the axle, the motor, the brakes, the springs ----------
  {
    const y = BLANCO.r, z = BLANCO.rear, X = (g, c, o, x, dy = 0, dz = 0) => add(g, c, { ...o, m: at(x, y + dy, z + dz, 0, 0, HP) });
    X(cyl(0.034, 0.034, 0.96, 10), 0x1d1f22, { shine: 0.2 }, 0);
    X(cyl(0.077, 0.077, 0.26, 22), STEEL, { shine: 0.5 }, -0.13, -0.012, 0.075); X(cyl(0.083, 0.083, 0.028, 22), 0xc6c9cc, { shine: 0.55 }, -0.252, -0.012, 0.075); X(cyl(0.083, 0.083, 0.03, 22), 0xc6c9cc, { shine: 0.55 }, 0.012, -0.012, 0.075); X(cyl(0.071, 0.062, 0.05, 18), 0x15161a, { shine: 0.2 }, -0.288, -0.012, 0.075);
    X(cyl(0.058, 0.075, 0.13, 16), 0x9a9da1, { shine: 0.4 }, 0.09, -0.008, 0.05); add(new THREE.SphereGeometry(0.074, 12, 8).scale(1.25, 1, 1), 0x2a2c30, { shine: 0.15, m: at(0.215, y, z + 0.01) });
    add(slab(0.1, 0.055, 0.004), 0xe7e9ea, { shine: 0.4, m: at(-0.12, y + 0.04, z + 0.134, -0.7) }); for (const dy of [-0.07, 0.055]) X(cyl(0.006, 0.006, 0.3, 6), 0xd6dadd, { shine: 0.8 }, -0.11, dy, 0.13);
    for (const s of [-1, 1]) {
      X(cyl(0.105, 0.105, 0.012, 20), 0x8b9095, { shine: 0.6 }, s * 0.435); add(rbox(0.045, 0.085, 0.06, 0.012), 0xb3181c, { shine: 0.35, m: at(s * 0.425, y + 0.045, z + 0.075, 0.5) });
      for (let i = 0; i < 3; i++) add(slab(0.05, 0.009, 0.62 - i * 0.14), 0x17181a, { m: at(s * 0.36, 0.335 - i * 0.011, z - 0.02) });
      add(cyl(0.015, 0.015, 0.2, 8), 0x2b2d31, { shine: 0.4, m: at(s * 0.4, 0.34, z + 0.13, -0.3) });
    }
    add(rbox(0.5, 0.05, 0.035, 0.01), DARK, { m: at(0, 0.385, z + 0.2) });
  }

  // ---------- wheels ----------
  for (const s of [-1, 1]) {   // a black cover with four bent silver plates
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.rear, m: at(s * 0.53, BLANCO.r, BLANCO.rear, 0, 0, -s * HP) }));
    tyre(put, BLANCO.r, 0.07, 0.166);
    put(new THREE.LatheGeometry([[0.168, 0.052], [0.16, 0.06], [0.155, 0.046], [0.05, 0.05], [0, 0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 26), 0x121316, { shine: 0.2 });
    put(cyl(0.034, 0.03, 0.02, 16).translate(0, 0.062, 0), 0x1c1e21, { shine: 0.45 });
    const inn = [[0.041, 0.02], [0.101, 0.02], [0.12, 0.052], [0.1, 0.1], [0.052, 0.12], [0.02, 0.101], [0.02, 0.041]], rim = [[0.041, 0.0185], [0.108, 0.0185], [0.1475, 0.052], [0.1115, 0.1115], [0.052, 0.1475], [0.0185, 0.108], [0.0185, 0.041]], pos = [];
    const tri = (...q) => { for (const p of q) pos.push(...p); }, up = ([x, z]) => [x, 0.0655, z], dn = ([x, z]) => [x, 0.052, z];
    for (let i = 1; i < 6; i++) tri(up(inn[0]), up(inn[i + 1]), up(inn[i])); for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; tri(up(inn[i]), up(inn[j]), dn(rim[i])); tri(up(inn[j]), dn(rim[j]), dn(rim[i])); }
    for (let k = 0; k < 4; k++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.rotateY(k * HP + 0.35); g.computeVertexNormals(); put(g, 0xb9bec4, { shine: 0.62 }); }
    for (let k = 0; k < 4; k++) put(slab(0.075, 0.008, 0.013).translate(0.082, 0.056, 0).rotateY(k * HP + 0.35), 0x26292d, { shine: 0.4 });
  }
  {
    const F = BLANCO.front, r = BLANCO.r, put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.front, m: at(0, r, F, 0, 0, HP) })), steer = { part: PART.steer };
    tyre(put, r, 0.058, 0.15);
    for (const s of [-1, 1]) { put(new THREE.LatheGeometry([[0.153, 0.05], [0.138, 0.026], [0.05, 0.022], [0.04, 0.05], [0, 0.05]].map(([a, b]) => new THREE.Vector2(a, b)), 20).rotateX(s > 0 ? 0 : Math.PI), 0x1a1c1f, { shine: 0.2 }); put(cyl(0.03, 0.026, 0.02, 12).translate(0, s * 0.055, 0), SILVER, { shine: 0.8 }); }
    const guard = (q, w) => Array.from({ length: 16 }, (_, i) => { const a = -0.12 + 2.75 * i / 15; return Array.from({ length: 7 }, (_, j) => { const u = j / 3 - 1, k = q - 0.045 * Math.abs(u) ** 3; return [u * w, r + k * Math.sin(a), F - k * Math.cos(a)]; }); });
    add(skin(guard(0.312, 0.108), false), WHITE, { ...paint, ...steer }); add(skin(guard(0.3, 0.104), true), DARK, steer);
    for (const s of [-1, 1]) { add(pipe([[s * 0.088, r, F], [s * 0.09, 0.42, F + 0.075], [s * 0.088, 0.72, F + 0.215]], 0.017, 5, 7), 0x25282c, { shine: 0.2, ...steer }); add(cyl(0.03, 0.03, 0.17, 10), 0x34383d, { shine: 0.25, ...steer, m: at(s * 0.09, 0.46, F + 0.094, 0.44) }); }
  }
  return { hubFront: V(0, BLANCO.r, BLANCO.front), hubRear: V(0, BLANCO.r, BLANCO.rear), rear: T };
}

// the windscreen and the clear panes of the canvas, all facing out; the film is never quite flat, so the reflections run
export function blancoGlass() {
  const pos = [], idx = [], patch = (nu, nv, f) => { const o = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j, b = a + 1, c = a + nv + 1; idx.push(a, c, b, b, c, c + 1); } };
  const film = (u, v, k) => 0.006 + 0.0032 * Math.sin(u * k + v * 5) + 0.0022 * Math.sin(u * k * 1.7 - v * 9 + 1);
  { const e = loop(...PANE, 6, 0), n = e.length - 1, m = (PANE[2] + PANE[3]) / 2; patch(n, 3, (u, v) => { const [x, y] = e[Math.round(u * n)], q = v * x, w = lerp(m, y, v); return [q, w, face(q, w) + 0.004]; }); }
  patch(9, 8, (u, v) => wall(-1, lerp(1.6, 1.86, u), lerp(1.205, 1.665, v), film(u, v, 11)));
  patch(16, 7, (u, v) => { const x = lerp(-0.45, 0.45, u), y = lerp(1.205, 1.665, v), p = wall(-1, rearS(0), y, film(u, v, 17)); return [x, y, p[2]]; });
  patch(9, 8, (u, v) => wall(1, lerp(1.86, 1.6, u), lerp(1.205, 1.665, v), film(u, v, 11)));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
