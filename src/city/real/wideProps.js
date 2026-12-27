// What stands on the streets and sticks out of the walls in the whole city (photoreal look): balconies, cornices, awnings, trees,
// lamps, parked cars and palms. Everything is instanced in square cells; only the cells near the camera are drawn.
import { plantPort } from './port.js';
import { CONCHA } from './concha.js';
import * as THREE from 'three';
import { rand, pairs, orient } from '../geo.js';
import { facadeRuns, buildingLayoutOf, wallKind, runRise, layoutAt } from '../buildCity.js';
import { reserved } from './santaMaria.js';
import { cruzWays, onStairs } from './cruzWays.js';
import { plantFort } from './fort.js';
import { PINE, DARK, SCRUB, plantCastle, pineFar, shrubFar, pineMaterial } from './castleWalk.js';
import { inPuertaMar, plantPuertaMar } from './puertaMar.js';
import { inBoulevard, plantBoulevard } from './boulevard.js';
import { inLuceros, plantLuceros, lucerosGeometry } from './luceros.js';
import { GLASS, toldoAt, toldoOf, lookOf, hasBalcony, solidParapet, wallColor, ihash, FADE, FADE_LOW } from './wide.js';
import { propGeometry, lampPost, CAR_COLORS } from './props.js';
import { awningOf } from './shops.js';
import { plantFigs, figGeometry, nearFig } from './ficus.js';
import { plantCanalejas, inCanalejas, acrossCanalejas } from './canalejas.js';
import { plantPlay, playGeometry } from './play.js';
import { plantCruz } from './santaCruz.js';
import { cartelFree } from './kiosk.js';
import { plantPaths, benchGeometry } from './paths.js';
import { placeEsplanade, placeExplanadaLamps, esplanadeGeometry, ESPLANADE } from './esplanade.js';

const THIN = ['pineFar', 'scrubFar'];   // on a phone the small plants of a far hill are left out, more of them with the distance
const CELL = 80, SIZE = { lamp: 160, palm: 80, palmFar: 80, tree: 80, treeFar: 80, scrub: 80, scrubFar: 220, pine: 80, pineFar: 160, bigFig: 60, bigFigFar: 60, roundFig: 60, roundFigFar: 60 };   // m, the square cells of a layer (sparse layers: larger cells, fewer draw calls)
const sizeOf = (layer) => SIZE[layer] || CELL;
class Cells {   // name -> cell -> list of { m: Matrix4, c: Color }
  constructor() { this.map = new Map(); }
  add(layer, x, z, m, c = null) { const q = sizeOf(layer), k = layer + '|' + Math.floor(x / q) + '|' + Math.floor(z / q); let l = this.map.get(k); if (!l) this.map.set(k, (l = [])); l.push([m, c]); }
}
// building walls and road axes on a 16 m grid: is there room for a tree here?
function siteIndex(city) {
  const S = 16, walls = new Map(), roads = new Map(), key = (i, j) => i * 4096 + j, put = (M, ax, az, bx, bz, v, pad) => { const i0 = Math.floor((Math.min(ax, bx) - pad) / S), i1 = Math.floor((Math.max(ax, bx) + pad) / S), j0 = Math.floor((Math.min(az, bz) - pad) / S), j1 = Math.floor((Math.max(az, bz) + pad) / S); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = key(i, j); let l = M.get(k); if (!l) M.set(k, (l = [])); l.push(v); } };
  city.buildings.forEach((b) => { const p = pairs(b.p); p.forEach((a, i) => { const c = p[(i + 1) % p.length]; put(walls, a[0], a[1], c[0], c[1], [a[0], a[1], c[0], c[1]], 3); }); });
  city.roads.forEach((r, id) => { const p = pairs(r.p); for (let i = 1; i < p.length; i++) put(roads, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], [p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r.w / 2, id, r.k], 12); });
  const dist = (s, x, z) => { const ex = s[2] - s[0], ez = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (z - s[1]) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - s[0] - ex * t, z - s[1] - ez * t); };
  const at = (M, x, z) => M.get(key(Math.floor(x / S), Math.floor(z / S))) || [];
  return { wallFree: (x, z, d) => at(walls, x, z).every((s) => dist(s, x, z) > d), crossFree: (x, z, d) => at(roads, x, z).every((s) => ESPLANADE.test(city.roads[s[5]].n || '') || dist(s, x, z) > s[4] + d), roadFree: (x, z, d, own = -1) => at(roads, x, z).every((s) => s[5] === own || s[6] === 'pedestrian' || dist(s, x, z) > s[4] + d) };
}
const inside = (ring, x, z) => { let r = false; for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) if ((ring[i + 1] > z) !== (ring[j + 1] > z) && x < (ring[j] - ring[i]) * (z - ring[i + 1]) / (ring[j + 1] - ring[i + 1]) + ring[i]) r = !r; return r; };

export function buildWideProps({ scene, city, H, mats, axis, omit, photos, cuts, low, bounds, keepClear, shops, castle }) {
  const group = new THREE.Group(); group.name = 'real wide'; const cells = new Cells(), site = siteIndex(city), wallFree = site.wallFree, styles = city.styles, footprints = [], counts = {};
  site.wallFree = (x, z, d) => !reserved(x, z) && cruzWays()?.garden(x, z) == null && wallFree(x, z, d);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), B = new THREE.Matrix4();
  const TRIM = new THREE.Color('#ded5c2'), IRON = new THREE.Color('#17181a'), AWN = ['#3f6b4e', '#b8703c', '#d8c9a4', '#7c2f2a'].map((h) => new THREE.Color(h)), AC = new THREE.Color('#c9c7c0'), MIR = new THREE.Color('#e9ebec'), PANE = new THREE.Color('#5d7480');
  // ---------- on the walls ----------
  city.buildings.forEach((b, bi) => {
    if (omit.has(b.id) || (photos && photos.byBuilding.get(b.id)) || (cuts && cuts.has(b.id))) return;
    const style = b.s || 0, ring = pairs(b.p), L0 = buildingLayoutOf(b, styles[style]), sgn = orient(ring) > 0 ? 1 : -1, y0 = b.y || 0, wall = wallColor(style, bi), solid = solidParapet(style, bi); if (style === 4) return;
    for (const run of facadeRuns(ring)) {
      if (run.L < 2) continue; const rise = runRise(ring, run, b.e || '', y0, b.h, H), base = y0 + rise, bh = b.h - rise, L = layoutAt(L0, styles[style], bh);
      run.edges.forEach((ei, k) => {
        const kind = wallKind(b.e || '', ei), a = ring[ei], d = run.dir[ei], len = run.len[ei]; if (!kind) return;
        Z.set(sgn * d[1], 0, -sgn * d[0]); X.crossVectors(Y, Z); B.makeBasis(X, Y, Z); const q = Q.setFromRotationMatrix(B).clone(), nx = Z.x, nz = Z.z;
        const box = (layer, t, y, w, h, out, depth, c) => { const x = a[0] + d[0] * t + nx * out, z = a[1] + d[1] * t + nz * out; cells.add(layer, x, z, new THREE.Matrix4().compose(P.set(x, base + y, z), q, S.set(w, h, depth)), c); };
        // the cornice and the edge of the roof
        box('box', len / 2, bh - 0.92, len + 0.3, 0.24, 0, style === 1 ? 0.5 : 0.24, TRIM); if (kind >= 2) box('box', len / 2, bh - 0.12, len + 0.12, 0.14, 0, 0.14, TRIM);
        if (kind < 2 || run.bw < 1.2) return;
        if (style !== 2 && len > 2) box('box', len / 2, L.gH - 0.12, len + 0.1, 0.22, 0, 0.16, TRIM);
        for (let j = Math.floor(run.u0[k] / run.bw); j <= (run.u0[k] + len) / run.bw; j++) {
          const t = (j + 0.5) * run.bw - run.u0[k]; if (t < 0.6 || t > len - 0.6 || j >= run.bays) continue;
          if (L.floors < 1) continue; const look = lookOf(bi);
          if (look && look.aw) for (let f = 0; f < L.floors; f++) if (ihash(bi + 60, j, f) < 0.4) { const x = a[0] + d[0] * t + nx * 0.03, z = a[1] + d[1] * t + nz * 0.03; cells.add('awning', x, z, new THREE.Matrix4().compose(P.set(x, base + L.gH + (f + 1) * L.fH - 0.35, z), q, S.set(Math.min(2.6, run.bw - 0.3), 0.9, 0.75)), new THREE.Color(look.aw)); }
          if (look && look.mirador && j % 2 && run.bw > 2.4 && t > 1.2 && t < len - 1.2) for (let f = 0; f < L.floors; f++) {   // a glazed bay on brackets: white frame, dark panes
            const y = L.gH + f * L.fH; box('box', t, y - 0.2, 2.3, L.fH + 0.02, 0, 0.75, MIR); for (const s of [-0.72, 0, 0.72]) box('box', t + s, y + 0.75, 0.6, L.fH - 1.35, 0.7, 0.07, PANE); for (const s of [-1.13, 1.13]) box('box', t + s, y + 0.75, 0.06, L.fH - 1.35, 0.14, 0.48, PANE); }
          if (!hasBalcony(style, bi, j, run.bw)) { if (style === 0) for (let f = 0; f < L.floors; f++) if (ihash(bi + 50, j, f) < 0.1) box('box', t + run.bw * 0.36, L.gH + f * L.fH + 0.35, 0.75, 0.55, 0.05, 0.3, AC); continue; }
          const half = style === 1 ? 1.0 : style === 2 ? 0.9 : 1.4, w = Math.min(run.bw - 0.1, half * 2), dep = style === 0 ? 1.05 : 0.7;
          if (t < w / 2 || t > len - w / 2) continue;
          for (let f = 0; f < L.floors; f++) { const y = L.gH + f * L.fH; box('box', t, y - 0.15, w, 0.15, 0, dep, TRIM); if (look && look.toldo && toldoAt(bi, j, f)) box('toldo', t, y + L.fH - 0.3, w - 0.1, 1.0, 0.03, dep / 1.3, toldoOf(bi)); if (solid) { const c = look && look.glass ? GLASS : wall; box('walled', t, y, w, 0.95, 0, dep, c); } else box('rail', t, y, w, 1, 0, dep - 0.04, null); }
        }
      });
    }
  });
  // awnings over the real cafés and shops (shops.js)
  shops.forEach((s, i) => { if (!awningOf(s, i)) return; Z.set(s.nx, 0, s.nz); X.crossVectors(Y, Z); B.makeBasis(X, Y, Z); const y = s.y + Math.min(3.05, s.h - 0.95) + 0.02; cells.add('awning', s.x, s.z, new THREE.Matrix4().compose(P.set(s.x + s.nx * 0.04, y, s.z + s.nz * 0.04), Q.setFromRotationMatrix(B), S.set(Math.min(s.w - 0.1, 4.8), 1, 1)), AWN[Math.floor(rand(i * 5 + 1) * 4)]); });
  // ---------- along the streets ----------
  const lit = [], strung = (x, z) => Math.hypot(x + 409, z + 28.3) < 27 || toAvenue(x, z) < 9 || (x > -760 && x < -660 && z > 290 && z < 620);   // palms that carry strings of light at Christmas
  const put = (layer, x, z, r, s, y = H(x, z), c = null) => { if (layer === 'palmFar' && strung(x, z)) lit.push([x, z, r, s]); if (layer === 'tree') put('treeFar', x, z, r, s, y, c); return cells.add(layer, x, z, new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromAxisAngle(Y, r), s.length ? S.set(...s) : S.setScalar(s)), c); };
  const palmAt = new Set(); for (let i = 0; i < city.palms.length; i += 2) palmAt.add(Math.round(city.palms[i] / 4) + ',' + Math.round(city.palms[i + 1] / 4)); const palmNear = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (palmAt.has((Math.round(x / 4) + i) + ',' + (Math.round(z / 4) + j))) return true; return false; };
  const stage = city.buildings.find((b) => b.id === CONCHA), [sx, sz] = stage ? pairs(stage.p).reduce((a, q, i, l) => [a[0] + q[0] / l.length, a[1] + q[1] / l.length], [0, 0]) : [1e6, 1e6];   // no street trees and benches under the shell of La Concha
  const okay = (x, z) => !onStairs(x, z) && cartelFree(x, z) && Math.hypot(x - sx, z - sz) > 9 && x > bounds.minX + 4 && x < bounds.maxX - 4 && z > bounds.minZ + 4 && z < bounds.maxZ - 4 && !inside(city.sea, x, z) && !(axis.near(x, z).d < 24);
  const lamps = [], line = new Set(); for (const [x, z] of keepClear) line.add(Math.round(x / 2) + ',' + Math.round(z / 2));   // the lines of the race drivers: no parked car on them
  const onLine = (x, z, ux, uz) => { for (let a = -4; a <= 4; a++) for (let b = -2.5; b <= 2.5; b++) if (line.has(Math.round((x + ux * a - uz * b) / 2) + ',' + Math.round((z + uz * a + ux * b) / 2))) return true; return false; };
  // the avenue of Doctor Gadea and Federico Soto: date palms down its middle, leafy trees on its pavements (photos); the map's palms stand the other way round
  const avenue = city.roads.filter((r) => /Doctor Gadea|Federico Soto/.test(r.n || '')).map((r) => pairs(r.p)), toAvenue = (x, z) => { let m = 1e9; for (const q of avenue) for (let i = 1; i < q.length; i++) { const [ax, az] = q[i - 1], dx = q[i][0] - ax, dz = q[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };
  city.roads.forEach((r, id) => {
    if (!/^(primary|secondary|tertiary|residential)$/.test(r.k)) return; const p = pairs(r.p), big = r.k !== 'residential', treed = !/Rafael Altamira|Sant Elm|Jorge Juan|^Carrer de Sant Joan$/.test(r.n || '') /* no trees there in the photos */ && (big || rand(id * 3 + 1) < 0.4), hw = r.w / 2, side0 = rand(id * 3 + 2) < 0.5 ? 1 : -1; let s = 5 + rand(id) * 4, at = 0, n = 0;
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      for (; s < at + l; s += 5.5, n++) {
        const t = s - at, cx = ax + ux * t, cz = az + uz * t;
        for (const sd of [1, -1]) {
          const px = (o) => [cx - uz * sd * o, cz + ux * sd * o];
          if (n % 6 === (sd > 0 ? 0 : 3) && (big || sd === side0)) { const [x, z] = px(hw + 0.55); if (okay(x, z) && site.roadFree(x, z, 0.4, id) && site.wallFree(x, z, 0.5)) { put('lamp', x, z, Math.atan2(uz * sd, -ux * sd), 1); lamps.push([x + uz * sd * 1.7, z - ux * sd * 1.7]); } continue; }
          if (treed && n % 2 === 0) { const [x, z] = px(hw + 0.95); if (okay(x, z) && site.roadFree(x, z, 0.8, id) && site.wallFree(x, z, 1.35) && !palmNear(x, z) && !nearFig(x, z, 9) && !inPuertaMar(x, z) && !inBoulevard(x, z) && Math.hypot(x + 738, z - 277) > 12 && !(x > 485 && x < 545 && z > 150 && z < 215) /* open pavement by the tourist office */) { const [mx, mz] = px(hw + 17); if (/Doctor Gadea|Federico Soto/.test(r.n || '') && toAvenue(mx, mz) < 9) { for (const l of ['palm', 'palmFar']) put(l, x, z, rand(n * 5 + id) * 6.28, 0.8 + rand(n * 3 + id) * 0.3); } else put('tree', x, z, rand(n * 5 + id) * 6.28, (site.wallFree(x, z, 2.6) ? 0.85 : 0.62) + rand(n * 3 + id) * 0.2); } }
          if (!big && r.w >= 6 && sd === side0 && rand(id * 5 + 9) < 0.75 && rand(n * 11 + id) < 0.7) {   // parked half on the pavement, on one side
            const [x, z] = px(hw - 0.3); if (okay(x, z) && !onLine(x, z, ux, uz) && [-6, 6].every((e) => site.roadFree(x + ux * e, z + uz * e, 1.5, id)) && site.roadFree(x, z, 1, id) && site.wallFree(x, z, 1.25) && t > 7 && t < l - 7) { const c = Math.floor(rand(n * 13 + id) * 8); put('car', x, z, Math.atan2(ux, uz) + (rand(n + id) < 0.5 ? Math.PI : 0), 1, H(x, z) + 0.06, new THREE.Color(CAR_COLORS[c])); footprints.push([[1, 2], [1, -2], [-1, -2], [-1, 2]].flatMap(([a, b]) => [x - uz * a * 0.86 + ux * b, z + ux * a * 0.86 + uz * b])); }
          }
        }
      }
      at += l;
    }
  });
  // plane trees and clipped hedges along the walk of Avinguda de la Constitució (photos); the spacing is a guess
  for (const r of city.roads) if (r.n === 'Avinguda de la Constitució' && r.k === 'pedestrian') { const p = pairs(r.p); let s = 9; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], l = Math.hypot(p[i][0] - ax, p[i][1] - az), ux = (p[i][0] - ax) / l, uz = (p[i][1] - az) / l; for (; s < l; s += 8.5) for (const e of [-1, 1]) { const x = ax + ux * s - uz * e * 5.4, z = az + uz * s + ux * e * 5.4; if (Math.hypot(x - 55.5, z + 95.5) < 9 || Math.hypot(x - 9.5, z + 184.5) < 9 || !okay(x, z) || !site.wallFree(x, z, 1.6)) continue; put('tree', x, z, s * 2.3 + e, 0.86 + rand(s + e) * 0.16); footprints.push([[0.2, 0.2], [0.2, -0.2], [-0.2, -0.2], [-0.2, 0.2]].flatMap(([a, b]) => [x + a, z + b])); for (const d of [-2.2, 2.2]) put('hedge', x + ux * d, z + uz * d, -Math.atan2(uz, ux), 0.75); } s -= l; } }
  // ---------- the Explanada ----------
  const seats = [], driven = (x, z, d) => { for (let i = -Math.ceil(d / 2); i <= Math.ceil(d / 2); i++) for (let j = -Math.ceil(d / 2); j <= Math.ceil(d / 2); j++) if (line.has((Math.round(x / 2) + i) + ',' + (Math.round(z / 2) + j))) return true; return false; };
  placeEsplanade({ city, H, put, wallFree: site.wallFree, free: (x, z, d) => okay(x, z) && site.crossFree(x, z, d) && !driven(x, z, 1.5), foot: (f) => footprints.push(f), lampAt: (x, z) => lamps.push([x, z]), seats });
  placeExplanadaLamps({ city, put, free: (x, z) => site.wallFree(x, z, 1) && !driven(x, z, 1), lampAt: (x, z) => lamps.push([x, z]) });
  plantFigs(put, H, inCanalejas); plantCanalejas({ put, H, seats, lampAt: (x, z) => lamps.push([x, z]) }); plantPlay({ put, H, free: site.wallFree, foot: (f) => footprints.push(f) });
  plantCruz({ put });
  plantPaths({ put, H, site, lampAt: (x, z) => lamps.push([x, z]) });
  plantPort({ city, H, put, wallFree: site.wallFree, foot: footprints, lampAt: (x, z) => lamps.push([x, z]), seats, keepClear });
  plantLuceros({ put }); plantPuertaMar({ put }); plantBoulevard({ put }); if (castle) plantCastle({ ...castle, city, put, H, site }); plantFort({ put, H, site, PINE, DARK, SCRUB });
  const expl = city.plazas.find((p) => p.k === 'explanada');
  for (let i = 0; i < city.palms.length; i += 2) { const x = city.palms[i], z = city.palms[i + 1]; if (nearFig(x, z, 5) || inBoulevard(x, z) || Math.hypot((x - 75.5) * 0.7, (z + 700) * 0.7) < 6.6) continue; if (acrossCanalejas(x, z)) { put('tree', x, z, rand(i) * 6, 1.0 + rand(i + 1) * 0.4); continue; } if (toAvenue(x, z) < 8) { put('tree', x, z, rand(i) * 6, (site.wallFree(x, z, 2.6) ? 0.8 : 0.6) + rand(i + 1) * 0.2); continue; } for (const l of ['palm', 'palmFar']) put(l, x, z, rand(i) * 6, 0.85 + rand(i + 1) * 0.4);
    if (expl && [0, -7, 7].some((d) => inside(expl.p, x + d * Math.sin(expl.axis), z + d * Math.cos(expl.axis)))) put('bush', x, z, rand(i + 2) * 6, 0.85 + rand(i + 3) * 0.45); }   // the planted beds under the palms of the promenade
  scene.traverse((o) => { if (/^palm (trunks|crowns)$/.test(o.name)) o.visible = false; });

  // ---------- meshes ----------
  const G = propGeometry(low), box = ledgeGeometry(), rail = railGeometry(), D = low ? 0.75 : 1, near = (low ? FADE_LOW : FADE)[1];
  // milk glass: pale by day, lit when the lamps of the town are
  const milk = new THREE.MeshStandardMaterial({ color: 0xece9df, roughness: 0.3, emissive: 0xffd9a0, emissiveIntensity: Math.max(0.32, mats.glow.color.r - 0.4) });
  const E = esplanadeGeometry(), L = lampPost(), C = lucerosGeometry(G.palm.leaves);
  const PG = playGeometry(), fig = (kind, level) => { const g = figGeometry(kind, level, low); return [[g.wood, mats.bark], [g.leaves, mats.leaf]]; };
  const wide = { bench: [[[benchGeometry(), mats.vertex]], 100 * D], bigFig: [fig('big', 0), low ? 32 : 75], bigFigFar: [fig('big', 1), 420 * D, low ? 32 : 75], roundFig: [fig('round', 0), low ? 26 : 65], roundFigFar: [fig('round', 1), 420 * D, low ? 26 : 65], playTower: [[[PG.tower, mats.vertex]], 170 * D], playSwing: [[[PG.swing, mats.vertex]], 170 * D], playRider: [[[PG.rider, mats.vertex]], 110 * D], playFence: [[[PG.fence, mats.vertex, false]], 130 * D], playPad: [[[PG.pad, mats.vertex, false]], 260 * D],
    topiary: [[[C.topiary, mats.leaf], [C.topiaryCore, mats.vertex, false]], 160 * D], cycas: [[[C.cycas, mats.frond]], 110 * D], hedge: [[[E.hedge, mats.leaf, false], [E.hedgeCore, mats.vertex]], 200 * D], shrub: [[[E.shrub, mats.leaf, false]], 130 * D], planter: [[[E.planter, mats.vertex], [E.planted, mats.leaf, false]], 170 * D], table: [[[E.table, mats.vertex]], 100 * D], folded: [[[E.folded, mats.vertex]], 200 * D], canopy: [[[E.canopy, mats.cloth2]], 260 * D], ironLamp: [[[L.iron, mats.iron], [L.glow, mats.glow, false]], 200 * D], walkLamp: [[[E.post, mats.vertex], [E.lantern, milk, false]], 200 * D],
    box: [[[box, mats.trimBox]], near], walled: [[[walledGeometry(), mats.trimBox]], near], rail: [[[rail, mats.railWide, !low]], near], awning: [[[awningGeometry(), mats.awning]], 170 * D], toldo: [[[awningGeometry(), mats.awning, false]], near], tree: [[[G.trees[0].wood, mats.bark], [G.trees[0].leaves, mats.leaf]], 55], treeFar: [[[G.treeFar.wood, mats.bark], [G.treeFar.leaves, mats.leaf]], 230 * D, 55], lamp: [[[G.street.iron, mats.iron], [G.street.glow, mats.glow, false]], 230 * D], car: [[[G.car.body, mats.carPaint], [G.car.dark, mats.carDark]], 150 * D], palm: [[[G.palm.wood, mats.palmbark], [G.palm.leaves, mats.frond]], 75 * D], bush: [[[bushGeometry(), mats.leaf, false]], 130 * D], scrub: [[[bushGeometry(), mats.leaf, false]], low ? 45 : 80], scrubFar: [[[shrubFar(), pineMaterial(), false]], low ? 210 : 480, low ? 45 : 80], pine: [[[G.treeFar.wood, mats.bark], [G.treeFar.leaves, mats.leaf]], 60], pineFar: [[[pineFar(), pineMaterial(), false]], low ? 480 : 700, 60], palmFar: [[[G.palmFar.wood, mats.palmbark], [G.palmFar.leaves, mats.frond, false]], low ? 340 : 520, 75 * D] };
  const items = [];
  for (const [k, list] of cells.map) {
    const layer = k.split('|')[0], [geoms, far, from = 0] = wide[layer], thin = low && THIN.includes(layer); if (thin) list.sort((a, b) => b[0].elements[5] - a[0].elements[5]);   // the largest first
    counts[layer] = (counts[layer] || 0) + list.length;
    for (const [g, m, shadow = true] of geoms) { const im = new THREE.InstancedMesh(g, m, list.length), tint = list[0][1] && m !== mats.carDark; list.forEach(([M, c], i) => { im.setMatrixAt(i, M); if (tint) im.setColorAt(i, c); }); im.castShadow = shadow; im.receiveShadow = true; im.name = 'wide ' + layer; im.matrixAutoUpdate = false; im.computeBoundingSphere(); im.visible = false; group.add(im); const [, ci, cj] = k.split('|'); const q = sizeOf(layer); items.push({ im, x: (+ci + 0.5) * q, z: (+cj + 0.5) * q, q: q / 2, far, from, thin, n: list.length }); }
    cells.map.delete(k);   // tens of thousands of matrices: only their numbers in the mesh are kept
  }
  // distance to the nearest point of the cell; a near and a far version of a layer share the same border
  const c = new THREE.Vector3(1e9, 0, 0);
  function update(p) { if (Math.hypot(p.x - c.x, p.z - c.z, p.y - c.y) < 4) return; c.copy(p); const up = Math.max(0, p.y - H(p.x, p.z) - 25); for (const o of items) { const d = Math.hypot(Math.max(0, Math.abs(p.x - o.x) - o.q), Math.max(0, Math.abs(p.z - o.z) - o.q), up); o.im.visible = d < o.far && d >= o.from; if (o.thin) o.im.count = Math.ceil(o.n * Math.min(1, Math.max(0.35, 1.1 - d / 170))); } }
  group.updateMatrixWorld(true);
  return { group, update, footprints, lamps, lit, counts, site, seats };
}
function bushGeometry() {   // a low clipped bush around a trunk: nine leaf cards on a dome
  const p = [], n = [], u = [], l = [];
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * 6.283, c = Math.cos(a), s = Math.sin(a), r = 0.35 + 0.2 * (k % 2), v = [[-0.62, -0.08, r + 0.3], [0.62, -0.08, r + 0.3], [0.62, 0.85, r - 0.25], [-0.62, 0.85, r - 0.25]];
    for (const [j, uv] of [[0, [0, 0]], [1, [1, 0]], [2, [1, 1]], [0, [0, 0]], [2, [1, 1]], [3, [0, 1]]]) { const [x, y, z] = v[j]; p.push(x * c + z * s, y, z * c - x * s); n.push(s * 0.6, 0.8, c * 0.6); u.push(...uv); l.push(...(y < 0 ? [0.32, 0.3, 0.3] : [0.78, 0.7, 0.68])); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(l, 3)); return g;
}
function quads(list) {   // [corner, corner, corner, corner, normal]
  const p = [], n = []; for (const [a, b, c, d, N] of list) for (const v of [a, b, c, a, c, d]) { p.push(...v); n.push(...N); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
const A = -0.5, Z1 = 0.5;
function ledgeGeometry() {   // a box of 1 x 1 x 1 on a wall, without the side that touches it
  return quads([[[A, 0, 1], [Z1, 0, 1], [Z1, 1, 1], [A, 1, 1], [0, 0, 1]], [[A, 1, 1], [Z1, 1, 1], [Z1, 1, 0], [A, 1, 0], [0, 1, 0]], [[A, 0, 0], [Z1, 0, 0], [Z1, 0, 1], [A, 0, 1], [0, -1, 0]], [[A, 0, 0], [A, 0, 1], [A, 1, 1], [A, 1, 0], [-1, 0, 0]], [[Z1, 0, 1], [Z1, 0, 0], [Z1, 1, 0], [Z1, 1, 1], [1, 0, 0]]]);
}
function walledGeometry() {   // the walled front of a balcony of 1 x 1 x 1: outside, inside and the rim, 18 triangles instead of three boxes
  const x = 0.465, z = 0.9;
  return quads([[[A, 0, 1], [Z1, 0, 1], [Z1, 1, 1], [A, 1, 1], [0, 0, 1]], [[A, 0, 0], [A, 0, 1], [A, 1, 1], [A, 1, 0], [-1, 0, 0]], [[Z1, 0, 1], [Z1, 0, 0], [Z1, 1, 0], [Z1, 1, 1], [1, 0, 0]],
    [[x, 0, z], [-x, 0, z], [-x, 1, z], [x, 1, z], [0, 0, -1]], [[-x, 0, z], [-x, 0, 0], [-x, 1, 0], [-x, 1, z], [1, 0, 0]], [[x, 0, 0], [x, 0, z], [x, 1, z], [x, 1, 0], [-1, 0, 0]],
    [[A, 1, 1], [Z1, 1, 1], [x, 1, z], [-x, 1, z], [0, 1, 0]], [[A, 1, 0], [A, 1, 1], [-x, 1, z], [-x, 1, 0], [0, 1, 0]], [[Z1, 1, 1], [Z1, 1, 0], [x, 1, 0], [x, 1, z], [0, 1, 0]]]);
}
function railGeometry() {   // an iron rail around a balcony of 1 x 1 x 1 (front, two sides), six bars pattern along the front
  const p = [], n = [], u = [], q = (a, b, c, d, N, r) => { for (const [v, t] of [[a, [0, 0]], [b, [r, 0]], [c, [r, 1]], [a, [0, 0]], [c, [r, 1]], [d, [0, 1]]]) { p.push(...v); n.push(...N); u.push(...t); } };
  q([-0.5, 0, 1], [0.5, 0, 1], [0.5, 1, 1], [-0.5, 1, 1], [0, 0, 1], 2); for (const s of [-0.5, 0.5]) q([s, 0, 0], [s, 0, 1], [s, 1, 1], [s, 1, 0], [s * 2, 0, 0], 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g;
}
function awningGeometry() {
  const p = [], n = [], q = (a, b, c, d, N) => { for (const v of [a, b, c, a, c, d]) { p.push(...v); n.push(...N); } };
  q([-0.5, -0.55, 1.3], [0.5, -0.55, 1.3], [0.5, 0.08, 0.03], [-0.5, 0.08, 0.03], [0, 0.89, 0.45]); q([-0.5, -0.76, 1.3], [0.5, -0.76, 1.3], [0.5, -0.55, 1.3], [-0.5, -0.55, 1.3], [0, 0, 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
