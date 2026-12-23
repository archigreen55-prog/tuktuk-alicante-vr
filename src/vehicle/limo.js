// The long white electric tour tuk-tuk of Alicante (0.32.0), drawn after photos of a real one: a raked windscreen in a white cowl, teardrop lamps, a beak of a
// mudguard, six white bucket seats, open sides, a turquoise tail, a white canvas roof with clear panes. The frame is the cab's (tuktuk.js): the seats, the
// bar and the pedal stay where they are. The writing and the pictures are decals from ONE drawn texture (one draw call).
// The name and the phone are those of a real company, with its consent: see LIMO_TOURS below.
import * as THREE from 'three';
import { finish, at, rbox, pipe, skin, cyl, PART } from './bodyShell.js';

const HP = Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d), smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp;
const WHITE = 0xf3f2ee, BLACK = 0x17181a, CHROME = 0xe4e8ec, TURQ = 0x6fcbe2, HIDE = 0xece7da, SEAM = 0xc9c2b2, LAMP = 0xfff6e2;
export const LIMO = { r: 0.29, front: -1.3, rear: 1.9, tail: 2.36, half: 0.655 };

// ---------- shapes shared by the body and the decals ----------
const paneZ = (y) => -1.06 + (y - 1.06) / 0.7 * 0.3;                             // the raked windscreen
const bow = (x) => -0.035 * (1 - Math.min(1, (x / 0.55) ** 2));                    // and its slight curve
const R0 = -1.08, R1 = 2.44;
const roofHalf = (t) => 0.575 + 0.125 * smooth(t, 0, 0.3);
function roofAt(u, t, dy = 0) {                                                    // u -1..1 across, t 0..1 from the front to the back
  const h = roofHalf(t), a = Math.abs(u); return [h * u, 1.8 + 0.135 * smooth(t, -0.02, 0.38) - 0.05 * (1 - smooth(t, 0, 0.07)) - 0.105 * a ** 2.6 - 0.012 * Math.sin(t * 4 * Math.PI) ** 2 * (1 - a * a) + dy, R0 + (R1 - R0) * t];
}
const SPINE = [[-1.82, 0.575, 0.05], [-1.8, 0.61, 0.125], [-1.72, 0.668, 0.19], [-1.58, 0.722, 0.228], [-1.42, 0.755, 0.236], [-1.22, 0.765, 0.228], [-1.03, 0.73, 0.21]];   // the front mudguard: z, y, half the width
const spine = new THREE.CatmullRomCurve3(SPINE.map((p) => V(...p)));
const beak = (u, t, dy = 0) => { const q = spine.getPoint(t); return [u * q.z, q.y - 0.13 * Math.abs(u) ** 2.4 * Math.min(1, q.z / 0.16) ** 1.5 + dy, q.x]; };
const shield = (s, k, v, out = 0) => [s * (LIMO.half + 0.012 + 0.03 * Math.sin(Math.PI * Math.min(1, v * 1.1)) + out), 0.3 + 0.69 * v, lerp(0.39 + 0.17 * (1 - v) ** 1.6, 0.81 + 0.05 * (1 - v), k)];   // the panel beside the driver: k from its front edge to the back one

export function limoParts(P) {
  const add = (g, c, o) => P.push(finish(g, c, o)), paint = { shine: 0.5 }, chrome = { shine: 1 }, matt = { shine: 0.08 }, bar = { shine: 0.35 }, both = (rows, c, o, c2 = c) => { add(skin(rows, true), c, o); add(skin(rows, false), c2, o); };
  const T = LIMO.tail, W = LIMO.half;

  // ---------- floor, sills, step plates ----------
  add(rbox(1.24, 0.09, 2.4, 0.03), BLACK, { shine: 0.2, m: at(0, 0.365, 0.45) }); add(rbox(0.8, 0.12, 2.7, 0.03), 0x101113, { m: at(0, 0.27, 0.75) });
  for (const s of [-1, 1]) {
    add(rbox(0.05, 0.2, 0.95, 0.012), BLACK, { shine: 0.3, m: at(s * (W - 0.03), 0.4, 1.2) }); add(rbox(0.09, 0.025, 0.9, 0.008), 0xaeb4ba, { shine: 0.75, m: at(s * (W - 0.01), 0.285, 1.2) });
    add(rbox(0.03, 0.05, 1.2, 0.012), 0x2a2c2f, { ...bar, m: at(s * 0.63, 0.355, -0.12) });
  }

  // ---------- the cowl: seen from above from one post to the other, from the bottom to the top ----------
  const cowl = []; for (let i = 0; i <= 12; i++) {
    const t = i / 12, y = 0.42 + 0.58 * t, nose = smooth(y, 0.6, 0.74), row = [];
    const half = [[0.605, -0.79], [0.6, -0.86], [0.565, -0.94], [0.48, -1.005], [0.37, -1.05], [0.27, -1.085], [0.225, -1.1], [0.2, -1.12 - 0.06 * nose], [0.15, -1.13 - 0.105 * nose], [0.08, -1.13 - 0.13 * nose], [0, -1.13 - 0.14 * nose]];
    const pull = (z, x) => lerp(z, Math.max(z, -0.97), (1 - nose) * (1 - smooth(Math.abs(x), 0.2, 0.34))) + 0.05 * (1 - t);
    for (const [x, z] of half) row.push([x, y, pull(z, x)]); for (const [x, z] of [...half].reverse().slice(1)) row.push([-x, y, pull(z, x)]);
    cowl.push(row);
  }
  const top = cowl[cowl.length - 1], lid = (k) => top.map(([x, y, z]) => [x, y + 0.075 * k, lerp(z, Math.abs(x) > 0.55 ? -0.86 : paneZ(1.06) + bow(x) - 0.01, k)]);
  cowl.push(lid(0.35), lid(0.75), lid(1)); add(skin(cowl, true), WHITE, paint);
  for (const s of [-1, 1]) add(pipe(cowl.slice(2, 14).map((r) => { const q = s > 0 ? r[6] : r[r.length - 7]; return [q[0], q[1], q[2] - 0.004]; }), 0.008, 24, 5), BLACK, matt);   // the black piping beside the nose
  add(rbox(1.17, 0.58, 0.04, 0.015), BLACK, { shine: 0.12, m: at(0, 0.7, -0.74) }); add(rbox(1.16, 0.12, 0.26, 0.04, 2), WHITE, { ...paint, m: at(0, 1.02, -0.86) });
  for (const x of [-0.36, -0.28, 0.28, 0.36]) add(cyl(0.017, 0.017, 0.02, 10), BLACK, { shine: 0.3, m: at(x, 1.03, -0.725, HP) });
  // the polished posts, the corner guards at their feet
  for (const s of [-1, 1]) { add(rbox(0.03, 0.62, 0.13, 0.008), CHROME, { ...chrome, m: at(s * 0.612, 0.715, -0.735) }); add(rbox(0.1, 0.62, 0.02, 0.006), CHROME, { ...chrome, m: at(s * 0.57, 0.715, -0.672) }); add(rbox(0.07, 0.05, 0.22, 0.015), BLACK, { m: at(s * 0.6, 0.385, -0.78) }); }

  // ---------- the windscreen frame ----------
  {
    const N = 56, loop = (w0, w1, y0, y1, r, dz) => Array.from({ length: N + 1 }, (_, i) => {
      const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = r, k = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e), v = (s * k + 1) / 2, y = lerp(y0, y1, v), x = c * k * lerp(w0, w1, v); return [x, y, paneZ(y) + bow(x) + dz];
    });
    const o = [0.605, 0.56, 1.05, 1.8], n = [0.5, 0.465, 1.115, 1.73];
    add(skin([loop(...o, 14, 0.05), loop(...o, 14, -0.004), loop(...n, 7, -0.012), loop(...n, 7, 0.05), loop(...o, 14, 0.05)], true), WHITE, paint);
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop(...n, 7, -0.012).slice(0, -1).map((p) => V(...p)), true), 60, 0.015, 5, true), BLACK, matt);
    // the wide foot of the pillar, back to the post
    for (const s of [-1, 1]) {
      const rows = Array.from({ length: 9 }, (_, i) => { const y = 0.98 + 0.8 * i / 8, x = s * lerp(0.605, 0.565, Math.max(0, (y - 1.05) / 0.75)), a = paneZ(y) + bow(x) + 0.01, b = lerp(-0.68, a + 0.075, smooth(y, 0.98, 1.36) ** 0.7); return [[x, y, a], [x, y, b], [x - s * 0.05, y, b], [x - s * 0.05, y, a]]; });
      add(skin(rows, s > 0), WHITE, paint);
    }
    add(pipe([[0.24, 1.07, paneZ(1.07) - 0.05], [0.3, 1.25, paneZ(1.25) - 0.045], [0.34, 1.52, paneZ(1.52) - 0.035]], 0.009, 8, 5), BLACK, matt); add(rbox(0.014, 0.34, 0.02, 0.004), BLACK, { m: at(0.33, 1.42, paneZ(1.42) - 0.03, 0.4, 0, -0.1) });
    add(rbox(0.2, 0.055, 0.03, 0.012), BLACK, { ...bar, m: at(0, 1.71, paneZ(1.71) + 0.09) });   // the inner mirror
  }
  // ---------- lamps, indicators, mirrors ----------
  const lens = (x, y, z, r) => { add(new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, HP).scale(1, 0.42, 1), LAMP, { shine: 0.55, glow: 1, m: at(x, y, z, -HP) }); add(new THREE.TorusGeometry(r, r * 0.13, 8, 26), CHROME, { ...chrome, m: at(x, y, z) }); };
  for (const s of [-1, 1]) {
    add(new THREE.LatheGeometry([[0.078, 0], [0.084, 0.03], [0.082, 0.1], [0.068, 0.2], [0.045, 0.29], [0.02, 0.35], [0, 0.365]].map(([r, y]) => new THREE.Vector2(r, y)), 24), CHROME, { ...chrome, m: at(s * 0.635, 0.925, -1.12, HP + 0.04, 0, 0) }); lens(s * 0.635, 0.925, -1.122, 0.076);
    add(cyl(0.014, 0.014, 0.12, 8), BLACK, { m: at(s * 0.6, 0.79, -0.92, 0, 0, HP) }); add(new THREE.SphereGeometry(0.034, 12, 8).scale(1.1, 1, 0.9), 0xf08a12, { shine: 0.5, m: at(s * 0.665, 0.79, -0.92) });
    add(pipe([[s * 0.6, 1.0, -0.76], [s * 0.66, 1.1, -0.74], [s * 0.74, 1.16, -0.68], [s * 0.8, 1.2, -0.64]], 0.011, 10, 6), BLACK, bar);
    add(rbox(0.2, 0.14, 0.05, 0.035, 2), BLACK, { shine: 0.3, m: at(s * 0.82, 1.24, -0.62, 0, -s * 0.12) }); add(rbox(0.17, 0.11, 0.006, 0.02), 0xb4c4d4, { ...chrome, m: at(s * 0.823, 1.24, -0.592, 0, -s * 0.12) });
  }
  add(new THREE.LatheGeometry([[0.05, 0.14], [0.09, 0.09], [0.105, 0.02], [0.1, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24), CHROME, { ...chrome, m: at(0, 0.945, -1.335, HP) }); lens(0, 0.945, -1.336, 0.098);
  add(new THREE.TorusGeometry(0.05, 0.012, 8, 22).scale(1.5, 0.7, 1), CHROME, { ...chrome, m: at(0, 0.805, -1.275) }); add(new THREE.SphereGeometry(0.045, 14, 6).scale(1.5, 0.6, 0.3), 0x2a2c2f, { shine: 0.5, m: at(0, 0.805, -1.272) });

  // ---------- the front mudguard, the fork, the front wheel ----------
  const guard = (dy) => Array.from({ length: 19 }, (_, i) => Array.from({ length: 13 }, (_, j) => beak(j / 6 - 1, i / 18, dy)));
  add(skin(guard(0), false), WHITE, paint); add(skin(guard(-0.014), true), 0x141517, {});
  { const F = LIMO.front, put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.front, m: at(0, LIMO.r, F, 0, 0, HP) }));
    tyre(put, LIMO.r, 0.075, 0.175, 0.02);
    for (const s of [-1, 1]) {
      put(new THREE.LatheGeometry([[0.178, 0.058], [0.165, 0.05], [0.16, 0.024], [0.05, 0.03], [0.04, 0.055], [0, 0.056]].map(([r, y]) => new THREE.Vector2(r, y)), 26).rotateX(s > 0 ? 0 : Math.PI), BLACK, { shine: 0.3 });
      put(cyl(0.118, 0.118, 0.008, 24).translate(0, s * 0.066, 0), 0x8a6a50, { shine: 0.45 }); put(cyl(0.05, 0.05, 0.014, 16).translate(0, s * 0.072, 0), 0x9aa0a6, { shine: 0.7 });
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; put(cyl(0.013, 0.013, 0.012, 8).translate(Math.cos(a) * 0.084, s * 0.069, Math.sin(a) * 0.084), BLACK, {}); }
      add(pipe([[s * 0.112, LIMO.r, F], [s * 0.112, 0.48, F + 0.085]], 0.026, 2, 10), 0xb9bec4, { shine: 0.75, part: PART.steer }); add(pipe([[s * 0.112, 0.47, F + 0.08], [s * 0.112, 0.7, F + 0.18]], 0.018, 2, 8), CHROME, { ...chrome, part: PART.steer }); add(rbox(0.035, 0.1, 0.06, 0.012), 0x8d9399, { shine: 0.6, part: PART.steer, m: at(s * 0.105, 0.36, F + 0.11, -0.4) });
    }
  }

  // ---------- the panels beside the driver, their rails ----------
  for (const s of [-1, 1]) {
    const face = (out) => Array.from({ length: 15 }, (_, i) => Array.from({ length: 7 }, (_, k) => shield(s, k / 6, i / 14, out)));
    add(skin(face(0), s > 0), WHITE, paint); add(skin(face(-0.03), s < 0), 0x222427, matt);
    const edge = [...Array.from({ length: 9 }, (_, i) => shield(s, 0, i / 8, -0.013)), ...Array.from({ length: 3 }, (_, i) => shield(s, (i + 1) / 4, 1, -0.013)), ...Array.from({ length: 9 }, (_, i) => shield(s, 1, 1 - i / 8, -0.013))];
    add(pipe(edge, 0.017, 44, 6), WHITE, paint);
    for (const [y, q] of [[1.06, 0], [1.125, 0.012]]) add(pipe([[s * 0.66, 0.97, 0.47], [s * 0.665, y - 0.015, 0.46 - q], [s * 0.655, y, 0.56], [s * 0.655, y, 0.76], [s * 0.6, y, 0.86 + q], [s * 0.5, y, 0.88 + q], [s * 0.42, y, 0.8], [s * 0.42, y - 0.03, 0.66]], 0.014, 26, 6), CHROME, chrome);
    add(cyl(0.012, 0.012, 0.16, 8), CHROME, { ...chrome, m: at(s * 0.655, 1.04, 0.74) });
  }

  // ---------- the tail: a turquoise box over the wheels, a black skirt, lamps, rails, posts ----------
  {
    const R = 0.07, w = W - 0.005, z0 = 1.5, path = [[-w, z0], [-w, 1.7], [-w, 2.0], [-w, T - R]];
    for (let i = 1; i <= 4; i++) { const a = HP * i / 4; path.push([-w + R - R * Math.cos(a), T - R + R * Math.sin(a)]); } path.push([0, T]);
    for (let i = 4; i >= 1; i--) { const a = HP * i / 4; path.push([w - R + R * Math.cos(a), T - R + R * Math.sin(a)]); } path.push([w, T - R], [w, 2.0], [w, 1.7], [w, z0]);
    const wall = (y0, y1, k = 1) => path.map(([x, z]) => [[x * k, y0, z], [x * k, y1, z]]), hem = (y) => path.map(([x, z]) => [[x, y, z], [x * 0.93, y, z > T - R - 0.01 ? z - 0.05 : z]]);
    add(skin(wall(0.47, 0.965), false), TURQ, paint); add(skin(wall(0.47, 0.965, 0.93), true), WHITE, {}); add(skin(hem(0.965), false), TURQ, paint);
    for (const s of [-1, 1]) add(rbox(0.05, 0.6, 0.03, 0.008), BLACK, { m: at(s * (W - 0.03), 0.68, z0) });
    add(rbox(1.33, 0.19, 0.16, 0.03), BLACK, { shine: 0.15, m: at(0, 0.385, T - 0.05) }); for (const s of [-1, 1]) { add(rbox(0.05, 0.17, 0.26, 0.015), BLACK, { shine: 0.15, m: at(s * (W - 0.015), 0.385, 2.24) }); add(rbox(0.16, 0.2, 0.012, 0.003), 0x101113, { m: at(s * 0.58, 0.24, 2.23) }); add(rbox(0.09, 0.028, 0.012, 0.004), 0xa81410, { shine: 0.4, m: at(s * 0.36, 0.34, T + 0.032) }); }
    for (const s of [-1, 1]) for (const [y, c, g] of [[0.815, 0xd8140e, 2], [0.665, 0xf0920f, 0]]) { add(rbox(0.125, 0.125, 0.03, 0.02), BLACK, { shine: 0.3, m: at(s * 0.535, y, T + 0.006) }); add(rbox(0.1, 0.1, 0.03, 0.018, 2), c, { shine: 0.45, glow: g, m: at(s * 0.535, y, T + 0.018) }); }
    for (const [y, d] of [[1.03, 0], [1.1, 0]]) add(pipe([[-W + 0.03, y, z0 + 0.04], [-W, y, z0 + 0.16], [-W, y, 2.1], [-W + 0.02, y, T - 0.06 + d], [-W + 0.12, y, T - 0.01], [0, y, T - 0.01], [W - 0.12, y, T - 0.01], [W - 0.02, y, T - 0.06 + d], [W, y, 2.1], [W, y, z0 + 0.16], [W - 0.03, y, z0 + 0.04]], 0.013, 48, 6), CHROME, chrome);
    for (const [x, z] of [[W, z0 + 0.1], [W, 1.95], [W - 0.07, T - 0.02], [0.2, T - 0.01]]) for (const s of [-1, 1]) add(cyl(0.011, 0.011, 0.15, 7), CHROME, { ...chrome, m: at(s * x, 1.03, z) });
    for (const s of [-1, 1]) add(rbox(0.065, 0.95, 0.065, 0.012), BLACK, { ...bar, m: at(s * 0.585, 1.4, 2.2) });
    // the bright arches over the rear wheels, the dark behind them
    for (const s of [-1, 1]) {
      const arch = (r, k) => Array.from({ length: 19 }, (_, i) => { const a = -0.06 + (Math.PI + 0.12) * i / 18; return Array.from({ length: 6 }, (_, j) => { const u = j / 5, q = r - 0.03 * u ** 3; return [s * (0.6 + 0.115 * u), LIMO.r + q * Math.sin(a) * 0.97, LIMO.rear - q * Math.cos(a) * k]; }); });
      add(skin(arch(0.352, 1), s < 0), 0xb9c0c7, { shine: 0.78 }); add(skin(arch(0.34, 1), s > 0), 0x101113, {}); add(new THREE.CircleGeometry(0.34, 22, 0, Math.PI), 0x0c0d0e, { m: at(s * (W + 0.004), LIMO.r, LIMO.rear, 0, s * HP) });
    }
  }
  add(cyl(0.03, 0.03, 1.2, 8), 0x141517, { m: at(0, LIMO.r, LIMO.rear, 0, 0, HP) });
  for (const s of [-1, 1]) {   // alloy wheels with paired spokes
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.rear, m: at(s * 0.625, LIMO.r, LIMO.rear, 0, 0, -s * HP) })), SILVER = 0xc9ced4;
    tyre(put, LIMO.r, 0.078, 0.2, 0.012);
    put(new THREE.LatheGeometry([[0.2, 0.066], [0.192, 0.07], [0.184, 0.05], [0.18, -0.03]].map(([r, y]) => new THREE.Vector2(r, y)), 30), SILVER, { shine: 0.75 }); put(new THREE.CircleGeometry(0.182, 26).rotateX(-HP).translate(0, 0.012, 0), 0x1a1b1d, { shine: 0.2 });
    for (let i = 0; i < 7; i++) for (const k of [-1, 1]) put(slab(0.15, 0.022, 0.017).translate(0.112, 0.056, k * 0.017).rotateY(i * Math.PI * 2 / 7 + k * 0.05), SILVER, { shine: 0.72 });
    put(cyl(0.046, 0.04, 0.03, 18).translate(0, 0.058, 0), SILVER, { shine: 0.75 }); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; put(cyl(0.007, 0.007, 0.01, 6).translate(Math.cos(a) * 0.029, 0.075, Math.sin(a) * 0.029), 0x2a2c2f, {}); }
  }

  // ---------- the canvas roof: white, clear panes (decals), the straight skirt, the frame inside ----------
  {
    const nz = 34, nx = 16, out = [], inn = [];
    for (let i = 0; i <= nz; i++) { const t = i / nz, a = [], b = []; for (let j = 0; j <= nx; j++) { const u = Math.sin((j / nx - 0.5) * Math.PI); a.push(roofAt(u, t)); b.push(roofAt(u * 0.985, t, -0.02)); } out.push(a); inn.push(b); }
    add(skin(out, false), WHITE, { shine: 0.12 }); add(skin(inn, true), 0xe3dcc8, {});
    const drop = (t) => 0.075 + 0.03 * smooth(t, 0.1, 0.5), rim = (p, d, k = 1.006) => [[p[0] * k, p[1] + 0.003, p[2]], [p[0] * k * 1.006, p[1] - d * 0.5, p[2]], [p[0] * k, p[1] - d, p[2]]];
    for (const j of [0, nx]) both(out.map((r, i) => rim(r[j], drop(i / nz))), WHITE, { shine: 0.12 });
    both(out[nz].map((p) => { const y = 1.665; return [[p[0], p[1] + 0.003, R1 + 0.002], [p[0], (p[1] + y) / 2, R1 + 0.012], [p[0], Math.min(p[1] - 0.09, y + 0.03), R1 + 0.004]]; }), WHITE, { shine: 0.12 });
    both(out[0].map((p) => [[p[0], p[1] + 0.003, R0], [p[0], p[1] - 0.05, R0 + 0.012]]), WHITE, { shine: 0.12 });
    add(pipe(out[0].map((p) => [p[0], p[1] - 0.004, R0 - 0.004]), 0.012, 20, 6), SEAM, {});
    for (const t of [0.07, 0.3, 0.52, 0.74, 0.95]) { add(pipe(Array.from({ length: 9 }, (_, i) => roofAt(i / 4 - 1, t, -0.034)), 0.014, 16, 6), 0xdfe3e6, { shine: 0.4 }); add(pipe(Array.from({ length: 13 }, (_, i) => roofAt(i / 6 - 1, t, 0.002)), 0.005, 18, 4), SEAM, {}); }
    for (const s of [-1, 1]) { add(pipe(Array.from({ length: 10 }, (_, i) => { const p = roofAt(s, i / 9 * 0.97 + 0.01, -0.03); return [p[0] - s * 0.03, p[1], p[2]]; }), 0.017, 24, 6), 0xdfe3e6, { shine: 0.4 }); add(pipe([[s * 0.5, 1.74, -0.7], [s * 0.53, 1.76, -0.4], [s * 0.6, 1.78, 0.1]], 0.011, 8, 6), BLACK, bar); }
  }

  // ---------- seats: white hide, head rests, black belts ----------
  const seat = (x, z, w, tall) => {
    const y = 0.66, hide = { shine: 0.1 }, lean = 0.2, b = tall ? 0.6 : 0.5, zb = z + 0.27, back = (dy, dz) => at(x, y + 0.05 + dy * Math.cos(lean), zb + dy * Math.sin(lean) + dz, lean);
    add(rbox(w, 0.13, 0.47, 0.055, 2), HIDE, { ...hide, m: at(x, y, z, -0.05) }); add(rbox(w * 0.56, 0.02, 0.36, 0.009), 0xf5f1e7, { ...hide, m: at(x, y + 0.062, z - 0.02, -0.05) });
    for (const s of [-1, 1]) add(pipe([[x + s * w * 0.3, y + 0.055, z - 0.21], [x + s * w * 0.3, y + 0.07, z], [x + s * w * 0.3, y + 0.072, z + 0.17]], 0.005, 6, 4), SEAM, {});
    add(rbox(w * 0.96, b, 0.12, 0.05, 2), HIDE, { ...hide, m: back(b / 2, 0) }); add(rbox(w * 0.54, b * 0.8, 0.02, 0.009), 0xf5f1e7, { ...hide, m: back(b * 0.52, -0.058) });
    for (const s of [-1, 1]) add(slab(0.008, b * 0.86, 0.008), SEAM, { m: at(x + s * w * 0.3, y + 0.05 + b * 0.5 * Math.cos(lean), zb + b * 0.5 * Math.sin(lean) - 0.061, lean) });
    add(rbox(w * (tall ? 0.72 : 0.56), 0.18, 0.095, 0.045, 2), HIDE, { ...hide, m: back(b + (tall ? 0.055 : 0.1), -0.005) });
    add(slab(0.05, 0.012, 0.05), 0x1b1c1f, { m: at(x + w * 0.44, y + 0.075, z + 0.14) });
  };
  const belt = (x, z, h) => { add(slab(0.045, h, 0.008), 0x141517, { m: at(x, 0.7 + h / 2, z + 0.205 + h * 0.1, 0.2) }); add(slab(0.045, 0.012, 0.16), 0x141517, { m: at(x, 0.7 + h, z + 0.29 + h * 0.2) }); add(slab(0.045, h, 0.008), 0x141517, { m: at(x, 0.7 + h / 2, z + 0.355 + h * 0.1, 0.2) }); };
  seat(0, -0.02, 0.5, true); add(rbox(0.5, 0.2, 0.42, 0.03), BLACK, { shine: 0.2, m: at(0, 0.5, 0.05) }); add(rbox(0.74, 0.16, 0.36, 0.02), 0x1f2124, { shine: 0.2, m: at(0, 0.48, 0.38) });
  for (const s of [-1, 1]) { for (const [z, c] of [[0.3, 0xd8dde2], [0.38, 0xc33a2a], [0.45, 0x3a8a4a]]) add(cyl(0.014, 0.014, 0.012, 8), c, { shine: 0.5, m: at(s * 0.374, 0.5, z, 0, 0, HP) }); add(pipe([[s * 0.24, 0.72, 0.17], [s * 0.27, 0.95, 0.33], [s * 0.25, 1.28, 0.4]], 0.016, 10, 5), 0x141517, {}); }
  for (const z of [0.98, 1.83]) {
    for (const s of [-1, 1]) { seat(s * 0.285, z, 0.5, false); belt(s * 0.4, z, 0.5); belt(s * 0.17, z, 0.5); add(rbox(0.05, 0.05, 0.3, 0.02), 0x1f2124, { shine: 0.15, m: at(s * 0.565, 0.86, z + 0.05) }); }
    add(rbox(1.0, 0.18, 0.38, 0.02), BLACK, { shine: 0.15, m: at(0, 0.5, z + 0.04) });
  }
  return { hubFront: V(0, LIMO.r, LIMO.front), hubRear: V(0, LIMO.r, LIMO.rear), rear: T };
}
function tyre(put, R, w, r, treads) {
  put(new THREE.LatheGeometry([[r, -w * 0.75], [r + 0.02, -w], [R - 0.045, -w], [R - 0.015, -w * 0.82], [R - 0.002, -w * 0.5], [R, 0], [R - 0.002, w * 0.5], [R - 0.015, w * 0.82], [R - 0.045, w], [r + 0.02, w], [r, w * 0.75]].map(([a, b]) => new THREE.Vector2(a, b)), 32), 0x17181a, { shine: 0.05 });
  for (const y of [-0.35, 0.35]) put(new THREE.TorusGeometry(R - 0.001, 0.003, 3, 28).rotateX(HP).translate(0, y * w, 0), 0x08090a, {});
}
// the glass between the frame, facing forward
export function limoGlass() { return skin(Array.from({ length: 5 }, (_, i) => { const y = 1.105 + 0.635 * i / 4; return Array.from({ length: 9 }, (_, j) => { const x = (j / 4 - 1) * lerp(0.505, 0.47, i / 4); return [x, y, paneZ(y) + bow(x) - 0.006]; }); }), false); }

// ---------- the decals ----------
const S = 1024, RECT = { logo: [0, 0, 300, 300], shieldL: [300, 0, 220, 400], shieldR: [520, 0, 220, 400], pane: [744, 0, 280, 200], back: [0, 410, 640, 300], sideL: [0, 714, 460, 226], sideR: [464, 714, 460, 226], sill: [0, 944, 620, 80], valance: [644, 410, 380, 80] };
let art = null;
function drawArt(B) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), blue = '#6fcbe2', navy = '#14406e';
  const at2 = (name, fn) => { const [x, y, w, h] = RECT[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); };
  const font = (px, w = 900) => { g.font = `${w} ${px}px "Arial Narrow", "Roboto Condensed", system-ui, sans-serif`; };
  const fit = (text, x, y, w, px, color) => { g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; font(px); const k = Math.min(1.15, w / (g.measureText(text).width || 1)); g.save(); g.translate(x, y); g.scale(k, 1); g.fillText(text, 0, 0); g.restore(); };
  // the round badge: a white ring with letters round it, a blue tuk-tuk from the front
  const badge = (cx, cy, r, disc = '#ffffff') => {
    g.save(); g.translate(cx, cy); g.scale(r / 100, r / 100); g.fillStyle = disc; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = navy; g.beginPath(); g.arc(0, 0, 95, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 60, 0, 7); g.stroke();
    g.fillStyle = navy; g.textAlign = 'center'; g.textBaseline = 'middle'; font(31);
    const ring = (text, up) => { const W = [...text].map((c) => g.measureText(c).width + 3), sum = W.reduce((a, b) => a + b, 0), k = Math.min(1 / 74, 2.45 / sum); let at = -sum / 2; [...text].forEach((ch, i) => { const a = (at + W[i] / 2) * k; at += W[i]; g.save(); g.rotate(up ? a : -a); g.translate(0, up ? -77 : 77); g.fillText(ch, 0, 1); g.restore(); }); };
    ring(B.top, true); ring(B.bottom, false); font(20); g.fillText('★', -78, 4); g.fillText('★', 78, 4);
    g.fillStyle = '#1c66b4'; g.beginPath(); g.roundRect(-36, -4, 72, 40, 10); g.fill(); g.fillStyle = '#e9eef2'; g.beginPath(); g.roundRect(-38, -44, 76, 13, 6); g.fill(); g.fillStyle = '#26323e'; g.beginPath(); g.moveTo(-30, -30); g.lineTo(30, -30); g.lineTo(34, -5); g.lineTo(-34, -5); g.fill();
    g.fillStyle = '#9fc7e4'; g.beginPath(); g.moveTo(-24, -26); g.lineTo(24, -26); g.lineTo(27, -9); g.lineTo(-27, -9); g.fill(); g.fillStyle = '#ffd34a'; g.fillRect(-36, 10, 72, 5); g.fillStyle = '#fff'; for (const x of [-24, 24]) { g.beginPath(); g.arc(x, 20, 7, 0, 7); g.fill(); } g.fillStyle = '#15181c'; g.fillRect(-6, 12, 12, 34); for (const x of [-32, 24]) g.fillRect(x, 36, 8, 12);
    g.restore();
  };
  const phone = (x, y, r) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#25b648'; g.beginPath(); g.arc(x, y, r * 0.86, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.26; g.lineCap = 'round'; g.beginPath(); g.arc(x + r * 0.22, y - r * 0.22, r * 0.62, 1.75, 2.95); g.stroke(); };
  const palm = (x, y, h) => { g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.92)'; g.lineWidth = h * 0.055; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * 0.1, y - h * 0.5, x + h * 0.02, y - h); g.stroke(); for (let i = 0; i < 8; i++) { const a = Math.PI + i / 7 * Math.PI, c = Math.cos(a), s = Math.sin(a) * 0.55; g.lineWidth = h * 0.05; g.beginPath(); g.moveTo(x + h * 0.02, y - h); g.quadraticCurveTo(x + c * h * 0.25, y - h + s * h * 0.42 - h * 0.06, x + c * h * 0.44, y - h + s * h * 0.2 + h * 0.15); g.stroke(); } };
  at2('logo', (w, h) => badge(w / 2, h / 2, w / 2 - 4));
  for (const [name, flip] of [['shieldL', false], ['shieldR', true]]) at2(name, (w, h) => {   // turquoise with a white bay along the front edge and at the foot
    g.fillStyle = blue; g.fillRect(0, 0, w, h); g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = '#f3f2ee'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.06); g.bezierCurveTo(w * 0.05, h * 0.4, w * 0.05, h * 0.62, w * 0.5, h * 0.72); g.bezierCurveTo(w * 0.8, h * 0.76, w * 0.96, h * 0.66, w, h * 0.6); g.lineTo(w, h); g.fill(); g.restore(); badge(w * 0.5, h * 0.42, w * 0.455);
  });
  at2('pane', (w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#8d959b'); q.addColorStop(0.45, '#c3cad0'); q.addColorStop(0.55, '#99a2a9'); q.addColorStop(1, '#7c858c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(i * 45, 0); g.bezierCurveTo(i * 45 + 40, h * 0.3, i * 45 - 25, h * 0.6, i * 45 + 25, h); g.stroke(); } g.strokeStyle = '#f3f2ee'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); });
  at2('back', (w, h) => {
    g.fillStyle = blue; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.92)'; const base = h - 6; for (const [x, bw, bh] of [[215, 34, 30], [250, 26, 46], [278, 40, 26], [322, 30, 38], [356, 46, 24]]) { g.fillRect(x, base - bh, bw, bh); g.beginPath(); g.moveTo(x - 3, base - bh); g.lineTo(x + bw / 2, base - bh - 13); g.lineTo(x + bw + 3, base - bh); g.fill(); } g.fillStyle = blue; for (let x = 222; x < 400; x += 15) g.fillRect(x, base - 17, 5, 7);
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, h - 5 + Math.sin(x / 14) * 2); g.stroke();
    for (const [x, k] of [[60, 78], [112, 104], [165, 70], [430, 72], [482, 104], [540, 84], [596, 62]]) palm(x, h - 6, k);
    badge(w * 0.4, h * 0.27, 74); g.fillStyle = '#fff'; g.beginPath(); g.arc(w * 0.72, h * 0.27, 62, 0, 7); g.fill(); g.strokeStyle = '#15181c'; g.lineWidth = 5; g.beginPath(); g.arc(w * 0.72, h * 0.27, 57, 0, 7); g.stroke(); fit(B.number, w * 0.72, h * 0.28, 88, 82, '#15181c'); badge(44, 46, 34); badge(w - 44, 46, 34); if (B.web) fit(B.web, w * 0.43, h * 0.585, 330, 24, '#fff');
  });
  for (const [name, rearLeft] of [['sideL', false], ['sideR', true]]) at2(name, (w, h) => {   // the badge towards the tail, the words towards the driver
    g.fillStyle = blue; g.fillRect(0, 0, w, h); g.save(); if (rearLeft) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = '#f3f2ee'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.72); g.bezierCurveTo(w * 0.3, h * 0.9, w * 0.5, h * 0.62, w * 0.72, h * 0.6); g.bezierCurveTo(w * 0.86, h * 0.6, w * 0.95, h * 0.7, w, h * 0.8); g.lineTo(w, h); g.fill(); g.restore();
    const X = (k) => (rearLeft ? 1 - k : k) * w; badge(X(0.85), h * 0.33, 56); const m = X(0.36), n = [B.web, B.phone, B.book].filter(Boolean); n.forEach((s, i) => fit(s, m, h * (n.length > 1 ? 0.15 + i * 0.17 : 0.36), w * 0.6, i === 2 ? 40 : n.length > 1 ? 30 : 54, '#fff'));
  });
  at2('sill', (w, h) => { g.fillStyle = '#17181a'; g.fillRect(0, 0, w, h); fit(B.phone || 'ALICANTE', B.phone ? w * 0.56 : w / 2, h * 0.54, w * 0.8, 74, '#fff'); if (B.phone) phone(46, h / 2, 34); });
  at2('valance', (w, h) => { g.fillStyle = '#f3f2ee'; g.fillRect(0, 0, w, h); fit(B.phone || 'ALICANTE', w / 2, h * 0.54, w * 0.94, 70, '#15181c'); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// the company agreed to its name and phone in the game (the owner, 22.12.2026). To take them off: globalThis.LIMO_BRAND = { bottom: 'ALICANTE', phone: '', web: '', book: 'ALICANTE' }
const LIMO_TOURS = { top: 'TUK TUK', bottom: 'LIMO TOURS', phone: '+34 628 10 15 60', web: 'WWW.TUKTUKLIMOTOURS.COM', book: 'BOOK NOW', number: '40' };
export const brand = () => ({ ...LIMO_TOURS, ...(globalThis.LIMO_BRAND || {}) });

export function limoDecals() {
  if (!art) art = drawArt(brand());
  const pos = [], uv = [], idx = [], T = LIMO.tail, W = LIMO.half;
  // f(u, v): u from the left to the right and v upwards as the reader sees it
  const patch = (name, nu, nv, f) => { const [x, y, w, h] = RECT[name], o = pos.length / 3, e = 1.5; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; pos.push(...f(u, v)); uv.push((x + e + u * (w - 2 * e)) / S, 1 - (y + e + (1 - v) * (h - 2 * e)) / S); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); } };
  for (const s of [-1, 1]) {
    const read = (u) => (s > 0 ? 1 - u : u);   // on the right side the words run from the tail to the front
    patch(s > 0 ? 'shieldR' : 'shieldL', 6, 14, (u, v) => shield(s, 0.03 + 0.94 * read(u), 0.005 + 0.98 * v, 0.004));
    patch(s > 0 ? 'sideR' : 'sideL', 4, 2, (u, v) => [s * (W - 0.001), 0.5 + 0.455 * v, 1.52 + 0.76 * read(u)]);
    patch('sill', 2, 1, (u, v) => [s * (W - 0.002), 0.32 + 0.16 * v, 0.84 + 0.7 * read(u)]);
    for (const [a, b] of [[0.32, 0.505], [0.535, 0.725], [0.755, 0.93]]) patch('pane', 10, 14, (u, v) => roofAt(s > 0 ? 0.26 + 0.55 * u : -0.81 + 0.55 * u, b - (b - a) * v, 0.014));
  }
  patch('back', 2, 1, (u, v) => [-0.465 + 0.93 * u, 0.49 + 0.455 * v, T + 0.004]);
  patch('valance', 8, 2, (u, v) => [-0.52 + 1.04 * u, 1.69 + 0.13 * v, R1 + 0.02 - 0.006 * Math.abs(v - 0.5)]);
  patch('logo', 6, 6, (u, v) => beak(0.62 - 1.24 * u, 0.3 + 0.3 * v, 0.004));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ map: art, specular: 0x333333, shininess: 50, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -3 })); m.name = 'tuktuk decals'; return m;
}
