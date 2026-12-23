// The castle of San Fernando on the Tossal hill: the sloping stone walls on their real outline (OpenStreetMap), the round bastion, the raised inner
// walls, the radio masts, and its park with pines on bare earth. Heights and look after open photos by Varondán (Wikimedia Commons, CC BY-SA) and the
// aerial pictures of the owner. The level ground on top is one plane; steps and paths inside are left out.
import * as THREE from 'three';
import { pairs, rand } from '../geo.js';
import { Kit, col } from './kit.js';
import { pathFree } from './paths.js';

const RING = [[-460.5, -684.8], [-458.1, -713.2], [-453, -720.7], [-448.8, -722.2], [-443.6, -721.8], [-390.7, -684.3], [-396.1, -636.9], [-408.7, -633.9], [-411.4, -563.8], [-432.5, -568.1], [-433.4, -563.6], [-437.2, -559.1], [-441.7, -557.3], [-447, -556], [-451.8, -557.3], [-456.2, -560.6], [-458.9, -565], [-459.7, -569.6], [-458.7, -575.7], [-455.9, -579.1], [-451.2, -582.8], [-445.5, -585], [-443, -632.1], [-458.2, -634], [-462.8, -662]];
const TOP = 86, LEAN = 0.17, PAR = 1.25, BOX = [-660, -330, -800, -470];
const inRing = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// the nearest point of the outline: [distance, x, z]
const edge = (x, z) => { let m = [1e9, 0, 0]; RING.forEach((a, i) => { const b = RING[(i + 1) % RING.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))), px = a[0] + u * t, pz = a[1] + v * t, d = Math.hypot(x - px, z - pz); if (d < m[0]) m = [d, px, pz]; }); return m; };
export const fortFree = (x, z) => x < -480 || x > -370 || z < -740 || z > -540 || (!inRing(RING, x, z) && edge(x, z)[0] > 6);
export const fortTop = (x, z) => (x > -480 && x < -370 && z > -740 && z < -540 && inRing(RING, x, z) ? TOP : null);
let state = null;

// before the city is built: the hill is cut back to the foot of the walls, the flat top is drawn here
export function levelFort(terrain, city) {
  const old = terrain.height.bind(terrain), foot = (x, z, out = 8) => { const [, px, pz] = edge(x, z), i = inRing(RING, x, z) ? -1 : 1, l = Math.hypot(x - px, z - pz); if (l < 0.01) return old(x, z); const ux = (x - px) / l * i, uz = (z - pz) / l * i; return Math.min(old(px + ux * out, pz + uz * out), TOP - 9); };
  const set = []; for (let j = 0; j < terrain.rows; j++) for (let i = 0; i < terrain.cols; i++) { const x = terrain.x0 + i * terrain.dx, z = terrain.z0 + j * terrain.dz; if (x < -480 || x > -375 || z < -740 || z > -540) continue; const inside = inRing(RING, x, z), d = edge(x, z)[0]; if (inside) set.push([i, j, Math.min(foot(x, z), TOP - 2)]); else if (d < 6) { const h = foot(x, z), t = Math.max(0, (d - 3) / 3); set.push([i, j, Math.min(old(x, z), h + (old(x, z) - h) * t)]); } }
  for (const [i, j, h] of set) terrain.set(i, j, h);
  for (const w of city.walls || []) { const [x, z] = w.p; if (x > -480 && x < -375 && z > -740 && z < -540) w.own = true; }
  city.walls = (city.walls || []).filter((w) => !(w.own && w.p[0] > -480 && w.p[0] < -375 && w.p[1] > -740 && w.p[1] < -540)); city.walls.push({ p: RING.flat(), h: 14, closed: true, own: true });
  for (const p of city.parks) { const q = pairs(p), x = q.reduce((a, r) => a + r[0], 0) / q.length, z = q.reduce((a, r) => a + r[1], 0) / q.length; if (x > -545 && x < -500 && z > -660 && z < -620) { p.own = true; (state ||= { parks: [] }).parks.push(q); } }
}

const STONE = col('#ddd0bb', 1.0), PALE = col('#efe2ca', 1.15), EARTH = new THREE.Color(1.7, 2.0, 2.35);
export function buildFort({ H, mats, low }) {
  const k = new Kit(false), deck = new Kit(false), n = RING.length, area = RING.reduce((s, a, i) => { const b = RING[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sgn = area > 0 ? 1 : -1, out = RING.map((a, i) => { const b = RING[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [sgn * (b[1] - a[1]) / l, -sgn * (b[0] - a[0]) / l, l]; });
  // corners move outwards along the mitre, so the leaning faces meet in a sharp edge
  const miter = RING.map((_, i) => { const p = out[(i + n - 1) % n], q = out[i], x = p[0] + q[0], z = p[1] + q[1], d = 1 + p[0] * q[0] + p[1] * q[1]; return [x / Math.max(0.35, d), z / Math.max(0.35, d)]; });
  RING.forEach((a, i) => {
    const b = RING[(i + 1) % n], N = out[i], m = Math.max(1, Math.round(N[2] / 9)), P = (t, y) => { const o = (TOP + PAR - y) * LEAN, mx = miter[i][0] + (miter[(i + 1) % n][0] - miter[i][0]) * t, mz = miter[i][1] + (miter[(i + 1) % n][1] - miter[i][1]) * t; return [a[0] + (b[0] - a[0]) * t + mx * o, y, a[1] + (b[1] - a[1]) * t + mz * o]; }, nn = [N[0] * 0.985, LEAN, N[1] * 0.985], low4 = (t) => Math.min(H(...[0, 2].map((e) => P(t, 70)[e])), H(a[0] + (b[0] - a[0]) * t + N[0] * 5, a[1] + (b[1] - a[1]) * t + N[1] * 5)) - 1.5;
    for (let j = 0; j < m; j++) { const t0 = j / m, t1 = (j + 1) / m, y0 = low4(t0), y1 = low4(t1), u0 = t0 * N[2] / 2.6, u1 = t1 * N[2] / 2.6; k.quad('stone', [P(t0, y0), P(t1, y1), P(t1, TOP + PAR), P(t0, TOP + PAR)], [nn, nn, nn, nn], [u0, y0 / 2.6, u1, y1 / 2.6, u1, (TOP + PAR) / 2.6, u0, (TOP + PAR) / 2.6], STONE.clone().multiplyScalar(0.94 + 0.12 * rand(i * 7 + j))); }
    // the rounded string course and the parapet behind it
    const ring = (y, o) => [0, 1].map((t) => { const q = P(t, y), e = miter[(i + t) % n]; return [q[0] + e[0] * o, y, q[2] + e[1] * o]; }), band = (y0, o0, y1, o1, c, nr) => { const [p, q] = ring(y0, o0), [r, s] = ring(y1, o1); k.quad('stone', [p, q, s, r], [nr, nr, nr, nr], [0, 0, N[2] / 2.6, 0, N[2] / 2.6, 0.12, 0, 0.12], c); }; band(TOP - 0.25, 0, TOP - 0.1, 0.2, PALE, [N[0] * 0.6, -0.8, N[1] * 0.6]); band(TOP - 0.1, 0.2, TOP + 0.12, 0.2, PALE, [N[0], 0, N[1]]); band(TOP + 0.12, 0.2, TOP + 0.24, 0, PALE, [N[0] * 0.6, 0.8, N[1] * 0.6]);
    band(TOP + PAR, 0, TOP + PAR + 0.02, -0.95, PALE, [0, 1, 0]); const [p, q] = ring(TOP + PAR, -0.95), nb = [-N[0], 0, -N[1]]; k.quad('stone', [[p[0], TOP - 0.1, p[2]], [q[0], TOP - 0.1, q[2]], q, p], [nb, nb, nb, nb], [0, 0, N[2] / 2.6, 0, N[2] / 2.6, 0.5, 0, 0.5], STONE);
  });
  deck.polygon('earth', RING, TOP, EARTH, 11);
  // the inner walls: long raised platforms along the west and the north
  for (const r of [[[-456.5, -712.7], [-458.6, -664], [-447, -662.5], [-441, -690], [-447.6, -693.7], [-446, -708.2], [-449, -717.5], [-453, -717.5]], [[-433, -712.4], [-395, -686.2], [-404.5, -678.6], [-421.7, -687.4], [-434.4, -693.7], [-432.9, -700.4], [-437.4, -703.5]]]) {
    const s = r.reduce((v, a, i) => { const b = r[(i + 1) % r.length]; return v + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1; r.forEach((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [s * (b[1] - a[1]) / l, 0, -s * (b[0] - a[0]) / l]; k.quad('stone', [[a[0], TOP - 0.2, a[1]], [b[0], TOP - 0.2, b[1]], [b[0], TOP + 3.4, b[1]], [a[0], TOP + 3.4, a[1]]], [N, N, N, N], [0, 0, l / 2.6, 0, l / 2.6, 1.4, 0, 1.4], PALE); for (let q = 3; q < l - 2 && l > 14; q += 4.2) { const x = a[0] + (b[0] - a[0]) * q / l + N[0] * 0.03, z = a[1] + (b[1] - a[1]) * q / l + N[2] * 0.03, ux = (b[0] - a[0]) / l * 0.75, uz = (b[1] - a[1]) / l * 0.75; k.quad('vertex', [[x - ux, TOP, z - uz], [x + ux, TOP, z + uz], [x + ux, TOP + 1.9, z + uz], [x - ux, TOP + 1.9, z - uz]], [N, N, N, N], [0, 0, 1, 0, 1, 1, 0, 1], col('#2b231c')); } });
    deck.polygon('earth', r, TOP + 3.4, EARTH);
  }
  // the radio masts, red and white
  for (const [x, z, h] of [[-428, -652, 31], [-420, -628, 26], [-426, -624, 33], [-425, -590, 26], [-430, -676, 22]]) for (let y = 0; y < h; y += 1.9) { const s = 0.55 - 0.28 * y / h, e = 0.55 - 0.28 * (y + 1.9) / h, c = Math.floor(y / 5.7) % 2 ? col('#eeeae4') : col('#c23b2c'), pt = (q, w, v) => [x + w * [-1, 1, 0][q], TOP + v, z + w * [-0.6, -0.6, 1][q]]; for (let q = 0; q < 3; q++) { const r = (q + 1) % 3, bar = (A, B, w) => { const nr = [0, 0, 1], t = w / 2; k.quad('vertex', [[A[0] - t, A[1], A[2]], [A[0] + t, A[1], A[2]], [B[0] + t, B[1], B[2]], [B[0] - t, B[1], B[2]]], [nr, nr, nr, nr], [0, 0, 1, 0, 1, 1, 0, 1], c); k.quad('vertex', [[A[0], A[1], A[2] - t], [A[0], A[1], A[2] + t], [B[0], B[1], B[2] + t], [B[0], B[1], B[2] - t]], [[1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]], [0, 0, 1, 0, 1, 1, 0, 1], c); }; bar(pt(q, s, y), pt(q, e, y + 1.9), 0.11); bar(pt(q, s, y), pt(r, e, y + 1.9), 0.06); } }
  const group = new THREE.Group(), M = { ...mats, earth: mats.stone2 }, a = k.build(M, 'real fort'), d = deck.build({ earth: mats.fortEarth || mats.paving }, 'real fort deck'); group.add(a, d); a.traverse((o) => { if (o.isMesh) { o.castShadow = !low; o.receiveShadow = true; } }); group.traverse((o) => { o.matrixAutoUpdate = false; }); group.updateMatrixWorld(true);
  return { group, walkable: d.children.filter((m) => m.isMesh), tris: a.userData.tris + d.userData.tris };
}

// the park: pines in groves, shrubs, a few broad-leaved trees; some trees on top of the walls
export function plantFort({ put, H, site, PINE, DARK, SCRUB }) {
  if (!state) return; const inPark = (x, z) => state.parks.some((p) => inRing(p, x, z)), pine = (x, z, r, y, s) => { const a = [x, z, r(4) * 6.28, s, y - 0.3, PINE[Math.floor(r(6) * 3)]]; put('pine', ...a.slice(0, 5), DARK); put('pineFar', ...a); };
  for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) {
    const r = (n) => rand(i * 71 + j * 23 + n * 6.1), x = BOX[0] + (i + r(1)) * 8.3, z = BOX[2] + (j + r(2)) * 8.3; if (!inPark(x, z) || !fortFree(x, z) || !site.wallFree(x, z, 3) || !site.roadFree(x, z, 3) || !pathFree(x, z, 1.2)) continue; const y = H(x, z), slope = Math.hypot(H(x + 3, z) - H(x - 3, z), H(x, z + 3) - H(x, z - 3)) / 6; if (slope > 1.1) continue;
    const grove = Math.sin(x * 0.05) + Math.sin(z * 0.043 + x * 0.02 + 1) + 0.6 * Math.sin((x + z) * 0.09); if (r(3) < 0.52 + grove * 0.2) pine(x, z, r, y, 0.75 + r(5) * 0.55); else if (r(3) < 0.62 + grove * 0.14) put('tree', x, z, r(4) * 6.28, 0.6 + r(5) * 0.4); else if (r(7) < 0.6) { const a = [x, z, r(4) * 6.28, 0.7 + r(5) * 1.3, y - 0.12, SCRUB[Math.floor(r(6) * 5)]]; put('scrub', ...a); put('scrubFar', ...a); }
  }
  for (const [x, z] of [[-447, -566], [-442, -574], [-451, -571], [-437, -601], [-417, -606], [-414, -650], [-402, -664], [-436, -655]]) pine(x, z, (n) => rand(x * 3 + z + n * 2.3), TOP, 0.6);
}
