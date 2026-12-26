// Builds the three.js scene content from data/city.json.
// Flat ground layers (ground, sea, parks, plazas, roads) are drawn first with depthWrite off and
// explicit renderOrder, so they layer like paint with no z-fighting; everything that stands up
// (buildings, mount, palms, the tuk-tuk) is drawn afterwards with normal depth.
// Textures (stage 5b): facades, roads/sidewalks and plazas get textured materials (facades.js) fed by
// per-vertex attributes built here; ?tex=0 keeps the plain vertex-colour look.
import * as THREE from 'three';
import { splitCells, GeoBuilder, pairs, orient, rand } from './geo.js';
import { follow, chain } from './drape.js';
import { ZEBRA_DEPTH, BAY_W } from './tiles.js';
import { facadeMaterial, roadMaterial, plazaMaterial, buildBuildingTable, buildingLayout, TPL, MARK_TEMPLATES, SHUTTER_COLORS } from './facades.js';
import { PhotoBuilder, addPhotoBuilding, photoMaterial } from './landmarks.js';
import { buildGround } from './ground.js';
import { buildFootprintMask } from './footprint.js';

const COLORS = {
  ground: 0xd9ccb0,
  sea: 0x2f86b8,
  park: 0x8fbf6a,
  plaza: 0xe4d6bc,
  sidewalk: 0xd8d2c4,
  road: { primary: 0x55585d, primary_link: 0x55585d, secondary: 0x5c5f64, tertiary: 0x63666b, residential: 0x6c6f74, unclassified: 0x6c6f74, living_street: 0x8a8580, service: 0x77797d, busway: 0x6a4a44, pedestrian: 0xcdbd9f },
  wall: 0xcbb896,
  trunk: 0x8a6a45, frond: 0x3f8f3a,
  balconyRail: 0x596068,
};
// Draw order among roads: paths first, big roads on top.
const ROAD_RANK = ['pedestrian', 'service', 'living_street', 'busway', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary_link', 'primary'];
// Sidewalk width per road kind (m); none = no sidewalk strip
const SIDEWALK = { primary: 3.5, primary_link: 2, secondary: 3, secondary_link: 2, tertiary: 2.5, tertiary_link: 2, residential: 2, unclassified: 2, busway: 2.5 };
const MARKED = /^(primary|primary_link|secondary|secondary_link|tertiary|tertiary_link)$/;
const RUN_TURN = 25 * Math.PI / 180;   // adjacent edges turning less than this form one facade
const MIN_FACADE = 2.0;                // m, shorter facades are plain plaster
const BALCONY_CAP = 4500;              // instances (18 triangles each)

// Flat layers lie on the ground mesh: depth-tested with a polygon offset per layer (later layers win
// where they overlap), no depth write, drawn in renderOrder after the ground.
// cells of the houses that src/city/real draws in detail: near the camera the detailed ones are shown, further away these
export const farCell = (x, z) => Math.floor(x / 70) + ',' + Math.floor(z / 70);
const LAYER_OFFSET = { parks: 1, plazas: 2, roads: 3 };
function flatMesh(geo, order, name, material, layer) {
  const mat = material || new THREE.MeshLambertMaterial({ vertexColors: true, depthWrite: false });
  if (layer) { mat.polygonOffset = true; mat.polygonOffsetFactor = -LAYER_OFFSET[layer]; mat.polygonOffsetUnits = -LAYER_OFFSET[layer] * 2; }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = order;
  mesh.name = name;
  mesh.matrixAutoUpdate = false;
  return mesh;
}
// A flat layer as cells of LAYER_CELL metres (frustum culling): one shared material, one mesh per cell.
// The cell geometries are also collected in `bag` (key -> geometries) for the depth skin (parks and plazas only).
const LAYER_CELL = 560, SKIRT_CELL = 280;
function flatChunks(group, geo, order, name, material, layer, bag) {
  let mat = null;
  for (const [key, g] of splitCells(geo, LAYER_CELL)) {
    const mesh = flatMesh(g, order, name + ' ' + key, mat || material, layer);
    mat = mesh.material;
    group.add(mesh);
    if (bag) { let l = bag.get(key); if (!l) bag.set(key, (l = [])); l.push(g); }
  }
}
// heights of the flat layers above the ground grid (the polygon offset does the rest)
const LIFT = { parks: 0.03, plazas: 0.04, sidewalk: 0.05, road: 0.06, zebra: 0.07 };
const SKIRT_MIN = 0.08;   // m: no apron where the ground mesh is this close to the edge
const SKIRT_DROP = 1.6;   // m, how far the curb skirts hang below the edge of a layer
const SKIN_DROP = 0.07;   // m, the depth skin lies this far below the layers (about the height grid)
const DRAPE_CELL = 8; // m, polygons are cut into cells of this size so they follow the ground

// options: { texMode: 'full' | 'low' | 'off', tiles (from buildTiles), sky, photos (from loadPhotoFacades),
//   cuts (Map osmId -> niches behind 3D models, from loadModels), terrain (Terrain, src/city/terrain.js),
//   footprint (default true): the ground is not drawn under roads, plazas and parks (src/city/footprint.js),
//   skin (default true): the depth skin and curb skirts that go with the cut (tests: ?skin=0) }
export function buildCity(city, options = {}) {
  const { texMode = 'off', tiles = null, sky = 0xbfe3f5, photos = null, cuts = null, omit = null, skip = null, terrain = null, footprint = true, skin: useSkin = true, rise = false, shore = null } = options;
  const texFacades = texMode !== 'off' && tiles;
  const texGround = texMode === 'full' && tiles;
  const group = new THREE.Group();
  group.name = 'city';
  const c = (hex) => new THREE.Color(hex);
  const stats = { texMode };
  const land = terrain && (terrain.raw || terrain), H = land ? (x, z) => land.height(x, z) : () => 0;   // raw: without the squares and stairs that src/city/real builds

  // ---------- ground ----------
  let mask = null, groundHeightAt = null;
  const layerBag = new Map();   // cell key -> geometries of the flat layers (for the depth skin)
  const skinRoads = [];    // the outermost ribbon of every road (sidewalk, or the road itself): the depth skin needs nothing else
  const skirtEdges = [];   // outer edges of the flat layers: pairs of points, hung as curb skirts (see below)
  if (terrain) {
    mask = footprint ? buildFootprintMask(city, terrain, { cut: shore && shore.cut }) : null;
    const g = buildGround(land, { fine: terrain.fine, mask, bed: shore ? -3 : null });
    if (mask) Object.assign(stats, mask.stats);
    groundHeightAt = g.heightAt;
    g.group.renderOrder = -21;
    for (const m of g.group.children) m.renderOrder = -21;
    group.add(g.group);
    Object.assign(stats, g.stats);
  } else {
    const gb = new GeoBuilder();
    const S = 6000;
    gb.polygon([[-S, -S], [S, -S], [S, S], [-S, S]], null, 0, c(COLORS.ground));
    group.add(flatMesh(gb.build(), -20, 'ground'));
  }
  // ---------- sea ----------
  {
    const gb = new GeoBuilder();
    gb.polygon(pairs(city.sea), null, shore ? shore.y : 0, c(COLORS.sea));
    const sea = flatMesh(gb.build(), -19, 'sea');
    sea.material.depthWrite = true;
    group.add(sea);
  }
  // ---------- parks & plazas ----------
  {
    const gb = new GeoBuilder();
    for (const p of city.parks) if (!p.own) { drapePolygon(gb, pairs(p), H, LIFT.parks, c(COLORS.park)); ringEdges(skirtEdges, pairs(p), H, LIFT.parks); }
    flatChunks(group, gb.build(), -18, 'parks', null, 'parks', layerBag);
    const gp = new GeoBuilder({ aKind: 1 });
    const plazaCol = c(COLORS.plaza), mosaicCol = c(0xb8a48e);
    let explanada = null;
    for (const pl of city.plazas) {
      if (pl.own) continue;   // src/city/real draws it
      const ring = pairs(Array.isArray(pl) ? pl : pl.p);
      const isExpl = pl.k === 'explanada';
      if (isExpl) explanada = pl;
      drapePolygon(gp, ring, H, LIFT.plazas, isExpl && !texGround ? mosaicCol : plazaCol, { aKind: [isExpl ? 1 : 0] });
      ringEdges(skirtEdges, ring, H, LIFT.plazas);
    }
    flatChunks(group, gp.build(), -17, 'plazas', texGround ? plazaMaterial(tiles, explanada) : null, 'plazas', layerBag);
    stats.plazaTris = gp.triangles + gb.triangles;
  }
  // ---------- roads: sidewalks, ribbons with markings, zebras (one mesh, draw order inside) ----------
  {
    const gb = new GeoBuilder({ aRoad: 4, aTpl: 1 });
    const sorted = city.roads.filter((r) => !r.own).sort((a, b) => ROAD_RANK.indexOf(a.k) - ROAD_RANK.indexOf(b.k));
    const colCache = {};
    const sidewalkCol = c(COLORS.sidewalk);
    let zebras = 0;
    for (const r of sorted) {
      const sw = SIDEWALK[r.k];
      if (sw) addRibbon(gb, pairs(r.p), r.w + 2 * sw, sidewalkCol, { tpl: TPL.SIDEWALK, roadHalf: r.w / 2, H, lift: LIFT.sidewalk, skirt: skirtEdges, skin: skinRoads });
    }
    const zebraJobs = [];
    for (const r of sorted) {
      const col = colCache[r.k] || (colCache[r.k] = c(COLORS.road[r.k] ?? 0x6c6f74));
      const pts = pairs(r.p);
      const tpl = templateOf(r);
      const junctions = (r.j || []).map((j) => (Array.isArray(j) ? j : [j, r.w]));
      addRibbon(gb, pts, r.w, col, { tpl, roadHalf: r.w / 2, junctions: tpl >= 1 && tpl <= 6 ? junctions : null, H, lift: LIFT.road, skirt: SIDEWALK[r.k] ? null : skirtEdges, skin: SIDEWALK[r.k] ? null : skinRoads });
      if (MARKED.test(r.k)) for (const [ji, ow] of junctions) zebraJobs.push({ pts, i: ji, hw: r.w / 2, D: fadeDistance(ow), col, H });
    }
    if (city.zebras) for (const [x, z, dx, dz, hw] of city.zebras) if (!city.roads.some((r) => r.own && onLine(r.p, x, z))) {   // the real crossings (data/signs.json): three slices across, so that they follow the ground
      const P = (s, u) => { const px = x + dx * s - dz * u, pz = z + dz * s + dx * u; return [px, H(px, pz) + LIFT.zebra, pz]; }, A = (t, u) => [t, u, hw, 1], T = [TPL.ZEBRA], up = [0, 1, 0], col = c(COLORS.road.residential ?? 0x6c6f74), h = ZEBRA_DEPTH / 2;
      for (let i = 0; i < 3; i++) { const a = hw - (2 * hw * i) / 3, b = hw - (2 * hw * (i + 1)) / 3; zebraPiece(gb, H, [...P(-h, a), ...A(0, a)], [...P(-h, b), ...A(0, b)], [...P(h, b), ...A(1, b)], col, T); zebraPiece(gb, H, [...P(-h, a), ...A(0, a)], [...P(h, b), ...A(1, b)], [...P(h, a), ...A(1, a)], col, T); } zebras++;
    } else for (const z of zebraJobs) zebras += addZebras(gb, z);
    flatChunks(group, gb.build(), -16, 'roads', texGround ? roadMaterial(tiles) : null, 'roads', null);
    stats.roadTris = gb.triangles;
    stats.zebras = zebras;
  }
  // ---------- curb skirts: close the gap under the edge of a layer ----------
  // Where the ground lies lower than a road edge (RTIN error, up to 1.4 m in the far chunks) the cut leaves a slit
  // under the edge, and at a low angle you look through it (background, buildings behind). A vertical apron hung from
  // the outer edge of every layer closes it; where the ground is higher it is simply buried.
  if (mask && useSkin && skirtEdges.length) {
    const pos = [];
    const gAt = (x, z) => (groundHeightAt ? groundHeightAt(x, z) : NaN);
    // is the edge a-b (points [x, y, z]) inside the union of the layers (a layer on both sides), outside, or mixed?
    const classify = (a, b) => {
      const dx = b[0] - a[0], dz = b[2] - a[2], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
      let inner = 0, outer = 0, out = 1;
      for (const t of [0.1, 0.5, 0.9]) {
        const mx = a[0] + dx * t, mz = a[2] + dz * t;
        const sA = mask.sample(mx + nx * 0.7, mz + nz * 0.7), sB = mask.sample(mx - nx * 0.7, mz - nz * 0.7);
        if (sA && sB) inner++; else { outer++; out = sA ? -1 : 1; }
      }
      return { kind: outer === 0 ? 'inner' : inner === 0 ? 'outer' : 'mixed', out, nx, nz };
    };
    const wallOf = (p, kind, out, nx, nz) => {
      const g0 = gAt(p[0], p[2]);
      if (g0 !== g0) return { top: kind === 'inner' ? p[1] - 0.12 : p[1], bot: p[1] - SKIRT_DROP, hi: p[1], g0 };
      // the highest ground within a metre outside an outer edge: a ray that slips over the edge meets the ground there
      let hi = g0;
      if (kind !== 'inner') for (const d of [0.5, 1.0]) { const q = gAt(p[0] + nx * out * d, p[2] + nz * out * d); if (q === q && q > hi) hi = q; }
      return { top: kind === 'inner' ? p[1] - 0.12 : Math.max(p[1], hi + 0.03), bot: Math.min(p[1], g0) - 0.4, hi, g0 };
    };
    const emit = (a, b, kind, out, nx, nz) => {
      if (kind !== 'inner') {   // overlap the neighbouring aprons a little, so no speck is left at a corner
        const dx = b[0] - a[0], dz = b[2] - a[2], dl = Math.hypot(dx, dz) || 1, e = 0.3;
        a = [a[0] - dx / dl * e, a[1], a[2] - dz / dl * e]; b = [b[0] + dx / dl * e, b[1], b[2] + dz / dl * e];
      }
      const A = wallOf(a, kind, out, nx, nz), B = wallOf(b, kind, out, nx, nz);
      // where the ground follows the edge within a few cm there is nothing to close
      if (A.g0 === A.g0 && B.g0 === B.g0 && (kind === 'inner' ? Math.min(a[1] - A.g0, b[1] - B.g0) < SKIRT_MIN
        : Math.abs(a[1] - A.g0) < SKIRT_MIN && Math.abs(b[1] - B.g0) < SKIRT_MIN && A.hi - a[1] < SKIRT_MIN && B.hi - b[1] < SKIRT_MIN)) return;
      pos.push(a[0], A.top, a[2], a[0], A.bot, a[2], b[0], B.top, b[2], b[0], B.top, b[2], a[0], A.bot, a[2], b[0], B.bot, b[2]);
    };
    for (let k = 0; k < skirtEdges.length; k += 2) {
      const a = skirtEdges[k], b = skirtEdges[k + 1];
      const Q = terrain.fine; if (Q && a[0] > Q.x0 && a[0] < Q.x1 && a[2] > Q.z0 && a[2] < Q.z1) continue;   // the ground follows the edges there, walls and pavements close the rest
      const c = classify(a, b);
      if (c.kind !== 'mixed') { emit(a, b, c.kind, c.out, c.nx, c.nz); continue; }
      // an edge that runs partly inside another layer (a junction): cut it into short pieces and decide for each
      const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.5));
      let prev = a;
      for (let q = 1; q <= n; q++) {
        const t = q / n, cur = q === n ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const cc = classify(prev, cur);
        emit(prev, cur, cc.kind === 'inner' ? 'inner' : 'outer', cc.out, cc.nx, cc.nz);
        prev = cur;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const skirtMat = new THREE.MeshLambertMaterial({ color: 0xb3a78e, side: THREE.DoubleSide });
    for (const [key, g] of splitCells(geo, SKIRT_CELL)) {
      const skirt = new THREE.Mesh(g, skirtMat);
      skirt.name = 'curb skirts ' + key;
      skirt.matrixAutoUpdate = false; skirt.userData.cull = 150;   // a slit under a kerb is not seen from further away
      group.add(skirt);
    }
    stats.skirtTris = pos.length / 9;
  }
  groundHeightAt = null;   // its table of triangles is needed for the skirts only
  // ---------- depth skin: the layers need a depth of their own where the ground is cut away ----------
  // The layers draw without depth write (painter's order, no z-fighting between them) and the ground used to supply
  // the depth under them. Where the ground is discarded (footprint mask) nothing does, so buildings below / behind a
  // road (on the slope, behind the hill) were drawn over it. The skin redraws the SAME geometry once more, after all
  // layers, with colour writes off and depth writes on, a little below the road surface (objects standing on it are
  // not clipped).
  if (mask && useSkin) {
    const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, side: THREE.DoubleSide });   // two-sided: the winding of the pieces is not fixed
    mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y -= ' + SKIN_DROP.toFixed(3) + ';'); };
    mat.customProgramCacheKey = () => 'depth-skin';
    let skinTris = 0;
    if (skinRoads.length) {
      const sp = new Float32Array(skinRoads.length * 3); skinRoads.forEach((v, i) => sp.set(v, i * 3));
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      for (const [key, g] of splitCells(sg, LAYER_CELL)) { let l = layerBag.get(key); if (!l) layerBag.set(key, (l = [])); l.push(g); }
    }
    for (const [key, geos] of layerBag) {   // one draw call per cell: the positions of parks + plazas + roads together
      let n = 0; for (const g of geos) n += g.attributes.position.array.length;
      const all = new Float32Array(n); let o = 0;
      for (const g of geos) { all.set(g.attributes.position.array, o); o += g.attributes.position.array.length; }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(all, 3));
      geo.computeBoundingSphere();
      const skin = new THREE.Mesh(geo, mat);
      skin.renderOrder = -15;
      skin.name = 'depth-skin ' + key;
      skin.matrixAutoUpdate = false;
      group.add(skin);
      skinTris += all.length / 9;
    }
    stats.skinTris = skinTris;
  }
  // ---------- buildings (chunked for frustum culling) ----------
  {
    const CH = 400;
    const chunks = new Map();
    const palette = city.palette.map((h) => c(h));
    const styles = city.styles || ['ensanche', 'classic', 'old', 'tower', 'office', 'civic'];
    const tmp = new THREE.Color();
    let tris = 0, facades = 0, plainFacades = 0;
    const layouts = [];
    const balconyCandidates = [];
    const pb = new PhotoBuilder(); // walls of landmarks with photo facades (landmarks.js), one mesh
    let photoBuildings = 0;
    const ramblaS = city.landmarks?.rambla?.south || [279, 240], ramblaN = city.landmarks?.rambla?.north || [98, -270];
    const explC = city.landmarks?.explanada ? [city.landmarks.explanada.x, city.landmarks.explanada.z] : [234, 291];
    city.buildings.forEach((b, idx) => {
      const ring = pairs(b.p);
      let cx = 0, cz = 0;
      for (const [x, z] of ring) { cx += x; cz += z; }
      cx /= ring.length; cz /= ring.length;
      const own = skip && skip.has(b.id), key = own ? 'none' : omit && omit.has(b.id) ? 'far ' + farCell(cx, cz) : Math.floor(cx / CH) + ',' + Math.floor(cz / CH);   // far: src/city/real draws them in detail, these stand in for a distant view
      let gb = chunks.get(key);
      if (!gb && !own) chunks.set(key, (gb = new GeoBuilder({ aBld: 1, aWall: 4, aBase: 1 })));
      const styleName = styles[b.s || 0];
      const L = buildingLayout(b, styleName);
      L.shutter = Math.floor(rand(idx * 13 + 5) * SHUTTER_COLORS.length);
      if (styleName === 'classic') L.shutter = [0, 1, 4][Math.floor(rand(idx * 13 + 5) * 3)];      // wooden shutters: greens / brown
      if (styleName === 'old') L.shutter = [0, 1, 4, 5][Math.floor(rand(idx * 13 + 5) * 4)];
      if (styleName === 'ensanche') L.shutter = [2, 2, 3, 0, 1, 5][Math.floor(rand(idx * 13 + 5) * 6)]; // blinds: mostly white/grey
      layouts.push(L);
      if (own) return;   // a landmark, drawn whole by src/city/real/landmarks.js
      const base = palette[b.c];
      const top = base.clone().multiplyScalar(0.96 + rand(idx) * 0.08);
      if (styleName === 'civic') top.set(0xd9cbb2).multiplyScalar(0.94 + rand(idx) * 0.1);       // stone
      if (styleName === 'old' && rand(idx + 3) < 0.5) top.set(0xf4efe4);                          // whitewash
      if (styleName === 'office' || styleName === 'tower') top.multiplyScalar(0.9);
      const bottom = top.clone().multiplyScalar(texFacades ? 0.82 : 0.72); // cheap ambient occlusion at street level
      const roof = tmp.copy(top).multiplyScalar(0.82).clone();
      const holes = (b.holes || []).map(pairs);
      const runs = facadeRuns(ring);
      const codes = b.e || '';
      const baseY = b.y || 0;
      const info = { idx, b, L, runs, ring, top, bottom, codes, styleName, base: baseY };
      facades += runs.length;
      for (const run of runs) if (run.L < MIN_FACADE) plainFacades++;
      // photo facade: its walls go to the photo mesh, the procedural builder skips them
      const photoItems = photos && photos.byBuilding.get(b.id);
      if (photoItems) { info.skip = addPhotoBuilding(pb, b, photoItems, baseY); photoBuildings++; }
      if (cuts && cuts.has(b.id)) info.cuts = cuts.get(b.id);
      // 3D balcony candidates: ensanche / classic along main streets
      if (!photoItems && !info.cuts && texFacades && (styleName === 'ensanche' || styleName === 'classic') && L.floors >= 2) {
        for (const run of runs) {
          if (run.L < 4 || run.bw < 2.2) continue;
          if (!run.edges.some((ei) => kindOf(codes, ei) === 3)) continue;
          const mid = runMidpoint(ring, run);
          const d = Math.min(segDist(mid, ramblaS, ramblaN), Math.hypot(mid[0] - explC[0], mid[1] - explC[1]) - 60);
          balconyCandidates.push({ info, run, d, count: run.bays * L.floors });
        }
      }
      if (rise && terrain) for (const run of runs) run.rise = runRise(ring, run, codes, baseY, b.h, H);   // each street wall starts at its own pavement
      addWalls(gb, ring, b.h, false, top, bottom, info);
      for (const h of holes) addWalls(gb, h, b.h, true, top, bottom, info);
      gb.polygon(ring, holes, baseY + b.h, roof, { aBld: [idx], aWall: [0, 0, -1, b.h], aBase: [baseY] });
    });
    // choose balcony facades nearest to the Rambla / Explanada until the cap; flag their runs
    // (aWall.z += 8 on main-street edges: the shader then draws door tiles without a painted rail)
    let balconies = 0;
    const chosen = [];
    if (texFacades) {
      balconyCandidates.sort((a, b) => a.d - b.d);
      for (const cand of balconyCandidates) {
        if (balconies + cand.count > BALCONY_CAP) continue;
        balconies += cand.count; cand.run.bal3d = true; chosen.push(cand);
        markBalconyRun(cand);
      }
    }
    const mat = texFacades ? facadeMaterial(tiles, buildBuildingTable(city.buildings, layouts), sky) : new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const [key, gb] of chunks) {
      tris += gb.triangles;
      const mesh = new THREE.Mesh(gb.build(), mat);
      mesh.name = key.startsWith('far ') ? 'far-buildings ' + key.slice(4) : 'buildings ' + key;
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
    }
    let balconyMesh = null;
    if (chosen.length) { balconyMesh = buildBalconies(chosen, palette); group.add(balconyMesh); balconies = balconyMesh.count; }
    if (pb.triangles) {
      const mesh = new THREE.Mesh(pb.build(), photoMaterial(photos.texture));
      mesh.name = 'photo facades';
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
      stats.photoTris = pb.triangles;
      stats.photoBuildings = photoBuildings;
      Object.assign(stats, { photoAtlas: photos.stats.atlas, photoMB: photos.stats.mb, photos: photos.stats.photos });
    }
    stats.buildingTris = tris;
    stats.buildingChunks = chunks.size;
    stats.facades = facades;
    stats.plainFacades = plainFacades;
    stats.balconies = balconies;
    stats.balconyFacades = chosen.length;
  }
  // ---------- walls (castle, city walls, the San Fernando fort) on the ground ----------
  if (city.walls && city.walls.length) { const w = buildWalls(city.walls, H); group.add(w); stats.wallTris = w.geometry.attributes.position.count / 3; }
  // ---------- palms ----------
  group.add(...buildPalms(city.palms, H));

  group.updateMatrixWorld(true);
  return { group, stats };
}

// ---------- facades ----------
// Edge code from build-city: bit0 shared wall, bits1-2 street class (0 back, 1 residential, 2 main).
// Wall kind for the shader: 0 plain, 1 back/courtyard, 2 residential street, 3 main street.
export function wallKind(codes, ei) { return kindOf(codes, ei); }
export const buildingLayoutOf = buildingLayout;
function kindOf(codes, ei) {
  const code = codes.charCodeAt(ei) - 48;
  if (!(code >= 0)) return 2;
  return code & 1 ? 0 : 1 + (code >> 1);
}
// Splits a ring into facade runs: consecutive edges turning less than RUN_TURN. Each run gets its
// length, bay count and bay width, so windows are whole and centred on any facade length.
export function facadeRuns(ring) {
  const n = ring.length;
  const dir = [], len = [];
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1e-6;
    dir.push([dx / l, dz / l]); len.push(l);
  }
  const turns = (i) => { // turn at the start vertex of edge i
    const p = dir[(i + n - 1) % n], q = dir[i];
    return Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]));
  };
  let start = 0;
  for (let i = 0; i < n; i++) if (turns(i) > RUN_TURN) { start = i; break; }
  const runs = [];
  let cur = null;
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (!cur || (k > 0 && turns(i) > RUN_TURN)) { cur = { edges: [], u0: [], L: 0 }; runs.push(cur); }
    cur.u0.push(cur.L);
    cur.edges.push(i);
    cur.L += len[i];
  }
  for (const r of runs) { r.bays = Math.max(1, Math.round(r.L / BAY_W)); r.bw = r.L / r.bays; r.len = len; r.dir = dir; }
  return runs;
}
// On a slope a house stands on its lowest corner, so the ground floor of an upper street would be buried: how far the facade of
// this run starts above the base (the lowest pavement along it). layoutAt gives the floors of the wall that is left.
export function runRise(ring, run, codes, base, h, H) {
  let low = 1e9;
  run.edges.forEach((ei) => { if (kindOf(codes, ei) < 2) return; const a = ring[ei], d = run.dir[ei], l = run.len[ei], n = Math.max(1, Math.ceil(l / 4)); for (let i = 0; i <= n; i++) low = Math.min(low, H(a[0] + d[0] * l * i / n, a[1] + d[1] * l * i / n)); });
  const up = low - base; return low > 1e8 || up < 0.35 ? 0 : Math.max(0, Math.min(up, h - 4.4));
}
export function layoutAt(L, style, h) {
  const g = style === 'old' ? 3.2 : 4.0, n = Math.floor((h - g - 0.9) / L.fH + 0.5);
  return L.gH > g + 0.01 || h - g - 0.9 < 2.4 || n < 1 ? { gH: Math.max(2.4, h - 0.9), fH: 3, floors: 0 } : { gH: g, fH: (h - g - 0.9) / n, floors: n };
}
function runMidpoint(ring, run) {
  let target = run.L / 2;
  for (let k = 0; k < run.edges.length; k++) {
    const ei = run.edges[k];
    if (target <= run.len[ei] || k === run.edges.length - 1) { const a = ring[ei]; return [a[0] + run.dir[ei][0] * target, a[1] + run.dir[ei][1] * target]; }
    target -= run.len[ei];
  }
  return ring[run.edges[0]];
}
function segDist(p, a, b) {
  const ex = b[0] - a[0], ez = b[1] - a[1], l2 = ex * ex + ez * ez || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / l2));
  return Math.hypot(p[0] - a[0] - ex * t, p[1] - a[1] - ez * t);
}

function addWalls(gb, ring, h, isHole, top, bottom, info) {
  const sgn = (orient(ring) > 0 ? 1 : -1) * (isHole ? -1 : 1);
  const n = ring.length;
  const runs = isHole ? facadeRuns(ring) : info.runs;
  const tint = new THREE.Color();
  runs.forEach((run, ri) => {
    const plain = run.L < MIN_FACADE;
    const t = 0.95 + 0.1 * rand(info.idx * 31 + ri * 7);
    const topT = tint.copy(top).multiplyScalar(t).clone(), botT = tint.copy(bottom).multiplyScalar(t).clone();
    run.edges.forEach((i, k) => {
      if (!isHole && info.skip && info.skip.has(i)) return; // covered by a photo facade
      const a = ring[i], b = ring[(i + 1) % n];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const len = Math.hypot(dx, dz) || 1;
      const nn = [(sgn * dz) / len, 0, (-sgn * dx) / len];
      const kind = plain ? 0 : isHole ? 1 : kindOf(info.codes, i);
      const u0 = run.u0[k], u1 = u0 + len;
      const y0 = info.base, y1 = info.base + h;
      const a0 = [a[0], y0, a[1]], b0 = [b[0], y0, b[1]], b1 = [b[0], y1, b[1]], a1 = [a[0], y1, a[1]];
      const up = isHole ? 0 : run.rise || 0, wa = [u0, run.bw, kind, h - up], wb = [u1, run.bw, kind, h - up];
      const aux = { aBld: [info.idx], aBase: [info.base + up] };
      const cut = !isHole && info.cuts && info.cuts.find((c) => c.edge === i);
      if (cut) { addNicheWall(gb, a, [dx / len, dz / len], len, nn, h, u0, run.bw, kind, botT, topT, info.idx, cut, info.base); return; }
      gb.tri(a0, b0, b1, nn, botT, botT, topT, { ...aux, aWall: [wa, wb, wb] });
      gb.tri(a0, b1, a1, nn, botT, topT, topT, { ...aux, aWall: [wa, wb, wa] });
      // remember where this run's wall vertices went (for the balcony flag patch)
      if (!isHole) { run.chunk = gb; (run.vertexStart ||= []).push(gb.pos.length / 3 - 6); }
    });
  });
}
// A wall with a 3D model in front of it (models.js): the wall around the cut [t0, t1] x [0, top] as usual,
// the cut itself a plain niche `depth` deep (back, two sides, ceiling), so the model's doors and recesses
// show instead of the wall. aWall keeps the wall's u so windows around the niche stay in place.
function addNicheWall(gb, a, d, len, nn, h, u0, bw, kind, bot, top, idx, cut, base = 0) {
  const col = (y) => bot.clone().lerp(top, Math.min(1, y / h));
  const P = (t, y, depth = 0) => [a[0] + d[0] * t - nn[0] * depth, base + y, a[1] + d[1] * t - nn[2] * depth];
  const W = (t, k) => [u0 + t, bw, k, h];
  const aux = (w) => ({ aBld: [idx], aWall: w, aBase: [base] });
  const face = (t0, t1, y0, y1, k, depth = 0) => { // a piece of wall parallel to the facade
    if (t1 - t0 < 0.01 || y1 - y0 < 0.01) return;
    const p00 = P(t0, y0, depth), p10 = P(t1, y0, depth), p11 = P(t1, y1, depth), p01 = P(t0, y1, depth);
    gb.tri(p00, p10, p11, nn, col(y0), col(y0), col(y1), aux([W(t0, k), W(t1, k), W(t1, k)]));
    gb.tri(p00, p11, p01, nn, col(y0), col(y1), col(y1), aux([W(t0, k), W(t1, k), W(t0, k)]));
  };
  const { t0, t1, top: yt, depth: D } = cut;
  face(0, t0, 0, h, kind);
  face(t1, len, 0, h, kind);
  face(t0, t1, yt, h, kind);
  face(t0, t1, 0, yt, 0, D);                                       // back of the niche
  for (const [t, sgn] of [[t0, 1], [t1, -1]]) {                    // sides, facing into the niche
    const n = [d[0] * sgn, 0, d[1] * sgn];
    const q0 = P(t, 0), q1 = P(t, 0, D), q2 = P(t, yt, D), q3 = P(t, yt);
    gb.tri(q0, q1, q2, n, col(0), col(0), col(yt), aux([W(t, 0), W(t + D, 0), W(t + D, 0)]));
    gb.tri(q0, q2, q3, n, col(0), col(yt), col(yt), aux([W(t, 0), W(t + D, 0), W(t, 0)]));
  }
  const c0 = P(t0, yt), c1 = P(t1, yt), c2 = P(t1, yt, D), c3 = P(t0, yt, D); // ceiling
  gb.tri(c0, c1, c2, [0, -1, 0], col(yt), col(yt), col(yt), aux([W(t0, 0), W(t1, 0), W(t1, 0)]));
  gb.tri(c0, c2, c3, [0, -1, 0], col(yt), col(yt), col(yt), aux([W(t0, 0), W(t1, 0), W(t0, 0)]));
}
// The chosen balcony runs were built before the selection: add 8 to aWall.z of their main-street edges.
function markBalconyRun(cand) {
  const { run, info } = cand;
  const gb = run.chunk;
  if (!gb || !run.vertexStart) return;
  run.edges.forEach((ei, k) => {
    if (kindOf(info.codes, ei) !== 3) return;
    const v0 = run.vertexStart[k];
    for (let v = v0; v < v0 + 6; v++) gb.aux.aWall[v * 4 + 2] += 8;
  });
}

// One InstancedMesh with all balconies (slab + rail panels, 18 triangles each), +1 draw call.
function buildBalconies(chosen, palette) {
  const slab = new THREE.BoxGeometry(1, 0.14, 0.85).translate(0, 0.07, 0.425);
  const RAIL = 0.78;
  const front = new THREE.PlaneGeometry(1, RAIL).translate(0, 0.14 + RAIL / 2, 0.83);
  const sideL = new THREE.PlaneGeometry(0.83, RAIL).rotateY(-Math.PI / 2).translate(-0.5, 0.14 + RAIL / 2, 0.415);
  const sideR = new THREE.PlaneGeometry(0.83, RAIL).rotateY(Math.PI / 2).translate(0.5, 0.14 + RAIL / 2, 0.415);
  const parts = [slab, front, sideL, sideR].map((g) => g.toNonIndexed());
  const pos = [], nor = [], col = [];
  const rail = new THREE.Color(COLORS.balconyRail);
  parts.forEach((g, pi) => {
    const p = g.attributes.position.array, nr = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(nr[i], nr[i + 1], nr[i + 2]); col.push(...(pi === 0 ? [1, 1, 1] : [rail.r, rail.g, rail.b])); }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // placements first, then an InstancedMesh of exactly that size
  const place = [];
  const x = new THREE.Vector3(), y = new THREE.Vector3(0, 1, 0), z = new THREE.Vector3(), rot = new THREE.Matrix4();
  for (const cd of chosen) {
    const { info, run } = cd;
    const { ring, L, b } = info;
    const sgn = orient(ring) > 0 ? 1 : -1;
    const width = Math.min(run.bw - 0.6, 2.6);
    const colour = palette[b.c].clone().multiplyScalar(0.96);
    for (let j = 0; j < run.bays; j++) {
      const uc = (j + 0.5) * run.bw;
      let k = 0; // edge containing uc
      while (k < run.edges.length - 1 && uc > run.u0[k] + run.len[run.edges[k]]) k++;
      const ei = run.edges[k];
      if (kindOf(info.codes, ei) !== 3) continue;
      const a = ring[ei], d = run.dir[ei], t = uc - run.u0[k];
      z.set(sgn * d[1], 0, -sgn * d[0]);                // outward normal
      x.crossVectors(z, y).normalize();                 // along the facade, right-handed with y up and z out
      rot.makeBasis(x, y, z);
      const q = new THREE.Quaternion().setFromRotationMatrix(rot);
      for (let f = 0; f < L.floors; f++) {
        const p = new THREE.Vector3(a[0] + d[0] * t, (info.base || 0) + L.gH + f * L.fH, a[1] + d[1] * t).addScaledVector(z, 0.02);
        place.push({ p, q, width, colour });
      }
    }
  }
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), place.length);
  const m = new THREE.Matrix4(), s = new THREE.Vector3();
  place.forEach((pl, i) => { m.compose(pl.p, pl.q, s.set(pl.width, 1, 1)); mesh.setMatrixAt(i, m); mesh.setColorAt(i, pl.colour); });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.name = 'balconies';
  return mesh;
}

// ---------- roads ----------
function templateOf(r) {
  if (r.k === 'pedestrian') return TPL.PED;
  if (r.k === 'living_street') return TPL.COBBLE;
  if (!MARKED.test(r.k)) return TPL.ASPHALT;
  const oneway = !!r.o;
  const lanes = r.l || (oneway ? (r.k === 'primary' ? 3 : /link/.test(r.k) ? 1 : 2) : 2);
  if (oneway) return lanes <= 1 ? MARK_TEMPLATES.M1W1 : lanes === 2 ? MARK_TEMPLATES.M1W2 : lanes === 3 ? MARK_TEMPLATES.M1W3 : MARK_TEMPLATES.M1W4;
  return lanes <= 2 ? MARK_TEMPLATES.M2W2 : lanes === 3 ? MARK_TEMPLATES.M1W3 : MARK_TEMPLATES.M2W4;
}
// distance from a junction node over which markings fade: half of the crossing road + its sidewalk + a metre
const fadeDistance = (otherW) => otherW / 2 + 3.5;

// Road polyline -> ribbon with mitred joints and round-ish end caps.
// opts: { tpl, roadHalf, junctions: [[index, otherWidth]] } -> aRoad = (along m, across m, road half width, marking fade)
function addRibbon(gb, ptsIn, w, col, opts = {}) {
  const { tpl = 0, roadHalf = w / 2, junctions = null, H = () => 0, lift = 0, skirt = null, skin = null } = opts;
  const faded = junctions && junctions.length ? insertFades(ptsIn, junctions) : { pts: ptsIn, fade: ptsIn.map(() => 1) };
  const { pts, fade } = subdivide(faded.pts, faded.fade, RIBBON_STEP, H);
  const hw = w / 2, n = pts.length, up = [0, 1, 0];
  const L = [], R = [], along = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    let nx = 0, nz = 0;
    const seg = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
    let n0 = null, n1 = null;
    if (i > 0) { n0 = seg(pts[i - 1], pts[i]); s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); }
    if (i < n - 1) n1 = seg(pts[i], pts[i + 1]);
    const m = n0 && n1 ? [n0[0] + n1[0], n0[1] + n1[1]] : (n0 || n1);
    const ml = Math.hypot(m[0], m[1]) || 1;
    nx = m[0] / ml; nz = m[1] / ml;
    const ref = n1 || n0;
    const scale = hw / Math.max(0.5, nx * ref[0] + nz * ref[1]);
    const lx = pts[i][0] + nx * scale, lz = pts[i][1] + nz * scale, rx = pts[i][0] - nx * scale, rz = pts[i][1] - nz * scale;
    L.push([lx, H(lx, lz) + lift, lz]);
    R.push([rx, H(rx, rz) + lift, rz]);
    along.push(s);
  }
  const edge = (out, a, b) => { const q = chain(H, lift, a, b); for (let k = 1; k < q.length; k++) out.push(q[k - 1], q[k]); };
  if (skirt) for (let i = 0; i < n - 1; i++) { edge(skirt, L[i], L[i + 1]); edge(skirt, R[i], R[i + 1]); }
  // every piece follows the ground (drape.js): a vertex is [x, y, z, along, across, roadHalf, fade]
  const V = (p, i, side) => [p[0], p[1], p[2], along[i], side * hw, roadHalf, fade[i]];
  const put = (kind) => (a, b, c) => {
    gb.tri(a, b, c, up, col, col, col, { aRoad: [a.slice(3), b.slice(3), c.slice(3)], aTpl: kind });
    if (skin) skin.push(a.slice(0, 3), b.slice(0, 3), c.slice(0, 3));
  };
  const T = [tpl], body = put(T);
  for (let i = 0; i < n - 1; i++) {
    follow(H, lift, V(L[i], i, 1), V(R[i], i, -1), V(R[i + 1], i + 1, -1), body);
    follow(H, lift, V(L[i], i, 1), V(R[i + 1], i + 1, -1), V(L[i + 1], i + 1, 1), body);
  }
  const capTpl = [tpl >= 1 && tpl <= 6 ? TPL.ASPHALT : tpl];
  const cap = put(capTpl), C = (x, z) => [x, H(x, z) + lift, z, 0, 0, roadHalf, 0];
  for (const p of [pts[0], pts[n - 1]]) {
    const seg = 8;
    for (let k = 0; k < seg; k++) {
      const a0 = (k / seg) * Math.PI * 2, a1 = ((k + 1) / seg) * Math.PI * 2;
      follow(H, lift, C(p[0], p[1]), C(p[0] + Math.cos(a0) * hw, p[1] + Math.sin(a0) * hw), C(p[0] + Math.cos(a1) * hw, p[1] + Math.sin(a1) * hw), cap);
    }
  }
}
const RIBBON_STEP = 6;    // m between ribbon vertices where the ground is not straight along the segment
const RIBBON_FLAT = 0.05; // m: a segment whose ground stays this close to a straight line is not subdivided
// Extra vertices along segments where the ground bends; the marking fade is interpolated
function subdivide(pts, fade, step, H) {
  const out = [pts[0]], f = [fade[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n = Math.max(1, Math.round(L / step));
    if (n > 1) { // straight ground along the segment? then one piece is enough
      const ya = H(a[0], a[1]), yb = H(b[0], b[1]);
      let dev = 0;
      for (let k = 1; k < n; k++) { const t = k / n; dev = Math.max(dev, Math.abs(H(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) - (ya + (yb - ya) * t))); }
      if (dev < RIBBON_FLAT) n = 1;
    }
    for (let k = 1; k < n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); f.push(fade[i - 1] + (fade[i] - fade[i - 1]) * t); }
    out.push(b); f.push(fade[i]);
  }
  return { pts: out, fade: f };
}
// Outer edge of a polygon layer as short pieces on the ground (for the curb skirts)
function ringEdges(out, ring, H, lift) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / RIBBON_STEP));
    let prev = [a[0], H(a[0], a[1]) + lift, a[1]];
    for (let k = 1; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, q = [x, H(x, z) + lift, z], part = chain(H, lift, prev, q); for (let m = 1; m < part.length; m++) out.push(part[m - 1], part[m]); prev = q; }
  }
}
// A polygon cut into DRAPE_CELL squares, each piece triangulated with its vertices on the ground
export function drapePolygon(gb, ring, H, lift, col, aux = null) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, z] of ring) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
  const up = [0, 1, 0];
  const put = (piece) => {
    if (piece.length < 3) return;
    const contour = piece.map(([x, z]) => new THREE.Vector2(x, z));
    const faces = THREE.ShapeUtils.triangulateShape(contour, []);
    for (const [i, j, k] of faces) {
      const P = (m) => [piece[m][0], H(piece[m][0], piece[m][1]) + lift, piece[m][1]];
      follow(H, lift, P(i), P(j), P(k), (a, b, c) => gb.tri(a, b, c, up, col, col, col, aux));
    }
  };
  if (maxX - minX < DRAPE_CELL * 1.5 && maxZ - minZ < DRAPE_CELL * 1.5) { put(ring); return; }
  const i0 = Math.floor(minX / DRAPE_CELL), i1 = Math.floor(maxX / DRAPE_CELL), j0 = Math.floor(minZ / DRAPE_CELL), j1 = Math.floor(maxZ / DRAPE_CELL);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const R = { minX: i * DRAPE_CELL, maxX: (i + 1) * DRAPE_CELL, minZ: j * DRAPE_CELL, maxZ: (j + 1) * DRAPE_CELL };
    put(clipRect(ring, R));
  }
}
// Sutherland–Hodgman clip of a polygon against an axis-aligned rectangle
function clipRect(poly, R) {
  const edges = [(p) => p[0] >= R.minX, (p) => p[0] <= R.maxX, (p) => p[1] >= R.minZ, (p) => p[1] <= R.maxZ];
  const inter = [
    (a, b) => { const t = (R.minX - a[0]) / (b[0] - a[0]); return [R.minX, a[1] + t * (b[1] - a[1])]; },
    (a, b) => { const t = (R.maxX - a[0]) / (b[0] - a[0]); return [R.maxX, a[1] + t * (b[1] - a[1])]; },
    (a, b) => { const t = (R.minZ - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), R.minZ]; },
    (a, b) => { const t = (R.maxZ - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), R.maxZ]; },
  ];
  let out = poly;
  for (let k = 0; k < 4 && out.length; k++) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      const ia = edges[k](a), ib = edges[k](b);
      if (ib) { if (!ia) out.push(inter[k](a, b)); out.push(b); } else if (ia) out.push(inter[k](a, b));
    }
  }
  // drop duplicate points (clipping can leave a repeated vertex, which earcut dislikes)
  const clean = [];
  for (const p of out) { const q = clean[clean.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02) clean.push(p); }
  if (clean.length > 1 && Math.hypot(clean[0][0] - clean[clean.length - 1][0], clean[0][1] - clean[clean.length - 1][1]) <= 0.02) clean.pop();
  return clean;
}
// Inserts vertices at the fade distance from junction vertices: markings are 0 at the junction and
// 1 from the inserted vertex on, so centre lines never cross a junction.
function insertFades(pts, junctions) {
  const J = new Map(junctions.map(([i, ow]) => [i, fadeDistance(ow)]));
  const out = [], fade = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const isJ = J.has(i);
    out.push(pts[i]); fade.push(isJ ? 0 : 1);
    if (i === n - 1) break;
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    const ux = dx / len, uz = dz / len;
    const d0 = isJ ? J.get(i) : 0, d1 = J.has(i + 1) ? J.get(i + 1) : 0;
    if (d0 + d1 >= len - 0.5) { if (isJ || d1) fade[fade.length - 1] = 0; continue; } // too short: no markings on this segment
    if (d0 > 0) { out.push([a[0] + ux * d0, a[1] + uz * d0]); fade.push(1); }
    if (d1 > 0) { out.push([b[0] - ux * d1, b[1] - uz * d1]); fade.push(1); }
  }
  // a segment with a junction at the far end only: the far vertex is 0 and the inserted one 1 (handled above)
  return { pts: out, fade };
}
const onLine = (p, x, z) => { for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - p[i] - dx * t, z - p[i + 1] - dz * t) < 1) return true; } return false; };
// Zebra crossings on both arms next to a junction vertex, just outside the marking fade zone.
// a piece of a crossing, cut like the road below it; a vertex is [x, y, z, ...aRoad]
function zebraPiece(gb, H, a, b, c, col, T) {
  follow(H, LIFT.zebra, a, b, c, (p, q, r) => gb.tri(p, q, r, [0, 1, 0], col, col, col, { aRoad: [p.slice(3), q.slice(3), r.slice(3)], aTpl: T }));
}
function addZebras(gb, { pts, i, hw, D, col, H = () => 0 }) {
  let count = 0;
  const up = [0, 1, 0];
  for (const j of [i - 1, i + 1]) {
    if (j < 0 || j >= pts.length) continue;
    const a = pts[i], b = pts[j];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
    if (len < D + ZEBRA_DEPTH + 4) continue;
    const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
    const s0 = D + 1.0, s1 = s0 + ZEBRA_DEPTH;
    const P = (s, side) => { const x = a[0] + ux * s + nx * side * hw, z = a[1] + uz * s + nz * side * hw; return [x, H(x, z) + LIFT.zebra, z]; };
    const A = (t, side) => [t, side * hw, hw, 1];
    const T = [TPL.ZEBRA];
    zebraPiece(gb, H, [...P(s0, 1), ...A(0, 1)], [...P(s0, -1), ...A(0, -1)], [...P(s1, -1), ...A(1, -1)], col, T);
    zebraPiece(gb, H, [...P(s0, 1), ...A(0, 1)], [...P(s1, -1), ...A(1, -1)], [...P(s1, 1), ...A(1, 1)], col, T);
    count++;
  }
  return count;
}

// Walls (barrier=* and the forts from OSM): vertical bands `h` above the ground along a polyline,
// one double-sided mesh; a little into the ground so slopes never show a gap under them.
function buildWalls(walls, H) {
  const gb = new GeoBuilder();
  const stone = new THREE.Color(COLORS.wall), dark = stone.clone().multiplyScalar(0.78), top = stone.clone().multiplyScalar(0.9);
  for (const w of walls) {
    if (w.own) continue;   // src/city/real draws it
    const pts = pairs(w.p);
    const n = pts.length, last = w.closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      if (l < 0.3) continue;
      const nn = [dz / l, 0, -dx / l];
      const ya = H(a[0], a[1]), yb = H(b[0], b[1]);
      const a0 = [a[0], ya - 1.5, a[1]], b0 = [b[0], yb - 1.5, b[1]], b1 = [b[0], yb + w.h, b[1]], a1 = [a[0], ya + w.h, a[1]];
      gb.tri(a0, b0, b1, nn, dark, dark, stone);
      gb.tri(a0, b1, a1, nn, dark, stone, stone);
      // a thin cap so the wall has a top edge when seen from above
      const t = 0.35;
      const c0 = [a[0] + nn[0] * t, ya + w.h, a[1] + nn[2] * t], c1 = [b[0] + nn[0] * t, yb + w.h, b[1] + nn[2] * t];
      const d0 = [a[0] - nn[0] * t, ya + w.h, a[1] - nn[2] * t], d1 = [b[0] - nn[0] * t, yb + w.h, b[1] - nn[2] * t];
      gb.tri(d0, d1, c1, [0, 1, 0], top, top, top);
      gb.tri(d0, c1, c0, [0, 1, 0], top, top, top);
    }
  }
  const mesh = new THREE.Mesh(gb.build(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'walls';
  mesh.matrixAutoUpdate = false;
  return mesh;
}

function buildPalms(flat, H = () => 0) {
  const count = flat.length / 2;
  // trunk: slim open cylinder, 5 sides
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.26, 7, 5, 1, true).translate(0, 3.5, 0);
  // crown: 7 drooping fronds, 2 triangles each
  const fb = new GeoBuilder();
  const green = new THREE.Color(COLORS.frond), greenDark = green.clone().multiplyScalar(0.7);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), px = -sa, pz = ca;
    const T = [0, 7, 0], M = [ca * 1.6, 7.45, sa * 1.6], tip = [ca * 3.1, 6.2, sa * 3.1];
    const ML = [M[0] + px * 0.45, M[1], M[2] + pz * 0.45], MR = [M[0] - px * 0.45, M[1], M[2] - pz * 0.45];
    fb.tri(T, ML, MR, [0, 1, 0], greenDark, green, green);
    fb.tri(ML, tip, MR, [0, 1, 0], green, greenDark, green);
  }
  const crownGeo = fb.build();
  const trunk = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({ color: COLORS.trunk }), count);
  const crown = new THREE.InstancedMesh(crownGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < count; i++) {
    const sc = 0.8 + rand(i) * 0.55;
    e.set((rand(i + 7) - 0.5) * 0.08, rand(i + 3) * Math.PI * 2, (rand(i + 11) - 0.5) * 0.08);
    q.setFromEuler(e);
    m.compose(p.set(flat[i * 2], H(flat[i * 2], flat[i * 2 + 1]), flat[i * 2 + 1]), q, s.set(sc, sc, sc));
    trunk.setMatrixAt(i, m);
    crown.setMatrixAt(i, m);
  }
  trunk.name = 'palm trunks'; crown.name = 'palm crowns';
  trunk.computeBoundingSphere(); crown.computeBoundingSphere();
  return [trunk, crown];
}
