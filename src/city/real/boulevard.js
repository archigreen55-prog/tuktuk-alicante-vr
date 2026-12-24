// The boulevard in the middle of Avinguda d'Òscar Esplà: the grooved paving in two tones, lawns behind a wavy railing, palms, round-headed figs
// and blue benches, after open photos (Wikimedia Commons: Varondán, Carlos Quesada). The edges follow from the carriageways of the map;
// the drawing of the paving is simplified and where each tree and bench stands is a guess.
import * as THREE from 'three';
import { inside } from './cruzWays.js';
import { pairs } from '../geo.js';
import { drapePolygon } from '../buildCity.js';
import { Kit, col } from './kit.js';
import { Spot } from './monuments.js';

const PARTS = [[[-740, 304], [-721.5, 409]], [[-718.5, 424], [-698.5, 527]], [[-696.5, 539], [-682.5, 606]]];   // rough ends of the middle line
const PATH = 5, ROAD = 6.45, STEP = 3, TILES = 24, KERB = col('#c9b48e', 1.05), WOOD = col('#7a4b2c'), BLUE = col('#1f56a8', 1.2), GRASS = new THREE.Color(1.35, 3.0, 1.5);
let parts = null;

// rows across the boulevard: the middle, the way across and the free half widths to both sides
export function claimBoulevard(city) {
  const lanes = city.roads.filter((r) => /scar Espl/.test(r.n || '') && r.w > 10).map((r) => pairs(r.p)); if (!lanes.length) { parts = []; return; }
  const hit = (x, z, dx, dz) => { let m = 1e9; for (const p of lanes) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], ex = p[i][0] - ax, ez = p[i][1] - az, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((ax - x) * ez - (az - z) * ex) / D, u = ((ax - x) * dz - (az - z) * dx) / D; if (t > 0 && t < m && u >= 0 && u <= 1) m = t; } return m; };
  parts = PARTS.map(([a, b]) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]], N = Math.round(L / STEP), rows = [];
    for (let i = 0; i <= N; i++) { const s = i / N * L, x = a[0] + d[0] * s, z = a[1] + d[1] * s, r = hit(x, z, n[0], n[1]), l = hit(x, z, -n[0], -n[1]); if (r + l > 40 || r + l < 22) continue; const m = (r - l) / 2; rows.push({ s, x: x + n[0] * m, z: z + n[1] * m, w: (r + l) / 2 - ROAD }); }
    const E = (r, u) => [r.x + n[0] * u, r.z + n[1] * u];
    return { rows, n, d, E, turn: Math.atan2(d[1], d[0]) - Math.PI / 2, ring: rows.length > 1 ? [...rows.map((r) => E(r, r.w)), ...[...rows].reverse().map((r) => E(r, -r.w))].flat() : [] };
  }).filter((p) => p.rows.length > 1);
  for (const p of city.parks) { const q = pairs(p), x = q.reduce((a, r) => a + r[0], 0) / q.length, z = q.reduce((a, r) => a + r[1], 0) / q.length; if (inBoulevard(x, z)) p.own = true; }
}
export const inBoulevard = (x, z) => !!parts && x > -760 && x < -660 && parts.some((p) => inside(p.ring, x, z));

// 24 x 24 tiles of 40 cm: light and dark, with their grooves along or across the walk
function pavingTexture(low) {
  const n = low ? 768 : 1536, t = n / TILES, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), rnd = (i) => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
  for (let j = 0; j < TILES; j++) for (let i = 0; i < TILES; i++) {
    const spine = i === 11 || i === 12, left = i < 11, dark = spine || (left ? ((i + (j >> 3)) >> 1) % 3 === 0 : ((j >> 1) % 3 === 0) !== (i > 20 && j % 2 === 0)), along = spine || (!left && (i + j) % 2 === 0), k = (rnd(i * 31 + j) - 0.5) * 10, L = (dark ? 92 : 148) + k, x = i * t, y = j * t;
    g.fillStyle = `rgb(${L},${L + (dark ? 5 : 1)},${L + (dark ? 14 : 2)})`; g.fillRect(x, y, t, t); g.fillStyle = `rgba(20,24,30,${dark ? 0.42 : 0.4})`;
    for (let q = 0; q < 6; q++) { const o = (q + 0.5) * t / 6; if (along) g.fillRect(x + o, y + 1, t / 20, t - 2); else g.fillRect(x + 1, y + o, t - 2, t / 20); }
    g.strokeStyle = 'rgba(30,32,36,.45)'; g.lineWidth = Math.max(1, t / 40); g.strokeRect(x, y, t, t);
    if ((i === 17 || i === 21) && j % 2) { g.fillStyle = '#d9dad6'; g.fillRect(x + t * 0.42, y + t * 0.1, t * 0.16, t * 0.5); }   // the white marks of the cycle way
  }
  const T = new THREE.CanvasTexture(c); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = low ? 4 : 8; return T;
}
function railingTexture() {   // 2 m of the railing: a post and four waves
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#23262a'; g.fillRect(0, 0, 13, 128); g.lineWidth = 6;
  for (const [y, s] of [[34, 1], [34, -1], [78, 1], [78, -1]]) { g.beginPath(); for (let x = 0; x <= 256; x += 4) g.lineTo(x, y + s * 17 * Math.sin(x / 256 * Math.PI * 6)); g.stroke(); }
  const T = new THREE.CanvasTexture(c); T.wrapS = THREE.RepeatWrapping; T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; return T;
}
// the lawns: from row a to row b of a part, with gaps to walk through
const beds = (p) => { const N = p.rows.length - 1, out = [], n = Math.max(1, Math.round((N - 2) / 10)); for (let i = 0; i < n; i++) out.push([1 + Math.round(i * (N - 2) / n) + (i ? 1 : 0), 1 + Math.round((i + 1) * (N - 2) / n)]); return out; };

export function buildBoulevard({ H, mats, low, grass }) {
  const group = new THREE.Group(); group.name = 'real boulevard'; if (!parts || !parts.length) return { group, footprints: [], update() {} };
  mats.lawn ||= new THREE.MeshLambertMaterial({ map: grass, vertexColors: true }); mats.espla ||= new THREE.MeshLambertMaterial({ map: pavingTexture(low), vertexColors: true }); mats.wavy ||= new THREE.MeshLambertMaterial({ map: railingTexture(), alphaTest: 0.4, side: THREE.DoubleSide });
  const floor = new Kit(false), k = new Kit(false), UP = Array(4).fill([0, 1, 0]), ONE = col('#ffffff'), TONE = col('#ffffff', 1.5), W = TILES * 0.4;
  for (const p of parts) {
    const at = (r, u, y) => { const [x, z] = p.E(r, u); return [x, H(x, z) + y, z]; };
    const drape = (mat, rows, u0, u1, lift, uv, c) => drapePolygon({ tri: (a, b, c0) => { const q = [a, b, c0, c0]; floor.quad(mat, q, UP, q.flatMap(([x, , z]) => uv(x, z)), c); } }, [...rows.map((r) => p.E(r, u0(r))), ...[...rows].reverse().map((r) => p.E(r, u1(r)))], H, lift);
    const first = p.rows[0], along = (x, z) => first.s + (x - first.x) * p.d[0] + (z - first.z) * p.d[1], across = (x, z) => { const s = along(x, z); let i = 1; while (i < p.rows.length - 1 && p.rows[i].s < s) i++; const a = p.rows[i - 1], b = p.rows[i], t = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s))), m = (r) => (r.x - first.x) * p.n[0] + (r.z - first.z) * p.n[1]; return (x - first.x) * p.n[0] + (z - first.z) * p.n[1] - m(a) - (m(b) - m(a)) * t; };
    drape('espla', p.rows, (r) => r.w, (r) => -r.w, 0.11, (x, z) => [across(x, z) / W + 0.5, along(x, z) / W], TONE);
    for (const [i0, i1] of beds(p)) for (const sd of [1, -1]) {
      const inner = (r) => sd * Math.min(PATH, r.w - 2), outer = (r) => sd * (r.w - 0.35);
      drape('lawn', p.rows.slice(i0, i1 + 1), inner, outer, 0.2, (x, z) => [x / 2.6, z / 2.6], GRASS);
      for (let i = i0; i < i1; i++) {
        const a = p.rows[i], b = p.rows[i + 1];
        const n = [-p.n[0] * sd, 0, -p.n[1] * sd], e = (r, o, y) => at(r, inner(r) - sd * o, y); k.quad('trim', [e(a, 0.16, 0.05), e(b, 0.16, 0.05), e(b, 0.16, 0.3), e(a, 0.16, 0.3)], [n, n, n, n], [0, 0, 1, 0, 1, 0.1, 0, 0.1], KERB); k.quad('trim', [e(a, 0.16, 0.3), e(b, 0.16, 0.3), e(b, -0.02, 0.3), e(a, -0.02, 0.3)], UP, [0, 0, 1, 0, 1, 0.1, 0, 0.1], KERB);
        const f = (r, y) => at(r, outer(r) - sd * 0.1, y); k.quad('wavy', [f(a, 0.2), f(b, 0.2), f(b, 1.05), f(a, 1.05)], [n, n, n, n], [a.s / 2, 0, b.s / 2, 0, b.s / 2, 1, a.s / 2, 1], ONE);
      }
      for (const r of [p.rows[i0], p.rows[i1]]) { const m = r === p.rows[i0] ? -1 : 1, n = [p.d[0] * m, 0, p.d[1] * m]; k.quad('trim', [at(r, inner(r), 0.05), at(r, outer(r), 0.05), at(r, outer(r), 0.24), at(r, inner(r), 0.24)], [n, n, n, n], [0, 0, 1, 0, 1, 0.1, 0, 0.1], KERB); }
      for (let i = i0 + 1; i < i1; i += 3) for (const e of low ? [0.5] : [0.15, 0.85]) {   // blue legs, wooden slats, the back to the lawn
        const a = p.rows[i], b = p.rows[i + 1], r = { x: a.x + (b.x - a.x) * e, z: a.z + (b.z - a.z) * e, w: a.w }, [x, z] = p.E(r, inner(r) - sd * 0.62), q = new Spot(k, x, z, Math.atan2(p.n[1], p.n[0]) + (sd > 0 ? Math.PI : 0), H(x, z) + 0.13, 0.1);
        for (const d of low ? [0] : [-0.13, 0.08]) q.box('vertex', d - (low ? 0.22 : 0.09), d + (low ? 0.22 : 0.09), -0.85, 0.85, 0.4, 0.45, WOOD); q.box('vertex', -0.3, -0.26, -0.85, 0.85, 0.62, 0.86, WOOD); for (const s of [-0.8, 0.8]) { q.box('vertex', -0.33, -0.27, s - 0.03, s + 0.03, 0, 0.86, BLUE); q.box('vertex', 0.17, 0.23, s - 0.03, s + 0.03, 0, 0.62, BLUE); q.box('vertex', -0.27, 0.23, s - 0.03, s + 0.03, 0.56, 0.62, BLUE); }
      }
    }
  }
  const ground = floor.build(mats, 'real boulevard ground'), body = k.build(mats, 'real boulevard fittings'); for (const g of [ground, body]) for (const m of g.children) { m.castShadow = false; m.matrixAutoUpdate = false; } group.add(ground, body); group.updateMatrixWorld(true);
  const far = low ? 170 : 260; return { group, footprints: [], update: (eye) => { let d = 1e9; for (const p of parts) for (const r of p.rows) d = Math.min(d, Math.hypot(r.x - eye.x, r.z - eye.z)); ground.visible = d < 700; body.visible = d < far; } };
}
// date palms at the railing, figs with a round head behind them, clipped bushes at the walk
export function plantBoulevard({ put }) {
  for (const p of parts || []) for (const [i0, i1] of beds(p)) for (const sd of [1, -1]) for (let i = i0, n = 0; i < i1; i += 2, n++) {
    const a = p.rows[i], b = p.rows[i + 1], r = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, w = a.w - Math.min(PATH, a.w - 2), [x, z] = p.E(r, sd * (a.w - Math.min(1.5, w * 0.45)));
    if (n % 3 === 1) { put('tree', x, z, i * 2.1, 1.02 + (i * 0.37 % 1) * 0.2); } else for (const l of ['palm', 'palmFar']) put(l, x, z, i * 1.7, 0.72 + (i * 0.61 % 1) * 0.4);
    if (n % 2 === 0) { const [u, v] = p.E(b, sd * (a.w - w * 0.62)); put('bush', u, v, i, 1.0); }
  }
}
