// The photoreal look (the default; ?look=old turns it off). ?time=evening|navidad|day, else the settings menu.
// Rambla de Méndez Núñez between the Explanada and Carrer de Sant Tomàs is rebuilt from geometry. The rest of the city gets the same
// look from a facade shader (wide.js) and instanced balconies, trees, lamps, cars and palms near the camera (wideProps.js).
// &q=low: no bloom, a smaller shadow map (phones start with it).
import * as THREE from 'three';
import { buildWhiteLamps } from './whiteLamps.js';
import { basilicaRoom } from './basilica.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as TX from './textures.js';
import { Quads, buildingFacades, Axis, levelTerrain, buildStreet, ROAD_HALF, KERB } from './street.js';
import { buildProps } from './props.js';
import { buildPeople } from './people.js';
import { pairs } from '../geo.js';
import { dressCity } from './wide.js';
import { slim, freeCanvases, OWN } from './slim.js';
export { applyLooks } from './wide.js';
import { carvingAtlas } from './carvings.js';
import { buildLandmarks, landmarkIds, landmarkBays } from './landmarks.js';
import { buildHouses, houseIds, houseBays } from './houses.js';
import { settle } from './houseBatch.js';
// houses this folder draws whole: buildCity leaves them out at every distance
export const drawnIds = () => new Set([...landmarkIds(), ...houseIds(), ...WALL_HOUSES, ...CASTLE_HOUSES, GRAN_SOL, CONCHA, ...TOWERS, KIOSK, PYRAMID.id, PLAZA_MAR]);
import { buildWideProps } from './wideProps.js';
import { placeShops, buildShops } from './shops.js';
import { levelSquare, buildSquare } from './santaMaria.js';
import { levelLuceros, buildLuceros } from './luceros.js';
import { prepareCastle, WALL_HOUSES } from './castlePath.js';
import { buildCastleWalk } from './castleWalk.js';
import { GRAN_SOL, buildGranSol } from './granSol.js';
import { CONCHA, buildConcha } from './concha.js';
import { STATION_PALMS } from './station.js';
import { marqStone, marqArt } from './marq.js';
import { civicSheet, PALACE_FENCE, PALACE_PALMS } from './civic.js';
import { buildSigns } from './signs.js';
import { buildTrafficView } from './trafficView.js';
import { TOWERS, HEIGHTS, buildTowers } from './towers.js';
import { PLAZA_MAR } from './plazaMarShape.js';
import { buildPlazaMar, cutPlazaMar } from './plazaMar.js';
import { ARNICHES_YARD } from './arniches.js';
import { levelDisc, levelPuertaMar, buildPuertaMar } from './puertaMar.js';
import { claimBoulevard, buildBoulevard } from './boulevard.js';
import { PYRAMID, buildPyramid } from './pyramid.js';
import { buildOutskirts } from './outskirts.js';
import { levelFort, buildFort } from './fort.js';
import { levelCliff, buildCliff } from './cliff.js';
import { claimCanalejas, buildCanalejas, KIOSK } from './canalejas.js';
import { buildMonuments } from './monuments.js';
import { lettersMaterial } from './tourStatues.js';
import { cartelMaterial, cartelFree } from './kiosk.js';
import { figPrints } from './ficus.js';
import { usePaths, buildPaths } from './paths.js';
import { CASTLE_HOUSES } from './castleData.js';
import { loadSetting } from '../../settings.js';
import { buildRoofs } from './roofs.js';
import { cruzSheet, rubbleSheet } from './santaCruzArt.js';
import { QUARTER, closeFronts, laneSteps, sinkGround, buildLanes } from './santaCruz.js';
import { levelCruz } from './cruzWays.js';
import { cutMushrooms, buildMushrooms } from './mushrooms.js';
import { levelPort, buildPort } from './port.js';
import { SEA_Y, levelShore, cutShore, buildMarina } from './marina.js';
import { viewPlanes } from './packed.js';
import { ShadowCache } from './shadowCache.js';
import { NAVIDAD, NOCHE, installNight, eveningSky } from '../xmas/night.js';
import { buildXmas } from '../xmas/index.js';
import { farCell } from '../buildCity.js';

const LINE = [[279, 240], [268, 215], [253, 182], [248, 172], [231, 133], [222, 112], [210, 86], [208, 81], [196, 56], [181, 21], [161, -24], [150, -46]];

const TIMES = {
  evening: { sun: [-0.7, 0.27, 0.5], color: 0xff9d55, power: 6.5, hemi: [0xe0c4b8, 0x9a7658, 1.0], env: 0.8, fog: [0xe2b48a, 160, 1100], exposure: 0.92, windows: 1.5, shops: 1.35, sea: 0x7fa6b8, lamps: 5, sky: { turbidity: 5, rayleigh: 2.4, mie: 0.006, g: 0.82, cover: 0.42, density: 0.45 }, bloom: 0.16, amb: 0.34 },
  day: { sun: [-0.5, 0.62, 0.42], color: 0xfff0dc, power: 4.6, hemi: [0xbfd8f5, 0xb59c74, 0.9], env: 0.6, fog: [0xc6d9e8, 260, 1150], exposure: 0.72, windows: 0.15, shops: 0.5, sea: 0x8fc0dc, lamps: 0.4, sky: { turbidity: 2, rayleigh: 1.1, mie: 0.004, g: 0.8, cover: 0.24, density: 0.3 }, bloom: 0.05, amb: 0.3 },
  navidad: NAVIDAD,   // &time=navidad: a winter evening with the Christmas lights (src/city/xmas)
  noche: NOCHE,   // the same lights under a dark sky
};
const axis = new Axis(LINE);
let castle = null;
export function prepareTerrain(terrain, city) {
  city.palms.push(...PALACE_PALMS, ...STATION_PALMS); closeFronts(city); terrain.fine = QUARTER;
  levelTerrain(terrain, axis);
  levelLuceros(terrain);
  levelShore(terrain, city);
  levelPort(terrain);
  levelPuertaMar(terrain); levelDisc(terrain, -738, 277, 11, 15); claimBoulevard(city); claimCanalejas(city); levelFort(terrain, city); levelCliff(terrain, city); for (const b of city.buildings) if (HEIGHTS[b.id]) b.h = HEIGHTS[b.id];   // the map gives the Riscal 14 m
  levelSquare(terrain, city);   // last: it keeps a copy of the grid for the ground mesh
  castle = prepareCastle(terrain, city);   // after it: this one leaves the grid alone
  levelCruz(terrain, city);   // so does this one: the stairs and the square of Santa Cruz
}
const festive = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);   // December to Epiphany: the Christmas lights are up
export const timeOfDay = () => loadSetting('look.time', festive() ? 'navidad' : 'evening');   // evening | navidad | noche | day: the settings menu
export const realShore = () => ({ y: SEA_Y, cut: (g, city) => { cutShore(g, city); cutMushrooms(g); cutPlazaMar(g); } });   // the water lies below the quays, the ground ends at them
// buildings with a wall on the street: this module draws them, buildCity leaves them out
export function streetBuildings(city) {
  const ids = new Set();
  for (const b of city.buildings) { const p = pairs(b.p); if (p.some((a, i) => { const c = p[(i + 1) % p.length]; return axis.near((a[0] + c[0]) / 2, (a[1] + c[1]) / 2).d < 21; })) ids.add(b.id); }
  return ids;
}

// The Rambla is drawn wider than its line on the map: a post beside that line steps back to the drawn kerb
const ramblaKerb = (axis) => (s) => {
  const [type, x, z, dx, dz, , side] = s, q = axis.near(x, z); if (q.d > 5.4) return s;
  const n = axis.n[Math.min(axis.length - 1, q.s)], c = axis.at(q.s, 0), u = Math.sign((x - c[0]) * n[0] + (z - c[1]) * n[1]) || 1, p = axis.at(q.s, u * (ROAD_HALF + 0.95));
  return [type, p[0], p[1], dx, dz, ROAD_HALF, side];
};
export async function buildReal({ terrain = null, renderer, scene, city, groundY, params, isPhone, tiles, photos, cuts, bounds, keepClear = [], shops = [], signs = null, paths = null }) {
  const t0 = performance.now(), T = TIMES[params.get('time') || timeOfDay()] || TIMES.evening, low = params.has('q') ? params.get('q') === 'low' : isPhone, aniso = Math.min(low ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
  usePaths(paths);
  if (T.night) installNight(city.meta.rect);
  const [plaster, asphalt, brick, paving, stone, bark, palmbark] = await Promise.all(['plaster', 'asphalt', 'brick', 'paving', 'stone', 'bark', 'palmbark'].map((n) => TX.surfaceSet(n, aniso, low)));
  const sets = { plaster, asphalt, brick, paving, stone }, [grass, earth, rock, roof] = await Promise.all(['grass', 'earth', 'rock', 'roof'].map((n) => TX.photo(n, aniso)));
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, ...o }), room = TX.roomAtlas();
  const leaf = { alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75 };
  const mats = {
    plaster: std(plaster), brick: std(brick), stone: std(stone), stone2: std({ ...stone, side: THREE.DoubleSide }), asphalt: std({ ...asphalt, envMapIntensity: 0.65 }), paving: std(paving),
    trim: std({ ...plaster, roughnessMap: null, roughness: 0.8 }), wood: std({ roughness: 0.55 }), metal: std({ roughness: 0.45, metalness: 0.5 }), cloth: std({ roughness: 0.95, side: THREE.DoubleSide }),
    slats: std({ roughness: 0.6 }), carve: std({ map: carvingAtlas(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }), lm: std({ map: TX.landmarkAtlas(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 }), rail: std({ map: TX.railingTexture(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4 }),
    room: std({ ...room, emissive: 0xffffff, emissiveIntensity: T.windows, roughness: 0.06, metalness: 0.35, envMapIntensity: 1.7 }),

    letters: lettersMaterial({ make: std }), cartel: cartelMaterial({ low, dark: T.lamps > 1 ? (T.night ? 0.62 : 0.5) : 0, make: std }), marq: std({ map: marqStone(), roughness: 0.9 }), marqart: std({ map: marqArt(), roughness: 0.5 }),
    civic: std({ map: civicSheet(false), emissive: 0xffffff, emissiveMap: civicSheet(true), emissiveIntensity: T.lamps > 1 ? 1.5 : 0.05, roughness: 0.35, envMapIntensity: 0.9 }),
    paint: std({ map: TX.paintTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: 0.6 }), bus: std({ map: TX.busTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    bark: std(bark), palmbark: std({ ...palmbark, color: new THREE.Color(palmbark.color ?? 0xffffff).multiply(new THREE.Color(0.55, 0.5, 0.47)) }), vertex: std({ roughness: 0.85 }), iron: std({ roughness: 0.5, metalness: 0.5 }), glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd9a0).multiplyScalar(T.lamps) }), cloth2: std({ side: THREE.DoubleSide, roughness: 0.9 }),
    carPaint: new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.35, envMapIntensity: 1.5, vertexColors: true }), carDark: std({ roughness: 0.16, envMapIntensity: 1.4 }),
    trimBox: std({ ...plaster, vertexColors: false, normalMap: null, roughnessMap: null, map: null, color: 0xffffff, roughness: 0.85 }), awning: std({ vertexColors: false, side: THREE.DoubleSide, roughness: 0.95 }), railWide: std({ vertexColors: false, map: TX.railingTexture(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4 }),
    tile: std({ map: roof, color: new THREE.Color(1.15, 1.6, 2.0), roughness: 0.95 }), leaf: std({ ...leaf, envMapIntensity: 0.5, map: TX.leafTexture() }), cruz: std({ ...leaf, alphaTest: 0.45, roughness: 0.95, envMapIntensity: 0.6, map: cruzSheet() }), rubble: std({ map: rubbleSheet(), roughness: 0.95 }), frond: std({ ...leaf, envMapIntensity: 0.6, map: TX.frondTexture() }),
  };
  // phones: light materials without relief and reflections (the paint of cars and the glass on the Rambla keep them); the missing sky light is a flat share
  if (low) for (const k of Object.keys(mats)) { const m = mats[k]; if (!m.isMeshStandardMaterial || ['carPaint', 'room'].includes(k)) continue; const l = new THREE.MeshLambertMaterial(); for (const q of ['color', 'map', 'vertexColors', 'side', 'alphaTest', 'transparent', 'depthWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'emissive', 'emissiveMap', 'emissiveIntensity']) l[q] = m[q]; l.defines = { REAL_AMB: T.amb.toFixed(2) }; mats[k] = l; m.dispose(); }
  if (low && !THREE.ShaderChunk.emissivemap_fragment.includes('REAL_AMB')) THREE.ShaderChunk.emissivemap_fragment += '\n#ifdef REAL_AMB\ntotalEmissiveRadiance += diffuseColor.rgb * REAL_AMB;\n#endif\n';
  // the same photo at a much larger scale breaks the visible repeat (stains, patches)
  for (const k of ['asphalt', 'paving', 'plaster']) { const mean = TX.PHOTO[k][0][1].toFixed(3); mats[k].onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb *= clamp(mix(1.0, texture2D(map, vMapUv * 0.117 + 0.31).g / ${mean}, 0.75), 0.6, 1.4);`); }; mats[k].customProgramCacheKey = () => 'macro-' + k; }
  // leaves let light through: a part of the sun reaches the far side
  for (const m of [mats.leaf, mats.frond]) { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * vec3(0.10, 0.11, 0.03) * (0.4 + max(0.0, dot(geometryViewDir, -directionalLights[0].direction)));\n#endif'); }; }
  // the painted leaves are lit alike from both sides: turned away from the sun they stay green, not black
  mats.cruz.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  // slats: fine horizontal lines from the world height
  mats.slats.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSl = position.y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSl;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat sl = fract(vSl / 0.075); float fa = clamp(1.2 - fwidth(vSl / 0.075) * 1.6, 0.0, 1.0); diffuseColor.rgb *= mix(0.85, 0.5 + 0.5 * smoothstep(0.0, 0.45, sl), fa);'); };
  // street-level shade: the sky is mostly hidden at the bottom of a street
  const group = new THREE.Group(); group.name = 'real street';
  const bins = new Map(), lods = new Map(); let bin = '';   // lods: cell of houses -> its detailed meshes, its distant one, its corners
  const quads = (m) => { const k = bin + '|' + m; let q = bins.get(k); if (!q) bins.set(k, (q = new Quads())); return q; };
  const stats = { facades: 0, windows: 0 }, ids = streetBuildings(city), own = drawnIds();
  city.buildings.forEach((b, idx) => {
    if (!ids.has(b.id) || own.has(b.id)) return;
    const p = pairs(b.p); let base = 1e9; for (const [x, z] of p) if (axis.near(x, z).d < 19) base = Math.min(base, groundY(x, z)); if (base > 1e8) base = Math.min(...p.map(([x, z]) => groundY(x, z)));   // the shop floor is level with the pavement in front
    const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length;
    bin = 'b' + farCell(cx, cz); let l = lods.get(bin); if (!l) lods.set(bin, (l = { pts: [], near: [], far: null, on: false })); l.pts.push(...p);
    buildingFacades(quads, b, idx, city.styles[b.s || 0], base + 0.2, (x, z) => axis.near(x, z).d < 34, stats);
  });
  bin = 'street';
  const crossings = city.roads.filter((r) => !/Rambla/.test(r.n || '') && !['pedestrian', 'service'].includes(r.k)).map((r) => { const q = pairs(r.p); return { half: r.w / 2, dist: (x, z) => { let d = 1e9; for (let i = 1; i < q.length; i++) { const [ax, az] = q[i - 1], ex = q[i][0] - ax, ez = q[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return d; } }; });
  const street = buildStreet(quads, axis, groundY, crossings);
  let tris = 0;
  for (const [k, q] of bins) { const name = k.split('|')[1], m = new THREE.Mesh(q.build(), mats[name]); m.name = 'real ' + k; m.castShadow = !['asphalt', 'paving', 'paint', 'bus', 'room', 'shop', 'sign'].includes(name); m.receiveShadow = true; if (name === 'paint' || name === 'bus') m.renderOrder = 2; m.matrixAutoUpdate = false; tris += m.geometry.index.count / 3; group.add(m); const l = lods.get(k.split('|')[0]); if (l) { m.userData.far = true; l.near.push(m); } }
  const props = buildProps({ axis, H: groundY, street, city, mats, roadHalf: ROAD_HALF, kerb: KERB, low, keepClear }); group.add(props.group);
  // an old phone closes a page that takes a gigabyte, so nothing waits for the last picture: what is finished goes to the GPU and out of the page before the next part is built (slim.js)
  const walkable = []; let packed = 0; const sent = (names = OWN) => { packed += slim(scene, { walkable, renderer, ...(names && { names }) }); };
  const landmarks = buildLandmarks({ city, H: groundY, mats, low }), batches = landmarks.batch(renderer), houses = buildHouses({ city, H: groundY, mats, low }); batches.push(...houses.batch(renderer));
  const drawn = drawnIds(), plain = new Set([...ids, ...drawn]); scene.add(landmarks.group, houses.group); landmarks.group.updateMatrixWorld(true); houses.group.updateMatrixWorld(true);
  const placed = placeShops({ shops, city, H: groundY, omit: ids, landmarks: { ids: drawn, bays: (b, H) => (landmarkIds().has(b.id) ? landmarkBays(b, H) : b.id === GRAN_SOL || b.id === CONCHA || b.id === KIOSK || b.id === PYRAMID.id || b.id === PLAZA_MAR || TOWERS.includes(b.id) || WALL_HOUSES.includes(b.id) || CASTLE_HOUSES.includes(b.id) ? [] : houseBays(b, H)) }, photos, cuts }), shopFronts = buildShops({ list: placed, low, aniso: low ? 4 : aniso, T }); scene.add(shopFronts.group); shopFronts.group.updateMatrixWorld(true);
  const wideProps = buildWideProps({ castle, shops: placed, scene, city, H: groundY, mats, axis, omit: plain, photos, cuts, low, bounds, keepClear }); scene.add(wideProps.group); sent();
  const square = buildSquare({ mats, low }); group.add(square.group); walkable.push(...square.walkable);
  const walk = buildCastleWalk({ ...castle, city, mats, low, H: groundY }); scene.add(walk.group);
  mats.fortEarth = new THREE.MeshLambertMaterial({ map: earth, vertexColors: true }); const fort = buildFort({ H: groundY, mats, low }), granSol = buildGranSol({ city, H: groundY, mats, T }), towers = buildTowers({ city, H: groundY, mats, T, low }), concha = buildConcha({ city, H: groundY, mats, low }), pyramid = buildPyramid({ H: groundY, T }), mall = buildPlazaMar({ H: groundY, mats, low, T }), outskirts = terrain ? buildOutskirts({ H: groundY, terrain, city, T, low, skirt: scene.getObjectByName('ground skirt'), sea: scene.getObjectByName('sea') }) : null; if (outskirts) scene.add(outskirts.group); scene.add(fort.group, granSol.group, towers.group, concha.group, pyramid.group, mall.group); walkable.push(...fort.walkable); sent();
  const roadSigns = buildSigns({ data: signs, H: groundY, low, move: ramblaKerb(axis) }); scene.add(roadSigns.group);
  const trafficView = buildTrafficView({ mats, H: groundY, low, night: T.lamps > 1 }); scene.add(trafficView.group);
  const luceros = buildLuceros({ H: groundY, mats, low }); scene.add(luceros.group); const puerta = buildPuertaMar({ H: groundY, mats, low, grass }); scene.add(puerta.group); const boulevard = buildBoulevard({ H: groundY, mats, low, grass }); scene.add(boulevard.group);
  const roofs = buildRoofs({ city, omit: drawn, street: ids, mats, roofTex: roof, low, H: groundY }); scene.add(roofs.group);
  const marina = buildMarina({ city, H: groundY, low, mats }); scene.add(marina.group);
  const cliff = buildCliff({ H: groundY, mats, low, city, zebras: signs ? signs.zebras : [], keepClear }); scene.add(cliff.group);
  const mushrooms = buildMushrooms({ H: groundY, mats, low }); scene.add(mushrooms.group);
  const park = buildCanalejas({ H: groundY, mats, low, grass, earth, festive: !!T.night }), monuments = buildMonuments({ H: groundY, mats, low, sea: realShore().y }); laneSteps(city, groundY, paths); const walks = buildPaths({ H: groundY, mats, low, bounds, earth }); scene.add(park.group, monuments.group, walks.group); sent();
  sinkGround(scene, city, groundY);
  const lanes = buildLanes({ city, H: groundY, mats, low }); scene.add(lanes.group); wideProps.lamps.push(...lanes.lamps);
  const port = buildPort({ city, H: groundY, mats, low, grass, keepClear }); scene.add(port.group);
  const promenade = buildWhiteLamps({ city, H: groundY, shine: T.lamps > 1 ? 2.2 : 0 }); scene.add(promenade.group); wideProps.lamps.push(...promenade.spots);
  // warm light of the lamps and shop windows on the pavement: soft additive pools (no real light sources, they are dear on a phone)
  const xmas = T.night ? buildXmas({ city, H: groundY, low, lamps: [...props.lamps.map((l) => [l.x, l.z]), ...wideProps.lamps], palms: wideProps.lit, shops: placed, keepClear }) : null; if (xmas) scene.add(xmas.group);
  if (T.lamps > 1 && !T.night) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,190,110,.55)'); rg.addColorStop(0.4, 'rgba(255,170,90,.2)'); rg.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), props.lamps.length + wideProps.lamps.length), M = new THREE.Matrix4();
    props.lamps.forEach((l, i) => im.setMatrixAt(i, M.makeTranslation(l.x, l.y + 0.03, l.z))); wideProps.lamps.forEach(([x, z], i) => im.setMatrixAt(props.lamps.length + i, M.makeTranslation(x, groundY(x, z) + 0.12, z))); im.renderOrder = 3; im.name = 'real pools'; im.computeBoundingSphere(); group.add(im);
  }
  group.updateMatrixWorld(true); scene.add(group);

  // ---------- light ----------
  let hemi = null, sun = null; scene.traverse((o) => { if (o.isHemisphereLight) hemi = o; if (o.isDirectionalLight) sun = o; });
  const dir = new THREE.Vector3(...T.sun).normalize(); sun.color.set(T.color); sun.intensity = T.power; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; 
  sun.castShadow = true; const R = low ? 55 : 75, sh = sun.shadow; sh.mapSize.setScalar(low ? 1536 : 4096); Object.assign(sh.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 520 }); sh.camera.updateProjectionMatrix(); const shadows = new ShadowCache({ renderer, sun, dir, half: R, size: sh.mapSize.x, portion: low ? 45000 : 250000, moved: low ? 12 : 6 }); sh.bias = -0.0004; sh.normalBias = 0.06; sh.radius = 2.5; scene.add(sun.target);
  scene.traverse((o) => { if (o.isMesh && /^(buildings|ground|roads|plazas|parks|balconies)/.test(o.name)) { o.receiveShadow = true; if (/^(buildings|balconies)/.test(o.name)) o.castShadow = true; } });
  const wide = dressCity({ renderer, scene, city, tiles, mats, sets, tex: { room }, extra: { grass, earth, rock, roof }, sunDir: dir, T, low });
  if (low) THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample[\s\S]*?\* 0\.2;/, 'shadow = texture( shadowMap, vec3( shadowCoord.xy, shadowCoord.z ) );').replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;/, '');   // one filtered look-up instead of five
  const sky = T.night ? eveningSky(T.deep) : new Sky(); sky.scale.setScalar(2800); const U = sky.material.uniforms;
  U.turbidity.value = T.sky.turbidity; U.rayleigh.value = T.sky.rayleigh; U.mieCoefficient.value = T.sky.mie; U.mieDirectionalG.value = T.sky.g; U.sunPosition.value.copy(dir); if (U.cloudCoverage) { U.cloudCoverage.value = T.sky.cover; U.cloudDensity.value = T.sky.density; }
  sky.material.fragmentShader = sky.material.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(2.6, 1.9, 1.35));\n#include <tonemapping_fragment>');   // the sun must not burn the whole frame
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(), envSky = sky.clone(); envSky.material = sky.material; envSky.scale.setScalar(900); if (U.showSunDisc) U.showSunDisc.value = 0; envScene.add(envSky);
  // a street reflects houses, not only sky: a dark band of warm facades below 25 degrees
  envScene.add(new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 60, 24, 1, true).translate(0, 0, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(T === TIMES.day ? 0x9c8a74 : 0x6b5148), side: THREE.BackSide })));
  envScene.add(new THREE.Mesh(new THREE.CircleGeometry(60, 24).rotateX(-Math.PI / 2).translate(0, -29, 0), new THREE.MeshBasicMaterial({ color: 0x4a4540 })));
  const env = pm.fromScene(envScene, 0.02, 0.1, 2000).texture; for (const m of Object.values(mats)) if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity *= T.env; }   // not scene.environment: the city's Lambert materials would mirror it
  if (U.showSunDisc) U.showSunDisc.value = 1;
  const people = buildPeople({ axis, H: groundY, street, tables: props.tables, benches: props.benches, roadHalf: ROAD_HALF, kerb: KERB, low, amb: T.amb, env, envIntensity: T.env }); scene.add(people.group);
  const crowd = buildPeople({ H: groundY, low, amb: T.amb, env, envIntensity: T.env, roam: { roads: city.roads, dry: (x, z, id) => wideProps.site.roadFree(x, z, 0.3, id), free: (x, z) => x > bounds.minX + 3 && x < bounds.maxX - 3 && z > bounds.minZ + 3 && z < bounds.maxZ - 3 && axis.near(x, z).d > 22 && wideProps.site.wallFree(x, z, 0.35) && cartelFree(x, z, 1.4) } }); scene.add(crowd.group);
  const guests = buildPeople({ axis: null, H: groundY, street: null, tables: wideProps.seats.map((q) => ({ ...q, pair: true })), benches: [], roadHalf: 0, kerb: 0, low, amb: T.amb, env, envIntensity: T.env }); scene.add(guests.group);   // on the Explanada
  const seatNear = (x, z, d) => wideProps.seats.some((q) => Math.abs(q.x - x) < d && Math.abs(q.z - z) < d);
  // houses first: the ground, roads and people behind them are then never shaded
  if (low) scene.traverse((o) => { if (/^(buildings |far-buildings)/.test(o.name) || /^real b\d/.test(o.name)) o.renderOrder = -30; if (o.isGroup && o.name === 'ground') o.renderOrder = 0; });
  scene.traverse((o) => { const m = /^far-buildings (.+)$/.exec(o.name), l = m && lods.get('b' + m[1]); if (l) l.far = o; }); const cells = [...lods.values()], DETAIL = low ? 85 : 190;
  // the sky is drawn once into a cube; its clouds are far too dear for every pixel of every frame. The box is drawn last, only where nothing covers it.
  const cube = new THREE.WebGLCubeRenderTarget(low ? 512 : 1024, { type: THREE.HalfFloatType, generateMipmaps: false }), eye = new THREE.CubeCamera(1, 4000, cube), skyScene = new THREE.Scene(); skyScene.add(sky); eye.update(renderer, skyScene); sky.geometry.dispose(); sky.material.dispose();
  const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({ uniforms: { uSky: { value: cube.texture }, uSun: { value: dir }, uDisc: { value: T.night ? 0 : 1 }, uTint: { value: T === TIMES.day ? new THREE.Vector3(0.62, 0.66, 0.72) : new THREE.Vector3(0.62, 0.3, 0.13) } }, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: 'uniform samplerCube uSky; uniform vec3 uSun, uTint; uniform float uDisc; varying vec3 vDir; void main() { vec3 c = textureCube(uSky, vDir).rgb; c *= mix(vec3(1.0), uTint, smoothstep(0.35, 1.7, max(c.r, max(c.g, c.b)))); c.g = min(c.g, mix(min(c.r, c.b), max(c.r, c.b), 0.6)); c += vec3(6.0, 3.4, 1.5) * uDisc * pow(max(dot(normalize(vDir), uSun), 0.0), 2600.0); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  box.name = 'real sky'; box.frustumCulled = false; const skyGroup = new THREE.Group(); skyGroup.renderOrder = 100; skyGroup.add(box); scene.add(skyGroup);
  scene.background = null;
  scene.fog.color.set(T.fog[0]); scene.fog.near = T.fog[1]; scene.fog.far = T.fog[2];
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = T.exposure;

  const look = new THREE.Vector3(), at = new THREE.Vector3(), cp = new THREE.Vector3();
  settle(batches);   // after the last word on the materials: a batch draws with copies of them
  scene.updateMatrixWorld(true);
  // from the street nobody sees the carriageway a kilometre away between the houses: those cells of it are left out, unless he stands high
  const farRoads = []; scene.traverse((o) => { if (o.isMesh && /^(roads|depth)/.test(o.name) && o.visible) { o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); farRoads.push([o, s.center.x, s.center.z, s.radius]); } }); const ROADS = low ? 650 : 1100;
  sent(null);
  shadows.collect(scene); shadows.update(new THREE.Vector3(), true);   // a map exists before anything is drawn
  // the still city never moves: three.js need not walk through its thousands of parts in every frame
  for (const o of [group, wideProps.group, landmarks.group, houses.group, luceros.group, puerta.group, boulevard.group, roofs.group, marina.group, mushrooms.group, cliff.group, park.group, monuments.group, walks.group, fort.group, granSol.group, towers.group, concha.group, pyramid.group, mall.group, lanes.group, roadSigns.group, shopFronts.group, scene.getObjectByName('buildings')]) if (o) o.updateMatrixWorld = () => {};
  function update(camera) {
    camera.updateWorldMatrix(true, false); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); camera.getWorldPosition(cp); camera.getWorldDirection(look); wideProps.update(cp); landmarks.update(cp); houses.update(cp); towers.update(cp); port.update(cp); mall.update(cp); puerta.update(cp); boulevard.update(cp); roadSigns.update(cp, performance.now() / 1000); luceros.update(cp); roofs.update(cp); mushrooms.update(cp); park.update(cp); walks.update(cp); { const high = cp.y - groundY(cp.x, cp.z) > 14 || cp.y > 45; for (const [o, x, z, r] of farRoads) o.visible = high || Math.hypot(cp.x - x, cp.z - z) - r < ROADS; } lanes.update(cp); monuments.update(cp); if (shopFronts.update) shopFronts.update(cp); if (xmas) xmas.update(cp);
    for (const l of cells) { let d = 1e9; for (const [x, z] of l.pts) d = Math.min(d, (cp.x - x) ** 2 + (cp.z - z) ** 2); l.on = d < (DETAIL + (l.on ? 8 : 0)) ** 2; for (const m of l.near) m.visible = l.on; if (l.far) l.far.visible = !l.on; }
    people.group.visible = axis.near(cp.x, cp.z).d < 220; guests.group.visible = seatNear(cp.x, cp.z, low ? 90 : 140);
    const planes = renderer.xr.isPresenting ? null : viewPlanes(camera); props.pack(planes, cp); marina.pack(planes, cp); crowd.pack(planes, cp); if (people.group.visible) people.pack(planes, cp); if (guests.group.visible) guests.pack(planes, cp);
    at.set(cp.x + look.x * R * 0.7, groundY(cp.x, cp.z) + 4, cp.z + look.z * R * 0.7); shadows.update(at);
  }
  let composer = null, size = new THREE.Vector2();
  function render(camera) {
    update(camera);
    if (low || renderer.xr.isPresenting) return renderer.render(scene, camera);
    renderer.getDrawingBufferSize(size);
    if (!composer) { composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })); composer.setPixelRatio(1); composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), T.bloom, 0.55, 1.6)); composer.addPass(new OutputPass()); }
    if (composer.renderTarget1.width !== size.x || composer.renderTarget1.height !== size.y) composer.setSize(size.x, size.y);
    composer.passes[0].camera = camera; composer.render();
  }
  // once at the end of loading: everything is drawn into a few pixels, so no shader is compiled and no instance list uploaded in the middle of a ride
  function warm(camera) {
    const V = new THREE.Vector4(), saved = []; renderer.getViewport(V); update(camera);
    scene.traverse((o) => { if (o.isMesh && o.material && o.name !== 'balconies' && !o.userData.shadowOnly) { saved.push([o, o.visible, o.frustumCulled]); if (/^(wide |real |far-buildings|buildings |ground |roads |parks|plazas)/.test(o.name)) o.visible = true; o.frustumCulled = false; } });
    const shown = [people.group, crowd.group, guests.group].map((g) => { const v = g.visible; g.visible = true; return [g, v]; });
    renderer.setViewport(0, 0, 16, 16); renderer.render(scene, camera); renderer.setViewport(V);
    for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; } for (const [g, v] of shown) g.visible = v;
    const canvases = freeCanvases(scene, renderer); console.log(`city memory: ${Math.round(packed / 1048576)} MB of vertices and ${Math.round(canvases / 1048576)} MB of canvases left to the GPU`);
  }
  // one line per field: several branches add to this list
  return {
    later: async () => (outskirts && (await outskirts.start()) ? outskirts.group.children : []),   // what may come after the first picture: the city beyond the edge
    rooms: [basilicaRoom(city, groundY, params.get('time') || timeOfDay())].filter(Boolean),   // what he can walk into: src/game/foot.js
    traffic: { count: low ? 12 : 20, draw: trafficView.draw, half: (x, z) => (axis.near(x, z).d < 6 ? ROAD_HALF : null) },   // moving cars: src/game/traffic.js
    monumentSizes: monuments.sizes,   // { y, h, w } by name: src/game/stories.js
    shopList: placed, shadows, render, update, warm, people, crowd, wideCounts: wideProps, festive: !!xmas,   // the Christmas things stand in the streets
    walkable,
    fences: [...square.fences, ...luceros.fences, ...walk.fences, ...mall.fences, ...lanes.fences, ...port.fences, ...PALACE_FENCE],
    footprints: [ARNICHES_YARD, ...props.footprints, ...luceros.footprints, ...puerta.footprints, ...mushrooms.footprints, ...cliff.footprints, ...park.footprints, ...monuments.footprints, ...figPrints(), ...wideProps.footprints, ...(xmas ? xmas.footprints : [])],
    tick: (dt, x, z, reach) => {
      wide.tick(dt); luceros.tick(dt); puerta.tick(dt); park.tick(dt); if (xmas) xmas.tick(dt); crowd.tick(dt, x, z, reach);
      if (guests.group.visible) guests.tick(dt, x, z, reach);
      if (axis.near(x, z).d < 260 || people.group.visible) people.tick(dt, x, z, reach);
    },
    stats: { ...stats, tris: Math.round(tris), ...props.counts, landmarks: landmarks.stats, houses: houses.stats, luceros: luceros.tris, roofs: roofs.stats, marina: marina.stats, mushrooms: mushrooms.stats, cliff: cliff.tris, park: park.tris, paths: walks.tris, monuments: { count: monuments.count, tris: Math.round(monuments.tris) }, fort: fort.tris, granSol: granSol.tris, towers: towers.stats, pyramid: pyramid.tris, signs: { posts: roadSigns.posts.length, tris: roadSigns.tris }, xmas: xmas && xmas.stats, wide: wideProps.counts, crowd: crowd.count, shops: placed.length, people: people.count, peopleTris: people.tris, low, ms: Math.round(performance.now() - t0) },
  };
}
