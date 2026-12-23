// The body of the tuk-tuk (0.26.0), after the Ape Calessino that drives tourists: a rounded nose, one curved tub, mudguards, a canvas roof on
// bows with a scalloped fringe, chrome, spoked wheels. All of it is drawn by code into a list of coloured parts; tuktuk.js merges them into one mesh.
// The frame: metres, forward = -z, the ground at y = 0. The seats, the bar, the pedal and the dashboard keep their old places (tuktuk.js).
import * as THREE from 'three';
import { limoParts } from './limo.js';
import { blancoParts } from './blanco.js';
import { monsterParts, sleighParts } from './otherCars.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const HP = Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
export const WHEEL_R = 0.27, FRONT_Z = -1.27, SLOT = { body: 1, lower: 2, roof: 3, rim: 4 }, PART = { front: 1, rear: 2, steer: 3, legF: 4, legH: 5 };

// a part ready to merge. o: { shine, glow, part, slot, pedal: number | (x, y, z) => number, m: Matrix4 }
export function finish(geo, color, o = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (o.m) g.applyMatrix4(o.m);
  const p = g.attributes.position, n = p.count, c = new THREE.Color(color), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  for (const [name, v] of [['aShine', o.shine || 0], ['aGlow', o.glow || 0], ['aPart', o.part || 0], ['aSlot', o.slot || 0]]) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n).fill(v), 1));
  const w = new Float32Array(n); if (typeof o.pedal === 'function') for (let i = 0; i < n; i++) w[i] = o.pedal(p.getX(i), p.getY(i), p.getZ(i)); else if (o.pedal) w.fill(o.pedal);
  g.setAttribute('aPedal', new THREE.BufferAttribute(w, 1));
  return g;
}
export const at = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1));
export const rbox = (w, h, d, r = 0.02, s = 1) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
export const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r1, r0, h, n);
export const pipe = (pts, r, n = 14, s = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, s);

// a skin over rows of points (every row the same length), smooth; flip: the other face is the outer one
export function skin(rows, flip) {
  const w = rows[0].length, pos = [], idx = []; for (const r of rows) for (const p of r) pos.push(p[0], p[1], p[2]);
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const C = { frame: 0x1d1e20, chrome: 0xe4e8ec, tire: 0x17181a, wall: 0xe9e4d8, floor: 0x37393c, under: 0x141517, leather: 0x6b3a22, piping: 0xe8dcc4, lamp: 0xfff1cf, tail: 0xc4120e, amber: 0xf08a12, lining: 0xd9ceb4, fringe: 0xf3ead4 };

// slots: { body, bodyDark, roof, rim } factory colours; ext: m the body is longer than the short one; benches: z of the passenger benches; car: 'tuk' | 'monster' | 'sleigh' | 'limo' | 'blanco'
export function buildShell({ slots, ext, benches, car = 'tuk' }) {
  if (car === 'limo') { const L = []; return { parts: L, ...limoParts(L) }; }
  if (car === 'blanco') { const L = []; return { parts: L, ...blancoParts(L) }; }
  const P = [], add = (g, c, o) => P.push(finish(g, c, o)), paint = { shine: 0.5, slot: SLOT.body }, low = { shine: 0.5, slot: SLOT.lower }, chrome = { shine: 1 };
  const REAR = 1.48 + ext, wz = 0.98 + ext * 0.55;

  const sleigh = car === 'sleigh', small = car === 'tuk'; let hubs = null;

  // ---------- floor and underside ----------
  add(rbox(1.24, 0.09, 2.2 + ext, 0.03, 1), C.floor, { m: at(0, 0.365, 0.35 + ext / 2) });
  if (sleigh) hubs = sleighParts(P, { slots, REAR, gift: benches[0] }); else roofed();

  function roofed() {
  add(rbox(0.8, 0.12, 2 + ext, 0.03, 1), C.under, { m: at(0, 0.27, 0.45 + ext / 2) });
  if (small) add(cyl(0.03, 0.03, 1.2, 8), C.under, { m: at(0, WHEEL_R, wz, 0, 0, HP) });

  // ---------- the nose: an outline seen from above, taken from the bottom to the top ----------
  {
    const rows = [], N = 26, zb = -0.62;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, y = 0.4 + 0.585 * t, belly = Math.sin(Math.min(1, t * 1.05 + 0.12) * Math.PI), over = smooth(t, 0.8, 1);   // the last rows turn in over the top
      const half = 0.565 + 0.05 * belly - 0.05 * over, deep = 0.5 + 0.14 * belly - 0.06 * t - 0.16 * over * over, row = [];
      for (let j = 0; j <= N; j++) { const a = Math.PI * j / N, c = Math.cos(a), s = Math.max(0, Math.sin(a)), e = 0.72; row.push([half * Math.sign(c) * Math.abs(c) ** e, y - 0.012 * over, zb - deep * s ** e]); }
      rows.push(row);
    }
    const last = rows[rows.length - 1]; for (const k of [0.8, 0.45, 0]) rows.push(last.map(([x, y, z]) => [x * (0.3 + 0.7 * k), 0.985 + 0.012 * (1 - k), zb - 0.02 + (z - zb) * k]));   // the shelf under the dashboard
    add(skin(rows, true), slots.body, paint);
    add(rbox(1.14, 0.56, 0.05, 0.02), slots.bodyDark, { ...low, m: at(0, 0.68, -0.62) });   // the wall in front of the driver's feet
    add(pipe(rows[1].map(([x, y, z]) => [x * 1.006, y - 0.01, z - 0.006]), 0.013, 30, 5), C.chrome, chrome);                                    // a chrome line round the lower edge
  }
  // the headlight in its chrome ring, two small lamps, the horn grille, the badge
  const nose = (y) => FRONT_Z + 0.012 + Math.abs(y - 0.7) * 0.12;
  add(new THREE.TorusGeometry(0.108, 0.022, 10, 28), C.chrome, { ...chrome, m: at(0, 0.8, nose(0.8) - 0.035) });
  add(cyl(0.115, 0.1, 0.09, 24), slots.body, { ...paint, m: at(0, 0.8, nose(0.8) + 0.005, -HP) });
  add(new THREE.SphereGeometry(0.104, 20, 8, 0, Math.PI * 2, 0, HP).scale(1, 0.38, 1), C.lamp, { shine: 0.55, glow: 1, m: at(0, 0.8, nose(0.8) - 0.036, -HP) });
  for (const s of [-1, 1]) {
    add(new THREE.SphereGeometry(0.036, 12, 8).scale(1, 1, 0.7), C.amber, { shine: 0.5, m: at(s * 0.36, 0.8, -1.165) });
    add(new THREE.TorusGeometry(0.038, 0.008, 6, 16), C.chrome, { ...chrome, m: at(s * 0.36, 0.8, -1.17, 0, -s * 0.5) });
  }
  for (let i = 0; i < 3; i++) add(rbox(0.26 - i * 0.03, 0.013, 0.02, 0.006, 1), C.chrome, { ...chrome, m: at(0, 0.655 - i * 0.032, nose(0.65) - 0.006) });
  // front bumper
  if (small) add(pipe([[-0.47, 0.44, -1.06], [-0.36, 0.44, -1.24], [-0.2, 0.44, -1.36], [0, 0.44, -1.395], [0.2, 0.44, -1.36], [0.36, 0.44, -1.24], [0.47, 0.44, -1.06]], 0.02, 30, 8), C.chrome, chrome);

  // ---------- mudguards: an arch over a wheel ----------
  const guard = (x, z, w, r, a0, a1, opt, color) => {
    const rows = [], n = 18; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, row = []; for (let j = 0; j <= 8; j++) { const u = j / 4 - 1, q = r - 0.055 * Math.abs(u) ** 3; row.push([x + u * w / 2, WHEEL_R + q * Math.sin(a), z - q * Math.cos(a)]); } rows.push(row); }
    add(skin(rows, false), color, opt); add(skin(rows.map((q) => q.map(([X, Y, Z]) => [X, WHEEL_R + (Y - WHEEL_R) * 0.97, z + (Z - z) * 0.97])), true), C.under, {});
  };
  if (small) guard(0, -1.08, 0.27, 0.325, -0.1, Math.PI * 0.98, low, slots.bodyDark);
  if (small) for (const s of [-1, 1]) {
    guard(s * 0.655, wz, 0.2, 0.345, -0.12, Math.PI + 0.12, low, slots.bodyDark);
    add(new THREE.CircleGeometry(0.33, 20, 0, Math.PI), C.under, { m: at(s * 0.682, WHEEL_R + 0.01, wz, 0, s * HP) });   // the dark well behind the wheel
  }

  // ---------- the tub: a profile led along the sides and round the back ----------
  {
    const R = 0.2, W = 0.655, path = [];   // points from the front left, round the back, to the front right: [x, z, nx, nz]
    const zs = [-0.62, -0.45, -0.3, -0.2, -0.1, 0, 0.12, 0.26, 0.45, 0.8, 1.2, 1.6, 1.9, REAR - R];
    for (const z of zs) path.push([-W, z, -1, 0]);
    for (let i = 1; i <= 7; i++) { const a = HP * i / 7; path.push([-W + R - R * Math.cos(a), REAR - R + R * Math.sin(a), -Math.cos(a), Math.sin(a)]); }
    for (const x of [-0.2, 0, 0.2]) path.push([x, REAR, 0, 1]);
    for (let i = 7; i >= 1; i--) { const a = HP * i / 7; path.push([W - R + R * Math.cos(a), REAR - R + R * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    for (const z of [...zs].reverse()) path.push([W, z, 1, 0]);
    const topOf = (z) => 0.5 + 0.33 * smooth(z, -0.28, 0.2) + 0.3 * smooth(z, REAR - 0.75, REAR - 0.05);
    const PR = [[0, -0.06], [0.04, 0], [0.2, 0.018], [0.45, 0.026], [0.7, 0.02], [0.9, 0.004], [0.97, -0.004], [1, -0.022], [0.985, -0.045], [0.9, -0.055], [0.45, -0.05], [0.02, -0.05]];   // [share of the height, out]
    const rows = path.map(([x, z, nx, nz]) => { const y1 = topOf(z); return PR.map(([h, o]) => [x + nx * o, 0.35 + (y1 - 0.35) * h, z + nz * o]); });
    add(skin(rows, true), slots.body, paint);
    add(pipe(rows.map((r) => [r[7][0], r[7][1] + 0.006, r[7][2]]), 0.012, 80, 5), C.chrome, chrome);   // the chrome edge along the top
    // a pressed line along each side
    for (const s of [-1, 1]) add(rbox(0.014, 0.022, REAR - 0.65, 0.006, 1), C.chrome, { ...chrome, m: at(s * 0.684, 0.7, 0.15 + (REAR - 0.65) / 2) });
  }
  // the back: round tail lights, amber lamps, the bumper, the exhaust
  for (const s of [-1, 1]) {
    add(cyl(0.062, 0.062, 0.05, 20), C.chrome, { ...chrome, m: at(s * 0.42, 0.72, REAR + 0.03, HP) });
    add(new THREE.SphereGeometry(0.054, 16, 6, 0, Math.PI * 2, 0, HP).scale(1, 0.5, 1), C.tail, { shine: 0.5, glow: 2, m: at(s * 0.42, 0.72, REAR + 0.053, HP) });
    add(new THREE.SphereGeometry(0.036, 12, 6, 0, Math.PI * 2, 0, HP).scale(1, 0.5, 1), C.amber, { shine: 0.5, m: at(s * 0.42, 0.6, REAR + 0.022, HP) });
    add(cyl(0.012, 0.012, 0.1, 8), C.chrome, { ...chrome, m: at(s * 0.3, 0.45, REAR + 0.05, HP) });
  }
  add(pipe([[-0.62, 0.45, REAR - 0.03], [-0.5, 0.45, REAR + 0.08], [0, 0.45, REAR + 0.1], [0.5, 0.45, REAR + 0.08], [0.62, 0.45, REAR - 0.03]], 0.022, 30, 8), C.chrome, chrome);
  add(cyl(0.032, 0.036, 0.36, 14), C.chrome, { ...chrome, m: at(0.3, 0.29, REAR - 0.08, HP) }); add(cyl(0.027, 0.027, 0.02, 12), 0x050505, { m: at(0.3, 0.29, REAR + 0.095, HP) });

  // ---------- pillars, windscreen frame, mirrors, wiper ----------
  const bar = { shine: 0.35 };
  for (const s of [-1, 1]) {
    add(pipe([[s * 0.54, 0.95, -0.86], [s * 0.565, 1.3, -0.92], [s * 0.585, 1.62, -0.965], [s * 0.6, 1.87, -0.98]], 0.024), C.frame, bar);
    add(pipe([[s * 0.57, 0.86, REAR - 0.25], [s * 0.605, 1.4, REAR - 0.2], [s * 0.62, 1.87, REAR - 0.22]], 0.022), C.frame, bar);
    add(pipe([[s * 0.625, 0.82, 0.42], [s * 0.64, 1.3, 0.42], [s * 0.63, 1.87, 0.42]], 0.018), C.chrome, chrome);        // the rail one holds when getting in
    add(rbox(0.035, 0.035, 2.4 + ext, 0.012, 1), C.frame, { ...bar, m: at(s * 0.635, 1.865, 0.22 + ext / 2) });
    add(pipe([[s * 0.565, 1.16, -0.9], [s * 0.66, 1.2, -0.94], [s * 0.72, 1.27, -0.95]], 0.009, 8, 6), C.chrome, chrome);
    add(cyl(0.07, 0.062, 0.03, 20), C.chrome, { ...chrome, m: at(s * 0.735, 1.31, -0.955, HP, 0, s * 0.12) });
    add(cyl(0.056, 0.056, 0.006, 20), 0xaebccb, { ...chrome, m: at(s * 0.735, 1.31, -0.937, HP, 0, s * 0.12) });
  }
  add(rbox(1.2, 0.045, 0.045, 0.015), C.frame, { ...bar, m: at(0, 1.86, -0.98) }); add(rbox(1.1, 0.03, 0.035, 0.012), C.frame, { ...bar, m: at(0, 1.005, -0.885) });
  add(rbox(0.012, 0.44, 0.012, 0.004), C.frame, { m: at(0.2, 1.06, -0.915, 0.1, 0, 1.4) });

  // ---------- the canvas roof on its bows, the lining, the fringe ----------
  {
    const z0 = -1.17, z1 = 1.58 + ext, bows = 5, nz = 30, nx = 12, half = 0.735;
    const surf = (x, z, dy = 0) => { const u = Math.abs(x) / half, t = (z - z0) / (z1 - z0), end = Math.min(1, Math.min(t, 1 - t) / 0.05), sag = Math.sin(t * bows * Math.PI) ** 2; return 1.985 + dy - 0.105 * u ** 2.8 - 0.012 * sag * (1 - u * u) - 0.05 * (1 - end) ** 2; };
    const rows = [], inner = []; for (let i = 0; i <= nz; i++) { const z = z0 + (z1 - z0) * i / nz, a = [], b = []; for (let j = 0; j <= nx; j++) { const x = half * Math.sin((j / nx - 0.5) * Math.PI); a.push([x, surf(x, z), z]); b.push([x * 0.985, surf(x, z, -0.028), z]); } rows.push(a); inner.push(b); }
    add(skin(rows, false), slots.roof, { slot: SLOT.roof, shine: 0.06 }); add(skin(inner, true), C.lining, {});
    // the fringe: a strip with a wavy lower edge, on the sides and the back; at the front only a straight band, it must not hang into the view
    const strip = (from, to, n, drop, wavy) => {
      const rowsA = [], N = n * 6; for (let i = 0; i <= N; i++) { const t = i / N, x = from[0] + (to[0] - from[0]) * t, z = from[1] + (to[1] - from[1]) * t, y = 1.985 - 0.105 * Math.min(1, Math.abs(x) / half) ** 2.8 - (Math.abs(z - z0) < 0.02 || Math.abs(z - z1) < 0.02 ? 0.05 : 0); rowsA.push([[x, y + 0.004, z], [x, y - 0.045, z], [x, y - 0.045 - (wavy ? drop * Math.abs(Math.sin(t * n * Math.PI)) ** 0.6 : drop), z]]); }
      const top = rowsA.map((r) => r.slice(0, 2)), bot = rowsA.map((r) => r.slice(1));
      for (const f of [true, false]) { add(skin(top, f), slots.roof, { slot: SLOT.roof }); add(skin(bot, f), C.fringe, {}); }
    };
    const e = half + 0.004; strip([-e, z1], [-e, z0], 22, 0.05, true); strip([e, z0], [e, z1], 22, 0.05, true); strip([e, z1], [-e, z1], 9, 0.05, true); strip([-e, z0], [e, z0], 1, 0.012, false);
    for (let i = 0; i <= bows; i++) { const z = Math.min(z1 - 0.03, Math.max(z0 + 0.03, z0 + (z1 - z0) * i / bows)); add(pipe([-0.7, -0.5, -0.25, 0, 0.25, 0.5, 0.7].map((x) => [x, surf(x, z, -0.036), z]), 0.011, 16, 5), C.frame, bar); }
  }

  }   // roofed

  // ---------- seats: leather with sewn pleats and a light piping ----------
  const hide = sleigh ? 0x7d1420 : C.leather, seat = (w, z, depth, backH, n, y = 0.66) => {
    const q = w / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + q * (i + 0.5); add(rbox(q - 0.004, 0.14, depth, 0.035), hide, { shine: 0.1, m: at(x, y, z) }); add(rbox(q - 0.004, backH, 0.1, 0.035), hide, { shine: 0.1, m: at(x, y + 0.08 + backH / 2, z + depth / 2 + 0.07, -0.12) }); }
    add(pipe([[-w / 2 + 0.03, y + 0.07 + backH, z + depth / 2 + 0.035 + backH * 0.06], [w / 2 - 0.03, y + 0.07 + backH, z + depth / 2 + 0.035 + backH * 0.06]], 0.012, 4, 6), C.piping, {});
    add(pipe([[-w / 2 + 0.03, y + 0.05, z - depth / 2 + 0.005], [w / 2 - 0.03, y + 0.05, z - depth / 2 + 0.005]], 0.01, 4, 6), C.piping, {});
  };
  seat(0.5, -0.02, 0.42, 0.42, 3);
  for (const z of benches) { seat(1.16, z, 0.46, 0.5, 6); add(rbox(1.1, 0.24, 0.05, 0.02, 1), C.frame, { m: at(0, 0.47, z - 0.19) }); }

  // ---------- wheels: tyre, white wall, rim, five openings, hub cap ----------
  const wheel = (x, z, part) => {
    const put = (g, c, o) => { P.push(finish(g, c, { ...o, part, m: at(x, WHEEL_R, z, 0, 0, HP) })); };   // built round the y axis, laid on its side
    const prof = [[0.17, -0.06], [0.19, -0.078], [0.225, -0.08], [0.252, -0.068], [0.268, -0.042], [WHEEL_R, 0], [0.268, 0.042], [0.252, 0.068], [0.225, 0.08], [0.19, 0.078], [0.17, 0.06]].map(([r, y]) => new THREE.Vector2(r, y));
    put(new THREE.LatheGeometry(prof, 28), C.tire, { shine: 0.05 });
    for (const s of [-1, 1]) {
      const ring = (r0, y0, r1, y1) => new THREE.LatheGeometry(s > 0 ? [new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)] : [new THREE.Vector2(r1, -y1), new THREE.Vector2(r0, -y0)], 28);
      const face = (g) => { g.computeVertexNormals(); return g; };
      put(face(ring(0.218, 0.0818, 0.186, 0.0815)), C.wall, { shine: 0.1 });
      put(face(ring(0.182, 0.081, 0.15, 0.066)), slots.rim, { shine: 0.92, slot: SLOT.rim }); put(face(ring(0.15, 0.066, 0.05, 0.05)), slots.rim, { shine: 0.92, slot: SLOT.rim });
      for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; put(new THREE.SphereGeometry(0.03, 10, 4).scale(1.05, 0.12, 0.72).rotateY(-a).translate(Math.cos(a) * 0.108, s * 0.062, Math.sin(a) * 0.108), 0x0c0d0e, {}); }
      put(new THREE.SphereGeometry(0.045, 14, 5, 0, Math.PI * 2, 0, HP).scale(1, 0.6, 1).rotateX(s > 0 ? 0 : Math.PI).translate(0, s * 0.052, 0), C.chrome, { shine: 1 });
    }
  };
  if (car === 'monster') hubs = monsterParts(P, { slots, REAR });
  if (!small) return { parts: P, ...hubs };
  wheel(0, -1.08, PART.front); wheel(-0.65, wz, PART.rear); wheel(0.65, wz, PART.rear);
  for (const s of [-1, 1]) add(pipe([[s * 0.11, WHEEL_R, -1.08], [s * 0.115, 0.45, -1.04], [s * 0.05, 0.6, -0.98]], 0.018, 8, 6), C.chrome, { shine: 1, part: PART.steer });
  return { parts: P, hubFront: V(0, WHEEL_R, -1.08), hubRear: V(0, WHEEL_R, wz), rear: REAR };
}
// the glass between the front pillars, facing forward
export function windscreen() { const rows = []; for (let i = 0; i <= 4; i++) { const t = i / 4, w = 0.535 + 0.05 * t, row = []; for (let j = 0; j <= 8; j++) { const u = j / 4 - 1; row.push([w * u, 1.015 + 0.83 * t, -0.875 - 0.095 * t - 0.02 * (1 - u * u)]); } rows.push(row); } return skin(rows, false); }
