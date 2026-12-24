// The electric tour tuk-tuk with three rows of seats (0.90.0), measured and drawn after photos of a real one from the front, the side, the back and inside:
// a white cowl with a black band, a grille and lens lamps, a beak over the front wheel, open sides, a chequer-plate floor, quilted brown seats, a screen for
// the passengers behind the driver's head, a cream canvas with dark panes, the spare wheel in its cover, the silver motor on the axle.
// Several drivers may own the same vehicle: the colours, the name on it and the plate come from a row of fleet.js.
// The cab keeps the frame of tuktuk.js (the driver's hip, the bar, the pedal); the passengers sit where the real seats are: GT.seats.
import * as THREE from 'three';
import { finish, at, rbox, pipe, skin, cyl, PART, SLOT } from './bodyShell.js';

const HP = Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), slab = (w, h, d) => new THREE.BoxGeometry(w, h, d), smooth = THREE.MathUtils.smoothstep, lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const LINING = 0xe2ddc2, BLACK = 0x17181a, GLOSS = 0x101114, SILVER = 0xc9ced4, STEEL = 0xaeb1b4, DARK = 0x0d0e10, FILM = 0xa8a49a, SEAM = 0x6f3b28;
const SIDES = [-1, 1];
// what tuktuk.js and tukStyle.js ask of a model
export const GT = {
  r: 0.243, front: -1.097, rear: 1.668, tail: 2.04, half: 0.652, seats: [[0.66, 0.87], [1.5, 0.885]].flatMap(([z, y]) => SIDES.map((s) => ({ x: s * 0.27, y, z, top: 1.79 }))),
  plate: { y: 0.66, z: 0.012, w: 0.52, h: 0.107 }, dash: { y: 1.185, z: -0.742, tilt: -0.45 }, shadow: [1.32, 1, 0.4], roof: [0.635, 1.76, -0.46, 2.03], parts: gtParts, glass: gtGlass, decals: gtDecals,
};

// ---------- the front: one surface over the angle a (0 = the middle, ±90° = the edge of the door) and the height y ----------
const curve = (Y, v) => { const q = new THREE.CubicInterpolant(Y, v, 1, [0]); return (y) => q.evaluate(clamp(y, Y[0], Y[Y.length - 1]))[0]; };
const FY = [0.185, 0.22, 0.26, 0.315, 0.4, 0.51, 0.63, 0.7, 0.76, 0.82, 0.88, 0.93, 0.98, 1.01, 1.04, 1.075, 1.1, 1.25, 1.4, 1.55, 1.68];
const MIDDLE = curve(FY, [-0.62, -0.69, -0.755, -0.82, -0.878, -0.935, -0.987, -1.016, -1.034, -1.044, -1.049, -1.048, -1.038, -1.014, -1.008, -0.998, -0.978, -0.869, -0.763, -0.656, -0.563]);
const DOOR = curve(FY, [-0.53, -0.555, -0.58, -0.61, -0.635, -0.645, -0.648, -0.648, -0.646, -0.643, -0.64, -0.636, -0.631, -0.627, -0.622, -0.616, -0.611, -0.587, -0.567, -0.549, -0.535]);
const WIDE = curve(FY, [0.5, 0.522, 0.535, 0.543, 0.549, 0.554, 0.557, 0.558, 0.56, 0.562, 0.564, 0.565, 0.566, 0.566, 0.566, 0.565, 0.565, 0.562, 0.559, 0.557, 0.556]);
const ROUND = curve(FY, [2.4, 2.4, 2.4, 2.4, 2.35, 2.3, 2.3, 2.25, 2.1, 1.95, 1.9, 1.9, 1.9, 1.9, 1.88, 1.85, 1.82, 1.76, 1.72, 1.7, 1.7]);
const DIG = curve([0.185, 0.22, 0.26, 0.315, 0.4, 0.5, 0.6, 0.67, 0.705, 0.735, 0.757, 0.8], [0, 0.025, 0.06, 0.08, 0.112, 0.15, 0.178, 0.172, 0.12, 0.04, 0, 0]);   // the hollow round the fork
function skinAt(a, y) {
  const w = WIDE(y), e = ROUND(y), zd = DOOR(y), x = w * Math.abs(Math.sin(a)) ** (2 / e);
  return [Math.sign(a) * x, y, zd - (zd - MIDDLE(y)) * Math.max(0, Math.cos(a)) ** (2 / e) + (y < 0.757 ? DIG(y) * (1 - smooth(x, 0.165, 0.255)) : 0)];
}
function normalAt(a, y) { const d = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], u = d(skinAt(a, y + 0.006), skinAt(a, y - 0.006)), v = d(skinAt(Math.min(HP, a + 0.03), y), skinAt(Math.max(-HP, a - 0.03), y)); return V(...u).cross(V(...v)).normalize(); }
const onSkin = (a, y, out = 0) => { const p = skinAt(a, y); if (!out) return p; const n = normalAt(a, y); return [p[0] + n.x * out, p[1] + n.y * out, p[2] + n.z * out]; };
const angle = (x, y) => Math.sign(x) * Math.asin(Math.min(1, (Math.abs(x) / WIDE(y)) ** (ROUND(y) / 2)));
export const face = (x, y, out = 0) => onSkin(angle(x, y), y, out);
// rows of [a, y, out] from the bottom up, a from the left to the right; own: the light follows the bare surface, so that neighbours meet without a seam
function sheet(rows, own = true, flip = false) {
  const g = skin(rows.map((r) => r.map((q) => onSkin(...q))), flip); if (!own) return g;
  const n = g.attributes.normal; let i = 0; for (const r of rows) for (const [a, y] of r) { const q = normalAt(a, y); if (flip) q.negate(); n.setXYZ(i++, q.x, q.y, q.z); } return g;
}
const both = (list) => [...list.map((q) => -q).reverse(), ...list.filter((q) => q > 0)];   // 0, 1, 2 -> -2, -1, 0, 1, 2
const poly = (P, x) => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };
const FOOT = [[0, 0.787], [0.126, 0.787], [0.222, 0.712], [0.26, 0.705], [0.3, 0.706], [0.35, 0.711], [0.4, 0.719], [0.47, 0.731], [0.56, 0.745]];   // the lower edge of the black band
const bandLow = (x) => poly(FOOT, Math.abs(x)), bandTop = (x) => 0.985 - 0.027 * (Math.abs(x) / 0.558) ** 2.2;
const HEM = (x) => 0.196 + 0.05 * (Math.abs(x) / 0.52) ** 5;      // the lower edge of the cowl
const A = both([0, 0.09, 0.17, angle(0.126, 0.787), 0.27, 0.32, angle(0.222, 0.712), 0.43, 0.49, 0.56, 0.66, 0.78, 0.9, 1.02, 1.14, 1.26, 1.38, 1.48, HP]);   // the columns
const POST = 1.17;                                                  // the angle where the frame of the windscreen meets the pillar

// the windscreen: closed lines round it, from the lower left corner, counter-clockwise as seen from the front
const GLASS = { rim: [0.492, 0.496, 1.103, 1.656, 5], pane: [0.455, 0.46, 1.152, 1.614, 4.6] };
const RING = (() => { const a = A.filter((q) => Math.abs(q) < POST), Y = [1.14, 1.22, 1.3, 1.38, 1.46, 1.54, 1.6], q = [-POST, ...a, POST].map((v) => [v, 1.083]); for (const y of Y) q.push([POST, y]); q.push(...[POST, ...[...a].reverse(), -POST].map((v) => [v, 1.668])); for (const y of [...Y].reverse()) q.push([-POST, y]); q.push(q[0]); return q; })();
const loop = ([w0, w1, y0, y1, n], grow = 0) => RING.map(([a, y]) => {
  const c = a / POST, s = (y - 1.3755) / 0.2925, k = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n), v = (s * k + 1) / 2, Y = lerp(y0 - grow, y1 + grow, v), X = c * k * (lerp(w0, w1, v) + grow); return [angle(X, Y), Y];
});
const between = (p, q, fs) => fs.map((f) => p.map(([a, y], i) => [lerp(a, q[i][0], f), lerp(y, q[i][1], f)]));
const lift = (row, out) => row.map(([a, y]) => [a, y, out]);

// ---------- the wall of the tub and of the canvas ----------
// Seen from above: s runs back along the side (there s = z), round the corner and across the slightly bowed back; MID is the middle of the back.
const T = GT.tail, W = GT.half, R = 0.17, A1 = 1.405, XE = W - R + R * Math.cos(A1), BOW = 1 / Math.tan(A1) / (2 * XE), S0 = T - BOW * XE * XE - R * Math.sin(A1), S1 = S0 + R * A1, MID = S1 + XE, TOP = 0.992, LOW = 0.424;
const lean = (y, k) => -lerp(0.004, 0.012, k) * smooth(y, 0.6, 1) - lerp(0.009, 0.042, k) * Math.max(0, y - 1) / 0.7;   // the walls lean in towards the top, the back (k = 1) more than the sides
function wall(side, s, y, out = 0) {
  let x = W, z = s, nx = 1, nz = 0;
  if (s >= S1) { x = MID - s; const q = Math.hypot(1, 2 * BOW * x); z = T - BOW * x * x; nx = 2 * BOW * x / q; nz = 1 / q; } else if (s > S0) { const a = (s - S0) / R; nx = Math.cos(a); nz = Math.sin(a); x = W - R + R * nx; z = S0 + R * nz; }
  const d = out + lean(y, nz); return [side * (x + nx * d), y, z + nz * d];
}
const around = (list, f) => [...list.map((q) => f(-1, q)), ...[...list].reverse().slice(1).map((q) => f(1, q))];   // left, back, right; the last of the list is the middle
const rearS = (x) => MID - x;
const ARCH = [[1.384, 0.298], [1.404, 0.34], [1.418, 0.39], [1.431, 0.436], [1.46, 0.471], [1.506, 0.486], [1.58, 0.491], [1.67, 0.494], [1.755, 0.495], [1.8, 0.489], [1.836, 0.476], [1.868, 0.452], [1.89, 0.428]];
const archAt = (s, y) => Math.hypot(Math.max(Math.abs(s - 1.64) - 0.16, 0), Math.max(y - 0.42, 0)) - 0.07;      // m from the edge of the opening over the wheel
const slant = (s, y) => s + 0.034 * clamp((y - 1) / 0.68, 0, 1) * clamp((1.6 - s) / 0.14, 0, 1);                    // the front edge of the canvas leans back

// ---------- the roof: x across, z along ----------
const roofHalf = (z) => lerp(0.592, W - 0.003, smooth(z, -0.45, 0.4)), roofEnd = (u) => T - 0.004 - 0.045 * u * u, roofStart = (u) => -0.445 - 0.035 * (1 - u * u), RR = 0.12;
const hemY = (z) => 1.662 + 0.03 * smooth(z, 0, 0.9);
const frontHem = (u) => 1.74 - 0.052 * Math.abs(u) ** 2.4 + 0.009 * Math.sin(u * 19 + 0.6) * (1 - u ** 6) + 0.005 * Math.sin(u * 41);
const ease = (d, w) => 1 - (1 - clamp(d / w, 0, 1)) ** 3;
function roofY(x, z) {
  const h = roofHalf(z), u = clamp(x / h, -1, 1), a = Math.abs(u), k = clamp((z - roofStart(u)) / 0.19, 0, 1), full = hemY(z) + 0.094 * ease(h * (1 - a), 0.045) * ease(roofEnd(u) - z, 0.06) + lerp(0.04, 0.058, smooth(z, -0.2, 1.6)) * (1 - a ** 2.2) * ease(roofEnd(u) - z, 0.35);
  return lerp(frontHem(u), full, 1 - (1 - k) ** 1.7);
}
function roofAt(u, t, dy = 0) {   // u -1..1 across, t 0..1 from the front to the back; the rear corners are round
  const z = lerp(roofStart(u), roofEnd(u), t), a = Math.abs(u), h = roofHalf(z), over = Math.max(0, a * h - (h - RR)) / RR, end = roofEnd(1) - RR + RR * Math.sqrt(Math.max(0, 1 - over * over));
  return [u * h, roofY(u * h, z) + dy, a * h > h - RR && z > end - 0.0001 ? end : z];
}

// the outline of a pad: (e, z, f) -> its points at the depth z, e m inside the edge, f times as large
function outline(w, h, Q, q, head) {
  const out = []; for (let k = 0; k < 4; k++) for (let i = 0; i <= q; i++) { const a = (k + i / q) * HP, [u, v] = head && k < 2 ? head : [Q, Q]; out.push([(k === 0 || k === 3 ? 1 : -1) * (w / 2 - u), (k < 2 ? 1 : -1) * (h / 2 - v), Math.cos(a), Math.sin(a), u, v]); } out.push(out[0]);
  return (e, z, f = 1) => out.map(([x, y, c, s, u, v]) => [(x + c * (u - e)) * f, (y + s * (v - e)) * f, z]);
}
// a soft box, its outline w x h with round corners of the radius Q (head: [across, up] of the two upper ones, when they are rounder), the edges of its faces rounded by r; dome: how far
// the front (-z) swells; open: without the far side, which nobody sees
function pad(w, h, d, Q, r, { q = 3, dome = 0, head = null, open = false } = {}) {
  const ring = outline(w, h, Q, q, head), out = ring(0, 0), mid = (z) => out.map(() => [0, 0, z]), swell = dome ? [mid(-d / 2 - dome), ring(r, -d / 2 - dome * 0.93, 0.35), ring(r, -d / 2 - dome * 0.62, 0.7)] : [mid(-d / 2)];
  return skin([...swell, ring(r, -d / 2), ring(r * 0.3, -d / 2 + r * 0.3), ring(0, -d / 2 + r), ...(open ? [ring(0, d / 2)] : [ring(0, d / 2 - r), ring(r, d / 2), ring(Math.min(r + 0.012, Q), d / 2), mid(d / 2)])], true);
}
const lathe = (p, n) => new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), n);
const flat = (g) => { const q = g.toNonIndexed(); q.computeVertexNormals(); return q; };
// a tyre (its tread is drawn by the shader)
const tyre = (put, R0, w, r) => put(lathe([[r, -w * 0.72], [r + 0.014, -w], [R0 - 0.045, -w], [R0 - 0.013, -w * 0.88], [R0, -w * 0.55], [R0, w * 0.55], [R0 - 0.013, w * 0.88], [R0 - 0.045, w], [r + 0.014, w], [r, w * 0.72]], 32), 0x222326, { shine: 0.04, slot: SLOT.tread });

function gtParts(P, F) {
  const add = (g, c, o) => P.push(finish(g, c, o)), paint = { shine: 0.45 }, chrome = { shine: 1 }, matt = { shine: 0.06 }, plastic = { shine: 0.16 }, cloth = { shine: 0.04, slot: SLOT.canvas }, gloss = { shine: 0.4 }, WHITE = F.body, CANVAS = F.canvas, HIDE = F.hide, hide = { shine: 0.13 };
  const floorY = (z) => lerp(0.32, 0.352, (z + 0.6) / 1.85);

  // ---------- floor, frame, sills ----------
  add(skin([[-0.68, 0.45], [-0.6, 0.535], [-0.2, 0.565], [0.4, 0.565], [0.9, 0.565], [1.3, 0.565]].map(([z, w]) => [w, 0, -w].map((x) => [x, floorY(z), z])), true), 0xa6abaf, { shine: 0.45, slot: SLOT.plate });
  add(slab(1.1, 0.07, 1.66), DARK, { m: at(0, 0.28, 0.45, -0.017) }); add(slab(0.86, 0.03, 0.56), BLACK, { m: at(0, 0.4, 1.68) });
  add(rbox(0.46, 0.085, 0.3, 0.012), 0xa6abaf, { shine: 0.45, slot: SLOT.plate, m: at(0, 0.367, -0.44) });   // the step under the driver's shoes
  for (const s of SIDES) add(slab(0.05, 0.075, 2.0), DARK, { m: at(s * 0.34, 0.225, 0.5) }); for (const z of [-0.45, 0.25, 1.05]) add(slab(0.7, 0.05, 0.05), DARK, { m: at(0, 0.225, z) });
  {
    // the sill with its long groove runs on, round the lower corner of the door, up to the pillar: [z, y, half the thickness, x outside, x inside]
    const run = [[1.243, 0.314, 0.046], [0.6, 0.294, 0.046], [0, 0.276, 0.046], [-0.42, 0.264, 0.045], [-0.5, 0.266, 0.043], [-0.555, 0.283, 0.036], [-0.598, 0.315, 0.03], [-0.622, 0.357, 0.026], [-0.633, 0.42, 0.02], [-0.638, 0.55, 0.017], [-0.632, 0.8, 0.016], [-0.615, 1.0, 0.016]].map(([z, y, h], i, L) => {
      const [a, b] = [L[Math.max(0, i - 1)], L[Math.min(L.length - 1, i + 1)]], q = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / q, ny = -(b[0] - a[0]) / q, xo = lerp(0.608, 0.569, smooth(y, 0.29, 0.5) * (i > 4 ? 1 : 0)), g = i < 5 ? 0.006 : 0;   // the normal points into the opening
      return [[xo - 0.012, -1], [xo, -0.8], [xo, -0.42], [xo - g, -0.34], [xo - g, 0.26], [xo, 0.34], [xo, 0.8], [xo - 0.012, 1], [0.5, 1]].map(([x, k]) => [x, y + ny * h * k, z + nz * h * k]);
    });
    for (const s of SIDES) {
      add(flat(skin(run.map((r) => r.map(([x, y, z]) => [s * x, y, z])), s < 0)), WHITE, paint);
      add(skin([0.246, 0.25, 0.266, 0.3, 0.35, 0.415, 0.55].map((y, i) => [onSkin(s * HP, y), run[3 + i][0].map((v, k) => (k ? v : s * v))]), s < 0), WHITE, paint);   // where the cowl runs into it
    }
  }

  // ---------- the cowl: white below, the black band, white above, the frame of the windscreen, the pillars ----------
  {
    const xAt = (a, y) => Math.abs(skinAt(a, y)[0]), rows = (lo, hi, vs, out = () => 0) => vs.map((v) => A.map((a) => { const y0 = lo(xAt(a, 0.3)), y1 = hi(xAt(a, 0.74)); return [a, lerp(y0, y1, v), out(v)]; }));
    const low = rows(HEM, bandLow, [0, 0.03, 0.08, 0.15, 0.23, 0.32, 0.42, 0.52, 0.62, 0.71, 0.79, 0.85, 0.9, 0.94, 0.97, 1]); add(sheet(low), WHITE, paint);
    add(skin([low[0].map(([a, y]) => { const p = onSkin(a, y); return [p[0] * 0.93, y + 0.004, p[2] + 0.05]; }), low[0].map(([a, y]) => { const p = onSkin(a, y); return [p[0] * 0.985, y - 0.008, p[2] + 0.012]; }), low[0].map((q) => onSkin(...q))], false), WHITE, paint);   // the lip along the lower edge
    add(sheet(low.filter((_, i) => i % 3 === 0).map((r) => r.map(([a, y]) => [a, y, -0.02])), false, true), 0x9fa4a8, {});
    const B = 0.014, bands = [[0, 0], [0.004, B * 0.7], [0.02, B], [0.2, B], [0.4, B], [0.6, B], [0.8, B], [0.97, B], [1, B * 0.4]];
    add(sheet(bands.map(([v, o]) => A.map((a) => { const x0 = xAt(a, 0.74), x1 = xAt(a, 0.96); return [a, lerp(bandLow(x0), bandTop(x1), v), o]; })), false), GLOSS, { shine: 0.24 });
    const upper = [[0, B + 0.003], [0.05, B + 0.004], [0.13, B * 0.8], [0.26, 0.004], [0.42, 0], [0.7, 0], [1, 0]];
    add(sheet(upper.map(([v, o]) => A.map((a) => [a, lerp(bandTop(xAt(a, 0.96)), 1.083, v), o])), false), WHITE, paint); add(pipe(A.map((a) => onSkin(a, bandTop(xAt(a, 0.96)) + 0.001, B)), 0.0028, 44, 3), 0x5d6267, { shine: 0.5 });
    // round the glass: white, then the black rim
    const rim = loop(GLASS.rim), pane = loop(GLASS.pane);
    add(sheet(between(RING, rim, [0, 0.5, 1])), WHITE, paint); add(sheet([...between(rim, pane, [0, 0.35, 0.75, 1]).map((r) => lift(r, 0.004)), lift(pane, -0.012)], true), 0x020303, { shine: 0.03 });
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop(GLASS.rim, -0.004).slice(0, -1).map(([a, y]) => V(...onSkin(a, y, 0.003))), true), 64, 0.0115, 5, true), 0x070809, { shine: 0.14 });
    add(sheet([lift(pane, -0.014), lift(between(rim, pane, [0.35])[0], -0.03), lift(RING, -0.034)], false, false).scale(1, 1, 1), 0x1a1b1d, matt);   // from the seat
    for (const s of SIDES) {
      const cs = [POST, 1.26, 1.38, 1.48, HP].map((a) => s * a), col = s > 0 ? cs : [...cs].reverse(); add(sheet([1.083, 1.14, 1.22, 1.3, 1.38, 1.46, 1.54, 1.6, 1.668].map((y) => col.map((a) => [a, y]))), WHITE, paint);
      add(skin([1.0, 1.083, 1.22, 1.38, 1.54, 1.668].map((y) => { const p = onSkin(s * HP, y); return [p, [p[0] - s * 0.05, y, p[2] + 0.012], [p[0] - s * 0.085, y, p[2] - 0.035]]; }), s > 0), 0xd9dcdf, { shine: 0.15 });
    }
    // the white blade over the windscreen
    const X = both([0, 0.12, 0.24, 0.36, 0.46, 0.53, 0.558]), blade = (y, z) => X.map((x) => { const k = (x / 0.558) ** 2; return [x, y(k, x), z(k, x)]; });
    add(skin([blade(() => 1.664, (k, x) => face(Math.min(0.54, Math.abs(x)), 1.66)[2] + 0.004), blade((k) => 1.676 - 0.026 * k, (k) => -0.648 + 0.106 * k), blade((k) => 1.679 - 0.026 * k, (k) => -0.655 + 0.106 * k), blade((k) => 1.69 - 0.027 * k, (k) => -0.652 + 0.106 * k), blade((k) => 1.712 - 0.035 * k, (k) => -0.6 + 0.08 * k), blade((k) => 1.742 - 0.055 * k, () => -0.45)], false), WHITE, paint);
  }
  // the grille: bars in a trapezoid, a frame, the seams of its panel, a badge
  {
    const y0 = 0.806, y1 = 0.967, w0 = 0.156, w1 = 0.249, half = (y) => lerp(w0, w1, (y - y0) / (y1 - y0)), O = 0.014, line = (p, r, n, c, o, out, s = 4) => add(pipe(p.map(([x, y]) => face(x, y, out)), r, n, s), c, o);
    add(sheet([y0, 0.86, 0.91, y1].map((y) => [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((u) => [angle(u * half(y), y), y, O + 0.0015]))), 0x050607, {});
    for (let k = -7; k <= 7; k++) {
      const x = k * 0.0345, foot = Math.abs(x) < w0 - 0.012 ? y0 : y0 + (Math.abs(x) + 0.012 - w0) / (w1 - w0) * (y1 - y0); if (y1 - foot < 0.015) continue;
      add(skin([foot, lerp(foot, y1, 0.3), lerp(foot, y1, 0.65), y1].map((y, i) => [-0.0118, -0.0085, 0, 0.0085, 0.0118].map((d) => face(x + d, y, O + 0.002 + (i === 0 || i === 3 ? 0.005 : 0.0085) * Math.sqrt(Math.max(0, 1 - (d / 0.0122) ** 2))))), false), 0x14161a, { shine: 0.42 });
      add(skin([y1 - 0.021, y1 - 0.004].map((y) => [0.0148, 0.0177].map((d) => face(x + d, y, O + 0.0075))), false), 0xb9c0c8, chrome);
    }
    line([[-w0, y0], [0, y0], [w0, y0]], 0.0032, 12, SILVER, chrome, O + 0.006); for (const s of SIDES) line([[s * w0, y0], [s * (w0 + w1) / 2, (y0 + y1) / 2], [s * w1, y1]], 0.004, 6, 0x1a1b1e, gloss, O + 0.004);
    line([[-w1, y1], [-w1 / 2, y1], [0, y1], [w1 / 2, y1], [w1, y1]], 0.004, 14, 0x1a1b1e, gloss, O + 0.004);
    for (const s of SIDES) line([[s * 0.15, 0.79], [s * 0.212, 0.885], [s * 0.274, 0.977]], 0.0022, 6, 0x030303, {}, O + 0.0004, 3);
    const m = new THREE.Matrix4().makeTranslation(...face(0, 0.888, O + 0.013)).multiply(at(0, 0, 0, -HP - 0.02)), oval = (g, a, b) => g.scale(a, 1, b);
    add(oval(cyl(1, 0.95, 0.012, 28), 0.063, 0.0475), 0x0a0b0c, { ...gloss, m }); add(oval(cyl(1, 0.97, 0.018, 28), 0.055, 0.0395), 0xe9ecef, { shine: 0.6, m });
  }
  // the lamps, a little proud of the band: a chrome edge, cells of a reflector, a row of small lights along the top, a dark lens in two rings; a chrome line outside
  for (const s of SIDES) {
    const O = 0.0155, spot = (k, v) => { const [x0, y0] = LAMP.low(k), [x1, y1] = LAMP.top(k); return [s * lerp(x0, x1, v), lerp(y0, y1, v)]; }, ks = [0, 0.13, 0.27, 0.42, 0.52, 0.62, 0.72, 0.81, 0.9, 1], vs = [0, 0.24, 0.48, 0.72, 0.88, 1], cells = [[], [], []];
    for (let i = 0; i < ks.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) {   // each cell is a small pyramid
      const a = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([p, q]) => face(...spot(ks[p], vs[q]), O)), c = face(...spot((ks[i] + ks[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2), O + (i < 4 ? 0.002 : 0.005)); for (let q = 0; q < 4; q++) cells[(i * 2 + j) % 3].push(...(s > 0 ? [a[q], c, a[(q + 1) % 4]] : [a[q], a[(q + 1) % 4], c]).flat());
    }
    cells.forEach((v, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); add(g, [0xeaeef1, 0xd3d9de, 0xbcc3ca][i], { shine: 0.74 }); });
    const edge = [...ks.map((k) => spot(k, 0)), ...[0.99, 0.84, 0.67, 0.5, 0.33, 0.16, 0].map((k) => spot(k, 1)), spot(0, 0.5), spot(0, 0)]; add(pipe(edge.map(([x, y]) => face(x, y, O + 0.004)), 0.0042, 44, 5), 0xd4d9de, chrome);
    const dot = (k, v) => { const [x, y] = spot(k, v), q = 0.0032; add(skin([-q, q].map((dy) => [-q, q].map((dx) => face(x + dx, y + dy, O + 0.0105))), false), 0xffffff, { glow: 1 }); }; for (let i = 0; i < 16; i++) dot(0.1 + i * 0.056, 0.93); for (let i = 0; i < 4; i++) dot(0.955, 0.76 - i * 0.2);
    const c = face(s * LAMP.lens[0], LAMP.lens[1], O + 0.004), n = normalAt(angle(s * LAMP.lens[0], LAMP.lens[1]), LAMP.lens[1]).lerp(V(0, 0, -1), 0.45).normalize(), m = new THREE.Matrix4().compose(V(...c), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n), V(1, 1, 1));
    add(lathe([[0.053, -0.014], [0.0535, 0.003], [0.049, 0.009], [0.044, 0.005], [0.036, -0.002]], 22), 0xdfe4e9, { ...chrome, m }); add(lathe([[0.0435, 0.0056], [0.0395, 0.0052]], 22), 0xf4f8ff, { shine: 0.4, glow: 1, m }); add(lathe([[0.036, -0.002], [0.034, 0.006], [0.03, 0.006]], 18), 0x8d949b, { shine: 0.9, m });
    add(new THREE.SphereGeometry(0.0305, 14, 4, 0, Math.PI * 2, 0, HP).scale(1, 0.6, 1).translate(0, 0.003, 0), 0x0d1017, { shine: 0.62, m });
    add(pipe(LAMP.line.map(([x, y]) => face(s * x, y, 0.0145)), 0.0024, 14, 4), 0xc3c8cd, chrome);
  }
  // the wiper; the black strip that ties the rolled curtain to the pillar; the mirrors
  {
    const wipe = (p, r, o) => add(pipe(p.map(([x, y]) => face(x, y, o)), r, 8, 5), 0x111214, plastic); add(cyl(0.017, 0.014, 0.03, 10), 0x111214, { ...plastic, m: new THREE.Matrix4().compose(V(...face(0, 1.071, 0.012)), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), normalAt(0, 1.071)), V(1, 1, 1)) });
    wipe([[0, 1.071], [0.05, 1.138], [0.115, 1.225]], 0.0075, 0.022); wipe([[0.075, 1.168], [0.18, 1.32], [0.305, 1.5]], 0.005, 0.02); wipe([[0.085, 1.172], [0.185, 1.315], [0.312, 1.492]], 0.0035, 0.012);
    const STRIP = [[1.665, -0.525], [1.6, -0.552], [1.45, -0.592], [1.3, -0.612], [1.13, -0.636], [0.95, -0.654], [0.75, -0.668], [0.55, -0.68], [0.365, -0.688], [0.235, -0.692]];
    for (const s of SIDES) {
      const strip = STRIP.slice(0, s > 0 ? -1 : undefined); add(skin(strip.map(([y, z], i) => Array.from({ length: 9 }, (_, j) => { const a = j / 8 * Math.PI * 2, r = i === 0 || i === strip.length - 1 ? 0.016 : 0.0255 + 0.0025 * Math.sin(i * 2.3 + j); return [s * (0.592 + r * 0.8 * Math.cos(a)), y, z + r * 1.12 * Math.sin(a)]; })), s < 0), 0x111214, { shine: 0.12 });
      for (const y of [1.33, 0.93, 0.6]) add(slab(0.05, 0.016, 0.062), 0x050506, { m: at(s * 0.592, y, poly([...strip].reverse(), y)) });
      add(slab(0.012, 0.1, 0.045), 0x111214, { ...plastic, m: at(s * 0.573, 1.253, -0.618) }); add(pipe([[s * 0.575, 1.25, -0.63], [s * 0.64, 1.25, -0.625], [s * 0.672, 1.285, -0.6], [s * 0.68, 1.33, -0.585]], 0.0125, 8, 6), 0x111214, plastic);
      add(pad(0.142, 0.215, 0.1, 0.04, 0.026, { dome: 0.012 }), 0x1d1f22, { shine: 0.12, m: at(s * 0.7, 1.425, -0.578, 0, -s * 0.12) }); add(rbox(0.13, 0.03, 0.09, 0.012), 0x1d1f22, { shine: 0.12, m: at(s * 0.7, 1.322, -0.575, 0, -s * 0.12) }); add(pad(0.118, 0.186, 0.004, 0.03, 0.001, { q: 2 }), 0xb4c4d4, { ...chrome, m: at(s * 0.707, 1.425, -0.526, 0, -s * 0.12) });
    }
  }
  // inside: the black dashboard with its shelf and the frame of the display, the light wall in front of the feet
  {
    const xs = both([0, 0.16, 0.32, 0.44, 0.53]), z = (x, y, d) => face(Math.min(0.53, Math.abs(x)), y)[2] + d;
    add(skin([(x) => [x, 1.115, z(x, 1.12, 0.04)], (x) => [x, 1.106, Math.max(-0.79, z(x, 1.12, 0.06))], (x) => [x, 1.06, Math.max(-0.745, z(x, 1.12, 0.07))], (x) => [x, 0.94, Math.max(-0.735, z(x, 1.0, 0.06))], (x) => [x, 0.85, Math.max(-0.725, z(x, 0.9, 0.06))], (x) => [x, 0.82, Math.max(-0.76, z(x, 0.86, 0.05))]].map((f) => xs.map(f)), false), 0x1b1d20, { shine: 0.08 });
    add(rbox(0.8, 0.07, 0.03, 0.02), 0x0a0b0c, { m: at(0, 0.965, -0.728) }); add(rbox(0.86, 0.016, 0.05, 0.007), 0x34373b, { shine: 0.2, m: at(0, 0.925, -0.722) });
    add(rbox(0.3, 0.165, 0.045, 0.018, 2), 0x121315, { shine: 0.2, m: at(...DASH).multiply(at(0, 0, -0.026)) }); add(slab(0.94, 0.5, 0.02), 0xdfe2e5, { shine: 0.1, m: at(0, 0.58, -0.7) });
  }

  // ---------- the front mudguard, the fork with its springs, the front wheel: all turn with the bar ----------
  {
    const steer = { part: PART.steer };
    // from the rear corner along the side and round the tip to the middle: the lower edge, the crease, the ridge of the top
    const LOW_E = [[0.206, 0.63, -0.945], [0.204, 0.631, -0.985], [0.192, 0.63, -1.04], [0.172, 0.62, -1.11], [0.152, 0.604, -1.19], [0.137, 0.591, -1.245], [0.123, 0.581, -1.281], [0.104, 0.576, -1.302], [0.074, 0.574, -1.312], [0.038, 0.573, -1.316], [0, 0.573, -1.317]];
    const CREASE = [[0.134, 0.773, -0.945], [0.132, 0.765, -0.985], [0.129, 0.744, -1.04], [0.122, 0.714, -1.11], [0.114, 0.677, -1.19], [0.108, 0.647, -1.245], [0.102, 0.622, -1.276], [0.088, 0.607, -1.294], [0.063, 0.599, -1.304], [0.033, 0.596, -1.307], [0, 0.596, -1.308]], RIDGE = [[0.777, -0.945], [0.769, -0.985], [0.748, -1.04], [0.718, -1.11], [0.681, -1.19], [0.653, -1.24], [0.638, -1.262], [0.627, -1.276], [0.617, -1.287], [0.609, -1.295], [0.605, -1.299]];
    const half = LOW_E.map((a, i) => { const b = CREASE[i], c = [0, ...RIDGE[i]], mix = (p, q, f) => p.map((v, k) => lerp(v, q[k], f)); return [mix(a, c, 0.06).map((v, k) => (k === 1 ? a[1] + 0.006 : v)), a, mix(a, b, 0.12), mix(a, b, 0.9), mix(b, c, 0.08), mix(b, c, 0.5), c]; }), ring = [...half.map((p) => p.map(([x, y, z]) => [-x, y, z])), ...half.slice(0, -1).reverse()];
    add(skin(ring, true), WHITE, { ...paint, ...steer }); add(skin(ring.map((p) => [p[1], p[3], p[6]].map(([x, y, z]) => [x * 0.96, y - 0.012, z + 0.006])), false), 0x2a2c2f, steer);
    for (const s of SIDES) {
      const leg = [[0.232, -1.092], [0.36, -1.047], [0.486, -1.002]], w = [0.022, 0.025, 0.029]; add(flat(skin(leg.map(([y, z], i) => [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [s * 0.124 + a * 0.016, y, z + b * w[i]])), true)), 0xb0b5ba, { shine: 0.55, ...steer }); add(slab(0.008, 0.2, 0.014), 0xd5d9dd, { shine: 0.7, ...steer, m: at(s * 0.142, 0.352, -1.05, 0.34) });
      add(cyl(0.025, 0.025, 0.034, 10), 0x9a9fa5, { shine: 0.5, ...steer, m: at(s * 0.122, 0.236, -1.095, 0, 0, HP) }); add(cyl(0.011, 0.011, 0.05, 6), 0x5f6469, { shine: 0.6, ...steer, m: at(s * 0.124, 0.236, -1.095, 0, 0, HP) }); add(cyl(0.031, 0.034, 0.03, 14), 0xc9ced3, { shine: 0.75, ...steer, m: at(s * 0.124, 0.492, -1.0, 0.34) });
      const coil = []; for (let i = 0; i <= 22; i++) coil.push([i % 2 ? 0.0305 : 0.0215, i * 0.0083]); add(lathe(coil.reverse(), 11), 0x141517, { shine: 0.3, ...steer, m: at(s * 0.124, 0.5, -0.997, 0.34) });   // the spring: a stack of rings
    }
    add(slab(0.3, 0.03, 0.05), 0x1a1b1d, { ...steer, m: at(0, 0.67, -0.95) }); add(rbox(0.045, 0.07, 0.055, 0.01), 0xc21d20, { shine: 0.35, ...steer, m: at(-0.082, 0.25, -0.982, 0.2) });
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.front, m: at(0, GT.r, GT.front, 0, 0, HP) }));
    tyre(put, GT.r, 0.056, 0.146); put(lathe([[0.146, -0.04], [0.142, -0.046], [0.136, -0.036], [0.134, 0], [0.136, 0.036], [0.142, 0.046], [0.146, 0.04]], 28), 0xb9bec3, { shine: 0.75 }); put(cyl(0.026, 0.026, 0.15, 10), 0x33363a, { shine: 0.4 });
    put(cyl(0.134, 0.134, 0.012, 26).translate(0, 0.004, 0), 0x131416, { shine: 0.2 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; put(slab(0.1, 0.012, 0.0028).translate(0.086, -0.0345, 0.0072).rotateY(a), 0xc3c8cd, { shine: 0.55 }); put(slab(0.1, 0.014, 0.015).translate(0.086, -0.029, 0).rotateY(a), 0x141517, { shine: 0.35 }); }   // the right side: ten narrow spokes, bright along one edge
    put(cyl(0.034, 0.038, 0.014, 18).translate(0, -0.043, 0), 0xc6cbd0, { shine: 0.8 }); put(cyl(0.024, 0.027, 0.012, 16).translate(0, -0.052, 0), 0x141517, { shine: 0.35 });
    put(cyl(0.102, 0.102, 0.006, 26).translate(0, 0.044, 0), 0x8f9499, { shine: 0.7 }); put(cyl(0.06, 0.055, 0.016, 18).translate(0, 0.05, 0), 0x303338, { shine: 0.4 }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; put(cyl(0.007, 0.007, 0.002, 6).translate(Math.cos(a) * 0.083, 0.0482, Math.sin(a) * 0.083), 0x17181a, {}); }   // the left side: the disc of the brake
  }

  // ---------- the tub ----------
  {
    const side = (sb, yb, st, yt = TOP) => (v) => [lerp(sb, st, v), lerp(yb, yt, v)], back = (x0, x1 = x0) => (v) => { const y = lerp(LOW, TOP, v); return [rearS(lerp(x0, x1, Math.min(1, (y - LOW) / 0.07))), y]; };
    const cols = [[1.235, 0.29, 1.298, 0.92], [1.248, 0.29, 1.304, 0.95], [1.276, 0.29, 1.32, 0.975], [1.315, 0.291, 1.345, 0.988], [1.372, 0.293, 1.385], ...ARCH.map(([s, y], i) => [s, y, 1.415 + i * 0.032]), [1.916, 0.415, 1.85], [1.955, LOW, 1.91], [2, LOW, 1.97], [2.04, LOW, 2.03]].map((q) => side(...q)), first = cols.length;
    cols.push(back(0.485), back(0.462, 0.428), back(0.45, 0.416), back(0.36), back(0.264), back(0.25), back(0.17), back(0.09), back(0));
    const V0 = [0, 0.03, 0.12, 0.142, 0.17, 0.21, 0.238, 0.262, 0.31, 0.36, 0.42, 0.5, 0.58, 0.68, 0.8, 0.93, 1], idx = new Map(cols.map((c, i) => [c, i]));
    const relief = (s, y, i) => {                                                                                   // pressed shapes: the flare over the wheel; the step along the foot of the back, the panel round the spare wheel and the plate
      if (i < first) return 0.026 * (1 - smooth(archAt(s, y), 0.085, 0.15)) * smooth(s, 1.33, 1.44);
      const x = MID - s; return i >= first + 2 && y < 0.5 ? -0.014 : x < 0.257 && y > 0.565 ? 0.006 : 0;
    };
    add(skin(around(cols, (sd, c) => { const p = V0.map((v) => { const [s, y] = c(v); return wall(sd, s, y, relief(s, y, idx.get(c))); }), [s0, y0] = c(0), [s1, y1] = c(1); return [wall(sd, s0, y0 + 0.004, -0.045), ...p, wall(sd, s1, y1, -0.03)]; }), false), WHITE, paint);
    const inner = [1.34, 1.6, S0, 1.95, S1, rearS(0.25), MID]; add(skin(around(inner, (sd, s) => [0.42, 0.7, TOP].map((y) => wall(sd, s, y, -0.035))), true), 0xd9dcdd, { shine: 0.1 });
    for (const sd of SIDES) add(skin([0, 0.25, 0.5, 0.75, 1].map((v) => { const [s, y] = cols[0](v), a = wall(sd, s, y), b = wall(sd, s + 0.004, y, -0.06); return [a, b]; }), sd < 0), WHITE, paint);
    // on the sides: a pressed panel with louvres, the black trim along the front edge
    for (const sd of SIDES) {
      const rib = (y, z0, z1, h, out) => { const q = (z, k) => [[y - h * 0.5, 0], [y - h * 0.25, out * k], [y + h * 0.1, out * k * 0.8], [y + h * 0.5, 0]].map(([Y, o]) => wall(sd, z, Y, o + 0.0005)); return flat(skin([q(z0, 0), q(z0 + 0.03, 1), q(z1 - 0.04, 1), q(z1, 0)], sd > 0)); };
      for (const [y, z0, z1] of [[0.842, 1.385, 1.735], [0.757, 1.37, 1.712], [0.69, 1.36, 1.785]]) add(rib(y, z0, z1, 0.026, 0.01), WHITE, paint);
      const path = [[1.385, 0.936], [1.6, 0.937], [1.755, 0.938], [1.785, 0.93], [1.797, 0.905], [1.799, 0.8], [1.8, 0.695]]; add(pipe(path.map(([z, y]) => wall(sd, z, y, 0.0005)), 0.0065, 22, 5), WHITE, paint);
      add(pipe([[1.24, 0.4], [1.268, 0.56], [1.295, 0.71], [1.321, 0.862]].map(([z, y]) => wall(sd, z + 0.012, y, 0.003)), 0.0075, 6, 5), 0x141517, matt);
    }
    // the ribs over the step, its screw
    for (const x of [-0.3, -0.15, 0, 0.15, 0.3]) add(rbox(0.032, 0.064, 0.013, 0.005), 0xe4e6e8, { ...paint, m: at(x, 0.4665, wall(1, rearS(Math.abs(x)), 0.4665, -0.0095)[2]) }); add(cyl(0.0095, 0.0095, 0.006, 8), 0x1a1b1d, { m: at(0.012, 0.458, T + 0.001, HP) }); add(cyl(0.008, 0.008, 0.012, 8), 0x1a1b1d, { m: at(0.278, 0.835, T - 0.008, HP) });
  }
  // the wheel wells
  for (const s of SIDES) {
    add(skin([[1.384, 0.25], ...ARCH, [1.95, 0.42]].map(([z, y]) => [[s * 0.4, y - 0.002, z], [s * 0.625, y - 0.002, z]]), s > 0), DARK, {}); add(slab(0.01, 0.3, 0.56), DARK, { m: at(s * 0.405, 0.36, 1.66) }); add(slab(0.2, 0.2, 0.01), DARK, { m: at(s * 0.51, 0.38, 1.382) });
  }

  // ---------- the lamp boxes on the rear corners, the socket, the lamp over the plate, the spare wheel in its cover ----------
  for (const s of SIDES) {
    const m = TAIL(s), put = (g, c, o, x, y, z) => add(g, c, { ...o, m: m.clone().multiply(at(s * x, y, z)) });
    // a box with round corners: [x, y, radius] from the upper inner corner, clockwise as seen from the back on the right side
    const box = (p, depth, bevel) => { const q = new THREE.Shape(), n = p.length, to = (a, b, r) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [s * lerp(a[0], b[0], r / d), lerp(a[1], b[1], r / d)]; }; p.forEach((c, i) => { q[i ? 'lineTo' : 'moveTo'](...to(c, p[(i + n - 1) % n], c[2])); q.quadraticCurveTo(s * c[0], c[1], ...to(c, p[(i + 1) % n], c[2])); }); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 3 }); };
    add(box([[0.427, 0.925, 0.04], [0.55, 0.925, 0.042], [0.546, 0.692, 0.03], [0.395, 0.62, 0.022]], 0.03, 0.01), 0x131416, { shine: 0.3, m });
    add(box([[0.441, 0.905, 0.034], [0.535, 0.905, 0.032], [0.532, 0.708, 0.024], [0.415, 0.65, 0.014]], 0.01, 0.005), 0x0a0b0c, { shine: 0.5, m: m.clone().multiply(at(0, 0, 0.038)) });
    put(slab(0.068, 0.204, 0.016), 0x8a0d0b, { shine: 0.45, glow: 2 }, 0.486, 0.782, 0.053);   // what is inside the lens is drawn on it: gtDecals
    for (const [x, y] of [[0.475, 0.893], [0.498, 0.893], [0.446, 0.676], [0.497, 0.669]]) put(slab(0.006, 0.006, 0.004), 0xd5dade, { shine: 0.7 }, x, y, 0.054);
  }
  {
    const z = (x, y, o = 0) => wall(1, rearS(x), y, o)[2]; add(cyl(0.064, 0.066, 0.004, 24), WHITE, { ...paint, m: at(0.352, 0.919, z(0.352, 0.919), HP) }); add(rbox(0.08, 0.077, 0.02, 0.008), 0x141517, { shine: 0.2, m: at(0.352, 0.919, z(0.352, 0.919, 0.008)) }); add(cyl(0.03, 0.028, 0.02, 18), 0x1c1e21, { shine: 0.35, m: at(0.352, 0.916, z(0.352, 0.919, 0.022), HP) }); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(cyl(0.004, 0.004, 0.004, 6), STEEL, { shine: 0.8, m: at(0.352 + a * 0.032, 0.919 + b * 0.031, z(0.352, 0.919, 0.019), HP) });
    add(rbox(0.145, 0.026, 0.05, 0.01), BLACK, { shine: 0.3, m: at(0.02, 0.758, T + 0.018) }); add(slab(0.09, 0.006, 0.03), 0xfff1c4, { glow: 1, m: at(0.02, 0.743, T + 0.022) });
    add(cyl(0.05, 0.05, 0.08, 10), BLACK, { m: at(SPARE[0], SPARE[1], T - 0.02, HP) });
    add(lathe([[0.1, 0], [0.225, 0.004], [0.247, 0.02], [0.2535, 0.06], [0.252, 0.115], [0.243, 0.141], [0.236, 0.147], [0.225, 0.1495], [0.12, 0.1525], [0, 0.154]], 40), CANVAS, { ...cloth, m: at(SPARE[0], SPARE[1], T + 0.004, HP) }); add(new THREE.TorusGeometry(0.2375, 0.0022, 4, 40), LINING, { m: at(SPARE[0], SPARE[1], T + 0.1505) });
  }

  // ---------- the canvas: a band with folds, a hem, the strips between the clear panes, the black band it is buttoned to, the posts ----------
  {
    const S = { front: [1.458, 1.5, 1.543], side: [1.62, 1.7, 1.775], corner: [1.832, 1.87, 1.915, 1.96, 2.01, S1, rearS(0.468)], back: [0.38, 0.28, 0.19, 0.1, 0].map(rearS) }, all = [...S.front, ...S.side, ...S.corner, ...S.back];
    const fold = (s, y) => 0.005 * Math.sin(s * 13 + y * 31) + 0.004 * Math.sin(s * 22 - y * 44 + 2), puff = (y) => Math.sin(Math.PI * clamp((y - 0.99) / 0.19, 0, 1)), put = (sd, s, y, o) => wall(sd, slant(s, y), y, o);
    const band = (list, ys, out) => around(list, (sd, s) => ys.map((y) => put(sd, s, y, out(s, y)))), few = [1.458, 1.543, 1.832, 1.915, 2.01, S1, rearS(0.468), MID];
    add(skin(band(all, [0.99, 1.02, 1.055, 1.09, 1.125, 1.155, 1.178], (s, y) => 0.004 + 0.012 * puff(y) + fold(s, y) * puff(y)), false), CANVAS, cloth); add(skin(band(all, [1.17, 1.176, 1.192, 1.207], (s, y) => (y < 1.172 ? 0.009 : y < 1.18 ? 0.0135 : 0.0105) + fold(s, y) * 0.25), false), CANVAS, cloth);
    add(skin(band(all, [1.668, 1.725], () => 0.009), false), CANVAS, cloth); for (const [y0, y1] of [[0.985, 1.207], [1.668, 1.725]]) add(skin(band(few, [y0, y1], () => 0), true), LINING, {});
    for (const sd of SIDES) for (const list of [S.front, S.corner]) { const q = (l) => (sd < 0 ? l : [...l].reverse()), ys = [1.207, 1.3, 1.4, 1.5, 1.6, 1.668]; add(skin(q(list).map((s) => ys.map((y) => put(sd, s, y, 0.01 + (list === S.corner ? fold(s, y * 0.5) * 0.7 : 0)))), false), CANVAS, cloth); add(skin(q(list).map((s) => [1.207, 1.668].map((y) => put(sd, s, y, 0.001))), true), LINING, {}); }
    add(skin(around([1.4, ...all], (sd, s) => [[0.976, 0.003], [0.981, 0.011], [1.007, 0.011], [1.012, 0.004]].map(([y, o]) => wall(sd, s, y, o))), false), 0x141517, matt);
    for (const s of [1.44, 1.56, 1.68, 1.8, 1.93, rearS(0.44), rearS(0.31)]) for (const sd of SIDES) { const [x, y, z] = wall(sd, s, 0.994, 0.013), [x1, , z1] = wall(sd, s, 0.994, 0.05); add(cyl(0.0075, 0.0075, 0.005, 6), 0x3a3c40, { shine: 0.6, m: new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(x1 - x, 0, z1 - z).normalize()), V(1, 1, 1)) }); }
    for (const sd of SIDES) {   // the black post at the last door, its white clip; the post in the rear corner
      const post = (p, w, d) => add(skin(p.map(([x, y, z]) => [[x + sd * w, y, z - d], [x + sd * w, y, z + d], [x - sd * w, y, z + d], [x - sd * w, y, z - d], [x + sd * w, y, z - d]]), sd < 0), 0x121315, { shine: 0.12 });
      post([[sd * 0.638, 0.99, 1.436], [sd * 0.636, 1.2, 1.449], [sd * 0.628, 1.45, 1.462], [sd * 0.62, 1.68, 1.475]], 0.012, 0.022); add(rbox(0.03, 0.022, 0.05, 0.006), 0xf0f1ef, { shine: 0.2, m: at(sd * 0.645, 1.203, 1.448) }); post([[sd * 0.5, 1.0, 1.95], [sd * 0.495, 1.66, 1.93]], 0.014, 0.014);
    }
    add(cyl(0.009, 0.009, 0.98, 7), 0x141517, { shine: 0.2, m: at(0, 1.618, 1.945, 0, 0, HP) });   // the bar behind the rear window
  }

  // ---------- the roof: cream canvas, two dark panes, a strip between them, black piping, the rolled clear curtains with their straps, the bows ----------
  {
    const ts = [0, 0.022, 0.05, 0.08, 0.115, 0.17, 0.27, 0.38, 0.5, 0.62, 0.73, 0.82, 0.88, 0.92, 0.95, 0.97, 0.985, 0.994, 1], us = both([0, 0.09, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.72, 0.8, 0.87, 0.92, 0.955, 0.98, 0.993, 1]);
    const out = ts.map((t) => us.map((u) => roofAt(u, t))); add(skin(out, false), CANVAS, cloth); add(skin([0, 0.08, 0.27, 0.5, 0.73, 0.88, 0.97].map((t) => us.filter((_, j) => j % 3 === 0).map((u) => roofAt(u * 0.98, t, -0.014))), true), LINING, {});
    for (const f of [false, true]) add(skin([out[0].map(([x, y, z]) => [x, y - 0.024, z + 0.006]), out[0].map(([x, y, z]) => [x, y - 0.012, z - 0.006]), out[0]], f), CANVAS, cloth);
    const over = (x0, x1, z0, z1, dy, n = 4) => skin(Array.from({ length: 13 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const x = lerp(x0, x1, j / n), z = lerp(z0, z1, i / 12); return [x, roofY(x, z) + dy, z]; })), false);
    for (const s of SIDES) { const [a, b] = s < 0 ? [-0.572, -0.262] : [0.262, 0.572]; add(over(a, b, 0.07, 1.83, 0.0035), 0x23272e, { shine: 0.5 }); add(over(s < 0 ? -0.585 : 0.572, s < 0 ? -0.572 : 0.585, 0.055, 1.845, 0.0055, 1), CANVAS, cloth); for (const [z0, z1] of [[0.045, 0.075], [1.825, 1.86]]) add(skin([z0, z1].map((z) => Array.from({ length: 5 }, (_, j) => { const x = lerp(a - 0.013, b + 0.013, j / 4); return [x, roofY(x, z) + 0.0055, z]; })), false), CANVAS, cloth); }
    add(over(-0.268, 0.268, 0.03, 1.9, 0.0065), CANVAS, cloth);
    // the black piping: along the sides few pieces, round the rear corners many; it sags a little in the middle of the back
    const edge = (u, a, b) => ts.slice(a, b).map((t) => roofAt(u, t)), hem = (list, n) => add(pipe(list.map(([x, y, z]) => [x * 1.004, y - 0.002, z + 0.002]), 0.0075, n, 4), 0x141517, matt); hem(edge(-1, 0, 13), 12); hem(edge(1, 0, 13), 12); hem([...edge(-1, 12, -1), ...us.map((u) => roofAt(u, 1)), ...edge(1, 12, -1).reverse()], 40);
    for (const s of SIDES) {
      const X = (z) => lerp(0.59, 0.633, smooth(z, -0.5, 0.35)), Y = (z) => 1.614 + 0.035 * smooth(z, -0.1, 1.1), STRAPS = [-0.42, -0.327, -0.14, 0.005, 0.09, 0.289, 0.49, 0.691, 0.875, 1.017, 1.19, 1.347, 1.45], zs = []; for (let i = 0; i <= 32; i++) zs.push(-0.5 + i * 2 / 32);
      const near = (z) => Math.min(...STRAPS.map((q) => Math.abs(z - q))), roll = (r) => zs.map((z) => Array.from({ length: 9 }, (_, j) => { const a = j / 8 * Math.PI * 2, q = r * (0.86 + 0.14 * smooth(near(z), 0.008, 0.05) + 0.03 * Math.sin(z * 31 + j * 2.1)); return [s * (X(z) + q * Math.cos(a)), Y(z) + q * Math.sin(a), z]; }));
      add(skin(roll(0.034), s < 0), FILM, { shine: 0.62 }); for (const [z, r] of [[-0.505, 0.035], [0.03, 0.036], [1.5, 0.034]]) add(cyl(r, r, 0.05, 14), 0x101113, { shine: 0.14, m: at(s * X(z), Y(z), z, HP) }); add(cyl(0.012, 0.012, 0.054, 10), 0x2a2c30, { shine: 0.3, m: at(s * X(-0.505), Y(-0.505), -0.505, HP) });
      for (const z of STRAPS) { add(new THREE.CylinderGeometry(0.0325, 0.0325, 0.014, 9, 1, true), 0x0e0f11, { m: at(s * X(z), Y(z), z, HP) }); add(slab(0.008, 0.05, 0.016), 0x0e0f11, { m: at(s * (X(z) + 0.016), Y(z) + 0.04, z) }); }
      add(rbox(0.07, 0.03, 0.05, 0.008), 0x141517, { shine: 0.2, m: at(s * 0.55, 1.694, -0.475) }); add(cyl(0.006, 0.006, 0.02, 8), STEEL, { shine: 0.8, m: at(s * 0.57, 1.704, -0.5, HP) });
    }
    for (const t of [0.09, 0.3, 0.52, 0.75]) add(pipe([-0.96, -0.86, -0.5, 0, 0.5, 0.86, 0.96].map((u) => roofAt(u, t, -0.026)), 0.0095, 12, 5), 0x141517, plastic); for (const u of [-0.46, 0.46]) add(pipe([0.06, 0.24, 0.5, 0.76, 0.93].map((t) => roofAt(u, t, -0.03)), 0.0085, 12, 5), 0x141517, plastic);
  }

  // ---------- seats: brown hide quilted in diamonds, plain bolsters, black trays and handles ----------
  {
    // a cushion: the top of its edge at (x, y, z), dome: how much higher the middle is; a back: its foot at (x, y, z) leaning by k, plain: the upper share of it without diamonds; quilted: the share of the width; a head rest: a flat foot, a round top, posts long
    const cushion = (x, y, z, w, d, h, quilted, dome, k = -0.03) => { const m = at(x, y - h / 2, z, HP + k); add(pad(w, d, h, 0.055, 0.045, { dome, open: true }), HIDE, { ...hide, m }); add(pad(w * quilted, d * 0.94, h, 0.03, 0.02, { dome: dome + 0.004, open: true }), HIDE, { ...hide, slot: SLOT.cushion, m: m.clone().multiply(at(0, -0.003, -0.0045)) }); };
    const back = (x, y, z, w, h, d, k, quilted, plain) => {
      const m = (dy, dz = 0) => at(x, y, z, k).multiply(at(0, dy, dz)), q = h * (1 - plain); add(pad(w, h, d, 0.05, 0.03, { q: 4, dome: 0.004, head: [0.075, 0.07] }), HIDE, { ...hide, m: m(h / 2) });
      add(pad(w * quilted, q - 0.02, 0.02, 0.022, 0.009, { dome: 0.007, open: true }), HIDE, { ...hide, slot: SLOT.quilt, m: m(q / 2 + 0.004, -d / 2 + 0.0035) }); if (plain) add(pad(w * quilted, h * plain - 0.012, 0.018, 0.022, 0.008, { dome: 0.004, open: true }), HIDE, { ...hide, m: m(q + h * plain / 2 - 0.008, -d / 2 + 0.003) });
      return m;
    };
    const rest = (m, dx, dy, w, h, posts, quilted = true) => {
      const M = (y, z = 0) => m(0).multiply(at(dx, y, z)), head = (W, H) => [W * 0.42, H * 0.62]; if (posts > 0.02) for (const s of SIDES) { add(cyl(0.0065, 0.0065, posts + 0.03, 6), 0x2a2c30, { shine: 0.5, m: M(dy - posts / 2).multiply(at(s * w * 0.27, 0, 0.004)) }); add(cyl(0.016, 0.016, 0.01, 8), 0x141517, { m: M(dy - posts + 0.002).multiply(at(s * w * 0.27, 0, 0.004)) }); }
      add(pad(w, h, 0.1, 0.035, 0.028, { q: 4, head: head(w, h) }), HIDE, { ...hide, m: M(dy + h / 2) }); if (quilted) add(pad(w * 0.88, h * 0.86, 0.02, 0.025, 0.009, { q: 4, dome: 0.007, head: head(w * 0.88, h * 0.86), open: true }), HIDE, { ...hide, slot: SLOT.quilt, m: M(dy + h / 2, -0.0455) });
      add(pipe(outline(w, h, 0.035, 5, head(w, h))(0.0095, 0.043), 0.003, 40, 3), SEAM, { m: M(dy + h / 2) });   // the piping round the far side
    };
    const strap = (p, w = 0.022) => { for (const q of [p, [...p].reverse()]) add(skin(q.map(([x, y, z]) => [[x - w, y, z], [x + w, y, z]]), true), 0x131416, {}); }, tongue = (x, y, z) => { add(rbox(0.056, 0.072, 0.022, 0.008), 0x17181a, { shine: 0.15, m: at(x, y, z) }); add(slab(0.03, 0.02, 0.006), 0x8d9298, { shine: 0.6, m: at(x, y + 0.045, z) }); };
    // the driver's: he leans forward, so the back stands a little more upright than the real one
    add(rbox(0.38, 0.285, 0.315, 0.035, 3), WHITE, { ...paint, m: at(0, 0.468, -0.1175) }); add(rbox(0.5, 0.025, 0.42, 0.01), 0x141517, { m: at(0, 0.62, -0.11) });
    cushion(0, 0.8, -0.13, 0.56, 0.5, 0.18, 0.7, 0.01, -0.05); { const m = back(0, 0.8, 0.175, 0.58, 0.42, 0.11, 0.36, 0.69, 0); rest(m, 0, 0.424, 0.345, 0.19, 0); add(rbox(0.5, 0.33, 0.02, 0.008), 0x131416, { shine: 0.1, m: m(0.19, 0.056) });
      for (const s of SIDES) {
        add(slab(0.022, 0.075, 0.26), 0x131416, { shine: 0.1, m: at(s * 0.283, 0.675, -0.02) }); add(cyl(0.058, 0.058, 0.034, 22), 0x141517, { shine: 0.18, m: at(s * 0.3, 0.75, 0.085, 0, 0, HP) }); add(cyl(0.047, 0.047, 0.04, 22), 0x1d1f22, { shine: 0.2, m: at(s * 0.3, 0.75, 0.085, 0, 0, HP) });
        add(pad(0.085, 0.38, 0.05, 0.03, 0.016, { q: 4, dome: 0.006, head: [0.035, 0.05] }), 0x17181a, { shine: 0.1, m: at(s * 0.322, 1.055, 0.115, 0.04, s * HP) }); add(rbox(0.026, 0.085, 0.012, 0.004), 0xf07a1c, { shine: 0.3, m: at(s * 0.322, 1.12, 0.068, 0.04) });   // the folded arm rest with its reflector
      }
      add(rbox(0.036, 0.09, 0.04, 0.008), 0x141517, { m: at(-0.296, 0.79, -0.045, -0.35) }); add(rbox(0.028, 0.022, 0.034, 0.006), 0xc3352b, { shine: 0.3, m: at(-0.296, 0.838, -0.062, -0.35) }); add(pipe([[-0.2, 0.64, -0.36], [-0.19, 0.635, -0.41], [0, 0.635, -0.415], [0.19, 0.635, -0.41], [0.2, 0.64, -0.36]], 0.006, 12, 5), 0x141517, plastic);
{   // the handle for the passengers behind him
        const p = [[-0.2, 1.1, 0, 1], [-0.2, 1.3, 0, 1]], c = 0.0875; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10); p.push([-0.1125 + c * Math.cos(a), 1.449 + c * Math.sin(a), Math.sin(a), -Math.cos(a)]); } p.push([-0.025, 1.3, 0, -1], [-0.025, 1.1, 0, -1]);
        add(skin(p.map(([x, y, tx, ty]) => Array.from({ length: 10 }, (_, j) => { const a = j / 9 * Math.PI * 2, q = 0.026 * Math.cos(a); return [x - ty * q, y + tx * q, 0.437 + 0.01 * smooth(y, 1.1, 1.4) + 0.026 * Math.sin(a)]; })), true), 0x141517, { shine: 0.14 });
      }
      for (const x of [-0.205, -0.02]) add(rbox(0.085, 0.2, 0.062, 0.02), 0x141517, { shine: 0.1, m: at(x, 1.16, 0.44) }); }
    // the second row on its white box, with the bent rails; the left head rest stands higher, its belt lies over the back, the right one hangs down
    add(rbox(1.0, 0.315, 0.445, 0.035, 3), WHITE, { ...paint, m: at(0, 0.508, 0.645) });
    for (const s of SIDES) {
      cushion(s * 0.25, 0.805, 0.565, 0.49, 0.49, 0.138, 0.9, 0.045); const m = back(s * 0.255, 0.902, 0.824, 0.47, 0.408, 0.12, 0.13, 0.78, 0.29); rest(m, 0, s < 0 ? 0.5 : 0.413, 0.335, 0.2, s < 0 ? 0.09 : 0); for (const q of SIDES) add(slab(0.035, 0.27, 0.014), 0x141517, { shine: 0.2, m: at(s * 0.255 + q * 0.12, 0.79, 0.812) });
      add(pipe([[0.66, 0.672], [0.79, 0.668], [0.862, 0.6], [0.925, 0.525], [0.99, 0.508], [1.04, 0.53], [1.056, 0.58], [1.057, 0.72], [1.056, 0.9]].map(([y, z]) => [s * 0.49, y, z]), 0.0145, 28, 7), 0x141517, { shine: 0.22 }); add(cyl(0.0135, 0.0135, 0.39, 8), 0x141517, { shine: 0.22, m: at(s * 0.49, 0.86, 0.862) });
    }
    add(cyl(0.0125, 0.0125, 0.98, 8), 0x141517, { shine: 0.22, m: at(0, 0.9, 0.866, 0, 0, HP) });
    strap([[-0.42, 1.318, 0.79], [-0.425, 1.1, 0.752], [-0.435, 0.93, 0.724], [-0.46, 0.84, 0.735], [-0.478, 0.75, 0.79]]); tongue(-0.476, 0.72, 0.79); strap([[0.516, 0.69, 0.862], [0.522, 0.6, 0.87], [0.524, 0.52, 0.872]], 0.016); tongue(0.524, 0.475, 0.872);
    // the bench in the tub: its white front with pressed fields, one long back, two head rests (the left one stands higher here too)
    const zf = (y) => lerp(1.247, 1.302, (y - 0.33) / 0.5); add(skin([0.34, 0.6, 0.77].map((y) => [-0.62, 0, 0.62].map((x) => [x, y, zf(y)])), false), 0xeceeef, { shine: 0.25 }); for (const x of [-0.42, -0.14, 0.14, 0.42]) add(pipe([[-1, -0.86], [-0.8, -1], [0.8, -1], [1, -0.86], [1, 0.86], [0.8, 1], [-0.8, 1], [-1, 0.86], [-1, -0.86]].map(([a, b]) => { const y = 0.545 + b * 0.15; return [x + a * 0.095, y, zf(y) - 0.0005]; }), 0.005, 26, 3), 0xeceeef, { shine: 0.3 });
    cushion(0, 0.842, 1.45, 1.16, 0.5, 0.115, 0.95, 0.028); const m = back(0, 0.872, 1.715, 1.1, 0.44, 0.1, 0.16, 0.95, 0.235); rest(m, -0.34, 0.532, 0.315, 0.18, 0.09); rest(m, 0.28, 0.447, 0.31, 0.18, 0); add(slab(1.1, 0.016, 0.004), 0x131416, { m: m(0.375, 0.052) });
    add(skin([0.03, 0.365].map((h) => [0.5, 0, -0.5].map((x) => { const v = V(x, h, 0.0515).applyMatrix4(m(0)); return [v.x, v.y, v.z]; })), false), HIDE, { ...hide, slot: SLOT.quilt });   // the far side of the back, seen through the rear window
    for (const x of [-0.12, 0.1]) strap([[x, 1.12, 1.65], [x * 1.1, 0.95, 1.61], [x * 1.25, 0.873, 1.5]], 0.02);
  }

  // ---------- the screen for the passengers: under the roof behind the driver's head ----------
  { const m = at(...SCREEN), put = (g, c, o, z) => add(g, c, { ...o, m: m.clone().multiply(at(0, 0, z)) }); put(rbox(0.322, 0.172, 0.022, 0.01, 2), 0x0e0f11, { shine: 0.25 }, -0.012); add(slab(0.05, 0.03, 0.06), 0x17181a, { m: at(0, 1.775, SCREEN[2] - 0.03) }); add(rbox(0.1, 0.05, 0.03, 0.008), 0x17181a, { m: at(0, 1.755, SCREEN[2] - 0.028) }); }

  // ---------- below: the axle, the motor, the brakes, the springs ----------
  {
    const y = GT.r, z = GT.rear, X = (g, c, o, x, dy = 0, dz = 0) => add(g, c, { ...o, m: at(x, y + dy, z + dz, 0, 0, HP) });
    X(cyl(0.034, 0.034, 0.96, 10), 0x1d1f22, { shine: 0.2 }, 0);
    X(cyl(0.066, 0.066, 0.24, 24), STEEL, { shine: 0.5 }, -0.185, -0.012, 0.085); X(cyl(0.071, 0.071, 0.028, 24), 0xc6c9cc, { shine: 0.55 }, -0.312, -0.012, 0.085); X(cyl(0.076, 0.076, 0.02, 24), 0xc6c9cc, { shine: 0.55 }, -0.055, -0.012, 0.085); X(cyl(0.06, 0.05, 0.04, 18), 0x15161a, { shine: 0.2 }, -0.345, -0.012, 0.085);
    add(slab(0.022, 0.185, 0.1), 0xb9bcc0, { shine: 0.5, m: at(-0.028, y - 0.02, z + 0.07) }); X(cyl(0.05, 0.034, 0.12, 16), 0xb4b7ba, { shine: 0.45 }, 0.045, 0.002, 0.075); X(cyl(0.03, 0.03, 0.04, 14), 0x9a9da1, { shine: 0.5 }, 0.12, 0.002, 0.075); add(new THREE.SphereGeometry(0.086, 14, 10).scale(1.05, 1, 1), 0x2a2c30, { shine: 0.15, m: at(0.13, y - 0.005, z - 0.01) });
    for (const [dy, dz] of [[-0.072, 0.115], [0.052, 0.137]]) X(cyl(0.0055, 0.0055, 0.3, 6), 0xd6dadd, { shine: 0.8 }, -0.18, dy, dz);
    for (const s of SIDES) {
      X(cyl(0.105, 0.105, 0.012, 22), 0x8b9095, { shine: 0.6 }, s * 0.448); add(rbox(0.045, 0.085, 0.06, 0.012), 0xc21d20, { shine: 0.35, m: at(s * 0.44, y + 0.045, z + 0.075, 0.5) });
      for (let i = 0; i < 3; i++) add(slab(0.05, 0.009, 0.62 - i * 0.14), 0x17181a, { m: at(s * 0.36, 0.32 - i * 0.011, z - 0.02) }); add(cyl(0.015, 0.015, 0.2, 8), 0x2b2d31, { shine: 0.4, m: at(s * 0.4, 0.33, z + 0.13, -0.3) });
    }
    add(rbox(0.5, 0.05, 0.035, 0.01), DARK, { m: at(0, 0.37, z + 0.2) });
  }
  // ---------- the rear wheels: black, with six pairs of silver spokes ----------
  for (const s of SIDES) {
    const put = (g, c, o) => P.push(finish(g, c, { ...o, part: PART.rear, m: at(s * 0.534, GT.r, GT.rear, 0, 0, -s * HP) }));
    tyre(put, GT.r, 0.07, 0.172); put(lathe([[0.173, 0.056], [0.169, 0.062], [0.164, 0.056], [0.158, 0.03], [0.05, 0.022], [0, 0.022]], 32), 0x0e0f10, { shine: 0.08 }); put(lathe([[0.172, 0.0605], [0.1665, 0.0612], [0.163, 0.0588]], 32), 0xdde1e5, { shine: 0.7 });
    for (let i = 0; i < 6; i++) for (const k of SIDES) {
      const a = [[0.04, k * 0.0045], [0.04, k * 0.017], [0.167, k * 0.0245], [0.167, k * 0.0095]], up = a.map(([x, z], j) => [x, j < 2 ? 0.052 : 0.059, z]), dn = a.map(([x, z], j) => [x, j < 2 ? 0.026 : 0.036, z]), pos = [], quad = (p, q, r, t) => { for (const v of k < 0 ? [p, r, q, p, t, r] : [p, q, r, p, r, t]) pos.push(...v); }, face3 = (list, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3)); g.computeVertexNormals(); put(g.rotateY(i * Math.PI / 3), c, { shine: 0.55 }); };
      quad(...up); face3([...pos], 0xf4f6f8); pos.length = 0; for (let j = 0; j < 4; j++) quad(up[j], dn[j], dn[(j + 1) % 4], up[(j + 1) % 4]); face3(pos, 0x6d7278);
    }
    put(cyl(0.05, 0.04, 0.03, 18).translate(0, 0.036, 0), 0xb9bec4, { shine: 0.75 }); put(cyl(0.026, 0.028, 0.016, 16).translate(0, 0.058, 0), 0xe6e9ec, { shine: 0.8 }); for (let i = 0; i < 6; i++) { const a = (i + 0.5) * Math.PI / 3; put(cyl(0.0068, 0.0068, 0.01, 6).translate(Math.cos(a) * 0.039, 0.054, Math.sin(a) * 0.039), 0x8d9298, { shine: 0.7 }); }
  }
  return { hubFront: V(0, GT.r, GT.front), hubRear: V(0, GT.r, GT.rear), rear: T };
}

// where the lamp lies on the front (the left one, mirrored): its lower and upper edge from the inner corner to the outer one
const LAMP = {
  low: (k) => [poly([[0, 0.23], [0.2, 0.268], [0.4, 0.314], [0.6, 0.37], [0.72, 0.408], [0.82, 0.441], [0.9, 0.468], [0.96, 0.488], [1, 0.502]], k), poly([[0, 0.809], [0.2, 0.799], [0.4, 0.787], [0.6, 0.777], [0.72, 0.779], [0.82, 0.788], [0.9, 0.805], [0.96, 0.83], [1, 0.862]], k)],
  top: (k) => [poly([[0, 0.292], [1, 0.506]], k), poly([[0, 0.921], [0.5, 0.929], [1, 0.928]], k)],
  lens: [0.343, 0.866], line: [[0.55, 0.925], [0.541, 0.87], [0.527, 0.82], [0.505, 0.778], [0.475, 0.744]],
};
const TAIL = (s) => new THREE.Matrix4().multiplyMatrices(at(s * 0.475, 0.77, wall(1, rearS(0.475), 0.77)[2] + 0.004, 0.012, s * Math.atan(2 * BOW * 0.48)), at(-s * 0.475, -0.77, 0));   // the frame of a tail lamp: x and y as on the vehicle, z out of the wall
const SCREEN = [0, 1.672, 0.3, 0.16], DASH = [0, 1.165, -0.812, -0.5], SPARE = [0.012, 1.036];

// the glass: the windscreen, the clear covers of the lamps, the rear and the side windows of the canvas; only the outer faces are drawn
function gtGlass() {
  const pos = [], idx = [], put = (g) => { const o = pos.length / 3; pos.push(...g.attributes.position.array); for (const i of g.index.array) idx.push(o + i); };
  const pane = loop(GLASS.pane, 0.006), c = [0, 1.383]; put(sheet([...between(pane, pane.map(() => c), [0, 0.3, 0.6, 0.85, 1])].map((r) => lift(r, 0.002)), false));
  for (const s of SIDES) { const L = (k, v) => { const [x0, y0] = LAMP.low(k), [x1, y1] = LAMP.top(k); return [s * lerp(x0, x1, v), lerp(y0, y1, v)]; }; put(skin([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => [0, 0.5, 1].map((v) => face(...L(k, v), 0.02))), s < 0)); }
  put(skin([0.468, 0.234, 0, -0.234, -0.468].map((x) => [1.207, 1.435, 1.668].map((y) => { const [q, , z] = wall(1, rearS(Math.abs(x)), y, 0.006); return [Math.sign(x) * q, y, z]; })), true));
  for (const s of SIDES) put(skin([1.543, 1.69, 1.832].map((z) => [1.207, 1.435, 1.668].map((y) => wall(s, slant(z, y), y, 0.006))), s > 0));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------- what is written and drawn on it: one picture for a row of fleet.js, one draw call ----------
const S = 1024, RECT = { cover: [0, 0, 480, 480], screen: [488, 0, 536, 278], name: [0, 490, 1024, 84], front: [0, 582, 700, 64], badge: [488, 290, 150, 108], zero: [648, 288, 112, 112], label: [770, 290, 160, 110], tail: [0, 656, 116, 348] }, arts = {};
const FONT = (px, w = 800) => `${w} ${px}px Onest, system-ui, sans-serif`;
// the text in one line as large as the box allows; it lies on the base line y
function fit(g, text, x, y, wide, px, w = 800) { do g.font = FONT(px, w); while (g.measureText(text).width > wide && --px > 8); g.fillText(text, x, y); return px; }
// a long name in two lines of about the same length
function halves(name) { const w = name.split(' '); let best = [name, '']; for (let i = 1; i < w.length; i++) { const p = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; if (Math.max(...p.map((q) => q.length)) < Math.max(...best.map((q) => q.length))) best = p; } return best; }
function drawArt(g, F) {
  const at2 = (name, fn) => { const [x, y, w, h] = RECT[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); }, { sky, ink, small } = F.art, letters = `#${new THREE.Color(ink).multiplyScalar(0.3).getHexString()}`, path = (p, close = true) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  g.clearRect(0, 0, S, S); g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  // the emblem on the cover of the spare wheel: the castle on its rock before a sunset, the name, the sea
  at2('cover', (w, h) => {
    const c = w / 2; g.beginPath(); g.arc(c, c, 236, 0, 7); g.clip();
    const q = g.createLinearGradient(0, 0, 0, 268); sky.forEach((k, i) => q.addColorStop(i / (sky.length - 1), k)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff4d2'; g.beginPath(); g.arc(330, 128, 40, 0, 7); g.fill();
    g.fillStyle = ink; path([[0, 270], [30, 246], [70, 232], [112, 200], [140, 192], [158, 164], [158, 128], [168, 128], [168, 138], [178, 138], [178, 128], [188, 128], [188, 138], [198, 138], [198, 100], [208, 100], [208, 110], [219, 110], [219, 100], [230, 100], [230, 110], [241, 110], [241, 100], [251, 100], [251, 150], [262, 150], [262, 140], [274, 140], [274, 150], [286, 150], [286, 140], [298, 140], [298, 166], [330, 178], [352, 204], [392, 218], [420, 240], [480, 262], [480, 270]]); g.fill();
    g.fillStyle = sky[2]; for (const [x, y] of [[210, 124], [228, 124], [172, 152], [272, 162]]) g.fillRect(x, y, 6, 11);
    g.fillStyle = '#fffdf7'; g.fillRect(0, 262, w, 138); g.fillStyle = ink; const [a, b] = halves(F.brand); if (b) { fit(g, a, c, 330, 416, 92); fit(g, b, c, 389, 340, 66); } else fit(g, a, c, 352, 416, 92);
    g.fillStyle = sky[0]; g.fillRect(0, 400, w, 80); g.strokeStyle = '#fffdf7'; g.lineWidth = 6; for (const [y, o] of [[420, 0], [440, 18]]) { g.beginPath(); for (let x = 90; x <= 390; x += 3) g[x > 90 ? 'lineTo' : 'moveTo'](x, y + 5 * Math.sin((x + o) / 9)); g.stroke(); }
    g.lineWidth = 9; g.strokeStyle = '#fffdf7'; g.beginPath(); g.arc(c, c, 229, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = ink; g.beginPath(); g.arc(c, c, 233.5, 0, 7); g.stroke();
  });
  g.fillStyle = letters; at2('name', (w, h) => fit(g, F.brand, w / 2, h - 14, w - 40, 88)); at2('front', (w, h) => fit(g, F.brand, w / 2, h - 11, w - 30, 64));
  // the oval on the grille, the blue label of an electric vehicle behind the windscreen, the plate on the motor
  at2('badge', (w, h) => { g.fillStyle = '#14161a'; g.font = `italic 900 78px system-ui, sans-serif`; g.fillText('GT', w / 2 - 3, h / 2 + 28); g.fillRect(28, h - 17, w - 56, 3); });
  at2('zero', (w) => { const c = w / 2; g.fillStyle = '#f4f8fb'; g.beginPath(); g.arc(c, c, 55, 0, 7); g.fill(); g.fillStyle = '#1b86d1'; g.beginPath(); g.arc(c, c, 51, 0, 7); g.fill(); g.fillStyle = '#f4f8fb'; g.font = FONT(62); g.fillText('0', 40, 78); g.fillRect(64, 34, 26, 18); g.fillRect(64, 58, 26, 10); });
  at2('label', (w, h) => { g.fillStyle = '#eef1f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d868d'; for (let i = 0; i < 8; i++) g.fillRect(12, 14 + i * 11, 60 + (i * 37) % 70, 3); g.fillStyle = '#2d6f9e'; g.fillRect(118, 12, 30, 18); });
  // inside a tail lamp: rows of small beads, five amber lights, a bunch of red ones, the white one
  at2('tail', (w, h) => {
    g.fillStyle = 'rgba(52,3,3,.8)'; g.fillRect(0, 0, w, h);
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, some = (n, x, y, a, b, r, list) => { for (let i = 0; i < n; i++) { const t = i * 2.4, q = Math.sqrt((i + 0.5) / n); dot(x + Math.cos(t) * a * q, y + Math.sin(t) * b * q, r * (0.7 + 0.5 * ((i * 7) % 5) / 5), list[i % list.length]); } };
    g.strokeStyle = 'rgba(255,120,110,.55)'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6); for (let y = 16; y < h - 10; y += 9) for (const x of [14, w - 14]) dot(x, y, 2.1, 'rgba(255,170,160,.8)');
    some(26, w / 2, 66, 34, 34, 7, ['#c61a12', '#e2382a', '#8f100c']); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 0.4, x = w / 2 + Math.cos(a) * 20, y = 72 + Math.sin(a) * 20; dot(x, y, 12.5, '#b45a08'); dot(x - 1, y - 1, 9, '#f39a1c'); dot(x - 3, y - 4, 4, '#ffe39a'); }
    some(40, w / 2, 176, 36, 50, 8, ['#e01a14', '#ff4636', '#b3100c', '#ff7a66']); some(14, w / 2, 176, 30, 42, 3, ['#ffc9bd']);
    dot(w / 2, 276, 37, '#7f868c'); dot(w / 2, 276, 34, '#dfe5e9'); some(26, w / 2, 276, 28, 28, 6, ['#ffffff', '#9aa3ab', '#c9d1d7', '#f4f8fa']); some(18, w / 2, 326, 40, 12, 3, ['#ff8d80', '#c61a12']);
  });
  // the picture on the screen of the passengers
  at2('screen', (w, h) => {
    const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#20409a'); q.addColorStop(0.55, '#152a6b'); q.addColorStop(1, '#0c1740'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const box = (x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, a, b, r) : g.rect(x, y, a, b); g.fill(); }, k = g.createLinearGradient(0, 24, 0, 244); k.addColorStop(0, '#2c6fe0'); k.addColorStop(0.42, '#25a5df'); k.addColorStop(1, '#27cfd8');
    box(22, 22, 176, 226, 12, k); g.fillStyle = 'rgba(255,255,255,.35)'; path([[22, 92], [70, 58], [104, 84], [150, 46], [198, 80], [198, 104], [22, 112]]); g.fill();
    g.fillStyle = '#0d2350'; path([[58, 196], [64, 172], [86, 166], [98, 146], [134, 146], [148, 168], [162, 174], [164, 196]]); g.fill(); g.fillStyle = '#e8fbff'; path([[92, 166], [102, 152], [115, 152], [115, 166]]); g.fill(); path([[120, 166], [120, 152], [131, 152], [140, 166]]); g.fill(); g.fillStyle = '#0d2350'; for (const x of [82, 142]) { g.beginPath(); g.arc(x, 197, 12, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.textAlign = 'left'; fit(g, F.brand, 220, 62, 292, 38); g.fillStyle = '#a9c4f5'; fit(g, small, 221, 88, 288, 18, 600);
    const cols = [['#2bb8c4', '#38c9b9', '#2aa6cf', '#46c7a5'], ['#c9d84a', '#7fcf5a', '#f0c93c', '#5fb8e8']]; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = 220 + i * 74, y = 112 + j * 70; box(x, y, 60, 56, 12, cols[j][i]); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); if ((i + j) % 3 === 0) g.arc(x + 30, y + 28, 13, 0, 7); else if ((i + j) % 3 === 1) { g.moveTo(x + 21, y + 14); g.lineTo(x + 44, y + 28); g.lineTo(x + 21, y + 42); } else g.rect(x + 17, y + 18, 26, 20); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.16)'; path([[0, 0], [w * 0.42, 0], [w * 0.2, h], [0, h]]); g.fill();
  });
}
function artOf(F) {
  if (arts[F.id]) return arts[F.id];
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c), draw = () => { drawArt(g, F); map.needsUpdate = true; }; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; draw();
  if (document.fonts && document.fonts.load) document.fonts.load(FONT(60), F.brand).then((l) => { if (l.length) draw(); }, () => {});   // the letters of the game, once they are here
  return (arts[F.id] = map);
}
function gtDecals(F, u) {
  const pos = [], uv = [], idx = [], patch = (name, nu, nv, f, tex = (u, v) => [u, v]) => { const [x, y, w, h] = RECT[name], o = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, [a, b] = tex(u, v); pos.push(...f(u, v)); uv.push((x + 1 + a * (w - 2)) / S, 1 - (y + 1 + (1 - b) * (h - 2)) / S); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); } }, flatOn = (m, w, h) => (u, v) => { const p = V((u - 0.5) * w, (v - 0.5) * h, 0).applyMatrix4(m); return [p.x, p.y, p.z]; };
  // along the edge of the roof: on both sides and at the back. d: m in from the edge, so that the height grows evenly
  const inward = (v, w) => w * (1 - (1 - (0.1 + 0.84 * v)) ** (1 / 3));
  for (const s of SIDES) patch('name', 16, 3, (u, v) => { const z = 0.8 + (0.5 - u) * s * 1.24, d = inward(v, 0.045), h = roofHalf(z), x = h - d; return [s * (x + 0.003), roofY(x, z) + 0.003 * v, z]; });
  patch('name', 16, 3, (u, v) => { const k = (u - 0.5) * 1.02 / roofHalf(2), z = roofEnd(k) - inward(v, 0.06), x = k * roofHalf(z); return [x, roofY(x, z) + 0.003 * v, z + 0.004]; });
  patch('front', 16, 2, (u, v) => { const x = (0.5 - u) * 0.57, y = lerp(0.9985, 1.0505, v); return face(x, y, lerp(0.0115, 0.0015, smooth(y, 1.0, 1.03)) + 0.0015); });
  patch('cover', 30, 4, (u, v) => { const a = -u * Math.PI * 2, q = v * 0.2275; return [SPARE[0] + Math.cos(a) * q, SPARE[1] + Math.sin(a) * q, T + 0.1595 - 0.09 * q * q]; }, (u, v) => { const a = -u * Math.PI * 2; return [0.5 + 0.494 * v * Math.cos(a), 0.5 + 0.494 * v * Math.sin(a)]; });
  { const c = face(0, 0.888, 0.027); patch('badge', 1, 1, flatOn(at(0, 0.888, c[2] - 0.0098, 0.02, Math.PI), 0.1, 0.072)); }
  for (const s of SIDES) patch('tail', 1, 1, flatOn(TAIL(s).multiply(at(s * 0.486, 0.782, 0.0615)), 0.066, 0.2));
  patch('zero', 2, 2, (u, v) => face(0.32 - 0.08 * u, 1.18 + 0.08 * v, 0.0095));
  patch('screen', 1, 1, flatOn(at(...SCREEN).multiply(at(0, 0, 0.0004)), 0.302, 0.157));
  patch('label', 1, 3, (u, v) => { const a = lerp(-0.62, 0.72, v); return [-0.265 + 0.115 * u, GT.r - 0.012 + Math.sin(a) * 0.0672, GT.rear + 0.085 + Math.cos(a) * 0.0672]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshPhongMaterial({ map: artOf(F), specular: 0x070707, shininess: 30, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -3 }), [x, y, , h] = RECT.screen;
  // the screen shines by itself, the beads in the tail lamps a little, and fully when it brakes (the white one does not)
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBrake = u.uBrake; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBrake;').replace('#include <emissivemap_fragment>', `if (vMapUv.x > ${(x / S).toFixed(4)} && vMapUv.y > ${(1 - (y + h) / S).toFixed(4)}) totalEmissiveRadiance = diffuseColor.rgb * 0.9;
if (vMapUv.x < ${(RECT.tail[2] / S).toFixed(4)} && vMapUv.y < ${(1 - RECT.tail[1] / S).toFixed(4)}) totalEmissiveRadiance = diffuseColor.rgb * clamp((diffuseColor.r - diffuseColor.g) * 2.5, 0.0, 1.0) * (0.2 + 2.4 * uBrake);`);
  };
  m.customProgramCacheKey = () => 'tuktuk lettering';
  const mesh = new THREE.Mesh(g, m); mesh.name = 'tuktuk decals'; mesh.renderOrder = 3; return mesh;
}
